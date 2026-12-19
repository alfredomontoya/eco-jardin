<?php

namespace App\Http\Resources;

use App\Models\Supply;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Supply */
class SupplyResource extends JsonResource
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
            'yield_per_container' => (string) $this->yield_per_container,
            'stock_portions' => (string) $this->stock_portions,
            'min_stock_portions' => (string) $this->min_stock_portions,
            'is_low_stock' => bccomp((string) $this->stock_portions, (string) $this->min_stock_portions, 2) <= 0,
            'is_active' => (bool) $this->is_active,
            'deleted_at' => $this->deleted_at?->toISOString(),
        ];
    }
}
