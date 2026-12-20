<?php

namespace App\Http\Resources;

use App\Models\SaleItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin SaleItem */
class SaleItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_type' => $this->item_type->value,
            'name_snapshot' => $this->name_snapshot,
            'product_id' => $this->product_id === null ? null : (int) $this->product_id,
            'combo_id' => $this->combo_id === null ? null : (int) $this->combo_id,
            'quantity' => (int) $this->quantity,
            'unit_price_bs' => (string) $this->unit_price_bs,
            'points_multiplier' => (string) $this->points_multiplier,
            'line_total_bs' => (string) $this->line_total_bs,
            'points_earned' => (string) $this->points_earned,
            'sort_order' => (int) $this->sort_order,
            'flavors' => SaleItemFlavorResource::collection($this->whenLoaded('flavors')),
            'options' => SaleItemOptionResource::collection($this->whenLoaded('options')),
        ];
    }
}
