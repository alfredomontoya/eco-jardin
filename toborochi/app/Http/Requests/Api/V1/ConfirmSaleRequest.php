<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Sale;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Validator;

final class ConfirmSaleRequest extends FormRequest
{
    public function authorize(): bool
    {
        $sale = $this->route('sale');

        return $sale instanceof Sale && Gate::allows('confirm', $sale);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'payments' => ['required', 'array'],
            'payments.qr' => ['nullable', 'numeric', 'min:0'],
            'payments.efectivo' => ['nullable', 'numeric', 'min:0'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'payments.required' => 'Debes indicar el pago para confirmar la venta.',
            'payments.qr.min' => 'El monto QR no puede ser negativo.',
            'payments.efectivo.min' => 'El monto en efectivo no puede ser negativo.',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $qr = (float) ($this->input('payments.qr', 0) ?? 0);
            $cash = (float) ($this->input('payments.efectivo', 0) ?? 0);

            if ($qr <= 0 && $cash <= 0) {
                $validator->errors()->add('payments', 'Ingresa un monto en QR, efectivo o ambos.');
            }
        });
    }

    public function qrAmount(): string
    {
        return number_format((float) ($this->input('payments.qr', 0) ?? 0), 2, '.', '');
    }

    public function cashAmount(): string
    {
        return number_format((float) ($this->input('payments.efectivo', 0) ?? 0), 2, '.', '');
    }
}
