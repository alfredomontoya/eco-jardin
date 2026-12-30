<?php

namespace App\Actions\Sales;

use App\Actions\Inventory\DeductSaleStockAction;
use App\Enums\SaleStatus;
use App\Exceptions\InvalidSaleStateException;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class DiscardSaleAction
{
    public function __construct(private readonly DeductSaleStockAction $stock) {}

    public function execute(Sale $sale, User $actor): Sale
    {
        return DB::transaction(function () use ($sale, $actor): Sale {
            $locked = Sale::query()->whereKey($sale->id)->lockForUpdate()->firstOrFail();

            if ($locked->status !== SaleStatus::Pendiente) {
                throw new InvalidSaleStateException('Solo se puede descartar una venta pendiente.');
            }

            if ($locked->stock_deducted_at !== null) {
                $this->stock->restore($locked, $actor, 'Reverso de inventario por descarte de pedido.');
            }

            $locked->status = SaleStatus::Descartada;
            $locked->discarded_at = now();
            $locked->save();

            return $locked->load(['client', 'seller', 'items.flavors.variant', 'items.options.product', 'items.options.variant', 'payments']);
        });
    }
}
