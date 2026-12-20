<?php

namespace App\Actions\Sales;

use App\Actions\CashRegister\ResolveCashRegisterSessionAction;
use App\Actions\Clients\CreateClientFromPosAction;
use App\DataTransferObjects\SaleDraftData;
use App\Enums\SaleStatus;
use App\Models\Sale;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class CreateSaleAction
{
    public function __construct(
        private readonly QuoteSaleAction $quotes,
        private readonly SyncSaleItemsAction $syncItems,
        private readonly CreateClientFromPosAction $clients,
    ) {}

    public function execute(SaleDraftData $data): Sale
    {
        $quote = $this->quotes->execute($data);

        return DB::transaction(function () use ($data, $quote): Sale {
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

            return $sale->load(['client', 'seller', 'items.flavors.variant', 'items.options.product', 'items.options.variant', 'payments', 'cashRegisterSession']);
        });
    }
}

