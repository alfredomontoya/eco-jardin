<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SandraUserSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'sandrita@'.config('auth.login_domain', 'Toborochi.local')],
            [
                'name' => 'Sandra Arandia Hinojosa',
                'role' => UserRole::Propietario,
                'password' => Hash::make('flaquita'),
                'email_verified_at' => now(),
            ],
        );
    }
}
