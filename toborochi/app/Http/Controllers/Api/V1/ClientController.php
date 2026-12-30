<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Clients\ArchiveClientAction;
use App\Actions\Clients\RestoreClientAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreClientRequest;
use App\Http\Requests\UpdateClientRequest;
use App\Http\Resources\ClientResource;
use App\Http\Resources\PointMovementResource;
use App\Models\Client;
use App\Models\PointsCampaign;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class ClientController extends Controller
{
    private const SORTABLE = ['created_at', 'nombre_completo', 'nick'];

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Client::class);

        $search = trim((string) $request->query('q', ''));
        $status = (string) $request->query('status', 'active');
        $sort = (string) $request->query('sort', 'created_at');
        $direction = strtolower((string) $request->query('direction', 'desc'));
        $perPage = (int) $request->query('per_page', '15');

        $clients = Client::query()
            ->when($search !== '', function ($query) use ($search): void {
                $term = '%'.addcslashes($search, '%_\\').'%';

                $query->where(function ($query) use ($term): void {
                    $query->where('nombre_completo', 'like', $term)
                        ->orWhere('nick', 'like', $term)
                        ->orWhere('ci', 'like', $term);
                });
            })
            ->when($status === 'trashed', fn ($query) => $query->onlyTrashed())
            ->when($status === 'with', fn ($query) => $query->withTrashed())
            ->orderBy(in_array($sort, self::SORTABLE, true) ? $sort : 'created_at', $direction === 'asc' ? 'asc' : 'desc')
            ->orderBy('id')
            ->paginate(min(max($perPage, 1), 50))
            ->withQueryString();

        return ClientResource::collection($clients)
            ->additional([
                'meta' => [
                    'pagination' => [
                        'current_page' => $clients->currentPage(),
                        'per_page' => $clients->perPage(),
                        'total' => $clients->total(),
                        'last_page' => $clients->lastPage(),
                    ],
                ],
            ])
            ->response();
    }

    public function store(StoreClientRequest $request): JsonResponse
    {
        $client = Client::query()->create($request->validated());

        return (new ClientResource($client))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Client $client): JsonResponse
    {
        Gate::authorize('view', $client);

        return (new ClientResource($client))->response();
    }

    public function update(UpdateClientRequest $request, Client $client): JsonResponse
    {
        $client->fill($request->validated())->save();

        return (new ClientResource($client->refresh()))->response();
    }

    public function pointMovements(Request $request, Client $client): JsonResponse
    {
        Gate::authorize('view', $client);

        $perPage = min(max((int) $request->query('per_page', '15'), 1), 50);
        $filter = trim((string) $request->query('campaign', 'all'));
        $campaigns = PointsCampaign::query()->orderBy('id')->get();
        $selectedId = ctype_digit($filter) ? (int) $filter : null;

        $movements = $client->pointMovements()
            ->with('campaign')
            ->when($filter === 'base', fn ($query) => $query->whereNull('points_campaign_id'))
            ->when($selectedId !== null, fn ($query) => $query->where('points_campaign_id', $selectedId))
            ->orderByDesc('happened_at')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        $totals = $client->pointMovements()
            ->selectRaw('points_campaign_id, SUM(points) as total_points, COUNT(*) as movements_count')
            ->groupBy('points_campaign_id')
            ->get()
            ->keyBy(fn ($row) => $row->points_campaign_id === null ? 'base' : (string) $row->points_campaign_id);

        $formatRow = fn (?object $row): array => [
            'points' => number_format((float) ($row?->total_points ?? 0), 2, '.', ''),
            'movements_count' => (int) ($row?->movements_count ?? 0),
        ];

        $allPoints = '0.00';
        $allCount = 0;
        foreach ($totals as $row) {
            $allPoints = bcadd($allPoints, number_format((float) $row->total_points, 2, '.', ''), 2);
            $allCount += (int) $row->movements_count;
        }

        $options = [
            array_merge(
                ['id' => null, 'name' => 'Todas las campañas', 'status' => 'all', 'starts_on' => null, 'ends_on' => null],
                ['points' => $allPoints, 'movements_count' => $allCount],
            ),
            array_merge(
                ['id' => null, 'name' => 'Regla base (sin campaña)', 'status' => 'base', 'starts_on' => null, 'ends_on' => null],
                $formatRow($totals->get('base')),
            ),
        ];

        foreach ($campaigns as $campaign) {
            $options[] = array_merge([
                'id' => $campaign->id,
                'name' => $campaign->name,
                'status' => $campaign->status->value,
                'starts_on' => $campaign->starts_on?->toDateString(),
                'ends_on' => $campaign->ends_on?->toDateString(),
            ], $formatRow($totals->get((string) $campaign->id)));
        }

        $selectedKey = $filter === 'base'
            ? 'base'
            : ($selectedId !== null ? (string) $selectedId : null);
        $selectedTotals = $selectedKey === null
            ? ['points' => $allPoints, 'movements_count' => $allCount]
            : $formatRow($totals->get($selectedKey));

        return PointMovementResource::collection($movements)
            ->additional([
                'meta' => [
                    'points_balance' => (string) $client->points_balance,
                    'campaign_points_balance' => $selectedTotals['points'],
                    'campaign' => $filter,
                    'campaigns' => $options,
                    'pagination' => [
                        'current_page' => $movements->currentPage(),
                        'per_page' => $movements->perPage(),
                        'total' => $movements->total(),
                        'last_page' => $movements->lastPage(),
                    ],
                ],
            ])
            ->response();
    }

    public function destroy(Request $request, Client $client): JsonResponse
    {
        Gate::authorize('delete', $client);

        /** @var User $actor */
        $actor = $request->user();

        app(ArchiveClientAction::class)->execute($client, $actor);

        return response()->json(['data' => null]);
    }

    public function restore(Request $request, Client $client): JsonResponse
    {
        Gate::authorize('restore', $client);

        /** @var User $actor */
        $actor = $request->user();

        return (new ClientResource(app(RestoreClientAction::class)->execute($client, $actor)))->response();
    }
}
