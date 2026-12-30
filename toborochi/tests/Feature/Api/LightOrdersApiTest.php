<?php

use App\Models\Client;
use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

function lightOrderTestContext(): array
{
    $user = User::factory()->asistente()->create();
    $admin = User::factory()->administrador()->create();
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
    $variant = ProductVariant::factory()->create(['product_id' => $product->id, 'name' => 'Vainilla']);

    ProductUsage::factory()->create([
        'product_id' => $product->id,
        'supply_id' => $supply->id,
        'quantity_portions' => 2,
    ]);

    return compact('user', 'admin', 'client', 'supply', 'product', 'variant');
}

function lightOrderPayload(int|string|null $clientId, int $productId, int $variantId, int $quantity = 1): array
{
    return [
        ...($clientId !== null ? (is_int($clientId) ? ['client_id' => $clientId] : ['customer_name' => $clientId]) : []),
        'is_takeaway' => false,
        'items' => [[
            'type' => 'producto',
            'product_id' => $productId,
            'quantity' => $quantity,
            'variant_ids' => [$variantId],
        ]],
    ];
}

it('deducts stock when a light order starts and does not deduct again on payment', function (): void {
    ['user' => $user, 'client' => $client, 'supply' => $supply, 'product' => $product, 'variant' => $variant] = lightOrderTestContext();

    $created = $this->actingAs($user)->postJson('/api/v1/light-orders', lightOrderPayload($client->id, $product->id, $variant->id));
    $created->assertCreated()
        ->assertJsonPath('data.status', 'pendiente')
        ->assertJsonPath('data.stock_deducted', true);

    expect((string) $supply->fresh()->stock_portions)->toBe('8.00');
    expect((string) $client->fresh()->points_balance)->toBe('0.00');

    $saleId = $created->json('data.id');
    $confirmed = $this->actingAs($user)->postJson("/api/v1/light-orders/{$saleId}/confirm", ['payments' => ['efectivo' => 30]]);
    $confirmed->assertOk()
        ->assertJsonPath('data.status', 'confirmada')
        ->assertJsonPath('data.points_earned', '30.00');

    expect((string) $supply->fresh()->stock_portions)->toBe('8.00');
    expect((string) $client->fresh()->points_balance)->toBe('30.00');
    $this->assertDatabaseCount('inventory_movements', 1);
});

it('does not award points for orders placed under a free name', function (): void {
    ['user' => $user, 'supply' => $supply, 'product' => $product, 'variant' => $variant] = lightOrderTestContext();

    $created = $this->actingAs($user)->postJson('/api/v1/light-orders', lightOrderPayload('Ana Showroom', $product->id, $variant->id));
    $created->assertCreated()->assertJsonPath('data.customer_name', 'Ana Showroom');

    $saleId = $created->json('data.id');
    $this->actingAs($user)
        ->postJson("/api/v1/light-orders/{$saleId}/confirm", ['payments' => ['qr' => 30]])
        ->assertOk()
        ->assertJsonPath('data.points_earned', '0.00');

    $this->assertDatabaseMissing('point_movements', ['sale_id' => $saleId]);
    expect((string) $supply->fresh()->stock_portions)->toBe('8.00');
});

it('reconciles stock when editing a pending light order', function (): void {
    ['user' => $user, 'supply' => $supply, 'product' => $product, 'variant' => $variant] = lightOrderTestContext();

    $created = $this->actingAs($user)->postJson('/api/v1/light-orders', lightOrderPayload(null, $product->id, $variant->id));
    $created->assertCreated();
    $saleId = $created->json('data.id');
    expect((string) $supply->fresh()->stock_portions)->toBe('8.00');

    $this->actingAs($user)
        ->patchJson("/api/v1/light-orders/{$saleId}", lightOrderPayload(null, $product->id, $variant->id, 3))
        ->assertOk()
        ->assertJsonPath('data.total_bs', '90.00');
    expect((string) $supply->fresh()->stock_portions)->toBe('4.00');

    $this->actingAs($user)
        ->patchJson("/api/v1/light-orders/{$saleId}", lightOrderPayload(null, $product->id, $variant->id, 1))
        ->assertOk()
        ->assertJsonPath('data.total_bs', '30.00');
    expect((string) $supply->fresh()->stock_portions)->toBe('8.00');

    $this->assertDatabaseHas('inventory_movements', ['sale_id' => $saleId, 'movement_type' => 'devolucion', 'quantity_portions' => '4.00']);
});

it('restores stock once when discarding a light order', function (): void {
    ['user' => $user, 'supply' => $supply, 'product' => $product, 'variant' => $variant] = lightOrderTestContext();

    $created = $this->actingAs($user)->postJson('/api/v1/light-orders', lightOrderPayload(null, $product->id, $variant->id));
    $saleId = $created->json('data.id');

    $this->actingAs($user)->postJson("/api/v1/sales/{$saleId}/discard")->assertOk()->assertJsonPath('data.status', 'descartada');
    expect((string) $supply->fresh()->stock_portions)->toBe('10.00');
    $this->assertDatabaseHas('inventory_movements', ['sale_id' => $saleId, 'movement_type' => 'devolucion', 'quantity_portions' => '2.00']);
});

it('restores stock once when canceling a paid light order', function (): void {
    ['admin' => $admin, 'supply' => $supply, 'product' => $product, 'variant' => $variant] = lightOrderTestContext();

    $created = $this->actingAs($admin)->postJson('/api/v1/light-orders', lightOrderPayload(null, $product->id, $variant->id));
    $saleId = $created->json('data.id');

    $this->actingAs($admin)->postJson("/api/v1/light-orders/{$saleId}/confirm", ['payments' => ['qr' => 30]])->assertOk();
    $this->actingAs($admin)->postJson("/api/v1/sales/{$saleId}/cancel")->assertOk()->assertJsonPath('data.status', 'anulada');

    expect((string) $supply->fresh()->stock_portions)->toBe('10.00');
    $this->assertDatabaseHas('inventory_movements', ['sale_id' => $saleId, 'movement_type' => 'devolucion', 'quantity_portions' => '2.00']);
});

it('rejects starting a light order without enough portions', function (): void {
    ['user' => $user, 'supply' => $supply, 'product' => $product, 'variant' => $variant] = lightOrderTestContext();
    $supply->update(['stock_portions' => 1]);

    $this->actingAs($user)
        ->postJson('/api/v1/light-orders', lightOrderPayload(null, $product->id, $variant->id))
        ->assertStatus(409)
        ->assertJsonPath('error_code', 'insufficient_stock');

    expect((string) $supply->fresh()->stock_portions)->toBe('1.00');
    $this->assertDatabaseCount('sales', 0);
});

it('returns grouped consumption by created_at with compact totals and named orders', function (): void {
    ['user' => $user, 'client' => $client, 'product' => $product, 'variant' => $variant] = lightOrderTestContext();
    $today = now(config('app.timezone'))->toDateString();
    $yesterday = now(config('app.timezone'))->subDay()->toDateString();

    $first = $this->actingAs($user)->postJson('/api/v1/light-orders', lightOrderPayload($client->id, $product->id, $variant->id));
    $second = $this->actingAs($user)->postJson('/api/v1/light-orders', lightOrderPayload($client->id, $product->id, $variant->id));
    $named = $this->actingAs($user)->postJson('/api/v1/light-orders', lightOrderPayload('Ana Showroom', $product->id, $variant->id));

    $this->actingAs($user)
        ->postJson('/api/v1/light-orders/'.$first->json('data.id').'/confirm', ['payments' => ['efectivo' => 30]])
        ->assertOk();

    Sale::query()->whereKey($second->json('data.id'))->update(['created_at' => now(config('app.timezone'))->subDay()]);

    $todayResponse = $this->actingAs($user)->getJson('/api/v1/light-orders/consumption');
    $todayResponse->assertOk()
        ->assertJsonPath('meta.today', $today)
        ->assertJsonPath('data.0.label', '@'.$client->nick)
        ->assertJsonPath('data.0.totals.paid_bs', '30.00')
        ->assertJsonPath('data.0.totals.total_bs', '30.00');

    $this->assertCount(2, $todayResponse->json('data'), 'Solo el cliente y el nombre del día aparecen por defecto.');

    $range = $this->actingAs($user)->getJson("/api/v1/light-orders/consumption?date_from={$yesterday}&date_to={$today}");
    $range->assertOk()
        ->assertJsonPath('data.0.totals.pending_bs', '30.00')
        ->assertJsonPath('data.0.totals.paid_bs', '30.00')
        ->assertJsonPath('data.0.totals.total_bs', '60.00')
        ->assertJsonCount(2, 'data.0.days')
        ->assertJsonPath('meta.totals.total_bs', '90.00');

    $this->assertNotNull($named->json('data.id'));
});

it('enforces authentication and role permissions on light order endpoints', function (): void {
    ['user' => $user, 'product' => $product, 'variant' => $variant] = lightOrderTestContext();

    $this->getJson('/api/v1/light-orders/consumption')->assertUnauthorized();
    $this->postJson('/api/v1/light-orders', lightOrderPayload(null, $product->id, $variant->id))->assertUnauthorized();

    $created = $this->actingAs($user)->postJson('/api/v1/light-orders', lightOrderPayload(null, $product->id, $variant->id));
    $saleId = $created->json('data.id');
    $otherAssistant = User::factory()->asistente()->create();

    $this->actingAs($otherAssistant)->postJson("/api/v1/sales/{$saleId}/discard")->assertForbidden();
    $this->actingAs($user)->postJson("/api/v1/sales/{$saleId}/cancel")->assertForbidden();

    $sale = Sale::query()->findOrFail($saleId);
    expect(Gate::forUser($user)->denies('delete', $sale))->toBeTrue()
        ->and(Gate::forUser($user)->denies('forceDelete', $sale))->toBeTrue();
});
