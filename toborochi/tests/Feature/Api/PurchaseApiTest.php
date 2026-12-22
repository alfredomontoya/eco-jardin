<?php

use App\Enums\InventoryMovementType;
use App\Models\InventoryMovement;
use App\Models\Purchase;
use App\Models\Supply;
use App\Models\User;

it('allows admin to register a purchase and increments stock with kardex entry', function (): void {
    $admin = User::factory()->administrador()->create();
    $supply = Supply::factory()->create([
        'name' => 'Envase batido vainilla',
        'yield_per_container' => '20.00',
        'stock_portions' => '5.00',
        'min_stock_portions' => '10.00',
        'is_active' => true,
    ]);

    $response = $this->actingAs($admin, 'sanctum')->postJson('/api/v1/purchases', [
        'supply_id' => $supply->id,
        'quantity_containers' => 2,
        'unit_cost_bs' => '150.50',
        'purchased_at' => '2026-12-16',
        'reference' => 'FACT-001',
    ]);

    $response->assertCreated()
        ->assertJsonPath('data.supply_id', $supply->id)
        ->assertJsonPath('data.supply_name', 'Envase batido vainilla')
        ->assertJsonPath('data.quantity_containers', 2)
        ->assertJsonPath('data.portions_added', '40.00')
        ->assertJsonPath('data.unit_cost_bs', '150.50')
        ->assertJsonPath('data.total_cost_bs', '301.00')
        ->assertJsonPath('data.reference', 'FACT-001')
        ->assertJsonPath('data.user_name', $admin->name);

    $supply->refresh();
    $purchase = Purchase::query()->sole();
    $movement = InventoryMovement::query()->sole();

    expect((string) $supply->stock_portions)->toBe('45.00')
        ->and((int) $purchase->quantity_containers)->toBe(2)
        ->and((string) $purchase->total_cost_bs)->toBe('301.00')
        ->and($movement->movement_type)->toBe(InventoryMovementType::Compra)
        ->and((string) $movement->quantity_portions)->toBe('40.00')
        ->and((string) $movement->balance_after_portions)->toBe('45.00')
        ->and($movement->supply_id)->toBe($supply->id)
        ->and($movement->user_id)->toBe($admin->id)
        ->and($movement->reference)->toBe('FACT-001');
});

it('allows propietario to list purchases and kardex movements', function (): void {
    $propietario = User::factory()->propietario()->create();
    $supply = Supply::factory()->create(['name' => 'Base té', 'is_active' => true]);
    $purchase = Purchase::factory()->create([
        'supply_id' => $supply->id,
        'user_id' => $propietario->id,
        'reference' => 'COMPRA-77',
        'purchased_at' => '2026-12-10',
    ]);
    InventoryMovement::factory()->create([
        'supply_id' => $supply->id,
        'user_id' => $propietario->id,
        'movement_type' => InventoryMovementType::Compra,
        'quantity_portions' => '20.00',
        'balance_after_portions' => '20.00',
        'reference' => 'COMPRA-77',
    ]);

    $this->actingAs($propietario, 'sanctum')
        ->getJson('/api/v1/purchases?q=COMPRA-77')
        ->assertOk()
        ->assertJsonPath('data.0.id', $purchase->id)
        ->assertJsonPath('data.0.supply_name', 'Base té')
        ->assertJsonPath('meta.pagination.total', 1);

    $this->actingAs($propietario, 'sanctum')
        ->getJson('/api/v1/inventory-movements?supply_id='.$supply->id)
        ->assertOk()
        ->assertJsonPath('data.0.supply_name', 'Base té')
        ->assertJsonPath('data.0.movement_type', 'compra')
        ->assertJsonPath('data.0.is_entry', true)
        ->assertJsonPath('meta.pagination.total', 1);
});

it('forbids assistant from viewing or registering purchases and kardex', function (): void {
    $asistente = User::factory()->asistente()->create();
    $supply = Supply::factory()->create(['is_active' => true]);

    $this->actingAs($asistente, 'sanctum')->getJson('/api/v1/purchases')->assertForbidden();
    $this->actingAs($asistente, 'sanctum')->getJson('/api/v1/inventory-movements')->assertForbidden();
    $this->actingAs($asistente, 'sanctum')->postJson('/api/v1/purchases', [
        'supply_id' => $supply->id,
        'quantity_containers' => 1,
        'unit_cost_bs' => '10.00',
        'purchased_at' => now()->toDateString(),
    ])->assertForbidden();

    $this->assertDatabaseCount('purchases', 0);
});

it('validates purchase payload and rejects inactive supplies', function (): void {
    $admin = User::factory()->administrador()->create();
    $inactive = Supply::factory()->create(['is_active' => false]);

    $this->actingAs($admin, 'sanctum')
        ->postJson('/api/v1/purchases', [
            'supply_id' => $inactive->id,
            'quantity_containers' => 0,
            'unit_cost_bs' => '0',
            'purchased_at' => '2099-01-01',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['supply_id', 'quantity_containers', 'unit_cost_bs', 'purchased_at']);
});

it('does not expose purchase delete or restore endpoints', function (): void {
    $admin = User::factory()->administrador()->create();
    $purchase = Purchase::factory()->create();

    $this->actingAs($admin, 'sanctum')->deleteJson('/api/v1/purchases/'.$purchase->id)->assertNotFound();
    $this->actingAs($admin, 'sanctum')->postJson('/api/v1/purchases/'.$purchase->id.'/restore')->assertNotFound();
});
