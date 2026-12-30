<?php

namespace App\Http\Resources;

use App\DataTransferObjects\QuotedConsumption;
use App\DataTransferObjects\QuotedSaleItem;
use App\DataTransferObjects\SaleQuote;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin SaleQuote */
class SaleQuoteResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var SaleQuote $quote */
        $quote = $this->resource;

        return [
            'items' => array_map(
                static fn (QuotedSaleItem $item): array => [
                    'item_type' => $item->type->value,
                    'name' => $item->name,
                    'quantity' => $item->quantity,
                    'unit_price_bs' => $item->unitPriceBs,
                    'points_multiplier' => $item->pointsMultiplier,
                    'line_total_bs' => $item->lineTotalBs,
                    'points_earned' => $item->pointsEarned,
                    'product_id' => $item->productId,
                    'combo_id' => $item->comboId,
                    'variant_ids' => $item->variantIds,
                    'sort_order' => $item->sortOrder,
                    'options' => array_map(
                        static fn ($option): array => [
                            'option_id' => $option->optionId,
                            'combo_item_id' => $option->comboItemId,
                            'product_id' => $option->productId,
                            'product_variant_id' => $option->productVariantId,
                            'product_name' => $option->productName,
                            'variant_name' => $option->variantName,
                        ],
                        $item->selectedOptions,
                    ),
                ],
                $quote->items,
            ),
            'consumption' => array_map(
                static fn (QuotedConsumption $line): array => [
                    'supply_id' => $line->supplyId,
                    'supply_name' => $line->supplyName,
                    'quantity_portions' => $line->quantityPortions,
                    'available_portions' => $line->availablePortions,
                    'sufficient' => $line->sufficient,
                ],
                $quote->consumption,
            ),
            'subtotal_bs' => $quote->subtotalBs,
            'takeaway_fee_bs' => $quote->takeawayFeeBs,
            'total_bs' => $quote->totalBs,
            'points_earned' => $quote->pointsEarned,
            'points_promotion_active' => $quote->pointsPromotionActive,
        ];
    }
}
