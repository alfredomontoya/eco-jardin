<?php

namespace App\Http\Requests;

use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\Supply;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductUsageRequest extends FormRequest
{
    public function authorize(): bool
    {
        $usage = $this->route('usage');

        return $usage instanceof ProductUsage && ($this->user()?->can('update', $usage) ?? false);
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'is_active' => $this->boolean('is_active'),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $product = $this->route('product');
        $usage = $this->route('usage');
        $productId = $product instanceof Product ? $product->id : null;
        $usageId = $usage instanceof ProductUsage ? $usage->id : null;

        return [
            'supply_id' => [
                'required',
                'integer',
                Rule::exists(Supply::class, 'id')->where('is_active', true),
                Rule::unique(ProductUsage::class, 'supply_id')
                    ->ignore($usageId)
                    ->where(fn ($query) => $query->where('product_id', $productId)->whereNull('deleted_at')),
                Rule::unique(ProductUsage::class, 'supply_id')
                    ->ignore($usageId)
                    ->where(fn ($query) => $query->whereNull('deleted_at')),
            ],
            'quantity_portions' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'is_active' => ['boolean'],
        ];
    }
}
