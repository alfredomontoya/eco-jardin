<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\Supply;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\ProductUsage>
 */
class ProductUsageFactory extends Factory
{
    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'supply_id' => Supply::factory(),
            'quantity_portions' => 1.00,
            'is_active' => true,
        ];
    }
}
