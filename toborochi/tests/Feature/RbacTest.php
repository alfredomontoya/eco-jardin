<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

it('defines role gates according to RBAC matrix', function () {
    $admin = User::factory()->administrador()->make();
    $propietario = User::factory()->propietario()->make();
    $asistente = User::factory()->asistente()->make();

    expect(Gate::forUser($admin)->allows('access-admin'))->toBeTrue();
    expect(Gate::forUser($propietario)->allows('access-admin'))->toBeFalse();
    expect(Gate::forUser($asistente)->allows('access-admin'))->toBeFalse();

    expect(Gate::forUser($admin)->allows('view-global-reports'))->toBeTrue();
    expect(Gate::forUser($propietario)->allows('view-global-reports'))->toBeTrue();
    expect(Gate::forUser($asistente)->allows('view-global-reports'))->toBeFalse();

    expect(Gate::forUser($admin)->allows('manage-catalog'))->toBeTrue();
    expect(Gate::forUser($propietario)->allows('manage-catalog'))->toBeTrue();
    expect(Gate::forUser($asistente)->allows('manage-catalog'))->toBeTrue();

    expect(Gate::forUser($admin)->allows('register-sales'))->toBeTrue();
    expect(Gate::forUser($propietario)->allows('register-sales'))->toBeTrue();
    expect(Gate::forUser($asistente)->allows('register-sales'))->toBeTrue();
});

it('enforces critical rule: only administrador can delete records', function () {
    $admin = User::factory()->administrador()->create();
    $propietario = User::factory()->propietario()->create();
    $asistente = User::factory()->asistente()->create();
    $target = User::factory()->create();

    expect(Gate::forUser($admin)->allows('delete-records'))->toBeTrue();
    expect(Gate::forUser($propietario)->allows('delete-records'))->toBeFalse();
    expect(Gate::forUser($asistente)->allows('delete-records'))->toBeFalse();

    expect($admin->can('delete', $target))->toBeTrue();
    expect($propietario->can('delete', $target))->toBeFalse();
    expect($asistente->can('delete', $target))->toBeFalse();

    // Regla expl?cita: Propietario nunca elimina, ni su propio registro.
    expect($propietario->can('delete', $propietario))->toBeFalse();
});

it('blocks propietario and asistente from user admin endpoints but allows admin', function () {
    $admin = User::factory()->administrador()->create();
    $propietario = User::factory()->propietario()->create();
    $asistente = User::factory()->asistente()->create();
    $target = User::factory()->create();

    $this->actingAs($propietario)->get(route('users.index'))->assertForbidden();
    $this->actingAs($asistente)->get(route('users.index'))->assertForbidden();
    $this->actingAs($admin)->get(route('users.index'))->assertOk();

    $this->actingAs($propietario)->delete(route('users.destroy', $target))->assertForbidden();
    $this->assertNotSoftDeleted('users', ['id' => $target->id]);

    $this->actingAs($admin)->delete(route('users.destroy', $target))->assertRedirect(route('users.index'));
    $this->assertSoftDeleted('users', ['id' => $target->id]);
});
