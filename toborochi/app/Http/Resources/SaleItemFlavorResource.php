<?php

namespace App\Http\Resources;

use App\Models\SaleItemFlavor;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin SaleItemFlavor */
class SaleItemFlavorResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_variant_id' => (int) $this->product_variant_id,
            'variant_name' => $this->whenLoaded('variant', fn () => $this->variant?->name),
            'sort_order' => (int) $this->sort_order,
        ];
    }
}
