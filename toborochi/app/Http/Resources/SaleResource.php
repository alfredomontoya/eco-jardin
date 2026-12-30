<?php

namespace App\Http\Resources;

use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Sale */
class SaleResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'client_id' => $this->client_id ? (int) $this->client_id : null,
            'customer_name' => $this->customer_name,
            'client' => new ClientResource($this->whenLoaded('client')),
            'seller_id' => (int) $this->user_id,
            'seller_name' => $this->whenLoaded('seller', fn () => $this->seller?->name),
            'cash_register_session_id' => $this->cash_register_session_id ? (int) $this->cash_register_session_id : null,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'is_takeaway' => (bool) $this->is_takeaway,
            'takeaway_fee_bs' => (string) $this->takeaway_fee_bs,
            'subtotal_bs' => (string) $this->subtotal_bs,
            'total_bs' => (string) $this->total_bs,
            'paid_total_bs' => (string) $this->paid_total_bs,
            'change_bs' => (string) $this->change_bs,
            'points_earned' => (string) $this->points_earned,
            'client_points_balance' => $this->whenLoaded('client', fn () => $this->client !== null
                ? (string) $this->client->points_balance
                : null),
            'confirmed_at' => $this->confirmed_at?->toISOString(),
            'stock_deducted_at' => $this->stock_deducted_at?->toISOString(),
            'stock_deducted' => $this->stock_deducted_at !== null,
            'discarded_at' => $this->discarded_at?->toISOString(),
            'canceled_at' => $this->canceled_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'items' => SaleItemResource::collection($this->whenLoaded('items')),
            'payments' => SalePaymentResource::collection($this->whenLoaded('payments')),
        ];
    }
}
