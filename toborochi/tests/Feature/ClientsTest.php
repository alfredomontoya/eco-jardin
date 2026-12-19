<?php

use App\Models\Client;
use App\Models\User;

it('allows all roles to view clients but only admin and propietario to create them', function () {
    $admin = User::factory()->administrador()->create();
    $propietario = User::factory()->propietario()->create();
    $asistente = User::factory()->asistente()->create();

    $this->actingAs($admin)->get(route('clients.index'))->assertOk();
    $this->actingAs($propietario)->get(route('clients.index'))->assertOk();
    $this->actingAs($asistente)->get(route('clients.index'))->assertOk();

    $payload = [
        'nombre_completo' => 'Juan Perez',
        'nick' => 'juanp',
        'ci' => '1234567',
        'email' => 'juan@example.com',
        'telefono' => '70000000',
        'direccion' => 'Av. Siempre Viva 123',
    ];

    $this->actingAs($asistente)->post(route('clients.store'), $payload)->assertForbidden();
    $this->assertDatabaseMissing('clients', ['nick' => 'juanp']);

    $this->actingAs($propietario)->post(route('clients.store'), $payload)
        ->assertRedirect(route('clients.index'));

    $this->assertDatabaseHas('clients', [
        'nick' => 'juanp',
        'ci' => '1234567',
        'email' => 'juan@example.com',
    ]);
});

it('normalizes empty ci to null and allows multiple clients without ci', function () {
    $admin = User::factory()->administrador()->create();

    $this->actingAs($admin)->post(route('clients.store'), [
        'nombre_completo' => 'Cliente Uno',
        'nick' => 'cliente1',
        'ci' => '',
        'email' => null,
        'telefono' => null,
        'direccion' => null,
    ])->assertRedirect(route('clients.index'));

    $this->actingAs($admin)->post(route('clients.store'), [
        'nombre_completo' => 'Cliente Dos',
        'nick' => 'cliente2',
        'ci' => '',
    ])->assertRedirect(route('clients.index'));

    $this->assertDatabaseHas('clients', ['nick' => 'cliente1', 'ci' => null]);
    $this->assertDatabaseHas('clients', ['nick' => 'cliente2', 'ci' => null]);
});

it('enforces unique nick and unique ci when ci is present', function () {
    $admin = User::factory()->administrador()->create();
    Client::factory()->create(['nick' => 'repetido', 'ci' => 'CI-100']);

    $this->actingAs($admin)
        ->from(route('clients.create'))
        ->post(route('clients.store'), [
            'nombre_completo' => 'Otro',
            'nick' => 'repetido',
            'ci' => null,
        ])
        ->assertRedirect(route('clients.create'))
        ->assertSessionHasErrors('nick');

    $this->actingAs($admin)
        ->from(route('clients.create'))
        ->post(route('clients.store'), [
            'nombre_completo' => 'Otro',
            'nick' => 'otro-nick',
            'ci' => 'CI-100',
        ])
        ->assertRedirect(route('clients.create'))
        ->assertSessionHasErrors('ci');
});

it('allows propietario to update clients but forbids delete; admin can soft delete', function () {
    $propietario = User::factory()->propietario()->create();
    $admin = User::factory()->administrador()->create();
    $client = Client::factory()->create(['nick' => 'antes', 'ci' => null]);

    $this->actingAs($propietario)
        ->patch(route('clients.update', $client), [
            'nombre_completo' => 'Nombre Actualizado',
            'nick' => 'despues',
            'ci' => '',
            'email' => 'nuevo@example.com',
            'telefono' => '71111111',
            'direccion' => 'Nueva direccion',
        ])
        ->assertRedirect(route('clients.index'));

    $this->assertDatabaseHas('clients', [
        'id' => $client->id,
        'nick' => 'despues',
        'nombre_completo' => 'Nombre Actualizado',
        'ci' => null,
    ]);

    $this->actingAs($propietario)
        ->delete(route('clients.destroy', $client))
        ->assertForbidden();
    $this->assertNotSoftDeleted('clients', ['id' => $client->id]);

    $this->actingAs($admin)
        ->delete(route('clients.destroy', $client))
        ->assertRedirect(route('clients.index'));
    $this->assertSoftDeleted('clients', ['id' => $client->id]);
});
