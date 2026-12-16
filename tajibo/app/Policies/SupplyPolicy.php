<?php

namespace App\Policies;

use App\Models\Supply;
use App\Models\User;

class SupplyPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function view(User $user, Supply $supply): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario();
    }

    public function update(User $user, Supply $supply): bool
    {
        return $user->isAdministrador() || $user->isPropietario();
    }

    public function delete(User $user, Supply $supply): bool
    {
        // REGLA CRITICA: solo el Administrador puede eliminar/anular registros.
        return $user->isAdministrador();
    }

    public function restore(User $user, Supply $supply): bool
    {
        return $user->isAdministrador();
    }

    public function forceDelete(User $user, Supply $supply): bool
    {
        return false;
    }
}
