<?php

namespace App\Policies;

use App\Models\Sale;
use App\Models\User;

class SalePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function view(User $user, Sale $sale): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $this->viewAny($user);
    }

    // La política responde "quién puede intentarlo"; la Action valida el estado
    // del aggregate y devuelve 409 cuando la transición ya no es válida.
    public function update(User $user, Sale $sale): bool
    {
        return $this->viewAny($user);
    }

    public function confirm(User $user, Sale $sale): bool
    {
        return $this->viewAny($user);
    }

    public function discard(User $user, Sale $sale): bool
    {
        if (! $this->viewAny($user)) {
            return false;
        }

        if ($user->isAdministrador() || $user->isPropietario()) {
            return true;
        }

        return $user->isAsistente() && (int) $sale->user_id === $user->id;
    }

    public function cancel(User $user, Sale $sale): bool
    {
        return $user->isAdministrador();
    }

    public function delete(User $user, Sale $sale): bool
    {
        return false;
    }

    public function restore(User $user, Sale $sale): bool
    {
        return false;
    }

    public function forceDelete(User $user, Sale $sale): bool
    {
        return false;
    }
}
