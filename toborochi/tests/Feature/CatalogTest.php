<?php

use App\Models\Combo;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;

it('allows all internal roles to manage catalog but only admin can delete products', function () {
    $admin = User::factory()->administrador()->create();
    $propietario = User::factory()->propietario()->create();
    $asistente = User::factory()->asistente()->create();
    $product = Product::factory()->create(['name' => 'Producto Base']);

    $this->actingAs($admin)->get(route('products.index'))->assertOk();
    $this->actingAs($propietario)->get(route('products.index'))->assertOk();
    $this->actingAs($asistente)->get(route('products.index'))->assertOk();

    $this->actingAs($asistente)->post(route('products.store'), [
        'name' => 'Producto Nuevo',
        'description' => 'Descripcion',
        'price_bs' => '25.50',
        'visible_en_web' => true,
        'is_promo' => false,
        'is_featured' => false,
        'points_multiplier' => '0.50',
        'is_active' => true,
    ])->assertRedirect(route('products.index'));
    $this->assertDatabaseHas('products', ['name' => 'Producto Nuevo', 'points_multiplier' => '0.50']);

    $this->actingAs($propietario)->patch(route('products.update', $product), [
        'name' => 'Producto Actualizado',
        'description' => null,
        'price_bs' => '30.00',
        'visible_en_web' => true,
        'is_promo' => false,
        'is_featured' => false,
        'points_multiplier' => '1.00',
        'is_active' => true,
    ])->assertRedirect(route('products.index'));
    $this->assertDatabaseHas('products', ['id' => $product->id, 'name' => 'Producto Actualizado']);

    $this->actingAs($propietario)->delete(route('products.destroy', $product))->assertForbidden();
    $this->assertNotSoftDeleted('products', ['id' => $product->id]);

    $this->actingAs($admin)->delete(route('products.destroy', $product))->assertRedirect(route('products.index'));
    $this->assertSoftDeleted('products', ['id' => $product->id]);
});

it('validates points multiplier values on products and combos', function () {
    $admin = User::factory()->administrador()->create();

    $this->actingAs($admin)
        ->from(route('products.create'))
        ->post(route('products.store'), [
            'name' => 'Producto Invalido',
            'price_bs' => '10.00',
            'points_multiplier' => '2.00',
        ])
        ->assertRedirect(route('products.create'))
        ->assertSessionHasErrors('points_multiplier');

    $product = Product::factory()->create();
    $this->actingAs($admin)
        ->from(route('combos.create'))
        ->post(route('combos.store'), [
            'name' => 'Combo Invalido',
            'price_bs' => '10.00',
            'points_multiplier' => '0.75',
            'items' => [[
                'label' => 'Principal',
                'quantity' => 1,
                'options' => [['product_id' => $product->id, 'product_variant_id' => null]],
            ]],
        ])
        ->assertRedirect(route('combos.create'))
        ->assertSessionHasErrors('points_multiplier');
});

it('enforces unique variant names per product and admin-only variant delete', function () {
    $admin = User::factory()->administrador()->create();
    $propietario = User::factory()->propietario()->create();
    $product = Product::factory()->create();
    ProductVariant::factory()->create(['product_id' => $product->id, 'name' => 'Vainilla']);

    $this->actingAs($propietario)
        ->post(route('products.variants.store', $product), ['name' => 'Vainilla'])
        ->assertSessionHasErrors('name');

    $variant = ProductVariant::factory()->create(['product_id' => $product->id, 'name' => 'Chocolate']);

    $this->actingAs($propietario)
        ->delete(route('products.variants.destroy', ['product' => $product->id, 'variant' => $variant->id]))
        ->assertForbidden();
    $this->assertNotSoftDeleted('product_variants', ['id' => $variant->id]);

    $this->actingAs($admin)
        ->delete(route('products.variants.destroy', ['product' => $product->id, 'variant' => $variant->id]))
        ->assertRedirect(route('products.edit', $product));
    $this->assertSoftDeleted('product_variants', ['id' => $variant->id]);
});

it('creates a configurable combo and rejects variants that do not belong to the option product', function () {
    $admin = User::factory()->administrador()->create();
    $batido = Product::factory()->create(['name' => 'Batido']);
    $vainilla = ProductVariant::factory()->create(['product_id' => $batido->id, 'name' => 'Vainilla']);
    $otroProducto = Product::factory()->create();
    $varianteAjena = ProductVariant::factory()->create(['product_id' => $otroProducto->id, 'name' => 'Ajena']);

    $this->actingAs($admin)->post(route('combos.store'), [
        'name' => 'Combo de prueba',
        'description' => 'Batido + otro',
        'price_bs' => '100.00',
        'visible_en_web' => true,
        'is_promo' => true,
        'is_featured' => false,
        'points_multiplier' => '1.00',
        'is_active' => true,
        'items' => [[
            'label' => 'Batido',
            'quantity' => 1,
            'sort_order' => 0,
            'options' => [['product_id' => $batido->id, 'product_variant_id' => $vainilla->id]],
        ]],
    ])->assertRedirect(route('combos.index'));

    $this->assertDatabaseHas('combos', ['name' => 'Combo de prueba']);
    $this->assertDatabaseHas('combo_items', ['label' => 'Batido', 'quantity' => 1]);
    $this->assertDatabaseHas('combo_item_options', [
        'product_id' => $batido->id,
        'product_variant_id' => $vainilla->id,
    ]);

    $this->actingAs($admin)
        ->from(route('combos.create'))
        ->post(route('combos.store'), [
            'name' => 'Combo invalido',
            'price_bs' => '100.00',
            'points_multiplier' => '1.00',
            'items' => [[
                'label' => 'Batido',
                'quantity' => 1,
                'options' => [['product_id' => $batido->id, 'product_variant_id' => $varianteAjena->id]],
            ]],
        ])
        ->assertRedirect(route('combos.create'))
        ->assertSessionHasErrors('items.0.options.0.product_variant_id');
});

it('allows propietario to update combos but forbids delete; admin can soft delete', function () {
    $propietario = User::factory()->propietario()->create();
    $admin = User::factory()->administrador()->create();
    $product = Product::factory()->create();
    $combo = Combo::factory()->create(['name' => 'Combo original']);

    $this->actingAs($propietario)->patch(route('combos.update', $combo), [
        'name' => 'Combo actualizado',
        'description' => null,
        'price_bs' => '80.00',
        'visible_en_web' => false,
        'is_promo' => false,
        'is_featured' => false,
        'points_multiplier' => '0.50',
        'is_active' => true,
        'items' => [[
            'label' => 'Item',
            'quantity' => 2,
            'options' => [['product_id' => $product->id, 'product_variant_id' => null]],
        ]],
    ])->assertRedirect(route('combos.index'));
    $this->assertDatabaseHas('combos', ['id' => $combo->id, 'name' => 'Combo actualizado']);

    $this->actingAs($propietario)->delete(route('combos.destroy', $combo))->assertForbidden();
    $this->assertNotSoftDeleted('combos', ['id' => $combo->id]);

    $this->actingAs($admin)->delete(route('combos.destroy', $combo))->assertRedirect(route('combos.index'));
    $this->assertSoftDeleted('combos', ['id' => $combo->id]);
});

it('seeds the base catalog with published products and the configurable combo', function () {
    $this->seed(Database\Seeders\DatabaseSeeder::class);

    $this->assertDatabaseHas('products', ['slug' => 'batido-nutricional-banana', 'category' => 'batido', 'price_bs' => '30.00', 'visible_en_web' => 1]);
    $this->assertDatabaseHas('products', ['slug' => 'batido-nutricional-frutilla', 'category' => 'batido']);
    $this->assertDatabaseHas('products', ['slug' => 'batido-nutricional-chocolate', 'category' => 'batido']);
    $this->assertDatabaseHas('products', ['slug' => 'batido-nutricional-clasico', 'category' => 'batido']);
    $this->assertDatabaseHas('products', ['slug' => 'te-chupapanza-tradicional', 'category' => 'te', 'price_bs' => '20.00', 'visible_en_web' => 1]);
    $this->assertDatabaseHas('products', ['slug' => 'te-chupapanza-mandarina', 'category' => 'te']);
    $this->assertDatabaseHas('products', ['slug' => 'te-chupapanza-limon', 'category' => 'te']);
    $this->assertDatabaseHas('products', ['slug' => 'te-chupapanza-naranja', 'category' => 'te']);
    $this->assertDatabaseHas('products', ['slug' => 'cr7-drive', 'price_bs' => '50.00', 'category' => 'otro']);
    $this->assertDatabaseHas('supplies', ['slug' => 'envase-batido-banana']);
    $this->assertDatabaseHas('supplies', ['slug' => 'envase-te-limon']);
    $this->assertDatabaseHas('combos', ['slug' => 'combo-batido-chupapanza-wafle', 'price_bs' => '100.00']);
    $this->assertDatabaseHas('combo_items', ['label' => 'Té Chupapanza', 'quantity' => 1]);
});