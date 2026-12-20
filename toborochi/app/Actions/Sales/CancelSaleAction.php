<?php

namespace App\Actions\Sales;

use App\Enums\InventoryMovementType;
use App\Enums\PointMovementType;
use App\Enums\SaleStatus;
use App\Exceptions\InvalidSaleStateException;
use App\Models\Client;
use App\Models\InventoryMovement;
use App\Models\PointMovement;
use App\Models\Sale;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class CancelSaleAction
{
    public function execute(Sale $sale, User $actor): Sale
    {
        return DB::transaction(function () use ($sale, $actor): Sale {
            $locked = Sale::query()->whereKey($sale->id)->lockForUpdate()->firstOrFail();

            if ($locked->status !== SaleStatus::Confirmada) {
                throw new InvalidSaleStateException('Solo se puede anular una venta confirmada.');
            }

            $movements = InventoryMovement::query()
                ->where('sale_id', $locked->id)
                ->where('movement_type', InventoryMovementType::Venta)
                ->get();

            $supplyIds = $movements
                ->map(static fn (InventoryMovement $movement): int => (int) $movement->supply_id)
                ->unique()
                ->all();

            $supplies = Supply::query()
                ->whereIn('id', $supplyIds)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($movements as $movement) {
                $supply = $supplies->get($movement->supply_id);

                if (! $supply) {
                    continue;
                }

                $balanceBefore = (string) $supply->stock_portions;
                $returned = ltrim((string) $movement->quantity_portions, '-');
                $balanceAfter = bcadd($balanceBefore, $returned, 2);

                $supply->stock_portions = $balanceAfter;
                $supply->save();

                InventoryMovement::query()->create([
                    'supply_id' => $supply->id,
                    'purchase_id' => null,
                    'sale_id' => $locked->id,
                    'user_id' => $actor->id,
                    'movement_type' => InventoryMovementType::Devolucion,
                    'quantity_portions' => $returned,
                    'balance_after_portions' => $balanceAfter,
                    'reference' => $locked->code,
                    'notes' => 'Reverso de inventario por anulación de venta.',
                    'happened_at' => now(),
                ]);
            }

            $earned = (string) $locked->points_earned;
            if (bccomp($earned, '0.00', 2) === 1 && $locked->client_id) {
                $client = Client::query()->whereKey($locked->client_id)->lockForUpdate()->firstOrFail();
                $balanceBefore = (string) $client->points_balance;
                $balanceAfter = bcsub($balanceBefore, $earned, 2);

                $client->points_balance = $balanceAfter;
                $client->save();

                PointMovement::query()->create([
                    'client_id' => $client->id,
                    'sale_id' => $locked->id,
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



