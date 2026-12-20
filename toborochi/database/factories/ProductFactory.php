<?php

namespace Database\Factories;

use App\Enums\PointsMultiplier;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'name' => ucfirst($name),
            'slug' => Str::slug($name).'-'.fake()->unique()->numerify('###'),
            'description' => fake()->sentence(),
            'flavor_color' => null,
            'category' => \App\Enums\ProductCategory::Otro->value,
            'price_bs' => fake()->randomFloat(2, 10, 100),
            'visible_en_web' => true,
            'is_promo' => false,
            'is_featured' => false,
            'points_multiplier' => PointsMultiplier::One->value,
            'max_flavors_per_unit' => 1,
            'is_active' => true,
        ];
    }
}
