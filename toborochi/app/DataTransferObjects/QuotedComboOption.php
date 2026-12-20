<?php

namespace App\DataTransferObjects;

final readonly class QuotedComboOption
{
    public function __construct(
        public int $optionId,
        public int $comboItemId,
        public int $productId,
        public ?int $productVariantId,
        public string $productName,
        public ?string $variantName,
    ) {}
}
