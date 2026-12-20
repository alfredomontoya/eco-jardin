<?php

namespace App\Policies;

use App\Models\AppSetting;
use App\Models\User;

class AppSettingPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario() || $user->isAsistente();
    }

    public function view(User $user, AppSetting $setting): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->isAdministrador() || $user->isPropietario();
    }

    public function update(User $user, AppSetting $setting): bool
    {
        return $this->create($user);
    }

    public function delete(User $user, AppSetting $setting): bool
    {
        return false;
    }

    public function restore(User $user, AppSetting $setting): bool
    {
        return false;
    }

    public function forceDelete(User $user, AppSetting $setting): bool
    {
        return false;
    }
}
