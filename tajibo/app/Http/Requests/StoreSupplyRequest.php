<?php

namespace App\Http\Requests;

use App\Models\Supply;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StoreSupplyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Supply::class) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $name = is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name');
        $slug = is_string($this->input('slug')) ? trim($this->input('slug')) : '';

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
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique(Supply::class, 'name')],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique(Supply::class, 'slug')],
            'description' => ['nullable', 'string'],
            'yield_per_container' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'min_stock_portions' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'is_active' => ['boolean'],
        ];
    }
}
