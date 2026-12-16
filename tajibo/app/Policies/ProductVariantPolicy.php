<?php

namespace App\Policies;

use App\Models\ProductVariant;
use App\Models\User;

class ProductVariantPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function view(User $user, ProductVariant $productVariant): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function create(User $user): bool
    {
        // Asistente puede agregar nuevos productos/sabores.
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function update(User $user, ProductVariant $productVariant): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function delete(User $user, ProductVariant $productVariant): bool
    {
        // REGLA CRITICA: solo el Administrador puede eliminar/anular registros.
        return $user->isAdministrador();
    }

    public function restore(User $user, ProductVariant $productVariant): bool
    {
        return $user->isAdministrador();
    }

    public function forceDelete(User $user, ProductVariant $productVariant): bool
    {
        return false;
    }
}
