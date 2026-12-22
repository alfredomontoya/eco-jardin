<?php

namespace App\Http\Requests;

use App\DataTransferObjects\RegisterPurchaseData;
use App\Models\Purchase;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePurchaseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Purchase::class) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $reference = $this->input('reference');

        $this->merge([
            'reference' => is_string($reference) && trim($reference) !== '' ? trim($reference) : null,
            'purchased_at' => is_string($this->input('purchased_at')) && $this->input('purchased_at') !== ''
                ? $this->input('purchased_at')
                : now()->toDateString(),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'supply_id' => [
                'required',
                'integer',
                Rule::exists(Supply::class, 'id')->where('is_active', true),
            ],
            'quantity_containers' => ['required', 'integer', 'min:1', 'max:100000'],
            'unit_cost_bs' => ['required', 'numeric', 'min:0.01', 'max:99999999'],
            'purchased_at' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'reference' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function toDto(): RegisterPurchaseData
    {
        /** @var User $user */
        $user = $this->user();

        return new RegisterPurchaseData(
            supplyId: (int) $this->validated('supply_id'),
            quantityContainers: (int) $this->validated('quantity_containers'),
            unitCostBs: (string) $this->validated('unit_cost_bs'),
            purchasedAt: (string) $this->validated('purchased_at'),
            reference: $this->validated('reference'),
            userId: $user->id,
        );
    }
}
