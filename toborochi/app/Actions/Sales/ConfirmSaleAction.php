<?php

namespace App\Actions\Sales;

use App\Actions\CashRegister\ResolveCashRegisterSessionAction;
use App\DataTransferObjects\SaleDraftData;
use App\DataTransferObjects\SaleItemInput;
use App\DataTransferObjects\SalePaymentInput;
use App\Enums\InventoryMovementType;
use App\Enums\PaymentMethod;
use App\Enums\PointMovementType;
use App\Enums\SaleStatus;
use App\Exceptions\InsufficientStockException;
use App\Exceptions\InvalidSaleStateException;
use App\Models\Client;
use App\Models\InventoryMovement;
use App\Models\PointMovement;
use App\Models\PointsCampaign;
use App\Models\Sale;
use App\Models\SalePayment;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class ConfirmSaleAction
{
    public function __construct(
        private readonly QuoteSaleAction $quotes,
        private readonly ResolveCashRegisterSessionAction $cashRegister,
    ) {}

    public function execute(Sale $sale, User $actor, SalePaymentInput $payment): Sale
    {
        return DB::transaction(function () use ($sale, $actor, $payment): Sale {
            $locked = Sale::query()
                ->with(['items.flavors', 'items.options'])
                ->whereKey($sale->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->status !== SaleStatus::Pendiente) {
                throw new InvalidSaleStateException('Solo se puede confirmar una venta pendiente.');
            }

            $draft = new SaleDraftData(
                userId: (int) $locked->user_id,
                items: $locked->items
                    ->map(fn ($item): SaleItemInput => new SaleItemInput(
                        type: $item->item_type,
                        quantity: (int) $item->quantity,
                        productId: $item->product_id ? (int) $item->product_id : null,
                        comboId: $item->combo_id ? (int) $item->combo_id : null,
                        variantIds: $item->flavors->pluck('product_variant_id')->map(fn ($id) => (int) $id)->all(),
                        optionIds: $item->options->pluck('combo_item_option_id')->map(fn ($id) => (int) $id)->all(),
                    ))
                    ->all(),
                clientId: $locked->client_id ? (int) $locked->client_id : null,
                customerName: $locked->customer_name,
                isTakeaway: (bool) $locked->is_takeaway,
                takeawayFeeBs: (string) $locked->takeaway_fee_bs,
            );

            $quote = $this->quotes->execute($draft);

            $this->assertPaymentIsValid($payment, $quote->totalBs);
            $changeBs = bcsub($payment->totalPaidBs(), $quote->totalBs, 2);

            $cashSession = $this->cashRegister->execute($actor);

            if ($locked->stock_deducted_at === null) {
                $insufficient = [];
                $supplies = [];

                foreach ($quote->consumption as $consumption) {
                    $supply = Supply::query()->whereKey($consumption->supplyId)->lockForUpdate()->firstOrFail();
                    $supplies[$supply->id] = $supply;

                    $balance = (string) $supply->stock_portions;
                    $next = bcsub($balance, $consumption->quantityPortions, 2);

                    if (bccomp($next, '0', 2) === -1) {
                        $insufficient[] = [
                            'supply_id' => $supply->id,
                            'supply_name' => $supply->name,
                            'available_portions' => $balance,
                            'required_portions' => $consumption->quantityPortions,
                        ];
                    }
                }

                if ($insufficient !== []) {
                    throw new InsufficientStockException($insufficient);
                }

                foreach ($quote->consumption as $consumption) {
                    $supply = $supplies[$consumption->supplyId];
                    $balanceBefore = (string) $supply->stock_portions;
                    $balanceAfter = bcsub($balanceBefore, $consumption->quantityPortions, 2);

                    $supply->stock_portions = $balanceAfter;
                    $supply->save();

                    InventoryMovement::query()->create([
                        'supply_id' => $supply->id,
                        'purchase_id' => null,
                        'sale_id' => $locked->id,
                        'user_id' => $actor->id,
                        'movement_type' => InventoryMovementType::Venta,
                        'quantity_portions' => '-'.$consumption->quantityPortions,
                        'balance_after_portions' => $balanceAfter,
                        'reference' => $locked->code,
                        'notes' => 'Descuento automático por confirmación de venta.',
                        'happened_at' => now(),
                    ]);
                }
            }

            $pointsEarned = '0.00';
            if ($locked->client_id && bccomp($quote->pointsEarned, '0.00', 2) > 0) {
                $client = Client::query()->whereKey($locked->client_id)->lockForUpdate()->firstOrFail();
                $balanceBefore = (string) $client->points_balance;
                $balanceAfter = bcadd($balanceBefore, $quote->pointsEarned, 2);
                $pointsEarned = $quote->pointsEarned;

                $client->points_balance = $balanceAfter;
                $client->save();

                PointMovement::query()->create([
                    'client_id' => $client->id,
                    'sale_id' => $locked->id,
                    'points_campaign_id' => PointsCampaign::currentGenerating()?->id,
                    'user_id' => $actor->id,
                    'movement_type' => PointMovementType::Acumulacion,
                    'points' => $quote->pointsEarned,
                    'balance_after_points' => $balanceAfter,
                    'reference' => $locked->code,
                    'happened_at' => now(),
                ]);
            }

            $locked->payments()->delete();
            $this->storePayments($locked, $payment);

            $locked->status = SaleStatus::Confirmada;
            $locked->subtotal_bs = $quote->subtotalBs;
            $locked->total_bs = $quote->totalBs;
            $locked->paid_total_bs = $payment->totalPaidBs();
            $locked->change_bs = $changeBs;
            $locked->points_earned = $pointsEarned;
            $locked->confirmed_at = now();
            $locked->cash_register_session_id = $cashSession->id;
            $locked->save();

            return $locked->load(['client', 'seller', 'items.flavors.variant', 'items.options.product', 'items.options.variant', 'payments', 'cashRegisterSession']);
        });
    }

    private function assertPaymentIsValid(SalePaymentInput $payment, string $totalBs): void
    {
        $qr = $payment->qrBs;
        $cash = $payment->cashBs;
        $paid = $payment->totalPaidBs();

        if (bccomp($qr, '0', 2) < 0 || bccomp($cash, '0', 2) < 0) {
            throw ValidationException::withMessages(['payments' => 'Los montos de pago no pueden ser negativos.']);
        }

        if (bccomp($qr, $totalBs, 2) === 1) {
            throw ValidationException::withMessages(['payments.qr' => 'El monto QR no puede ser mayor al total de la venta.']);
        }

        if (bccomp($paid, $totalBs, 2) === -1) {
            throw ValidationException::withMessages(['payments' => 'El pago es insuficiente para cubrir el total.']);
        }

        $change = bcsub($paid, $totalBs, 2);
        if (bccomp($change, $cash, 2) === 1) {
            throw ValidationException::withMessages(['payments.efectivo' => 'El cambio solo puede salir del efectivo recibido.']);
        }
    }

    private function storePayments(Sale $sale, SalePaymentInput $payment): void
    {
        if (bccomp($payment->qrBs, '0.00', 2) === 1) {
            SalePayment::query()->create([
                'sale_id' => $sale->id,
                'method' => PaymentMethod::Qr,
                'amount_bs' => $payment->qrBs,
            ]);
        }

        if (bccomp($payment->cashBs, '0.00', 2) === 1) {
            SalePayment::query()->create([
                'sale_id' => $sale->id,
                'method' => PaymentMethod::Efectivo,
                'amount_bs' => $payment->cashBs,
            ]);
        }
    }
}
