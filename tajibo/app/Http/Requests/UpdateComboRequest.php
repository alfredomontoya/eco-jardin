<?php

namespace App\Http\Requests;

use App\Enums\PointsMultiplier;
use App\Models\Combo;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateComboRequest extends FormRequest
{
    public function authorize(): bool
    {
        $combo = $this->route('combo');

        return $combo instanceof Combo && ($this->user()?->can('update', $combo) ?? false);
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name'),
            'slug' => is_string($this->input('slug')) && trim($this->input('slug')) !== '' ? trim($this->input('slug')) : null,
            'description' => is_string($this->input('description')) && trim($this->input('description')) === '' ? null : $this->input('description'),
            'visible_en_web' => $this->boolean('visible_en_web'),
            'is_promo' => $this->boolean('is_promo'),
            'is_featured' => $this->boolean('is_featured'),
            'is_active' => $this->boolean('is_active'),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $combo = $this->route('combo');
        $comboId = $combo instanceof Combo ? $combo->id : null;

        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique(Combo::class, 'slug')->ignore($comboId)],
            'description' => ['nullable', 'string'],
            'price_bs' => ['required', 'numeric', 'min:0'],
            'visible_en_web' => ['boolean'],
            'is_promo' => ['boolean'],
            'is_featured' => ['boolean'],
            'points_multiplier' => ['required', Rule::enum(PointsMultiplier::class)],
            'is_active' => ['boolean'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.label' => ['required', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'items.*.sort_order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'items.*.options' => ['required', 'array', 'min:1'],
            'items.*.options.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.options.*.product_variant_id' => ['nullable', 'integer', 'exists:product_variants,id'],
        ];
    }
}
