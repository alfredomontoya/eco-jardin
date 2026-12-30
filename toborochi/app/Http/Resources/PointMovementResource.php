<?php

namespace App\Http\Resources;

use App\Models\PointMovement;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin PointMovement */
class PointMovementResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'client_id' => (int) $this->client_id,
            'sale_id' => $this->sale_id === null ? null : (int) $this->sale_id,
            'points_campaign_id' => $this->points_campaign_id === null ? null : (int) $this->points_campaign_id,
            'points_campaign_name' => $this->whenLoaded('campaign', fn () => $this->campaign?->name),
            'points_campaign_status' => $this->whenLoaded('campaign', fn () => $this->campaign?->status?->value),
            'movement_type' => $this->movement_type->value,
            'movement_label' => $this->movement_type->label(),
            'points' => (string) $this->points,
            'balance_after_points' => (string) $this->balance_after_points,
            'reference' => $this->reference,
            'happened_at' => $this->happened_at?->toISOString(),
        ];
    }
}
