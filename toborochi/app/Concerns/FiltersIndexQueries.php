<?php

namespace App\Concerns;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

trait FiltersIndexQueries
{
    /**
     * @param  array<int, string>  $searchable
     * @param  array<string, string>  $booleanFilters  columna => nombre del query param
     */
    protected function paginateIndex(
        Builder $query,
        Request $request,
        array $searchable = [],
        array $booleanFilters = [],
        ?string $activeColumn = null,
        ?string $dateColumn = null,
        ?string $roleColumn = null,
        array $allowedRoles = [],
    ): LengthAwarePaginator {
        $search = trim($this->queryString($request, 'q'));

        if ($search !== '' && $searchable !== []) {
            $term = '%'.addcslashes($search, '%_\\').'%';

            $query->where(function (Builder $builder) use ($searchable, $term): void {
                foreach ($searchable as $column) {
                    $builder->orWhere($column, 'like', $term);
                }
            });
        }

        foreach ($booleanFilters as $column => $parameter) {
            $value = $request->query($parameter);

            if (in_array($value, ['1', 1, true, 'true'], true)) {
                $query->where($column, true);
            } elseif (in_array($value, ['0', 0, false, 'false'], true)) {
                $query->where($column, false);
            }
        }

        $status = $this->queryString($request, 'estado');

        if ($activeColumn !== null && in_array($status, ['activo', 'inactivo'], true)) {
            $query->where($activeColumn, $status === 'activo');
        }

        if ($dateColumn !== null) {
            $from = $this->queryString($request, 'from');
            $to = $this->queryString($request, 'to');

            if (Carbon::hasFormat($from, 'Y-m-d')) {
                $query->whereDate($dateColumn, '>=', $from);
            }

            if (Carbon::hasFormat($to, 'Y-m-d')) {
                $query->whereDate($dateColumn, '<=', $to);
            }
        }

        $role = $this->queryString($request, 'role');

        if ($roleColumn !== null && $role !== '' && ($allowedRoles === [] || in_array($role, $allowedRoles, true))) {
            $query->where($roleColumn, $role);
        }

        return $query->paginate(10);
    }

    /**
     * @return array<string, string>
     */
    protected function indexFilters(Request $request): array
    {
        return [
            'q' => $this->queryString($request, 'q'),
            'estado' => $this->queryString($request, 'estado'),
            'visible_en_web' => $this->queryString($request, 'visible_en_web'),
            'is_promo' => $this->queryString($request, 'is_promo'),
            'is_featured' => $this->queryString($request, 'is_featured'),
            'from' => $this->queryString($request, 'from'),
            'to' => $this->queryString($request, 'to'),
            'role' => $this->queryString($request, 'role'),
        ];
    }

    private function queryString(Request $request, string $key): string
    {
        $value = $request->query($key);

        return is_scalar($value) ? trim((string) $value) : '';
    }
}
