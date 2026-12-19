<?php

use App\Models\User;

function frontendHeaders(): array
{
    return [
        'Origin' => 'http://localhost:5173',
        'Referer' => 'http://localhost:5173',
    ];
}

/**
 * @return array<string, string>
 */
function csrfCookiesFrom($response): array
{
    $cookies = [];

    foreach ($response->headers->getCookies() as $cookie) {
        if (in_array($cookie->getName(), ['XSRF-TOKEN', config('session.cookie')], true)) {
            $cookies[$cookie->getName()] = $cookie->getValue();
        }
    }

    return $cookies;
}

it('logs in through the SPA CSRF flow and returns the session contract', function () {
    $user = User::factory()->administrador()->create();

    $csrfResponse = $this->withHeaders(frontendHeaders())
        ->get('/sanctum/csrf-cookie')
        ->assertNoContent();

    $cookies = csrfCookiesFrom($csrfResponse);
    expect($cookies)->toHaveKey('XSRF-TOKEN');

    $response = $this->withHeaders(frontendHeaders())
        ->withUnencryptedCookies($cookies)
        ->withHeader('X-XSRF-TOKEN', urldecode($cookies['XSRF-TOKEN']))
        ->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

    $response->assertOk()
        ->assertJsonPath('data.user.id', $user->id)
        ->assertJsonPath('data.user.role', 'admin')
        ->assertJsonPath('data.user.canDeleteRecords', true)
        ->assertJsonPath('data.permissions.viewClients', true)
        ->assertJsonPath('data.permissions.deleteClients', true);

    $this->assertAuthenticatedAs($user);
});

it('rejects invalid credentials with a validation error', function () {
    $user = User::factory()->propietario()->create();

    $csrfResponse = $this->withHeaders(frontendHeaders())
        ->get('/sanctum/csrf-cookie')
        ->assertNoContent();

    $cookies = csrfCookiesFrom($csrfResponse);

    $this->withHeaders(frontendHeaders())
        ->withUnencryptedCookies($cookies)
        ->withHeader('X-XSRF-TOKEN', urldecode($cookies['XSRF-TOKEN']))
        ->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('email');
});

it('returns the authenticated user and permissions from me', function () {
    $user = User::factory()->propietario()->create();

    $this->actingAs($user, 'sanctum')
        ->getJson('/api/v1/auth/me')
        ->assertOk()
        ->assertJsonPath('data.user.role', 'owner')
        ->assertJsonPath('data.user.canDeleteRecords', false)
        ->assertJsonPath('data.permissions.createClients', true)
        ->assertJsonPath('data.permissions.deleteClients', false)
        ->assertJsonPath('data.permissions.restoreClients', false);
});

it('requires authentication for me', function () {
    $this->getJson('/api/v1/auth/me')->assertUnauthorized();
});
