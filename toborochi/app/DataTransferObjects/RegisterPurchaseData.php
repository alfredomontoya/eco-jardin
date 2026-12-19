<?php

namespace App\DataTransferObjects;

final readonly class RegisterPurchaseData
{
    public function __construct(
        public int $supplyId,
        public int $quantityContainers,
        public string $unitCostBs,
        public string $purchasedAt,
        public ?string $reference,
        public int $userId,
    ) {}
}
