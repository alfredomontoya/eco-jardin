<?php

namespace App\Actions\Sales;

use App\Actions\Clients\CreateClientFromPosAction;
use App\Actions\Inventory\DeductSaleStockAction;
use App\DataTransferObjects\SaleDraftData;
use App\Enums\SaleStatus;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class CreateSaleAction
{
    public function __construct(
        private readonly QuoteSaleAction $quotes,
        private readonly SyncSaleItemsAction $syncItems,
        private readonly CreateClientFromPosAction $clients,
        private readonly DeductSaleStockAction $stock,
    ) {}

    public function execute(SaleDraftData $data, User $actor): Sale
    {
        $quote = $this->quotes->execute($data);

        return DB::transaction(function () use ($data, $quote, $actor): Sale {
            $clientId = $data->clientId;
            $customerName = $data->customerName;

            if ($data->client !== null) {
                $clientId = $this->clients->execute($data->client)->id;
                $customerName = null;
            }

            $sale = Sale::query()->create([
                'code' => 'TEMP-'.Str::upper(Str::random(12)),
                'client_id' => $clientId,
                'customer_name' => $customerName,
                'user_id' => $data->userId,
                'status' => SaleStatus::Pendiente,
                'is_takeaway' => $data->isTakeaway,
                'takeaway_fee_bs' => $data->takeawayFeeBs,
                'subtotal_bs' => $quote->subtotalBs,
                'total_bs' => $quote->totalBs,
                'points_earned' => $quote->pointsEarned,
            ]);

            $sale->code = sprintf('VEN-%06d', $sale->id);
            $sale->save();

            $this->syncItems->execute($sale, $quote);

            if ($data->deductStockOnCreate) {
                $this->stock->deduct($sale, $quote->consumption, $actor, 'Descuento automático al iniciar pedido.');
            }

            return $sale->load(['client', 'seller', 'items.flavors.variant', 'items.options.product', 'items.options.variant', 'payments', 'cashRegisterSession']);
        });
    }
}
