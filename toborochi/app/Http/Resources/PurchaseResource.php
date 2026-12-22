<?php

namespace App\Http\Resources;

use App\Models\Purchase;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Purchase */
class PurchaseResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $user = $request->user();
        $canViewCosts = $user?->can('view-inventory-costs') ?? false;

        return [
            'id' => $this->id,
            'supply_id' => $this->supply_id,
            'supply_name' => $this->whenLoaded('supply', fn () => $this->supply?->name),
            'supply_yield_per_container' => $this->whenLoaded('supply', fn () => $this->supply?->yield_per_container !== null ? (string) $this->supply->yield_per_container : null),
            'quantity_containers' => (int) $this->quantity_containers,
            'portions_added' => $this->whenLoaded('supply', function (): ?string {
                if ($this->supply?->yield_per_container === null) {
                    return null;
                }

                return bcmul((string) $this->quantity_containers, (string) $this->supply->yield_per_container, 2);
            }),
            'unit_cost_bs' => $canViewCosts ? (string) $this->unit_cost_bs : null,
            'total_cost_bs' => $canViewCosts ? (string) $this->total_cost_bs : null,
            'purchased_at' => $this->purchased_at?->toDateString(),
            'reference' => $this->reference,
            'user_name' => $this->whenLoaded('user', fn () => $this->user?->name),
        ];
    }
}
