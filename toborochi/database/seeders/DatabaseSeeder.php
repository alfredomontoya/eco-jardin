<?php

namespace Database\Seeders;

use App\Enums\PointsMultiplier;
use App\Enums\UserRole;
use App\Models\Client;
use App\Models\Combo;
use App\Models\Product;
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

        Client::factory()->count(30)->create();
        $this->seedCatalog();
    }

    private function seedCatalog(): void
    {
        $batido = $this->upsertProduct('Batido Nutricional', 30.00, 'Malteada nutricional baja en calorías rica en proteínas, vitaminas, minerales y fibra.', true, true);
        foreach (['Vainilla', 'Chocolate', 'Banana'] as $flavor) {
            $batido->variants()->updateOrCreate(['name' => $flavor], ['visible_en_web' => true, 'is_active' => true]);
        }

        $te = $this->upsertProduct('Té Chupapanza', 20.00, 'Bebida termogénica y digestiva a base de té concentrado de hierbas, aloe y fibra activa.', true, true);
        foreach (['Tradicional', 'Mandarina', 'Limón', 'Naranja'] as $flavor) {
            $te->variants()->updateOrCreate(['name' => $flavor], ['visible_en_web' => true, 'is_active' => true]);
        }

        $wafleSimple = $this->upsertProduct('Wafle Proteínico Simple', 70.00, 'Wafle horneado alto en proteína preparado con batido nutricional y proteína personalizada.', true, false);
        $wafleFrutado = $this->upsertProduct('Wafle Proteínico Frutado', 70.00, 'Wafle proteínico artesanal acompañado con toppings de fruta fresca.', true, false);
        $this->upsertProduct('Barras Energéticas', 60.00, 'Snack proteico y energético en presentación individual/paquete.', true, false);
        $this->upsertProduct('CR7 Drive', 50.00, 'Bebida hidratante deportiva isotónica con electrolitos y carbohidratos de rápida absorción.', true, false);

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
        $batidoItem->options()->create(['product_id' => $batido->id, 'product_variant_id' => null]);

        $teItem = $combo->items()->create(['label' => 'Té Chupapanza', 'quantity' => 1, 'sort_order' => 2]);
        $teItem->options()->create(['product_id' => $te->id, 'product_variant_id' => null]);

        $wafleItem = $combo->items()->create(['label' => 'Wafle proteínico (a elección)', 'quantity' => 1, 'sort_order' => 3]);
        $wafleItem->options()->create(['product_id' => $wafleSimple->id, 'product_variant_id' => null]);
        $wafleItem->options()->create(['product_id' => $wafleFrutado->id, 'product_variant_id' => null]);
    }

    private function upsertProduct(string $name, float $priceBs, string $description, bool $visible, bool $featured): Product
    {
        return Product::query()->updateOrCreate(
            ['slug' => Str::slug($name)],
            [
                'name' => $name,
                'description' => $description,
                'price_bs' => $priceBs,
                'visible_en_web' => $visible,
                'is_promo' => false,
                'is_featured' => $featured,
                'points_multiplier' => PointsMultiplier::One->value,
                'is_active' => true,
            ]
        );
    }
}
