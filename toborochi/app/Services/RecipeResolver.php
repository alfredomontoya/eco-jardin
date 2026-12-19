<?php

namespace App\Services;

use App\DataTransferObjects\ConsumptionLine;
use App\Models\Combo;
use App\Models\Product;

final class RecipeResolver
{
    /**
     * @return array<int, ConsumptionLine>
     */
    public function forProduct(Product $product, string $quantity = '1.00'): array
    {
        $product->loadMissing('usages.supply');

        $lines = [];

        foreach ($product->usages as $usage) {
            if (! $usage->is_active) {
                continue;
            }

            $lines[] = new ConsumptionLine(
                supplyId: (int) $usage->supply_id,
                supplyName: (string) $usage->supply?->name,
                quantityPortions: bcmul($quantity, (string) $usage->quantity_portions, 2),
                estimated: false,
            );
        }

        return $lines;
    }

    /**
     * Sin opciones seleccionadas se usa el mayor consumo por insumo entre
     * las alternativas de cada item (linea estimada para planeacion).
     *
     * @param  array<int, int>|null  $selectedOptionIds
     * @return array<int, ConsumptionLine>
     */
    public function forCombo(Combo $combo, string $quantity = '1.00', ?array $selectedOptionIds = null): array
    {
        $combo->loadMissing('items.options.product.usages.supply');

        $estimated = $selectedOptionIds === null;
        $bySupply = [];

        foreach ($combo->items as $item) {
            $options = $item->options->filter(
                fn ($option): bool => $selectedOptionIds === null
                    || in_array((int) $option->id, $selectedOptionIds, true),
            );

            if ($options->isEmpty()) {
                continue;
            }

            $itemPortions = bcmul($quantity, (string) $item->quantity, 2);
            $perItem = [];

            foreach ($options as $option) {
                $product = $option->product;

                if (! $product instanceof Product) {
                    continue;
                }

                foreach ($this->forProduct($product, '1.00') as $line) {
                    $candidate = bcmul($itemPortions, $line->quantityPortions, 2);
                    $current = $perItem[$line->supplyId]['quantity'] ?? '0.00';

                    if (bccomp($candidate, $current, 2) > 0) {
                        $perItem[$line->supplyId] = [
                            'name' => $line->supplyName,
                            'quantity' => $candidate,
                        ];
                    }
                }
            }

            foreach ($perItem as $supplyId => $data) {
                $current = $bySupply[$supplyId]['quantity'] ?? '0.00';

                $bySupply[$supplyId] = [
                    'name' => $data['name'],
                    'quantity' => bcadd($current, $data['quantity'], 2),
                ];
            }
        }

        $lines = [];

        foreach ($bySupply as $supplyId => $data) {
            $lines[] = new ConsumptionLine(
                supplyId: (int) $supplyId,
                supplyName: (string) $data['name'],
                quantityPortions: (string) $data['quantity'],
                estimated: $estimated,
            );
        }

        return $lines;
    }
}
