<?php

namespace App\Http\Resources;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;

/** @mixin User */
final class AuthUserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var User $user */
        $user = $this->resource;

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => match ($user->role) {
                UserRole::Administrador => 'admin',
                UserRole::Propietario => 'owner',
                UserRole::Asistente => 'assistant',
                null => 'assistant',
            },
            'roleLabel' => $user->role?->label() ?? 'Asistente',
            'canDeleteRecords' => Gate::forUser($user)->allows('delete-records'),
            'canManageInventory' => Gate::forUser($user)->allows('manage-inventory'),
            'canViewInventoryCosts' => Gate::forUser($user)->allows('view-inventory-costs'),
        ];
    }
}
