<?php

namespace App\Http\Resources;

use App\Enums\PointsCampaignStatus;
use App\Models\PointsCampaign;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin PointsCampaign */
class PointsCampaignResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var PointsCampaign $campaign */
        $campaign = $this->resource;
        $hasCampaign = $campaign->exists;
        $generatingPoints = $hasCampaign ? $campaign->isGeneratingPoints() : true;

        $status = match (true) {
            ! $hasCampaign => 'base',
            $generatingPoints => PointsCampaignStatus::Activa->value,
            $campaign->status === PointsCampaignStatus::DadaDeBaja => PointsCampaignStatus::DadaDeBaja->value,
            default => 'finalizada',
        };

        $statusLabel = match ($status) {
            'base' => 'Regla base activa',
            PointsCampaignStatus::Activa->value => 'Promoción activa',
            PointsCampaignStatus::DadaDeBaja->value => 'Dada de baja',
            default => 'Vigencia finalizada',
        };

        return [
            'id' => $campaign->id,
            'name' => $hasCampaign ? $campaign->name : 'Regla base de puntos',
            'starts_on' => $hasCampaign ? $campaign->starts_on?->toDateString() : null,
            'ends_on' => $hasCampaign ? $campaign->ends_on?->toDateString() : null,
            'status' => $status,
            'status_label' => $statusLabel,
            'is_generating_points' => $generatingPoints,
            'has_campaign' => $hasCampaign,
            'activated_at' => $campaign->activated_at?->toISOString(),
            'deactivated_at' => $campaign->deactivated_at?->toISOString(),
        ];
    }
}
