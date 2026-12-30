<?php

namespace App\Actions\Sales;

use App\Actions\Inventory\DeductSaleStockAction;
use App\Enums\PointMovementType;
use App\Enums\SaleStatus;
use App\Exceptions\InvalidSaleStateException;
use App\Models\Client;
use App\Models\PointMovement;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class CancelSaleAction
{
    public function __construct(private readonly DeductSaleStockAction $stock) {}

    public function execute(Sale $sale, User $actor): Sale
    {
        return DB::transaction(function () use ($sale, $actor): Sale {
            $locked = Sale::query()->whereKey($sale->id)->lockForUpdate()->firstOrFail();

            if ($locked->status !== SaleStatus::Confirmada) {
                throw new InvalidSaleStateException('Solo se puede anular una venta confirmada.');
            }

            $this->stock->restore($locked, $actor, 'Reverso de inventario por anulación de venta.');

            $earned = (string) $locked->points_earned;
            if (bccomp($earned, '0.00', 2) === 1 && $locked->client_id) {
                $client = Client::query()->whereKey($locked->client_id)->lockForUpdate()->firstOrFail();
                $balanceBefore = (string) $client->points_balance;
                $balanceAfter = bcsub($balanceBefore, $earned, 2);

                $client->points_balance = $balanceAfter;
                $client->save();

                $campaignId = PointMovement::query()
                    ->where('sale_id', $locked->id)
                    ->where('movement_type', PointMovementType::Acumulacion)
                    ->value('points_campaign_id');

                PointMovement::query()->create([
                    'client_id' => $client->id,
                    'sale_id' => $locked->id,
                    'points_campaign_id' => $campaignId,
                    'user_id' => $actor->id,
                    'movement_type' => PointMovementType::Reversion,
                    'points' => '-'.$earned,
                    'balance_after_points' => $balanceAfter,
                    'reference' => $locked->code,
                    'happened_at' => now(),
                ]);
            }

            $locked->status = SaleStatus::Anulada;
            $locked->canceled_at = now();
            $locked->save();

            return $locked->load(['client', 'seller', 'items.flavors.variant', 'items.options.product', 'items.options.variant', 'payments', 'cashRegisterSession']);
        });
    }
}
