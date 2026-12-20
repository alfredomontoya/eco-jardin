<?php

namespace App\Http\Resources;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Product */
class ProductResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'flavor_color' => $this->flavor_color,
            'category' => $this->category?->value ?? 'otro',
            'category_label' => $this->category?->label() ?? 'Otros',
            'price_bs' => (string) $this->price_bs,
            'visible_en_web' => (bool) $this->visible_en_web,
            'is_promo' => (bool) $this->is_promo,
            'is_featured' => (bool) $this->is_featured,
            'points_multiplier' => (string) $this->points_multiplier,
            'max_flavors_per_unit' => (int) $this->max_flavors_per_unit,
            'is_active' => (bool) $this->is_active,
            'deleted_at' => $this->deleted_at?->toISOString(),
            'variants' => ProductVariantResource::collection($this->whenLoaded('variants')),
        ];
    }
}
