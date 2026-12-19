<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\ProductUsage */
class ProductUsageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'supply_id' => $this->supply_id,
            'supply_name' => $this->whenLoaded('supply', fn () => $this->supply?->name),
            'quantity_portions' => (string) $this->quantity_portions,
            'is_active' => (bool) $this->is_active,
        ];
    }
}
