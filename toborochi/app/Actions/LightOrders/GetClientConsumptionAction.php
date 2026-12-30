<?php

namespace App\Actions\LightOrders;

use App\Enums\SaleStatus;
use App\Http\Resources\SaleResource;
use App\Models\Sale;
use Illuminate\Support\Carbon;

final class GetClientConsumptionAction
{
    /**
     * @return array{data: array<int, array<string, mixed>>, meta: array<string, mixed>}
     */
    public function execute(string $dateFrom, string $dateTo, ?string $search = null): array
    {
        $tz = config('app.timezone');
        $from = Carbon::parse($dateFrom, $tz)->startOfDay();
        $to = Carbon::parse($dateTo, $tz)->endOfDay();
        $search = $search !== null ? mb_strtolower(trim($search)) : '';

        $sales = Sale::query()
            ->with([
                'client',
                'seller',
                'items.flavors.variant',
                'items.options.product',
                'items.options.variant',
                'payments',
            ])
            ->whereIn('status', [SaleStatus::Pendiente, SaleStatus::Confirmada])
            ->whereBetween('created_at', [$from, $to])
            ->orderBy('created_at')
            ->orderBy('id')
            ->get();

        $groups = [];
        $totals = $this->emptyTotals();
        $days = [];

        foreach ($sales as $sale) {
            $groupKey = $this->groupKey($sale);

            if (! isset($groups[$groupKey])) {
                $groups[$groupKey] = [
                    'key' => $groupKey,
                    'kind' => $sale->client_id !== null ? 'client' : 'name',
                    'client_id' => $sale->client_id !== null ? (int) $sale->client_id : null,
                    'label' => $this->label($sale),
                    'display_name' => $sale->client?->nombre_completo ?? $sale->customer_name ?? 'Sin nombre',
                    'nick' => $sale->client?->nick,
                    'totals' => $this->emptyTotals(),
                    'days' => [],
                    'orders' => [],
                ];
            }

            $day = $sale->created_at->copy()->timezone($tz)->toDateString();
            $isPending = $sale->status === SaleStatus::Pendiente;
            $order = (new SaleResource($sale))->resolve();
            $order['day'] = $day;

            if (! isset($groups[$groupKey]['days'][$day])) {
                $groups[$groupKey]['days'][$day] = $this->emptyTotals() + ['date' => $day, 'orders' => []];
            }
            if (! isset($days[$day])) {
                $days[$day] = $day;
            }

            $this->accumulate($groups[$groupKey]['totals'], $order['total_bs'], $isPending);
            $this->accumulate($groups[$groupKey]['days'][$day], $order['total_bs'], $isPending);
            $this->accumulate($totals, $order['total_bs'], $isPending);

            $groups[$groupKey]['days'][$day]['orders'][] = $order;
            $groups[$groupKey]['orders'][] = $order;
        }

        $result = array_values(array_filter(
            $groups,
            static fn (array $group): bool => $search === ''
                || str_contains(mb_strtolower((string) $group['label']), $search)
                || str_contains(mb_strtolower((string) $group['display_name']), $search),
        ));

        usort($result, static fn (array $a, array $b): int => bccomp($b['totals']['total_bs'], $a['totals']['total_bs'], 2)
            ?: strcasecmp($a['label'], $b['label']));

        foreach ($result as &$group) {
            krsort($group['days']);
            $group['days'] = array_values($group['days']);
        }
        unset($group);

        krsort($days);

        return [
            'data' => $result,
            'meta' => [
                'today' => Carbon::today($tz)->toDateString(),
                'date_from' => $from->toDateString(),
                'date_to' => $to->toDateString(),
                'days' => array_values($days),
                'timezone' => $tz,
                'totals' => $totals,
            ],
        ];
    }

    /**
     * @return array{pending_count: int, paid_count: int, pending_bs: string, paid_bs: string, total_bs: string}
     */
    private function emptyTotals(): array
    {
        return [
            'pending_count' => 0,
            'paid_count' => 0,
            'pending_bs' => '0.00',
            'paid_bs' => '0.00',
            'total_bs' => '0.00',
        ];
    }

    /**
     * @param  array<string, mixed>  $bucket
     */
    private function accumulate(array &$bucket, string $amount, bool $isPending): void
    {
        $bucket['total_bs'] = bcadd($bucket['total_bs'], $amount, 2);

        if ($isPending) {
            $bucket['pending_count']++;
            $bucket['pending_bs'] = bcadd($bucket['pending_bs'], $amount, 2);
        } else {
            $bucket['paid_count']++;
            $bucket['paid_bs'] = bcadd($bucket['paid_bs'], $amount, 2);
        }
    }

    private function groupKey(Sale $sale): string
    {
        if ($sale->client_id !== null) {
            return 'client:'.$sale->client_id;
        }

        return 'name:'.mb_strtolower(trim((string) ($sale->customer_name ?? 'Sin nombre')));
    }

    private function label(Sale $sale): string
    {
        if ($sale->client?->nick) {
            return '@'.$sale->client->nick;
        }

        return trim((string) ($sale->customer_name ?? 'Sin nombre'));
    }
}
