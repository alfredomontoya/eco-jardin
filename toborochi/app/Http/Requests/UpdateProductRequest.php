<?php

namespace App\Http\Requests;

use App\Enums\PointsMultiplier;
use App\Enums\ProductCategory;
use App\Models\Product;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        $product = $this->route('product');

        return $product instanceof Product && ($this->user()?->can('update', $product) ?? false);
    }

    protected function prepareForValidation(): void
    {
        $flavorColor = $this->input('flavor_color');
        $category = $this->input('category');

        $this->merge([
            'name' => is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name'),
            'slug' => is_string($this->input('slug')) && trim($this->input('slug')) !== '' ? trim($this->input('slug')) : null,
            'description' => is_string($this->input('description')) && trim($this->input('description')) === '' ? null : $this->input('description'),
            'flavor_color' => is_string($flavorColor) && trim($flavorColor) !== '' ? strtoupper(trim($flavorColor)) : null,
            'category' => is_string($category) && trim($category) !== '' ? strtolower(trim($category)) : ProductCategory::Otro->value,
            'visible_en_web' => $this->boolean('visible_en_web'),
            'is_promo' => $this->boolean('is_promo'),
            'is_featured' => $this->boolean('is_featured'),
            'is_active' => $this->boolean('is_active'),
        ]);

        if ($this->exists('max_flavors_per_unit')) {
            $this->merge(['max_flavors_per_unit' => (int) $this->input('max_flavors_per_unit')]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $product = $this->route('product');
        $productId = $product instanceof Product ? $product->id : null;

        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique(Product::class, 'slug')->ignore($productId)],
            'description' => ['nullable', 'string'],
            'flavor_color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'category' => ['required', Rule::enum(ProductCategory::class)],
            'price_bs' => ['required', 'numeric', 'min:0'],
            'visible_en_web' => ['boolean'],
            'is_promo' => ['boolean'],
            'is_featured' => ['boolean'],
            'points_multiplier' => ['required', Rule::enum(PointsMultiplier::class)],
            'max_flavors_per_unit' => ['sometimes', 'integer', 'between:1,3'],
            'is_active' => ['boolean'],
        ];
    }
}
