<?php

namespace Database\Factories;

use App\Enums\InventoryMovementType;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\InventoryMovement>
 */
class InventoryMovementFactory extends Factory
{
    public function definition(): array
    {
        return [
            'supply_id' => Supply::factory(),
            'user_id' => User::factory(),
            'movement_type' => InventoryMovementType::Compra,
            'quantity_portions' => 20.00,
            'balance_after_portions' => 100.00,
            'reference' => 'Compra de prueba',
            'happened_at' => now(),
        ];
    }
}
