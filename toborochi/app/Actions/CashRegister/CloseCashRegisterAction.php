<?php

namespace App\Actions\CashRegister;

use App\Enums\CashRegisterStatus;
use App\Enums\PaymentMethod;
use App\Enums\SaleStatus;
use App\Models\CashRegisterSession;
use App\Models\Sale;
use App\Models\SalePayment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class CloseCashRegisterAction
{
    public function execute(User $actor, ?string $countedCashBs = null, ?string $notes = null, bool $auto = false, ?string $businessDate = null): ?CashRegisterSession
    {
        $date = $businessDate ?: now()->toDateString();

        return DB::transaction(function () use ($actor, $countedCashBs, $notes, $auto, $date): ?CashRegisterSession {
            $session = CashRegisterSession::query()
                ->where('status', CashRegisterStatus::Abierta)
                ->whereDate('business_date', $date)
                ->latest('opened_at')
                ->lockForUpdate()
                ->first();

            if (! $session) {
                if ($auto) {
                    return null;
                }

                throw ValidationException::withMessages([
                    'cash_register' => 'No hay una caja abierta para cerrar.',
                ]);
            }

            $salesQuery = Sale::query()
                ->where('cash_register_session_id', $session->id)
                ->where('status', SaleStatus::Confirmada->value);

            $cashTendered = (string) (SalePayment::query()
                ->whereHas('sale', fn ($q) => $q->where('cash_register_session_id', $session->id)->where('status', SaleStatus::Confirmada->value))
                ->where('method', PaymentMethod::Efectivo)
                ->sum('amount_bs') ?? '0');
            $qrTotal = (string) (SalePayment::query()
                ->whereHas('sale', fn ($q) => $q->where('cash_register_session_id', $session->id)->where('status', SaleStatus::Confirmada->value))
                ->where('method', PaymentMethod::Qr)
                ->sum('amount_bs') ?? '0');
            $changeTotal = (string) ((clone $salesQuery)->sum('change_bs') ?? '0');

            $expectedCash = bcsub(number_format((float) $cashTendered, 2, '.', ''), number_format((float) $changeTotal, 2, '.', ''), 2);
            $expectedQr = number_format((float) $qrTotal, 2, '.', '');
            $expectedTotal = bcadd($expectedCash, $expectedQr, 2);

            $session->expected_cash_bs = $expectedCash;
            $session->expected_qr_bs = $expectedQr;
            $session->expected_total_bs = $expectedTotal;
            $session->counted_cash_bs = $countedCashBs !== null ? number_format((float) $countedCashBs, 2, '.', '') : null;
            $session->difference_bs = $countedCashBs !== null
                ? bcsub((string) $session->counted_cash_bs, (string) $session->expected_cash_bs, 2)
                : null;
            $closedAt = $auto
                ? now()->setTime(23, 59, 59)
                : now();

            $session->status = CashRegisterStatus::Cerrada;
            $session->closed_by = $actor->id;
            $session->closed_at = $closedAt;
            $session->auto_closed_at = $auto ? $closedAt : null;
            $session->notes = $notes;
            $session->save();

            return $session;
        });
    }
}

