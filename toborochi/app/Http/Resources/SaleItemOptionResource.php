<?php

namespace App\Http\Resources;

use App\Models\SaleItemOption;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin SaleItemOption */
class SaleItemOptionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'combo_item_option_id' => (int) $this->combo_item_option_id,
            'combo_item_id' => (int) $this->combo_item_id,
            'product_id' => (int) $this->product_id,
            'product_variant_id' => $this->product_variant_id === null ? null : (int) $this->product_variant_id,
            'product_name' => $this->whenLoaded('product', fn () => $this->product?->name),
            'variant_name' => $this->whenLoaded('variant', fn () => $this->variant?->name),
            'sort_order' => (int) $this->sort_order,
        ];
    }
}
