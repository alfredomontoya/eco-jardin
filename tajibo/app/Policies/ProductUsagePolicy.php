<?php

namespace App\Policies;

use App\Models\ProductUsage;
use App\Models\User;

class ProductUsagePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario();
    }

    public function view(User $user, ProductUsage $productUsage): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario();
    }

    public function update(User $user, ProductUsage $productUsage): bool
    {
        return $user->isAdministrador() || $user->isPropietario();
    }

    public function delete(User $user, ProductUsage $productUsage): bool
    {
        // REGLA CRITICA: solo el Administrador puede eliminar/anular registros.
        return $user->isAdministrador();
    }

    public function restore(User $user, ProductUsage $productUsage): bool
    {
        return $user->isAdministrador();
    }

    public function forceDelete(User $user, ProductUsage $productUsage): bool
    {
        return false;
    }
}
