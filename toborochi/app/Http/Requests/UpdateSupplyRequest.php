<?php

namespace App\Http\Requests;

use App\Models\Supply;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpdateSupplyRequest extends FormRequest
{
    public function authorize(): bool
    {
        $supply = $this->route('supply');

        return $supply instanceof Supply && ($this->user()?->can('update', $supply) ?? false);
    }

    protected function prepareForValidation(): void
    {
        $supply = $this->route('supply');
        $name = is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name');
        $slug = is_string($this->input('slug')) ? trim($this->input('slug')) : '';

        if ($slug === '' && $supply instanceof Supply) {
            $slug = $supply->slug;
        }

        $this->merge([
            'name' => $name,
            'slug' => $slug !== '' ? $slug : (is_string($name) ? Str::slug($name).'-'.Str::lower(Str::random(4)) : null),
            'description' => is_string($this->input('description')) && trim($this->input('description')) === '' ? null : $this->input('description'),
            'is_active' => $this->boolean('is_active'),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $supply = $this->route('supply');
        $supplyId = $supply instanceof Supply ? $supply->id : null;

        return [
            'name' => ['required', 'string', 'max:255', Rule::unique(Supply::class, 'name')->ignore($supplyId)],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique(Supply::class, 'slug')->ignore($supplyId)],
            'description' => ['nullable', 'string'],
            'yield_per_container' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'min_stock_portions' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'is_active' => ['boolean'],
        ];
    }
}
