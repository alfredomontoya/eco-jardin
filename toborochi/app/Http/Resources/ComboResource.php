<?php

namespace App\Http\Resources;

use App\Models\Combo;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Combo */
class ComboResource extends JsonResource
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
            'price_bs' => (string) $this->price_bs,
            'visible_en_web' => (bool) $this->visible_en_web,
            'is_promo' => (bool) $this->is_promo,
            'is_featured' => (bool) $this->is_featured,
            'points_multiplier' => (string) $this->points_multiplier,
            'is_active' => (bool) $this->is_active,
            'deleted_at' => $this->deleted_at?->toISOString(),
            'items' => $this->whenLoaded(
                'items',
                fn () => ComboItemResource::collection($this->items)->resolve($request)
            ),
        ];
    }
}
