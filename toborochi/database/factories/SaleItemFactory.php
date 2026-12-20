<?php

namespace Database\Factories;

use App\Enums\SaleItemType;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SaleItem>
 */
class SaleItemFactory extends Factory
{
    public function definition(): array
    {
        $product = Product::factory()->create();

        return [
            'sale_id' => Sale::factory(),
            'item_type' => SaleItemType::Producto,
            'name_snapshot' => $product->name,
            'product_id' => $product->id,
            'combo_id' => null,
            'quantity' => 1,
            'unit_price_bs' => $product->price_bs,
            'points_multiplier' => $product->points_multiplier,
            'line_total_bs' => $product->price_bs,
            'points_earned' => $product->price_bs,
            'sort_order' => 0,
        ];
    }
}
