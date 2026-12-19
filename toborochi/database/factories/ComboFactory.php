<?php

namespace Database\Factories;

use App\Enums\PointsMultiplier;
use App\Models\Combo;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Combo>
 */
class ComboFactory extends Factory
{
    public function definition(): array
    {
        $name = 'Combo '.fake()->unique()->words(2, true);

        return [
            'name' => ucfirst($name),
            'slug' => Str::slug($name).'-'.fake()->unique()->numerify('###'),
            'description' => fake()->sentence(),
            'price_bs' => fake()->randomFloat(2, 50, 200),
            'visible_en_web' => true,
            'is_promo' => true,
            'is_featured' => false,
            'points_multiplier' => PointsMultiplier::One->value,
            'is_active' => true,
        ];
    }
}
