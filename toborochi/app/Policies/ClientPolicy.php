<?php

namespace App\Policies;

use App\Models\Client;
use App\Models\User;

class ClientPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function view(User $user, Client $client): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function create(User $user): bool
    {
        // El alta rápida desde el POS se autoriza con la gate `register-pos-client`.
        return $user->isAdministrador() || $user->isPropietario();
    }

    public function update(User $user, Client $client): bool
    {
        // El Asistente solo consulta clientes para el mostrador; no los modifica.
        return $user->isAdministrador() || $user->isPropietario();
    }

    public function delete(User $user, Client $client): bool
    {
        // REGLA CRITICA: solo el Administrador puede eliminar/anular registros.
        // El Propietario NO puede eliminar datos/registros bajo ninguna circunstancia.
        return $user->isAdministrador();
    }

    public function restore(User $user, Client $client): bool
    {
        return $user->isAdministrador();
    }

    public function forceDelete(User $user, Client $client): bool
    {
        return false;
    }
}
