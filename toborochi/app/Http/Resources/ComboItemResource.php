<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\ComboItem */
class ComboItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'label' => $this->label,
            'quantity' => $this->quantity,
            'sort_order' => $this->sort_order,
            'options' => $this->whenLoaded(
                'options',
                fn () => ComboItemOptionResource::collection($this->options)->resolve($request)
            ),
        ];
    }
}
