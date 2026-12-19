<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Purchase */
class PurchaseResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'supply_id' => $this->supply_id,
            'supply_name' => $this->whenLoaded('supply', fn () => $this->supply?->name),
            'quantity_containers' => (int) $this->quantity_containers,
            'unit_cost_bs' => (string) $this->unit_cost_bs,
            'total_cost_bs' => (string) $this->total_cost_bs,
            'purchased_at' => $this->purchased_at?->toDateString(),
            'reference' => $this->reference,
            'user_name' => $this->whenLoaded('user', fn () => $this->user?->name),
        ];
    }
}
