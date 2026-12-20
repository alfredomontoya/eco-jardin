<?php

namespace App\DataTransferObjects;

final readonly class QuotedConsumption
{
    public function __construct(
        public int $supplyId,
        public string $supplyName,
        public string $quantityPortions,
        public string $availablePortions,
        public bool $sufficient,
    ) {}
}
