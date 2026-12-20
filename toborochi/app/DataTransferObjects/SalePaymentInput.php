<?php

namespace App\DataTransferObjects;

final readonly class SalePaymentInput
{
    public function __construct(
        public string $qrBs,
        public string $cashBs,
    ) {}

    public static function fromAmounts(string $qrBs, string $cashBs): self
    {
        return new self(
            qrBs: number_format((float) $qrBs, 2, '.', ''),
            cashBs: number_format((float) $cashBs, 2, '.', ''),
        );
    }

    public function totalPaidBs(): string
    {
        return bcadd($this->qrBs, $this->cashBs, 2);
    }
}
