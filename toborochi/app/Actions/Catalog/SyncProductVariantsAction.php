<?php

namespace App\Actions\Catalog;

use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class SyncProductVariantsAction
{
    /**
     * @param  array<int, array<string, mixed>>  $variants
     */
    public function execute(Product $product, array $variants): void
    {
        DB::transaction(function () use ($product, $variants): void {
            $seen = [];

            foreach ($variants as $index => $data) {
                $name = is_string($data['name'] ?? null) ? trim($data['name']) : '';
                $key = mb_strtolower($name);

                if (isset($seen[$key])) {
                    throw ValidationException::withMessages([
                        "variants.$index.name" => 'El sabor ya está registrado para este producto.',
                    ]);
                }

                $seen[$key] = true;

                $variantId = isset($data['id']) ? (int) $data['id'] : null;

                $duplicate = ProductVariant::query()
                    ->where('product_id', $product->id)
                    ->whereRaw('LOWER(name) = ?', [$key])
                    ->when($variantId, fn ($query) => $query->whereKeyNot($variantId))
                    ->exists();

                if ($duplicate) {
                    throw ValidationException::withMessages([
                        "variants.$index.name" => 'El sabor ya está registrado para este producto.',
                    ]);
                }

                $attributes = [
                    'name' => $name,
                    'visible_en_web' => (bool) ($data['visible_en_web'] ?? false),
                    'is_active' => (bool) ($data['is_active'] ?? true),
                ];

                if ($variantId !== null) {
                    /** @var ProductVariant|null $variant */
                    $variant = ProductVariant::query()
                        ->where('product_id', $product->id)
                        ->find($variantId);

                    if ($variant === null) {
                        throw ValidationException::withMessages([
                            "variants.$index.id" => 'El sabor no pertenece a este producto.',
                        ]);
                    }

                    $variant->fill($attributes)->save();

                    continue;
                }

                $product->variants()->create($attributes);
            }
        });
    }
}
