<?php

namespace App\DataTransferObjects;

use App\Enums\SaleItemType;

final readonly class QuotedSaleItem
{
    /**
     * @param  array<int, int>  $variantIds
     * @param  array<int, QuotedComboOption>  $selectedOptions
     */
    public function __construct(
        public SaleItemType $type,
        public string $name,
        public int $quantity,
        public string $unitPriceBs,
        public string $pointsMultiplier,
        public string $lineTotalBs,
        public string $pointsEarned,
        public ?int $productId,
        public ?int $comboId,
        public array $variantIds,
        public array $selectedOptions,
        public int $sortOrder,
    ) {}
}
