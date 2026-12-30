<?php

namespace App\Actions\Points;

use App\Enums\PointsCampaignStatus;
use App\Models\PointsCampaign;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class DeactivatePointsCampaignAction
{
    public function execute(User $actor): PointsCampaign
    {
        return DB::transaction(function () use ($actor): PointsCampaign {
            $active = PointsCampaign::query()
                ->where('status', PointsCampaignStatus::Activa)
                ->orderByDesc('id')
                ->lockForUpdate()
                ->first();

            if ($active !== null) {
                $active->status = PointsCampaignStatus::DadaDeBaja;
                $active->deactivated_at = now();
                $active->deactivated_by = $actor->id;
                $active->save();

                return $active;
            }

            // Si rige la regla base (sin campañas), registramos la baja para
            // dejar de acumular puntos sin borrar saldos ni movimientos.
            if (! PointsCampaign::generatesPoints()) {
                throw ValidationException::withMessages([
                    'campaign' => 'No hay una promoción de puntos activa para dar de baja.',
                ]);
            }

            return PointsCampaign::query()->create([
                'name' => 'Puntos dados de baja',
                'starts_on' => today()->toDateString(),
                'ends_on' => today()->toDateString(),
                'status' => PointsCampaignStatus::DadaDeBaja,
                'activated_at' => now(),
                'activated_by' => $actor->id,
                'deactivated_at' => now(),
                'deactivated_by' => $actor->id,
            ]);
        });
    }
}
