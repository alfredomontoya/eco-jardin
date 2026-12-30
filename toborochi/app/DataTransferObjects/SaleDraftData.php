<?php

namespace App\DataTransferObjects;

final readonly class SaleDraftData
{
    /**
     * @param  array<int, SaleItemInput>  $items
     */
    public function __construct(
        public int $userId,
        public array $items,
        public ?int $clientId = null,
        public ?string $customerName = null,
        public ?RegisterClientData $client = null,
        public bool $isTakeaway = false,
        public string $takeawayFeeBs = '0.00',
        public bool $deductStockOnCreate = false,
    ) {}

    /**
     * @param  array<string, mixed>  $validated
     */
    public static function fromValidated(
        array $validated,
        int $userId,
        string $takeawayFeeBs,
        bool $deductStockOnCreate = false,
    ): self {
        $items = array_map(
            static fn (array $item): SaleItemInput => SaleItemInput::fromArray($item),
            $validated['items'] ?? [],
        );

        $client = isset($validated['client'])
            ? RegisterClientData::fromArray($validated['client'])
            : null;

        $customerName = isset($validated['customer_name'])
            ? trim((string) $validated['customer_name'])
            : null;

        return new self(
            userId: $userId,
            items: $items,
            clientId: isset($validated['client_id']) ? (int) $validated['client_id'] : null,
            customerName: $customerName !== '' ? $customerName : null,
            client: $client,
            isTakeaway: (bool) ($validated['is_takeaway'] ?? false),
            takeawayFeeBs: $takeawayFeeBs,
            deductStockOnCreate: $deductStockOnCreate,
        );
    }
}
