<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

test('login screen can be rendered', function () {
    $response = $this->get('/login');

    $response->assertStatus(200);
});

test('users can authenticate using the login screen', function () {
    $user = User::factory()->create();

    $response = $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('users can authenticate using a bare local username', function () {
    $user = User::factory()->create([
        'email' => 'admin@Toborochi.local',
        'password' => Hash::make('admin'),
    ]);

    $response = $this->post('/login', [
        'email' => 'admin',
        'password' => 'admin',
    ]);

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('propietario can authenticate using a bare local username', function () {
    $user = User::factory()->create([
        'email' => 'propietario@Toborochi.local',
        'password' => Hash::make('propietario'),
    ]);

    $this->post('/login', [
        'email' => 'propietario',
        'password' => 'propietario',
    ])->assertRedirect(route('dashboard', absolute: false));

    $this->assertAuthenticatedAs($user);
});

test('users can not authenticate with invalid password', function () {
    $user = User::factory()->create();

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('users can logout', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/logout');

    $this->assertGuest();
    $response->assertRedirect('/');
});
