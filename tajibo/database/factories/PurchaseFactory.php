<?php

namespace Database\Factories;

use App\Models\Supply;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Purchase>
 */
class PurchaseFactory extends Factory
{
    public function definition(): array
    {
        $quantity = fake()->numberBetween(1, 5);
        $unitCost = fake()->randomFloat(2, 10, 200);

        return [
            'supply_id' => Supply::factory(),
            'user_id' => User::factory(),
            'quantity_containers' => $quantity,
            'unit_cost_bs' => $unitCost,
            'total_cost_bs' => round($quantity * $unitCost, 2),
            'purchased_at' => fake()->date(),
            'reference' => strtoupper(fake()->unique()->bothify('FACT-###?')),
        ];
    }
}
