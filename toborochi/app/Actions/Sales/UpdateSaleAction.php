<?php

namespace App\Actions\Sales;

use App\Actions\Clients\CreateClientFromPosAction;
use App\Actions\Inventory\DeductSaleStockAction;
use App\DataTransferObjects\SaleDraftData;
use App\Enums\SaleStatus;
use App\Exceptions\InvalidSaleStateException;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class UpdateSaleAction
{
    public function __construct(
        private readonly QuoteSaleAction $quotes,
        private readonly SyncSaleItemsAction $syncItems,
        private readonly CreateClientFromPosAction $clients,
        private readonly DeductSaleStockAction $stock,
    ) {}

    public function execute(Sale $sale, SaleDraftData $data, User $actor): Sale
    {
        $quote = $this->quotes->execute($data);

        return DB::transaction(function () use ($sale, $data, $quote, $actor): Sale {
            $locked = Sale::query()->whereKey($sale->id)->lockForUpdate()->firstOrFail();

            if ($locked->status !== SaleStatus::Pendiente) {
                throw new InvalidSaleStateException('Solo se puede editar una venta pendiente.');
            }

            $clientId = $data->clientId;
            $customerName = $data->customerName;

            if ($data->client !== null) {
                $clientId = $this->clients->execute($data->client)->id;
                $customerName = null;
            }

            if ($clientId === null && $customerName === null && $data->client === null) {
                // anonymous sale: clear both
                $clientId = null;
                $customerName = null;
            }

            $locked->forceFill([
                'client_id' => $clientId,
                'customer_name' => $customerName,
                'is_takeaway' => $data->isTakeaway,
                'takeaway_fee_bs' => $data->takeawayFeeBs,
                'subtotal_bs' => $quote->subtotalBs,
                'total_bs' => $quote->totalBs,
                'points_earned' => $quote->pointsEarned,
            ])->save();

            $this->syncItems->execute($locked, $quote);

            if ($locked->stock_deducted_at !== null) {
                $this->stock->reconcile($locked, $quote->consumption, $actor, 'Ajuste de porciones por edición de pedido.');
            }

            return $locked->load(['client', 'seller', 'items.flavors.variant', 'items.options.product', 'items.options.variant', 'payments', 'cashRegisterSession']);
        });
    }
}
