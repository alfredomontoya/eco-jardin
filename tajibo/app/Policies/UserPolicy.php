<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        // Gesti?n de usuarios del sistema: solo Administrador.
        return $user->isAdministrador();
    }

    public function view(User $user, User $model): bool
    {
        return $user->isAdministrador() || $user->id === $model->id;
    }

    public function create(User $user): bool
    {
        return $user->isAdministrador();
    }

    public function update(User $user, User $model): bool
    {
        return $user->isAdministrador() || $user->id === $model->id;
    }

    public function delete(User $user, User $model): bool
    {
        // REGLA CRITICA: solo el Administrador puede eliminar/anular registros.
        // El Propietario NO puede eliminar datos/registros bajo ninguna circunstancia.
        return $user->isAdministrador();
    }

    public function restore(User $user, User $model): bool
    {
        return $user->isAdministrador();
    }

    public function forceDelete(User $user, User $model): bool
    {
        return false;
    }
}
