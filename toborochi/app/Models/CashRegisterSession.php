<?php

namespace App\Models;

use App\Enums\CashRegisterStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CashRegisterSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'opened_by', 'closed_by', 'business_date', 'mode', 'status',
        'opening_amount_bs', 'expected_cash_bs', 'expected_qr_bs', 'expected_total_bs',
        'counted_cash_bs', 'difference_bs', 'opened_at', 'closed_at', 'auto_closed_at', 'notes',
    ];

    protected function casts(): array
    {
        return [
            'status' => CashRegisterStatus::class,
            'business_date' => 'date',
            'opening_amount_bs' => 'decimal:2',
            'expected_cash_bs' => 'decimal:2',
            'expected_qr_bs' => 'decimal:2',
            'expected_total_bs' => 'decimal:2',
            'counted_cash_bs' => 'decimal:2',
            'difference_bs' => 'decimal:2',
            'opened_at' => 'datetime',
            'closed_at' => 'datetime',
            'auto_closed_at' => 'datetime',
        ];
    }

    public function openedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'opened_by');
    }

    public function closedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by');
    }

    public function sales(): HasMany
    {
        return $this->hasMany(Sale::class);
    }
}
