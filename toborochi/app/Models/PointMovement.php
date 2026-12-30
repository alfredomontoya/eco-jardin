<?php

namespace App\Models;

use App\Enums\PointMovementType;
use Database\Factories\PointMovementFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'client_id', 'sale_id', 'points_campaign_id', 'user_id', 'movement_type',
    'points', 'balance_after_points', 'reference', 'happened_at',
])]
class PointMovement extends Model
{
    /** @use HasFactory<PointMovementFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'movement_type' => PointMovementType::class,
            'points' => 'decimal:2',
            'balance_after_points' => 'decimal:2',
            'happened_at' => 'datetime',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(PointsCampaign::class, 'points_campaign_id');
    }
}
