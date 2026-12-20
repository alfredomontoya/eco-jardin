<?php

namespace App\Http\Resources;

use App\Models\SalePayment;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin SalePayment */
class SalePaymentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'method' => $this->method->value,
            'method_label' => $this->method->label(),
            'amount_bs' => (string) $this->amount_bs,
        ];
    }
}
