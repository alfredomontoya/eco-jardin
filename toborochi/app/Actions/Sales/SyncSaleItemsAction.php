<?php

namespace App\Actions\Sales;

use App\DataTransferObjects\SaleQuote;
use App\Models\Sale;

final class SyncSaleItemsAction
{
    public function execute(Sale $sale, SaleQuote $quote): void
    {
        $sale->items()->delete();

        foreach ($quote->items as $quoted) {
            $item = $sale->items()->create([
                'item_type' => $quoted->type,
                'name_snapshot' => $quoted->name,
                'product_id' => $quoted->productId,
                'combo_id' => $quoted->comboId,
                'quantity' => $quoted->quantity,
                'unit_price_bs' => $quoted->unitPriceBs,
                'points_multiplier' => $quoted->pointsMultiplier,
                'line_total_bs' => $quoted->lineTotalBs,
                'points_earned' => $quoted->pointsEarned,
                'sort_order' => $quoted->sortOrder,
            ]);

            foreach ($quoted->variantIds as $sortOrder => $variantId) {
                $item->flavors()->create([
                    'product_variant_id' => $variantId,
                    'sort_order' => $sortOrder,
                ]);
            }

            foreach ($quoted->selectedOptions as $sortOrder => $option) {
                $item->options()->create([
                    'combo_item_option_id' => $option->optionId,
                    'combo_item_id' => $option->comboItemId,
                    'product_id' => $option->productId,
                    'product_variant_id' => $option->productVariantId,
                    'sort_order' => $sortOrder,
                ]);
            }
        }
    }
}
