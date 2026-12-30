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

        $movements = $client->pointMovements()
            ->orderByDesc('happened_at')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return PointMovementResource::collection($movements)
            ->additional([
                'meta' => [
                    'points_balance' => (string) $client->points_balance,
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
