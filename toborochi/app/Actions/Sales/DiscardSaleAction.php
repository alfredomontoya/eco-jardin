<?php

namespace App\Actions\Sales;

use App\Enums\SaleStatus;
use App\Exceptions\InvalidSaleStateException;
use App\Models\Sale;
use Illuminate\Support\Facades\DB;

final class DiscardSaleAction
{
    public function execute(Sale $sale): Sale
    {
        return DB::transaction(function () use ($sale): Sale {
            $locked = Sale::query()->whereKey($sale->id)->lockForUpdate()->firstOrFail();

            if ($locked->status !== SaleStatus::Pendiente) {
                throw new InvalidSaleStateException('Solo se puede descartar una venta pendiente.');
            }

            $locked->status = SaleStatus::Descartada;
            $locked->discarded_at = now();
            $locked->save();

            return $locked->load(['client', 'seller', 'items.flavors.variant', 'items.options.product', 'payments']);
        });
    }
}
