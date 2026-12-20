<?php

namespace App\Actions\CashRegister;

use App\Enums\CashRegisterStatus;
use App\Models\CashRegisterSession;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class ResolveCashRegisterSessionAction
{
    public function execute(User $actor, ?string $businessDate = null): CashRegisterSession
    {
        $date = $businessDate ?: now()->toDateString();

        return DB::transaction(function () use ($actor, $date): CashRegisterSession {
            $open = CashRegisterSession::query()
                ->whereDate('business_date', $date)
                ->where('status', CashRegisterStatus::Abierta)
                ->latest('opened_at')
                ->lockForUpdate()
                ->first();

            if ($open) {
                return $open;
            }

            return CashRegisterSession::query()->create([
                'opened_by' => $actor->id,
                'business_date' => $date,
                'mode' => 'diaria_compartida',
                'status' => CashRegisterStatus::Abierta,
                'opening_amount_bs' => 0,
                'expected_cash_bs' => 0,
                'expected_qr_bs' => 0,
                'expected_total_bs' => 0,
                'opened_at' => now(),
            ]);
        });
    }

    public function current(?string $businessDate = null): ?CashRegisterSession
    {
        $date = $businessDate ?: now()->toDateString();

        return CashRegisterSession::query()
            ->whereDate('business_date', $date)
            ->where('status', CashRegisterStatus::Abierta)
            ->latest('opened_at')
            ->first();
    }
}

