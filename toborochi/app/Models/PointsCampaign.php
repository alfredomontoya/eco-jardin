<?php

namespace App\Models;

use App\Enums\PointsCampaignStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

#[Fillable([
    'name', 'starts_on', 'ends_on', 'status',
    'activated_at', 'deactivated_at', 'activated_by', 'deactivated_by',
])]
class PointsCampaign extends Model
{
    protected function casts(): array
    {
        return [
            'starts_on' => 'date:Y-m-d',
            'ends_on' => 'date:Y-m-d',
            'status' => PointsCampaignStatus::class,
            'activated_at' => 'datetime',
            'deactivated_at' => 'datetime',
        ];
    }

    public function activatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'activated_by');
    }

    public function deactivatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'deactivated_by');
    }

    public function isGeneratingPoints(?Carbon $at = null): bool
    {
        $at ??= now();
        $date = $at->toDateString();

        return $this->status === PointsCampaignStatus::Activa
            && $date >= $this->starts_on->toDateString()
            && $date <= $this->ends_on->toDateString();
    }

    /**
     * Sin campañas registradas rige la regla base del club (1 Bs = 1 punto).
     * Una vez registrada la última campaña define si se devengan puntos.
     */
    public static function generatesPoints(?Carbon $at = null): bool
    {
        $campaign = static::query()->orderByDesc('id')->lockForUpdate()->first();

        return $campaign === null || $campaign->isGeneratingPoints($at);
    }

    public static function current(): ?self
    {
        return static::query()->orderByDesc('id')->first();
    }

    public static function currentGenerating(?Carbon $at = null): ?self
    {
        $campaign = static::query()->orderByDesc('id')->lockForUpdate()->first();

        return $campaign !== null && $campaign->isGeneratingPoints($at) ? $campaign : null;
    }
}
