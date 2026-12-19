<?php

namespace App\Actions\Catalog;

use App\Models\Combo;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class SaveComboAction
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function execute(array $data, ?Combo $combo = null): Combo
    {
        $this->validateComboOptions($data['items']);

        return DB::transaction(function () use ($data, $combo): Combo {
            $attributes = [
                'name' => $data['name'],
                'description' => $data['description'] ?? null,
                'price_bs' => $data['price_bs'],
                'visible_en_web' => $data['visible_en_web'] ?? false,
                'is_promo' => $data['is_promo'] ?? false,
                'is_featured' => $data['is_featured'] ?? false,
                'points_multiplier' => $data['points_multiplier'],
                'is_active' => $data['is_active'] ?? true,
            ];

            if ($combo === null) {
                $combo = Combo::query()->create($attributes + [
                    'slug' => $data['slug'] ?? Str::slug($data['name']).'-'.Str::lower(Str::random(4)),
                ]);
            } else {
                $combo->update($attributes + ['slug' => $data['slug'] ?? $combo->slug]);
                $combo->items()->delete();
            }

            foreach ($data['items'] as $index => $itemData) {
                $item = $combo->items()->create([
                    'label' => $itemData['label'],
                    'quantity' => $itemData['quantity'],
                    'sort_order' => $itemData['sort_order'] ?? $index,
                ]);

                foreach ($itemData['options'] as $optionData) {
                    $item->options()->create([
                        'product_id' => $optionData['product_id'],
                        'product_variant_id' => $optionData['product_variant_id'] ?? null,
                    ]);
                }
            }

            return $combo->load('items.options.product', 'items.options.variant');
        });
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     */
    private function validateComboOptions(array $items): void
    {
        $variantIds = [];

        foreach ($items as $item) {
            foreach (($item['options'] ?? []) as $option) {
                if (! empty($option['product_variant_id'])) {
                    $variantIds[] = (int) $option['product_variant_id'];
                }
            }
        }

        $variantsById = ProductVariant::query()
            ->whereIn('id', array_values(array_unique($variantIds)))
            ->get(['id', 'product_id'])
            ->keyBy('id');

        foreach ($items as $itemIndex => $item) {
            foreach (($item['options'] ?? []) as $optionIndex => $option) {
                $variantId = $option['product_variant_id'] ?? null;
                if ($variantId === null) {
                    continue;
                }

                $variant = $variantsById->get((int) $variantId);
                if ($variant === null || (int) $variant->product_id !== (int) $option['product_id']) {
                    throw ValidationException::withMessages([
                        "items.$itemIndex.options.$optionIndex.product_variant_id" => 'La variante no pertenece al producto seleccionado.',
                    ]);
                }
            }
        }
    }
}
