<?php

namespace App\Models;

use App\Enums\SaleStatus;
use Database\Factories\SaleFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'code', 'client_id', 'customer_name', 'user_id', 'cash_register_session_id', 'status', 'is_takeaway',
    'takeaway_fee_bs', 'subtotal_bs', 'total_bs', 'paid_total_bs', 'change_bs', 'points_earned',
    'confirmed_at', 'stock_deducted_at', 'discarded_at', 'canceled_at',
])]
class Sale extends Model
{
    /** @use HasFactory<SaleFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'status' => SaleStatus::class,
            'is_takeaway' => 'boolean',
            'takeaway_fee_bs' => 'decimal:2',
            'subtotal_bs' => 'decimal:2',
            'total_bs' => 'decimal:2',
            'paid_total_bs' => 'decimal:2',
            'change_bs' => 'decimal:2',
            'points_earned' => 'decimal:2',
            'confirmed_at' => 'datetime',
            'stock_deducted_at' => 'datetime',
            'discarded_at' => 'datetime',
            'canceled_at' => 'datetime',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function cashRegisterSession(): BelongsTo
    {
        return $this->belongsTo(CashRegisterSession::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(SaleItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(SalePayment::class);
    }
}
