<?php

namespace App\Actions\Dashboard;

use App\Enums\SaleStatus;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Supply;
use Illuminate\Support\Carbon;

final class GetDashboardSummaryAction
{
    /**
     * @return array<string, mixed>
     */
    public function execute(?string $date = null, ?string $dateFrom = null, ?string $dateTo = null): array
    {
        $tz = config('app.timezone');
        $from = $dateFrom ? Carbon::parse($dateFrom, $tz)->startOfDay() : null;
        $to = $dateTo ? Carbon::parse($dateTo, $tz)->endOfDay() : null;

        if ($date && ! $from && ! $to) {
            $from = Carbon::parse($date, $tz)->startOfDay();
            $to = Carbon::parse($date, $tz)->endOfDay();
        }

        if (! $from && ! $to) {
            $from = Carbon::today($tz)->startOfDay();
            $to = Carbon::today($tz)->endOfDay();
        }

        if ($from && ! $to) {
            $to = $from->copy()->endOfDay();
        }

        if (! $from && $to) {
            $from = $to->copy()->startOfDay();
        }

        if ($from->gt($to)) {
            [$from, $to] = [$to->copy()->startOfDay(), $from->copy()->endOfDay()];
        }

        $start = $from->copy();
        $end = $to->copy();
        $day = $start->copy()->startOfDay();

        $confirmed = Sale::query()
            ->where('status', SaleStatus::Confirmada)
            ->whereBetween('confirmed_at', [$start, $end]);

        $totalBs = (string) ((clone $confirmed)->sum('total_bs'));
        $transactions = (int) ((clone $confirmed)->count());
        $points = (string) ((clone $confirmed)->sum('points_earned'));

        $lowStock = Supply::query()
            ->where('is_active', true)
            ->whereColumn('stock_portions', '<=', 'min_stock_portions')
            ->orderByRaw('CASE WHEN stock_portions <= 0 THEN 0 ELSE 1 END')
            ->orderBy('stock_portions')
            ->orderBy('name')
            ->limit(8)
            ->get(['id', 'name', 'stock_portions', 'min_stock_portions']);

        return [
            'date' => $day->toDateString(),
            'date_from' => $start->toDateString(),
            'date_to' => $end->toDateString(),
            'sales_today' => [
                'total_bs' => $this->money($totalBs),
                'transactions' => $transactions,
                'points_earned' => $this->money($points),
            ],
            'sales_by_hour' => $this->salesByHour($start, $end),
            'sales_by_seller' => $this->salesBySeller($start, $end),
            'sales_by_product' => $this->salesByProduct($start, $end),
            'low_stock' => $lowStock->map(fn (Supply $supply): array => [
                'id' => $supply->id,
                'name' => $supply->name,
                'stock_portions' => $this->money((string) $supply->stock_portions),
                'min_stock_portions' => $this->money((string) $supply->min_stock_portions),
                'is_exhausted' => bccomp((string) $supply->stock_portions, '0', 2) <= 0,
            ])->values()->all(),
        ];
    }

    /**
     * @return array<int, array{hour: string, label: string, total_bs: string, transactions: int}>
     */
    private function salesByHour(Carbon $start, Carbon $end): array
    {
        $hourExpr = $this->hourExpression('confirmed_at');

        $rows = Sale::query()
            ->selectRaw("{$hourExpr} as hour, COALESCE(SUM(total_bs), 0) as total_bs, COUNT(*) as transactions")
            ->where('status', SaleStatus::Confirmada)
            ->whereBetween('confirmed_at', [$start, $end])
            ->groupByRaw($hourExpr)
            ->orderByRaw($hourExpr)
            ->get()
            ->keyBy(fn ($row) => (int) $row->hour);

        $result = [];
        foreach (range(8, 20) as $hour) {
            $row = $rows->get($hour);
            $result[] = [
                'hour' => sprintf('%02d:00', $hour),
                'label' => sprintf('%02d', $hour),
                'total_bs' => $this->money((string) ($row->total_bs ?? '0')),
                'transactions' => (int) ($row->transactions ?? 0),
            ];
        }

        foreach ($rows as $hour => $row) {
            $hourInt = (int) $hour;
            if ($hourInt >= 8 && $hourInt <= 20) {
                continue;
            }
            $result[] = [
                'hour' => sprintf('%02d:00', $hourInt),
                'label' => sprintf('%02d', $hourInt),
                'total_bs' => $this->money((string) $row->total_bs),
                'transactions' => (int) $row->transactions,
            ];
        }

        usort($result, fn (array $a, array $b) => strcmp($a['hour'], $b['hour']));

        return $result;
    }

    /**
     * @return array<int, array{seller_id: int, seller_name: string, total_bs: string, transactions: int}>
     */
    private function salesBySeller(Carbon $start, Carbon $end): array
    {
        return Sale::query()
            ->join('users', 'users.id', '=', 'sales.user_id')
            ->selectRaw('sales.user_id as seller_id, users.name as seller_name, COALESCE(SUM(sales.total_bs), 0) as total_bs, COUNT(*) as transactions')
            ->where('sales.status', SaleStatus::Confirmada)
            ->whereBetween('sales.confirmed_at', [$start, $end])
            ->groupBy('sales.user_id', 'users.name')
            ->orderByDesc('total_bs')
            ->limit(10)
            ->get()
            ->map(fn ($row): array => [
                'seller_id' => (int) $row->seller_id,
                'seller_name' => (string) $row->seller_name,
                'total_bs' => $this->money((string) $row->total_bs),
                'transactions' => (int) $row->transactions,
            ])
            ->all();
    }

    /**
     * @return array<int, array{name: string, quantity: int, total_bs: string}>
     */
    private function salesByProduct(Carbon $start, Carbon $end): array
    {
        return SaleItem::query()
            ->join('sales', 'sales.id', '=', 'sale_items.sale_id')
            ->selectRaw('sale_items.name_snapshot as name, COALESCE(SUM(sale_items.quantity), 0) as quantity, COALESCE(SUM(sale_items.line_total_bs), 0) as total_bs')
            ->where('sales.status', SaleStatus::Confirmada)
            ->whereBetween('sales.confirmed_at', [$start, $end])
            ->groupBy('sale_items.name_snapshot')
            ->orderByDesc('total_bs')
            ->limit(6)
            ->get()
            ->map(fn ($row): array => [
                'name' => (string) $row->name,
                'quantity' => (int) $row->quantity,
                'total_bs' => $this->money((string) $row->total_bs),
            ])
            ->all();
    }

    private function hourExpression(string $column): string
    {
        $driver = Sale::query()->getModel()->getConnection()->getDriverName();

        return match ($driver) {
            'sqlite' => "CAST(strftime('%H', {$column}) AS INTEGER)",
            'pgsql' => "CAST(EXTRACT(HOUR FROM {$column}) AS INTEGER)",
            default => "HOUR({$column})",
        };
    }

    private function money(string $value): string
    {
        return number_format((float) $value, 2, '.', '');
    }
}
