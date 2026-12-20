<?php

namespace Database\Factories;

use App\Enums\SaleStatus;
use App\Models\Client;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Sale>
 */
class SaleFactory extends Factory
{
    public function definition(): array
    {
        return [
            'code' => 'VEN-'.Str::upper(Str::random(8)),
            'client_id' => Client::factory(),
            'user_id' => User::factory(),
            'status' => SaleStatus::Pendiente,
            'is_takeaway' => false,
            'takeaway_fee_bs' => 0,
            'subtotal_bs' => 0,
            'total_bs' => 0,
            'points_earned' => 0,
        ];
    }
}
