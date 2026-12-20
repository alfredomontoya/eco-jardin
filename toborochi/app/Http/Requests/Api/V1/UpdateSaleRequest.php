<?php

namespace App\Http\Requests\Api\V1;

use App\Http\Requests\Api\V1\Concerns\ValidatesSalePayload;
use App\Models\Sale;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

final class UpdateSaleRequest extends FormRequest
{
    use ValidatesSalePayload;

    public function authorize(): bool
    {
        $sale = $this->route('sale');

        return $sale instanceof Sale
            && Gate::allows('update', $sale)
            && ($this->filled('client') ? Gate::allows('register-pos-client') : true);
    }

    protected function prepareForValidation(): void
    {
        $this->prepareSaleForValidation();
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->saleRules();
    }

    public function withValidator(Validator $validator): void
    {
        $this->validateSaleRelations($validator);
    }
}
