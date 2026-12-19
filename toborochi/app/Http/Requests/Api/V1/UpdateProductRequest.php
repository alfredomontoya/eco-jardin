<?php

namespace App\Http\Requests\Api\V1;

use App\Http\Requests\UpdateProductRequest as BaseUpdateProductRequest;
use Illuminate\Contracts\Validation\ValidationRule;

final class UpdateProductRequest extends BaseUpdateProductRequest
{
    protected function prepareForValidation(): void
    {
        parent::prepareForValidation();

        $variants = $this->input('variants');
        if (! is_array($variants)) {
            $variants = [];
        }

        $this->merge([
            'variants' => array_values(array_map(
                fn ($variant): array => is_array($variant) ? [
                    'id' => isset($variant['id']) ? (int) $variant['id'] : null,
                    'name' => is_string($variant['name'] ?? null) ? trim($variant['name']) : null,
                    'visible_en_web' => (bool) ($variant['visible_en_web'] ?? false),
                    'is_active' => array_key_exists('is_active', $variant) ? (bool) $variant['is_active'] : true,
                ] : [],
                $variants,
            )),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return parent::rules() + [
            'variants' => ['sometimes', 'array', 'max:50'],
            'variants.*.id' => ['nullable', 'integer', 'exists:product_variants,id'],
            'variants.*.name' => ['required', 'string', 'max:255'],
            'variants.*.visible_en_web' => ['boolean'],
            'variants.*.is_active' => ['boolean'],
        ];
    }
}
