<?php

namespace App\Http\Resources;

use App\Models\CashRegisterSession;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin CashRegisterSession */
class CashRegisterSessionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'business_date' => $this->business_date?->toDateString(),
            'mode' => $this->mode,
            'status' => $this->status->value,
            'opening_amount_bs' => (string) $this->opening_amount_bs,
            'expected_cash_bs' => (string) $this->expected_cash_bs,
            'expected_qr_bs' => (string) $this->expected_qr_bs,
            'expected_total_bs' => (string) $this->expected_total_bs,
            'counted_cash_bs' => $this->counted_cash_bs !== null ? (string) $this->counted_cash_bs : null,
            'difference_bs' => $this->difference_bs !== null ? (string) $this->difference_bs : null,
            'opened_at' => $this->opened_at?->toISOString(),
            'closed_at' => $this->closed_at?->toISOString(),
            'auto_closed_at' => $this->auto_closed_at?->toISOString(),
            'opened_by' => $this->whenLoaded('openedBy', fn () => ['id' => $this->openedBy?->id, 'name' => $this->openedBy?->name]),
            'closed_by' => $this->whenLoaded('closedBy', fn () => ['id' => $this->closedBy?->id, 'name' => $this->closedBy?->name]),
            'notes' => $this->notes,
        ];
    }
}
