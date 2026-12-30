<?php

namespace App\Policies;

use App\Models\PointsCampaign;
use App\Models\User;

class PointsCampaignPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function view(User $user, PointsCampaign $campaign): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario();
    }

    public function update(User $user, PointsCampaign $campaign): bool
    {
        return $this->create($user);
    }

    public function delete(User $user, PointsCampaign $campaign): bool
    {
        return false;
    }

    public function restore(User $user, PointsCampaign $campaign): bool
    {
        return false;
    }

    public function forceDelete(User $user, PointsCampaign $campaign): bool
    {
        return false;
    }
}
