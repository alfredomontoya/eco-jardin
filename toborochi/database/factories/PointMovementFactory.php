<?php

namespace Database\Factories;

use App\Enums\PointMovementType;
use App\Models\Client;
use App\Models\PointMovement;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PointMovement>
 */
class PointMovementFactory extends Factory
{
    public function definition(): array
    {
        return [
            'client_id' => Client::factory(),
            'sale_id' => Sale::factory(),
            'user_id' => User::factory(),
            'movement_type' => PointMovementType::Acumulacion,
            'points' => 10,
            'balance_after_points' => 10,
            'reference' => 'VEN-000001',
            'happened_at' => now(),
        ];
    }
}
