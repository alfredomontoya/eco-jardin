<?php

namespace Database\Seeders;

use App\Enums\PointsMultiplier;
use App\Enums\ProductCategory;
use App\Enums\UserRole;
use App\Models\AppSetting;
use App\Models\Client;
use App\Models\Combo;
use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@Toborochi.local'],
            [
                'name' => 'Administrador Toborochi',
                'role' => UserRole::Administrador,
                'password' => Hash::make('admin'),
                'email_verified_at' => now(),
            ],
        );

        User::query()->updateOrCreate(
            ['email' => 'propietario@Toborochi.local'],
            [
                'name' => 'Propietario Toborochi',
                'role' => UserRole::Propietario,
                'password' => Hash::make('propietario'),
                'email_verified_at' => now(),
            ],
        );

        AppSetting::query()->updateOrCreate(
            ['key' => AppSetting::TAKEAWAY_FEE],
            ['value' => '0.00'],
        );

        $this->call(SandraUserSeeder::class);

        Client::factory()->count(30)->create();
        $this->seedCatalog();
    }

    private function seedCatalog(): void
    {
        $batidos = [
            $this->upsertFlavorProduct('Batido Nutricional Banana', 30.00, 'Malteada nutricional sabor banana, baja en calorías y rica en proteínas, vitaminas, minerales y fibra.', '#F4D03F', ProductCategory::Batido),
            $this->upsertFlavorProduct('Batido Nutricional Frutilla', 30.00, 'Malteada nutricional sabor frutilla, baja en calorías y rica en proteínas, vitaminas, minerales y fibra.', '#E85D75', ProductCategory::Batido),
            $this->upsertFlavorProduct('Batido Nutricional Chocolate', 30.00, 'Malteada nutricional sabor chocolate, baja en calorías y rica en proteínas, vitaminas, minerales y fibra.', '#7B4A2E', ProductCategory::Batido),
            $this->upsertFlavorProduct('Batido Nutricional Clásico', 30.00, 'Malteada nutricional sabor clásico, baja en calorías y rica en proteínas, vitaminas, minerales y fibra.', '#D8C3A5', ProductCategory::Batido),
        ];

        $tes = [
            $this->upsertFlavorProduct('Té Chupapanza Tradicional', 20.00, 'Bebida termogénica y digestiva tradicional a base de té concentrado de hierbas, aloe y fibra activa.', '#7A9E5A', ProductCategory::Te),
            $this->upsertFlavorProduct('Té Chupapanza Mandarina', 20.00, 'Bebida termogénica y digestiva sabor mandarina a base de té concentrado de hierbas, aloe y fibra activa.', '#F39C12', ProductCategory::Te),
            $this->upsertFlavorProduct('Té Chupapanza Limón', 20.00, 'Bebida termogénica y digestiva sabor limón a base de té concentrado de hierbas, aloe y fibra activa.', '#C7D66D', ProductCategory::Te),
            $this->upsertFlavorProduct('Té Chupapanza Naranja', 20.00, 'Bebida termogénica y digestiva sabor naranja a base de té concentrado de hierbas, aloe y fibra activa.', '#F28C28', ProductCategory::Te),
        ];

        $wafleSimple = $this->upsertProduct('Wafle Proteínico Simple', 70.00, 'Wafle horneado alto en proteína preparado con batido nutricional y proteína personalizada.', true, false, ProductCategory::Wafle);
        $wafleFrutado = $this->upsertProduct('Wafle Proteínico Frutado', 70.00, 'Wafle proteínico artesanal acompañado con toppings de fruta fresca.', true, false, ProductCategory::Wafle);
        $barras = $this->upsertProduct('Barras Energéticas', 60.00, 'Snack proteico y energético en presentación individual/paquete.', true, false, ProductCategory::Otro);
        $cr7 = $this->upsertProduct('CR7 Drive', 50.00, 'Bebida hidratante deportiva isotónica con electrolitos y carbohidratos de rápida absorción.', true, false, ProductCategory::Otro);

        $this->deactivateLegacyFlavorProducts();
        $this->seedSuppliesAndUsages($batidos, $tes, $wafleSimple, $wafleFrutado, $barras, $cr7);
        $this->seedCombo($batidos, $tes, $wafleSimple, $wafleFrutado);
    }

    /**
     * @param  list<Product>  $batidos
     * @param  list<Product>  $tes
     */
    private function seedSuppliesAndUsages(array $batidos, array $tes, Product $wafleSimple, Product $wafleFrutado, Product $barras, Product $cr7): void
    {
        $definitions = [
            ['slug' => 'envase-batido-banana', 'name' => 'Envase Batido Banana', 'yield' => 20, 'stock' => 100, 'min' => 10],
            ['slug' => 'envase-batido-frutilla', 'name' => 'Envase Batido Frutilla', 'yield' => 20, 'stock' => 100, 'min' => 10],
            ['slug' => 'envase-batido-chocolate', 'name' => 'Envase Batido Chocolate', 'yield' => 20, 'stock' => 100, 'min' => 10],
            ['slug' => 'envase-batido-clasico', 'name' => 'Envase Batido Clásico', 'yield' => 20, 'stock' => 100, 'min' => 10],
            ['slug' => 'envase-te-tradicional', 'name' => 'Envase Té Tradicional', 'yield' => 20, 'stock' => 100, 'min' => 10],
            ['slug' => 'envase-te-mandarina', 'name' => 'Envase Té Mandarina', 'yield' => 20, 'stock' => 100, 'min' => 10],
            ['slug' => 'envase-te-limon', 'name' => 'Envase Té Limón', 'yield' => 20, 'stock' => 100, 'min' => 10],
            ['slug' => 'envase-te-naranja', 'name' => 'Envase Té Naranja', 'yield' => 20, 'stock' => 100, 'min' => 10],
            ['slug' => 'wafles-proteicos', 'name' => 'Wafles proteicos', 'yield' => 20, 'stock' => 40, 'min' => 8],
            ['slug' => 'barras-energeticas', 'name' => 'Barras energéticas', 'yield' => 12, 'stock' => 24, 'min' => 6],
            ['slug' => 'envase-cr7-drive', 'name' => 'Envase de CR7 Drive', 'yield' => 20, 'stock' => 60, 'min' => 8],
        ];

        $supplies = [];
        foreach ($definitions as $definition) {
            $supplies[$definition['slug']] = Supply::query()->updateOrCreate(
                ['slug' => $definition['slug']],
                [
                    'name' => $definition['name'],
                    'description' => "Rendimiento: {$definition['yield']} porciones por envase.",
                    'yield_per_container' => $definition['yield'],
                    'stock_portions' => $definition['stock'],
                    'min_stock_portions' => $definition['min'],
                    'is_active' => true,
                ],
            );
        }

        $usages = [
            [$batidos[0], $supplies['envase-batido-banana']],
            [$batidos[1], $supplies['envase-batido-frutilla']],
            [$batidos[2], $supplies['envase-batido-chocolate']],
            [$batidos[3], $supplies['envase-batido-clasico']],
            [$tes[0], $supplies['envase-te-tradicional']],
            [$tes[1], $supplies['envase-te-mandarina']],
            [$tes[2], $supplies['envase-te-limon']],
            [$tes[3], $supplies['envase-te-naranja']],
            [$wafleSimple, $supplies['wafles-proteicos']],
            [$wafleFrutado, $supplies['wafles-proteicos']],
            [$barras, $supplies['barras-energeticas']],
            [$cr7, $supplies['envase-cr7-drive']],
        ];

        foreach ($usages as [$product, $supply]) {
            ProductUsage::query()->where('product_id', $product->id)->where('supply_id', '!=', $supply->id)->delete();

            ProductUsage::query()->updateOrCreate(
                ['product_id' => $product->id, 'supply_id' => $supply->id],
                ['quantity_portions' => 1, 'is_active' => true],
            );
        }
    }

    /**
     * @param  list<Product>  $batidos
     * @param  list<Product>  $tes
     */
    private function seedCombo(array $batidos, array $tes, Product $wafleSimple, Product $wafleFrutado): void
    {
        $combo = Combo::query()->updateOrCreate(
            ['slug' => 'combo-batido-chupapanza-wafle'],
            [
                'name' => 'Combo Batido + Chupapanza + Wafle',
                'description' => 'Combo promocional configurable que agrupa un batido, un té chupapanza y un wafle proteínico a elección.',
                'price_bs' => 100.00,
                'visible_en_web' => true,
                'is_promo' => true,
                'is_featured' => true,
                'points_multiplier' => PointsMultiplier::One->value,
                'is_active' => true,
            ]
        );

        $combo->items()->delete();

        $batidoItem = $combo->items()->create(['label' => 'Batido', 'quantity' => 1, 'sort_order' => 1]);
        foreach ($batidos as $batido) {
            $batidoItem->options()->create(['product_id' => $batido->id, 'product_variant_id' => null]);
        }

        $teItem = $combo->items()->create(['label' => 'Té Chupapanza', 'quantity' => 1, 'sort_order' => 2]);
        foreach ($tes as $te) {
            $teItem->options()->create(['product_id' => $te->id, 'product_variant_id' => null]);
        }

        $wafleItem = $combo->items()->create(['label' => 'Wafle proteínico (a elección)', 'quantity' => 1, 'sort_order' => 3]);
        $wafleItem->options()->create(['product_id' => $wafleSimple->id, 'product_variant_id' => null]);
        $wafleItem->options()->create(['product_id' => $wafleFrutado->id, 'product_variant_id' => null]);
    }

    private function upsertFlavorProduct(string $name, float $priceBs, string $description, string $color, ProductCategory $category): Product
    {
        return Product::query()->updateOrCreate(
            ['slug' => Str::slug($name)],
            [
                'name' => $name,
                'description' => $description,
                'flavor_color' => $color,
                'category' => $category->value,
                'price_bs' => $priceBs,
                'visible_en_web' => true,
                'is_promo' => false,
                'is_featured' => true,
                'points_multiplier' => PointsMultiplier::One->value,
                'max_flavors_per_unit' => 1,
                'is_active' => true,
            ]
        );
    }

    private function upsertProduct(string $name, float $priceBs, string $description, bool $visible, bool $featured, ProductCategory $category): Product
    {
        return Product::query()->updateOrCreate(
            ['slug' => Str::slug($name)],
            [
                'name' => $name,
                'description' => $description,
                'flavor_color' => null,
                'category' => $category->value,
                'price_bs' => $priceBs,
                'visible_en_web' => $visible,
                'is_promo' => false,
                'is_featured' => $featured,
                'points_multiplier' => PointsMultiplier::One->value,
                'max_flavors_per_unit' => 1,
                'is_active' => true,
            ]
        );
    }

    private function deactivateLegacyFlavorProducts(): void
    {
        Product::query()
            ->whereIn('slug', ['batido-nutricional', 'te-chupapanza'])
            ->update([
                'is_active' => false,
                'visible_en_web' => false,
                'is_featured' => false,
            ]);
    }
}
