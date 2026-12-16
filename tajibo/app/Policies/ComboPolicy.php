<?php

namespace App\Policies;

use App\Models\Combo;
use App\Models\User;

class ComboPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function view(User $user, Combo $combo): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function create(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function update(User $user, Combo $combo): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function delete(User $user, Combo $combo): bool
    {
        // REGLA CRITICA: solo el Administrador puede eliminar/anular registros.
        return $user->isAdministrador();
    }

    public function restore(User $user, Combo $combo): bool
    {
        return $user->isAdministrador();
    }

    public function forceDelete(User $user, Combo $combo): bool
    {
        return false;
    }
}
