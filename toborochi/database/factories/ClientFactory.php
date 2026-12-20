<?php

namespace Database\Factories;

use App\Models\Client;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Client>
 */
class ClientFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nombre_completo' => fake()->name(),
            'nick' => fake()->unique()->userName(),
            'ci' => fake()->optional()->numerify('########'),
            'email' => fake()->optional()->safeEmail(),
            'telefono' => fake()->optional()->numerify('7#######'),
            'direccion' => fake()->optional()->address(),
            'points_balance' => 0,
        ];
    }

    public function withoutCi(): static
    {
        return $this->state(fn (array $attributes) => ['ci' => null]);
    }
}
