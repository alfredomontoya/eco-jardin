<?php

namespace App\DataTransferObjects;

final readonly class SaleQuote
{
    /**
     * @param  array<int, QuotedSaleItem>  $items
     * @param  array<int, QuotedConsumption>  $consumption
     */
    public function __construct(
        public array $items,
        public array $consumption,
        public string $subtotalBs,
        public string $takeawayFeeBs,
        public string $totalBs,
        public string $pointsEarned,
        public bool $pointsPromotionActive,
    ) {}
}
