<?php

namespace App\Actions\Points;

use App\Enums\PointsCampaignStatus;
use App\Models\PointsCampaign;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class ActivatePointsCampaignAction
{
    public function execute(User $actor, string $name, string $startsOn, string $endsOn): PointsCampaign
    {
        return DB::transaction(function () use ($actor, $name, $startsOn, $endsOn): PointsCampaign {
            // El UPDATE toma bloqueo exclusivo de las filas activas dentro de la transacción.
            PointsCampaign::query()
                ->where('status', PointsCampaignStatus::Activa)
                ->update([
                    'status' => PointsCampaignStatus::DadaDeBaja,
                    'deactivated_at' => now(),
                    'deactivated_by' => $actor->id,
                ]);

            return PointsCampaign::query()->create([
                'name' => $name,
                'starts_on' => $startsOn,
                'ends_on' => $endsOn,
                'status' => PointsCampaignStatus::Activa,
                'activated_at' => now(),
                'activated_by' => $actor->id,
            ]);
        });
    }
}
