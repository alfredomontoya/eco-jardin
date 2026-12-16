<?php

namespace App\Policies;

use App\Models\Product;
use App\Models\User;

class ProductPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function view(User $user, Product $product): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function create(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function update(User $user, Product $product): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function delete(User $user, Product $product): bool
    {
        // REGLA CRITICA: solo el Administrador puede eliminar/anular registros.
        return $user->isAdministrador();
    }

    public function restore(User $user, Product $product): bool
    {
        return $user->isAdministrador();
    }

    public function forceDelete(User $user, Product $product): bool
    {
        return false;
    }
}
