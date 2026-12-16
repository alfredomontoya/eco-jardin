<?php

namespace App\DataTransferObjects;

final readonly class ConsumptionLine
{
    public function __construct(
        public int $supplyId,
        public string $supplyName,
        public string $quantityPortions,
        public bool $estimated,
    ) {}
}
