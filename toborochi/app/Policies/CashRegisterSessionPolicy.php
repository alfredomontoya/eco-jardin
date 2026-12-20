<?php

namespace App\Policies;

use App\Models\CashRegisterSession;
use App\Models\User;

class CashRegisterSessionPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function manage(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario();
    }
}
