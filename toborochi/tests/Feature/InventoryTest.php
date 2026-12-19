<?php

use App\DataTransferObjects\ConsumptionLine;
use App\Enums\InventoryMovementType;
use App\Enums\UserRole;
use App\Models\Combo;
use App\Models\InventoryMovement;
use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\Purchase;
use App\Models\Supply;
use App\Models\User;
use App\Services\RecipeResolver;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

it('allows internal roles to view supplies and reserves mutations for admin and propietario', function () {
    $admin = User::factory()->administrador()->create();
    $propietario = User::factory()->propietario()->create();
    $asistente = User::factory()->asistente()->create();
    $supply = Supply::factory()->create(['name' => 'Insumo Base']);

    $this->actingAs($admin)->get(route('supplies.index'))->assertOk();
    $this->actingAs($propietario)->get(route('supplies.index'))->assertOk();
    $this->actingAs($asistente)->get(route('supplies.index'))->assertOk();

    $this->actingAs($asistente)->get(route('supplies.create'))->assertForbidden();
    $this->actingAs($asistente)->post(route('supplies.store'), [
        'name' => 'Insumo Asistente',
        'yield_per_container' => '10.00',
        'min_stock_portions' => '1.00',
    ])->assertForbidden();

    $this->actingAs($propietario)->patch(route('supplies.update', $supply), [
        'name' => $supply->name,
        'slug' => $supply->slug,
        'yield_per_container' => '12.50',
        'min_stock_portions' => '4.00',
        'is_active' => true,
    ])->assertRedirect(route('supplies.index'));
    $this->assertDatabaseHas('supplies', ['id' => $supply->id, 'yield_per_container' => '12.50']);

    $this->actingAs($propietario)->delete(route('supplies.destroy', $supply))->assertForbidden();
    $this->assertNotSoftDeleted('supplies', ['id' => $supply->id]);

    $this->actingAs($admin)->delete(route('supplies.destroy', $supply))->assertRedirect(route('supplies.index'));
    $this->assertSoftDeleted('supplies', ['id' => $supply->id]);
});

it('registers purchases atomically increasing decimal stock and writing the kardex', function () {
    $admin = User::factory()->administrador()->create();
    $supply = Supply::factory()->create([
        'name' => 'Base Batido',
        'yield_per_container' => '20.50',
        'stock_portions' => '3.25',
        'min_stock_portions' => '10.00',
    ]);

    $this->actingAs($admin)->post(route('purchases.store'), [
        'supply_id' => $supply->id,
        'quantity_containers' => 2,
        'unit_cost_bs' => '150.50',
        'purchased_at' => '2026-12-16',
        'reference' => 'FACT-001',
    ])->assertRedirect(route('purchases.index'));

    $purchase = Purchase::query()->firstOrFail();
    $movement = InventoryMovement::query()->firstOrFail();
    $supply->refresh();

    expect($purchase->supply_id)->toBe($supply->id);
    expect($purchase->user_id)->toBe($admin->id);
    expect($purchase->quantity_containers)->toBe(2);
    expect((float) $purchase->unit_cost_bs)->toBe(150.5);
    expect((float) $purchase->total_cost_bs)->toBe(301.0);
    expect($purchase->purchased_at->toDateString())->toBe('2026-12-16');
    expect($purchase->reference)->toBe('FACT-001');

    expect((float) $supply->stock_portions)->toBe(44.25);

    expect($movement->supply_id)->toBe($supply->id);
    expect($movement->user_id)->toBe($admin->id);
    expect($movement->movement_type)->toBe(InventoryMovementType::Compra);
    expect((float) $movement->quantity_portions)->toBe(41.0);
    expect((float) $movement->balance_after_portions)->toBe(44.25);
    expect($movement->reference)->toBe('FACT-001');

    $this->actingAs($admin)->get(route('kardex.index'))->assertOk();
});

it('hides purchase costs and kardex from assistants and forbids deleting purchases', function () {
    $asistente = User::factory()->asistente()->create();
    $propietario = User::factory()->propietario()->create();
    $supply = Supply::factory()->create();
    $purchase = Purchase::factory()->create(['supply_id' => $supply->id, 'user_id' => $propietario->id]);

    $this->actingAs($asistente)->get(route('purchases.index'))->assertForbidden();
    $this->actingAs($asistente)->get(route('purchases.create'))->assertForbidden();
    $this->actingAs($asistente)->get(route('kardex.index'))->assertForbidden();
    $this->actingAs($asistente)->post(route('purchases.store'), [
        'supply_id' => $supply->id,
        'quantity_containers' => 1,
        'unit_cost_bs' => '10.00',
    ])->assertForbidden();

    $this->actingAs($propietario)->get(route('purchases.index'))->assertOk();
    $this->actingAs($propietario)->get(route('kardex.index'))->assertOk();

    expect(Gate::forUser($propietario)->allows('delete', $purchase))->toBeFalse();
    expect(Route::has('purchases.destroy'))->toBeFalse();
});

it('validates supplies, purchases and recipes', function () {
    $admin = User::factory()->administrador()->create();
    $existing = Supply::factory()->create(['name' => 'Insumo Existente']);
    $inactive = Supply::factory()->create(['name' => 'Insumo Inactivo', 'is_active' => false]);
    $product = Product::factory()->create();
    $supply = Supply::factory()->create(['name' => 'Insumo Receta']);

    $this->actingAs($admin)
        ->from(route('supplies.create'))
        ->post(route('supplies.store'), [
            'name' => $existing->name,
            'yield_per_container' => '10.00',
            'min_stock_portions' => '1.00',
        ])
        ->assertRedirect(route('supplies.create'))
        ->assertSessionHasErrors('name');

    $this->actingAs($admin)
        ->from(route('supplies.create'))
        ->post(route('supplies.store'), [
            'name' => 'Yield Invalido',
            'yield_per_container' => '0',
            'min_stock_portions' => '1.00',
        ])
        ->assertRedirect(route('supplies.create'))
        ->assertSessionHasErrors('yield_per_container');

    $this->actingAs($admin)
        ->from(route('purchases.create'))
        ->post(route('purchases.store'), [
            'supply_id' => $inactive->id,
            'quantity_containers' => 1,
            'unit_cost_bs' => '10.00',
        ])
        ->assertRedirect(route('purchases.create'))
        ->assertSessionHasErrors('supply_id');

    $this->actingAs($admin)->post(route('products.usages.store', $product), [
        'supply_id' => $supply->id,
        'quantity_portions' => '1.00',
        'is_active' => true,
    ])->assertRedirect(route('products.usages.index', $product));

    $this->actingAs($admin)
        ->from(route('products.usages.create', $product))
        ->post(route('products.usages.store', $product), [
            'supply_id' => $supply->id,
            'quantity_portions' => '2.00',
            'is_active' => true,
        ])
        ->assertRedirect(route('products.usages.create', $product))
        ->assertSessionHasErrors('supply_id');
});

it('shows low stock alerts on the dashboard', function () {
    $admin = User::factory()->administrador()->create();

    $low = Supply::factory()->create([
        'name' => 'Stock bajo',
        'stock_portions' => '5.00',
        'min_stock_portions' => '5.00',
        'is_active' => true,
    ]);
    Supply::factory()->create([
        'name' => 'Stock normal',
        'stock_portions' => '20.00',
        'min_stock_portions' => '5.00',
        'is_active' => true,
    ]);
    Supply::factory()->create([
        'name' => 'Stock bajo inactivo',
        'stock_portions' => '0.00',
        'min_stock_portions' => '10.00',
        'is_active' => false,
    ]);

    $this->actingAs($admin)->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('low_stock_supplies', 1)
            ->where('low_stock_supplies.0.id', $low->id)
            ->where('low_stock_supplies.0.is_low_stock', true)
            ->where('sales_summary.available', false));
});

it('resolves product and combo recipes without adding sales endpoints', function () {
    $supplyBatido = Supply::factory()->create(['name' => 'Base Batido']);
    $supplyFruta = Supply::factory()->create(['name' => 'Fruta Fresca']);
    $batido = Product::factory()->create(['name' => 'Batido']);
    $wafle = Product::factory()->create(['name' => 'Wafle']);

    ProductUsage::factory()->create([
        'product_id' => $batido->id,
        'supply_id' => $supplyBatido->id,
        'quantity_portions' => '1.00',
    ]);
    ProductUsage::factory()->create([
        'product_id' => $wafle->id,
        'supply_id' => $supplyFruta->id,
        'quantity_portions' => '3.00',
    ]);

    $resolver = app(RecipeResolver::class);

    $productLines = $resolver->forProduct($batido, '2.00');
    expect($productLines)->toHaveCount(1);
    expect($productLines[0])->toBeInstanceOf(ConsumptionLine::class);
    expect($productLines[0]->quantityPortions)->toBe('2.00');
    expect($productLines[0]->estimated)->toBeFalse();

    $combo = Combo::factory()->create(['name' => 'Combo Prueba']);
    $item = $combo->items()->create(['label' => 'Componente', 'quantity' => 2, 'sort_order' => 1]);
    $optionBatido = $item->options()->create(['product_id' => $batido->id]);
    $item->options()->create(['product_id' => $wafle->id]);

    $estimated = $resolver->forCombo($combo);
    $bySupply = collect($estimated)->keyBy('supplyName');

    expect($estimated)->toHaveCount(2);
    expect($bySupply->get('Base Batido')->quantityPortions)->toBe('2.00');
    expect($bySupply->get('Fruta Fresca')->quantityPortions)->toBe('6.00');
    expect($bySupply->get('Fruta Fresca')->estimated)->toBeTrue();

    $selected = $resolver->forCombo($combo, '1.00', [$optionBatido->id]);
    expect($selected)->toHaveCount(1);
    expect($selected[0]->supplyName)->toBe('Base Batido');
    expect($selected[0]->quantityPortions)->toBe('2.00');
    expect($selected[0]->estimated)->toBeFalse();

    expect(Route::has('sales.store'))->toBeFalse();
});

it('seeds the admin and propietario test users with their requested passwords', function () {
    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'admin@Toborochi.local')->firstOrFail();
    $propietario = User::query()->where('email', 'propietario@Toborochi.local')->firstOrFail();

    expect($admin->role)->toBe(UserRole::Administrador);
    expect(Hash::check('admin', (string) $admin->password))->toBeTrue();

    expect($propietario->role)->toBe(UserRole::Propietario);
    expect(Hash::check('propietario', (string) $propietario->password))->toBeTrue();
});
