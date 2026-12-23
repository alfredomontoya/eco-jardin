<?php

use App\Models\AppSetting;
use App\Models\Client;
use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\Supply;
use App\Models\User;

function saleTestContext(): array
{
    $user = User::factory()->asistente()->create();
    $client = Client::factory()->create(['points_balance' => 0]);
    $supply = Supply::factory()->create([
        'name' => 'Envase de batido',
        'yield_per_container' => 20,
        'stock_portions' => 10,
        'min_stock_portions' => 2,
    ]);
    $product = Product::factory()->create([
        'name' => 'Batido Nutricional',
        'price_bs' => 30,
        'points_multiplier' => '1.00',
        'max_flavors_per_unit' => 3,
    ]);
    $batido = ProductVariant::factory()->create(['product_id' => $product->id, 'name' => 'Vainilla']);
    $chocolate = ProductVariant::factory()->create(['product_id' => $product->id, 'name' => 'Chocolate']);

    ProductUsage::factory()->create([
        'product_id' => $product->id,
        'supply_id' => $supply->id,
        'quantity_portions' => 2,
    ]);

    return compact('user', 'client', 'supply', 'product', 'batido', 'chocolate');
}

function validSalePayload(int $clientId, int $productId, array $variantIds, bool $takeaway = false): array
{
    return [
        'client_id' => $clientId,
        'is_takeaway' => $takeaway,
        'items' => [[
            'type' => 'producto',
            'product_id' => $productId,
            'quantity' => 1,
            'variant_ids' => $variantIds,
        ]],
    ];
}

function confirmPayload(float $qr = 0, float $cash = 0): array
{
    return ['payments' => ['qr' => $qr, 'efectivo' => $cash]];
}

it('quotes a sale with takeaway and mixed flavors', function (): void {
    ['user' => $user, 'client' => $client, 'product' => $product, 'batido' => $batido, 'chocolate' => $chocolate] = saleTestContext();
    AppSetting::setDecimal(AppSetting::TAKEAWAY_FEE, '1.00');

    $response = $this->actingAs($user)->postJson('/api/v1/sales/quote', validSalePayload($client->id, $product->id, [$batido->id, $chocolate->id], true));

    $response->assertOk()
        ->assertJsonPath('data.subtotal_bs', '30.00')
        ->assertJsonPath('data.takeaway_fee_bs', '1.00')
        ->assertJsonPath('data.total_bs', '31.00')
        ->assertJsonPath('data.points_earned', '30.00')
        ->assertJsonPath('data.consumption.0.quantity_portions', '2.00')
        ->assertJsonPath('data.consumption.0.sufficient', true);
});

it('returns the configured takeaway fee setting', function (): void {
    [$user] = array_values(array_slice(saleTestContext(), 0, 1));
    AppSetting::setDecimal(AppSetting::TAKEAWAY_FEE, '1.50');

    $this->actingAs($user)
        ->getJson('/api/v1/settings/takeaway-fee')
        ->assertOk()
        ->assertJsonPath('data.takeaway_fee_bs', '1.50');
});

it('confirms a sale, discounts stock, creates ledger and stores payments', function (): void {
    ['user' => $user, 'client' => $client, 'supply' => $supply, 'product' => $product, 'batido' => $batido, 'chocolate' => $chocolate] = saleTestContext();
    AppSetting::setDecimal(AppSetting::TAKEAWAY_FEE, '1.00');

    $store = $this->actingAs($user)->postJson('/api/v1/sales', validSalePayload($client->id, $product->id, [$batido->id, $chocolate->id], true));
    $store->assertCreated();

    $saleId = $store->json('data.id');

    $confirm = $this->actingAs($user)->postJson("/api/v1/sales/{$saleId}/confirm", confirmPayload(20, 20));
    $confirm->assertOk()
        ->assertJsonPath('data.status', 'confirmada')
        ->assertJsonPath('data.total_bs', '31.00')
        ->assertJsonPath('data.change_bs', '9.00')
        ->assertJsonPath('data.points_earned', '30.00');

    expect((string) $supply->fresh()->stock_portions)->toBe('8.00')
        ->and((string) $client->fresh()->points_balance)->toBe('30.00');

    $this->assertDatabaseHas('inventory_movements', [
        'supply_id' => $supply->id,
        'sale_id' => $saleId,
        'movement_type' => 'venta',
        'quantity_portions' => '-2.00',
    ]);

    $this->assertDatabaseHas('point_movements', [
        'client_id' => $client->id,
        'sale_id' => $saleId,
        'movement_type' => 'acumulacion',
        'points' => '30.00',
    ]);

    $this->assertDatabaseHas('sale_payments', ['sale_id' => $saleId, 'method' => 'qr', 'amount_bs' => '20.00']);
    $this->assertDatabaseHas('sale_payments', ['sale_id' => $saleId, 'method' => 'efectivo', 'amount_bs' => '20.00']);
    $this->assertDatabaseHas('cash_register_sessions', ['status' => 'abierta']);
});

it('confirms anonymous sale without points and stores customer name', function (): void {
    ['user' => $user, 'supply' => $supply, 'product' => $product, 'batido' => $batido] = saleTestContext();

    $payload = [
        'customer_name' => 'Cliente mostrador',
        'is_takeaway' => false,
        'items' => [[
            'type' => 'producto',
            'product_id' => $product->id,
            'quantity' => 1,
            'variant_ids' => [$batido->id],
        ]],
    ];

    $store = $this->actingAs($user)->postJson('/api/v1/sales', $payload);
    $store->assertCreated()->assertJsonPath('data.customer_name', 'Cliente mostrador')->assertJsonPath('data.client_id', null);

    $saleId = $store->json('data.id');
    $confirm = $this->actingAs($user)->postJson("/api/v1/sales/{$saleId}/confirm", confirmPayload(0, 30));
    $confirm->assertOk()
        ->assertJsonPath('data.status', 'confirmada')
        ->assertJsonPath('data.points_earned', '0.00')
        ->assertJsonPath('data.customer_name', 'Cliente mostrador');

    $this->assertDatabaseMissing('point_movements', ['sale_id' => $saleId]);
    expect((string) $supply->fresh()->stock_portions)->toBe('8.00');
});

it('rejects insufficient stock with 409 and no mutation', function (): void {
    ['user' => $user, 'client' => $client, 'supply' => $supply, 'product' => $product, 'batido' => $batido] = saleTestContext();
    $supply->update(['stock_portions' => 1]);

    $sale = $this->actingAs($user)->postJson('/api/v1/sales', validSalePayload($client->id, $product->id, [$batido->id]));
    $saleId = $sale->json('data.id');

    $confirm = $this->actingAs($user)->postJson("/api/v1/sales/{$saleId}/confirm", confirmPayload(0, 30));

    $confirm->assertStatus(409)->assertJsonPath('error_code', 'insufficient_stock');

    expect((string) $supply->fresh()->stock_portions)->toBe('1.00')
        ->and((string) $client->fresh()->points_balance)->toBe('0.00');
    $this->assertDatabaseMissing('inventory_movements', ['sale_id' => $saleId]);
    $this->assertDatabaseHas('sales', ['id' => $saleId, 'status' => 'pendiente']);
});

it('rejects invalid payment change', function (): void {
    ['user' => $user, 'client' => $client, 'product' => $product, 'batido' => $batido] = saleTestContext();
    $sale = $this->actingAs($user)->postJson('/api/v1/sales', validSalePayload($client->id, $product->id, [$batido->id]));
    $saleId = $sale->json('data.id');

    $confirm = $this->actingAs($user)->postJson("/api/v1/sales/{$saleId}/confirm", confirmPayload(40, 0));

    $confirm->assertStatus(422);
    $this->assertDatabaseHas('sales', ['id' => $saleId, 'status' => 'pendiente']);
});

it('blocks assistant from canceling a confirmed sale', function (): void {
    ['user' => $assistant, 'client' => $client, 'product' => $product, 'batido' => $batido] = saleTestContext();
    $admin = User::factory()->administrador()->create();

    $sale = $this->actingAs($assistant)->postJson('/api/v1/sales', validSalePayload($client->id, $product->id, [$batido->id]));
    $saleId = $sale->json('data.id');
    $this->actingAs($assistant)->postJson("/api/v1/sales/{$saleId}/confirm", confirmPayload(0, 30))->assertOk();

    $this->actingAs($assistant)->postJson("/api/v1/sales/{$saleId}/cancel")->assertForbidden();
    $this->actingAs($admin)->postJson("/api/v1/sales/{$saleId}/cancel")->assertOk()->assertJsonPath('data.status', 'anulada');
});

it('keeps stock movements atomic under concurrent confirms', function (): void {
    ['client' => $client, 'supply' => $supply, 'product' => $product, 'batido' => $batido] = saleTestContext();
    $userA = User::factory()->asistente()->create();
    $userB = User::factory()->asistente()->create();
    $supply->update(['stock_portions' => 2]);

    $saleA = Sale::factory()->create(['client_id' => $client->id, 'user_id' => $userA->id, 'status' => 'pendiente', 'subtotal_bs' => 30, 'total_bs' => 30, 'takeaway_fee_bs' => 0, 'points_earned' => 30]);
    $saleB = Sale::factory()->create(['client_id' => $client->id, 'user_id' => $userB->id, 'status' => 'pendiente', 'subtotal_bs' => 30, 'total_bs' => 30, 'takeaway_fee_bs' => 0, 'points_earned' => 30]);

    foreach ([$saleA, $saleB] as $sale) {
        $item = $sale->items()->create([
            'item_type' => 'producto',
            'product_id' => $product->id,
            'name_snapshot' => $product->name,
            'quantity' => 1,
            'unit_price_bs' => 30,
            'points_multiplier' => 1,
            'line_total_bs' => 30,
            'points_earned' => 30,
            'sort_order' => 0,
        ]);
        $item->flavors()->create(['product_variant_id' => $batido->id, 'sort_order' => 0]);
    }

    $responses = [$this->actingAs($userA)->postJson("/api/v1/sales/{$saleA->id}/confirm", confirmPayload(0, 30)), $this->actingAs($userB)->postJson("/api/v1/sales/{$saleB->id}/confirm", confirmPayload(0, 30))];
    $statuses = collect($responses)->map(fn ($r) => $r->status())->sort()->values()->all();

    expect($statuses)->toBe([200, 409])
        ->and((string) $supply->fresh()->stock_portions)->toBe('0.00');
});
