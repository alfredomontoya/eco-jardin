<?php

namespace App\DataTransferObjects;

use App\Enums\SaleItemType;

final readonly class SaleItemInput
{
    /**
     * @param  array<int, int>  $variantIds
     * @param  array<int, int>  $optionIds
     */
    public function __construct(
        public SaleItemType $type,
        public int $quantity,
        public ?int $productId = null,
        public ?int $comboId = null,
        public array $variantIds = [],
        public array $optionIds = [],
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        $type = $data['type'] instanceof SaleItemType
            ? $data['type']
            : SaleItemType::from((string) $data['type']);

        return new self(
            type: $type,
            quantity: (int) ($data['quantity'] ?? 1),
            productId: isset($data['product_id']) ? (int) $data['product_id'] : null,
            comboId: isset($data['combo_id']) ? (int) $data['combo_id'] : null,
            variantIds: array_values(array_map('intval', $data['variant_ids'] ?? [])),
            optionIds: array_values(array_map('intval', $data['option_ids'] ?? [])),
        );
    }
}
