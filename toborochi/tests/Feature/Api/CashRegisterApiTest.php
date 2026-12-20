<?php

use App\Enums\Role;
use App\Models\AppSetting;
use App\Models\CashRegisterSession;
use App\Models\Client;
use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\ProductVariant;
use App\Models\Supply;
use App\Models\User;

function cashRegisterSaleContext(): array
{
    $admin = User::factory()->administrador()->create();
    $assistant = User::factory()->asistente()->create();
    $client = Client::factory()->create(['points_balance' => 0]);
    $supply = Supply::factory()->create([
        'name' => 'Envase caja',
        'yield_per_container' => 20,
        'stock_portions' => 10,
        'min_stock_portions' => 2,
    ]);
    $product = Product::factory()->create([
        'name' => 'Batido Caja',
        'price_bs' => 30,
        'points_multiplier' => '1.00',
        'max_flavors_per_unit' => 1,
    ]);
    $variant = ProductVariant::factory()->create(['product_id' => $product->id, 'name' => 'Vainilla']);
    ProductUsage::factory()->create(['product_id' => $product->id, 'supply_id' => $supply->id, 'quantity_portions' => 2]);

    return compact('admin', 'assistant', 'client', 'product', 'variant');
}

it('opens and closes a shared daily cash register for admin', function (): void {
    $admin = User::factory()->administrador()->create();

    $open = $this->actingAs($admin)->postJson('/api/v1/cash-register/open');
    $open->assertSuccessful()->assertJsonPath('data.status', 'abierta')->assertJsonPath('data.mode', 'diaria_compartida');

    $current = $this->actingAs($admin)->getJson('/api/v1/cash-register/current');
    $current->assertOk()->assertJsonPath('data.status', 'abierta');

    $close = $this->actingAs($admin)->postJson('/api/v1/cash-register/close', ['counted_cash_bs' => 0]);
    $close->assertOk()->assertJsonPath('data.status', 'cerrada');

    $this->assertDatabaseCount('cash_register_sessions', 1);
});

it('blocks assistant from closing cash register but allows viewing current', function (): void {
    $admin = User::factory()->administrador()->create();
    $assistant = User::factory()->asistente()->create();

    $this->actingAs($admin)->postJson('/api/v1/cash-register/open')->assertSuccessful();

    $this->actingAs($assistant)->getJson('/api/v1/cash-register/current')->assertOk()->assertJsonPath('data.status', 'abierta');
    $this->actingAs($assistant)->postJson('/api/v1/cash-register/close', ['counted_cash_bs' => 0])->assertForbidden();
});

it('auto opens cash register on confirm and computes expected totals', function (): void {
    ['assistant' => $assistant, 'client' => $client, 'product' => $product, 'variant' => $variant] = cashRegisterSaleContext();
    AppSetting::setDecimal(AppSetting::TAKEAWAY_FEE, '0.00');

    $payload = [
        'client_id' => $client->id,
        'is_takeaway' => false,
        'items' => [[
            'type' => 'producto',
            'product_id' => $product->id,
            'quantity' => 1,
            'variant_ids' => [$variant->id],
        ]],
    ];

    $sale = $this->actingAs($assistant)->postJson('/api/v1/sales', $payload)->assertCreated();
    $saleId = $sale->json('data.id');

    $this->actingAs($assistant)->postJson("/api/v1/sales/{$saleId}/confirm", [
        'payments' => ['qr' => 20, 'efectivo' => 20],
    ])->assertOk()->assertJsonPath('data.change_bs', '10.00');

    $session = CashRegisterSession::query()->first();
    expect($session)->not->toBeNull()
        ->and($session->status->value)->toBe('abierta')
        ->and($session->mode)->toBe('diaria_compartida');

    $admin = User::factory()->administrador()->create();
    $close = $this->actingAs($admin)->postJson('/api/v1/cash-register/close', ['counted_cash_bs' => 10]);
    $close->assertOk()
        ->assertJsonPath('data.status', 'cerrada')
        ->assertJsonPath('data.expected_qr_bs', '20.00')
        ->assertJsonPath('data.expected_cash_bs', '10.00')
        ->assertJsonPath('data.expected_total_bs', '30.00')
        ->assertJsonPath('data.counted_cash_bs', '10.00')
        ->assertJsonPath('data.difference_bs', '0.00');
});

