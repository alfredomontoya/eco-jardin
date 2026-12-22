<?php

namespace App\Http\Resources;

use App\Enums\InventoryMovementType;
use App\Models\InventoryMovement;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin InventoryMovement */
class InventoryMovementResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $type = $this->movement_type;

        return [
            'id' => $this->id,
            'supply_id' => $this->supply_id,
            'supply_name' => $this->whenLoaded('supply', fn () => $this->supply?->name),
            'movement_type' => $type instanceof InventoryMovementType ? $type->value : (string) $type,
            'movement_type_label' => $type instanceof InventoryMovementType ? $type->label() : (string) $type,
            'is_entry' => $type instanceof InventoryMovementType ? $type->isEntry() : in_array((string) $type, ['compra', 'devolucion'], true),
            'quantity_portions' => (string) $this->quantity_portions,
            'balance_after_portions' => (string) $this->balance_after_portions,
            'reference' => $this->reference,
            'happened_at' => $this->happened_at?->toISOString(),
            'user_name' => $this->whenLoaded('user', fn () => $this->user?->name),
        ];
    }
}
