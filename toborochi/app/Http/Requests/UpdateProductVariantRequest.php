<?php

namespace App\Http\Requests;

use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductVariantRequest extends FormRequest
{
    public function authorize(): bool
    {
        $product = $this->route('product');
        $variant = $this->route('variant');

        return $product instanceof Product
            && $variant instanceof ProductVariant
            && $variant->product_id === $product->id
            && ($this->user()?->can('update', $variant) ?? false);
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name'),
            'visible_en_web' => $this->boolean('visible_en_web'),
            'is_active' => $this->boolean('is_active'),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $product = $this->route('product');
        $variant = $this->route('variant');
        $productId = $product instanceof Product ? $product->id : 0;
        $variantId = $variant instanceof ProductVariant ? $variant->id : null;

        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('product_variants', 'name')->where('product_id', $productId)->ignore($variantId)],
            'visible_en_web' => ['boolean'],
            'is_active' => ['boolean'],
        ];
    }
}
