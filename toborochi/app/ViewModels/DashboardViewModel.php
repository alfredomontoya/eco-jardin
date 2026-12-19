<?php

namespace App\ViewModels;

use App\Http\Resources\SupplyResource;
use App\Models\Supply;

final class DashboardViewModel
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $lowStock = Supply::query()
            ->lowStock()
            ->where('is_active', true)
            ->orderBy('stock_portions')
            ->get();

        return [
            'low_stock_supplies' => SupplyResource::collection($lowStock)->resolve(),
            'sales_summary' => [
                'available' => false,
                'total_bs' => '0.00',
                'transactions' => 0,
                'message' => 'Las ventas se habilitarán en la siguiente fase.',
            ],
            'charts' => [
                'by_hour' => [],
                'by_user' => [],
                'by_product' => [],
            ],
        ];
    }
}
