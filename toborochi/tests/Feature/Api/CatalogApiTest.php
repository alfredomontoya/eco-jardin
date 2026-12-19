<?php

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Supply;
use App\Models\User;

function productPayload(array $overrides = []): array
{
    return array_merge([
        'name' => 'Batido Nutricional',
        'slug' => 'batido-nutricional',
        'description' => 'Malteada nutricional baja en calorías.',
        'price_bs' => 30,
        'points_multiplier' => '1.00',
        'visible_en_web' => true,
        'is_promo' => false,
        'is_featured' => true,
        'is_active' => true,
    ], $overrides);
}

it('returns a paginated and searchable product catalog to every authenticated role', function () {
    Product::factory()->create(['name' => 'Batido Nutricional', 'slug' => 'batido-nutricional']);
    Product::factory()->create(['name' => 'CR7 Drive', 'slug' => 'cr7-drive']);

    $this->actingAs(User::factory()->asistente()->create(), 'sanctum')
        ->getJson('/api/v1/products?q=batido')
        ->assertOk()
        ->assertJsonPath('data.0.name', 'Batido Nutricional')
        ->assertJsonPath('meta.pagination.total', 1)
        ->assertJsonPath('meta.pagination.per_page', 15);
});

it('lets asistente create and update products with inline flavors', function () {
    $asistente = User::factory()->asistente()->create();

    $created = $this->actingAs($asistente, 'sanctum')
        ->postJson('/api/v1/products', productPayload([
            'name' => 'Té Chupapanza',
            'slug' => 'te-chupapanza',
            'variants' => [
                ['name' => 'Tradicional', 'visible_en_web' => true, 'is_active' => true],
                ['name' => 'Mandarina', 'visible_en_web' => false, 'is_active' => true],
            ],
        ]))
        ->assertCreated()
        ->assertJsonPath('data.name', 'Té Chupapanza')
        ->assertJsonPath('data.variants.0.name', 'Tradicional')
        ->assertJsonCount(2, 'data.variants');

    $productId = $created->json('data.id');
    $variantId = $created->json('data.variants.0.id');
    $removedVariantId = $created->json('data.variants.1.id');

    $this->actingAs(User::factory()->administrador()->create(), 'sanctum')
        ->deleteJson("/api/v1/variants/{$removedVariantId}")
        ->assertOk();

    $this->actingAs($asistente, 'sanctum')
        ->patchJson("/api/v1/products/{$productId}", productPayload([
            'name' => 'Té Chupapanza Edición',
            'slug' => 'te-chupapanza',
            'price_bs' => 25,
            'points_multiplier' => '0.50',
            'variants' => [
                ['id' => $variantId, 'name' => 'Tradicional', 'visible_en_web' => true, 'is_active' => false],
            ],
        ]))
        ->assertOk()
        ->assertJsonPath('data.price_bs', '25.00')
        ->assertJsonCount(1, 'data.variants')
        ->assertJsonPath('data.variants.0.is_active', false);
});

it('rejects duplicate flavors and flavors owned by another product', function () {
    $asistente = User::factory()->asistente()->create();
    $otherProduct = Product::factory()->create();
    $foreignVariant = ProductVariant::factory()->create(['product_id' => $otherProduct->id]);

    $this->actingAs($asistente, 'sanctum')
        ->postJson('/api/v1/products', productPayload([
            'name' => 'Sabores duplicados',
            'slug' => 'sabores-duplicados',
            'variants' => [
                ['name' => 'Vainilla', 'visible_en_web' => true, 'is_active' => true],
                ['name' => 'vainilla', 'visible_en_web' => true, 'is_active' => true],
            ],
        ]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('variants.1.name');

    $this->actingAs($asistente, 'sanctum')
        ->postJson('/api/v1/products', productPayload([
            'name' => 'Sabor ajeno',
            'slug' => 'sabor-ajeno',
            'variants' => [
                ['id' => $foreignVariant->id, 'name' => 'Chocolate', 'visible_en_web' => true, 'is_active' => true],
            ],
        ]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('variants.0.id');
});

it('allows only admin to archive and restore catalog products', function () {
    $product = Product::factory()->create();
    $variant = ProductVariant::factory()->create(['product_id' => $product->id]);
    $propietario = User::factory()->propietario()->create();
    $admin = User::factory()->administrador()->create();

    $this->actingAs($propietario, 'sanctum')
        ->deleteJson("/api/v1/products/{$product->id}")
        ->assertForbidden();

    $this->actingAs($propietario, 'sanctum')
        ->deleteJson("/api/v1/variants/{$variant->id}")
        ->assertForbidden();

    $this->actingAs($admin, 'sanctum')
        ->deleteJson("/api/v1/products/{$product->id}")
        ->assertOk();

    $this->assertSoftDeleted('products', ['id' => $product->id]);

    $this->actingAs($admin, 'sanctum')
        ->getJson('/api/v1/products?status=trashed')
        ->assertOk()
        ->assertJsonPath('data.0.id', $product->id)
        ->assertJsonPath('meta.pagination.total', 1);

    $this->actingAs($propietario, 'sanctum')
        ->postJson("/api/v1/products/{$product->id}/restore")
        ->assertForbidden();

    $this->actingAs($admin, 'sanctum')
        ->postJson("/api/v1/products/{$product->id}/restore")
        ->assertOk()
        ->assertJsonPath('data.id', $product->id)
        ->assertJsonPath('data.deleted_at', null);

    $this->assertNotSoftDeleted('products', ['id' => $product->id]);
});

it('restricts supply management to admin and propietario and reports low stock', function () {
    $payload = [
        'name' => 'Batido Vainilla (envase)',
        'slug' => 'batido-vainilla-envase',
        'description' => 'Envase cerrado de 20 porciones.',
        'yield_per_container' => 20,
        'min_stock_portions' => 10,
        'is_active' => true,
    ];

    $this->actingAs(User::factory()->asistente()->create(), 'sanctum')
        ->postJson('/api/v1/supplies', $payload)
        ->assertForbidden();

    $this->actingAs(User::factory()->propietario()->create(), 'sanctum')
        ->postJson('/api/v1/supplies', $payload)
        ->assertCreated()
        ->assertJsonPath('data.stock_portions', '0.00')
        ->assertJsonPath('data.is_low_stock', true);

    $supply = Supply::query()->firstOrFail();

    $this->actingAs(User::factory()->propietario()->create(), 'sanctum')
        ->patchJson("/api/v1/supplies/{$supply->id}", [
            ...$payload,
            'min_stock_portions' => 1,
        ])
        ->assertOk()
        ->assertJsonPath('data.min_stock_portions', '1.00');
});

it('lets asistente build combos and validates that options match their product', function () {
    $asistente = User::factory()->asistente()->create();
    $product = Product::factory()->create();
    $otherProduct = Product::factory()->create();
    $foreignVariant = ProductVariant::factory()->create(['product_id' => $otherProduct->id]);

    $combo = [
        'name' => 'Combo Batido + Chupapanza + Wafle',
        'slug' => 'combo-batido-chupapanza-wafle',
        'description' => 'Combo promocional configurable.',
        'price_bs' => 100,
        'points_multiplier' => '1.00',
        'visible_en_web' => true,
        'is_promo' => true,
        'is_featured' => true,
        'is_active' => true,
        'items' => [
            [
                'label' => 'Batido a elección',
                'quantity' => 1,
                'sort_order' => 0,
                'options' => [
                    ['product_id' => $product->id, 'product_variant_id' => null],
                ],
            ],
        ],
    ];

    $created = $this->actingAs($asistente, 'sanctum')
        ->postJson('/api/v1/combos', $combo)
        ->assertCreated()
        ->assertJsonCount(1, 'data.items')
        ->assertJsonPath('data.items.0.options.0.product_name', $product->name);

    $this->actingAs($asistente, 'sanctum')
        ->patchJson("/api/v1/combos/{$created->json('data.id')}", [
            ...$combo,
            'items' => [
                [
                    'label' => 'Batido con sabor ajeno',
                    'quantity' => 1,
                    'options' => [
                        ['product_id' => $product->id, 'product_variant_id' => $foreignVariant->id],
                    ],
                ],
            ],
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('items.0.options.0.product_variant_id');

    $this->assertDatabaseCount('combo_items', 1);
});

it('exposes catalog permissions according to the authenticated role', function () {
    $this->actingAs(User::factory()->asistente()->create(), 'sanctum')
        ->getJson('/api/v1/auth/me')
        ->assertOk()
        ->assertJsonPath('data.permissions.viewCatalog', true)
        ->assertJsonPath('data.permissions.manageProducts', true)
        ->assertJsonPath('data.permissions.manageCombos', true)
        ->assertJsonPath('data.permissions.manageSupplies', false)
        ->assertJsonPath('data.permissions.deleteCatalog', false)
        ->assertJsonPath('data.permissions.restoreCatalog', false);

    $this->actingAs(User::factory()->administrador()->create(), 'sanctum')
        ->getJson('/api/v1/auth/me')
        ->assertOk()
        ->assertJsonPath('data.permissions.manageSupplies', true)
        ->assertJsonPath('data.permissions.deleteCatalog', true)
        ->assertJsonPath('data.permissions.restoreCatalog', true);
});

it('requires authentication for catalog endpoints', function () {
    $this->getJson('/api/v1/products')->assertUnauthorized();
    $this->getJson('/api/v1/supplies')->assertUnauthorized();
    $this->getJson('/api/v1/combos')->assertUnauthorized();
});
