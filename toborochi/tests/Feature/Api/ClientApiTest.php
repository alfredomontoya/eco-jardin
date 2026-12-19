<?php

use App\Models\Client;
use App\Models\User;

it('returns a paginated and searchable client list to every authenticated role', function () {
    Client::factory()->create(['nombre_completo' => 'Camila Villarroel', 'nick' => 'camiv', 'ci' => '7123456']);
    Client::factory()->create(['nombre_completo' => 'Diego Fernandez', 'nick' => 'diegof', 'ci' => '6981234']);

    $asistente = User::factory()->asistente()->create();

    $this->actingAs($asistente, 'sanctum')
        ->getJson('/api/v1/clients?q=camila')
        ->assertOk()
        ->assertJsonPath('data.0.nick', 'camiv')
        ->assertJsonPath('meta.pagination.total', 1)
        ->assertJsonPath('meta.pagination.per_page', 15);
});

it('lets propietario create clients, normalizes empty ci and enforces uniqueness', function () {
    $propietario = User::factory()->propietario()->create();

    $payload = [
        'nombre_completo' => 'Cliente Uno',
        'nick' => 'cliente1',
        'ci' => '',
        'email' => 'uno@example.com',
        'telefono' => null,
        'direccion' => null,
    ];

    $this->actingAs($propietario, 'sanctum')
        ->postJson('/api/v1/clients', $payload)
        ->assertCreated()
        ->assertJsonPath('data.nick', 'cliente1')
        ->assertJsonPath('data.ci', null);

    $this->actingAs($propietario, 'sanctum')
        ->postJson('/api/v1/clients', [...$payload, 'nick' => 'cliente2'])
        ->assertCreated();

    $this->assertDatabaseHas('clients', ['nick' => 'cliente1', 'ci' => null]);
    $this->assertDatabaseHas('clients', ['nick' => 'cliente2', 'ci' => null]);

    $this->actingAs($propietario, 'sanctum')
        ->postJson('/api/v1/clients', ['nombre_completo' => 'Otro', 'nick' => 'cliente3', 'ci' => 'CI-100'])
        ->assertCreated();

    $this->actingAs($propietario, 'sanctum')
        ->postJson('/api/v1/clients', ['nombre_completo' => 'Otro', 'nick' => 'cliente4', 'ci' => 'CI-100'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('ci');
});

it('forbids asistente from creating or updating clients', function () {
    $asistente = User::factory()->asistente()->create();
    $client = Client::factory()->create(['nick' => 'visible', 'ci' => null]);

    $this->actingAs($asistente, 'sanctum')
        ->postJson('/api/v1/clients', [
            'nombre_completo' => 'Nuevo',
            'nick' => 'nuevo',
            'ci' => null,
        ])
        ->assertForbidden();

    $this->actingAs($asistente, 'sanctum')
        ->patchJson("/api/v1/clients/{$client->id}", [
            'nombre_completo' => 'Cambiado',
            'nick' => 'cambiado',
            'ci' => null,
        ])
        ->assertForbidden();
});

it('lets propietario update but not delete clients', function () {
    $propietario = User::factory()->propietario()->create();
    $client = Client::factory()->create(['nick' => 'antes', 'ci' => null]);

    $this->actingAs($propietario, 'sanctum')
        ->patchJson("/api/v1/clients/{$client->id}", [
            'nombre_completo' => 'Nombre Actualizado',
            'nick' => 'despues',
            'ci' => '',
            'email' => 'nuevo@example.com',
        ])
        ->assertOk()
        ->assertJsonPath('data.nick', 'despues')
        ->assertJsonPath('data.ci', null);

    $this->actingAs($propietario, 'sanctum')
        ->deleteJson("/api/v1/clients/{$client->id}")
        ->assertForbidden();

    $this->assertNotSoftDeleted('clients', ['id' => $client->id]);
});

it('lets admin soft delete, filter and restore clients', function () {
    $admin = User::factory()->administrador()->create();
    $client = Client::factory()->create(['nick' => 'dado-de-baja', 'ci' => null]);

    $this->actingAs($admin, 'sanctum')
        ->deleteJson("/api/v1/clients/{$client->id}")
        ->assertOk();

    $this->assertSoftDeleted('clients', ['id' => $client->id]);

    $this->actingAs($admin, 'sanctum')
        ->getJson('/api/v1/clients?status=trashed')
        ->assertOk()
        ->assertJsonPath('data.0.id', $client->id)
        ->assertJsonPath('meta.pagination.total', 1);

    $this->actingAs($admin, 'sanctum')
        ->postJson("/api/v1/clients/{$client->id}/restore")
        ->assertOk()
        ->assertJsonPath('data.id', $client->id)
        ->assertJsonPath('data.deleted_at', null);

    $this->assertNotSoftDeleted('clients', ['id' => $client->id]);
});

it('forbids propietario from restoring clients', function () {
    $admin = User::factory()->administrador()->create();
    $propietario = User::factory()->propietario()->create();
    $client = Client::factory()->create(['nick' => 'baja', 'ci' => null]);

    $this->actingAs($admin, 'sanctum')->deleteJson("/api/v1/clients/{$client->id}")->assertOk();

    $this->actingAs($propietario, 'sanctum')
        ->postJson("/api/v1/clients/{$client->id}/restore")
        ->assertForbidden();
});

it('requires authentication for client endpoints', function () {
    $this->getJson('/api/v1/clients')->assertUnauthorized();
});
