<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Catalog\ArchiveCatalogRecordAction;
use App\Actions\Catalog\RestoreCatalogRecordAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSupplyRequest;
use App\Http\Requests\UpdateSupplyRequest;
use App\Http\Resources\SupplyResource;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class SupplyController extends Controller
{
    private const SORTABLE = ['name', 'stock_portions', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Supply::class);

        $search = trim((string) $request->query('q', ''));
        $status = (string) $request->query('status', 'active');
        $lowStockOnly = $request->boolean('low_stock');
        $sort = (string) $request->query('sort', 'name');
        $direction = strtolower((string) $request->query('direction', 'asc'));
        $perPage = (int) $request->query('per_page', '15');

        $supplies = Supply::query()
            ->when($search !== '', function ($query) use ($search): void {
                $term = '%'.addcslashes($search, '%_\\').'%';

                $query->where(function ($query) use ($term): void {
                    $query->where('name', 'like', $term)
                        ->orWhere('slug', 'like', $term)
                        ->orWhere('description', 'like', $term);
                });
            })
            ->when($status === 'trashed', fn ($query) => $query->onlyTrashed())
            ->when($status === 'with', fn ($query) => $query->withTrashed())
            ->when($lowStockOnly, fn ($query) => $query->lowStock())
            ->orderBy(in_array($sort, self::SORTABLE, true) ? $sort : 'name', $direction === 'desc' ? 'desc' : 'asc')
            ->orderBy('id')
            ->paginate(min(max($perPage, 1), 50))
            ->withQueryString();

        return SupplyResource::collection($supplies)
            ->additional([
                'meta' => [
                    'pagination' => [
                        'current_page' => $supplies->currentPage(),
                        'per_page' => $supplies->perPage(),
                        'total' => $supplies->total(),
                        'last_page' => $supplies->lastPage(),
                    ],
                ],
            ])
            ->response();
    }

    public function store(StoreSupplyRequest $request): JsonResponse
    {
        $supply = Supply::query()->create($request->validated());

        return (new SupplyResource($supply->refresh()))->response()->setStatusCode(201);
    }

    public function show(Supply $supply): JsonResponse
    {
        Gate::authorize('view', $supply);

        return (new SupplyResource($supply))->response();
    }

    public function update(UpdateSupplyRequest $request, Supply $supply): JsonResponse
    {
        $supply->fill($request->validated())->save();

        return (new SupplyResource($supply->refresh()))->response();
    }

    public function destroy(Request $request, Supply $supply): JsonResponse
    {
        Gate::authorize('delete', $supply);

        /** @var User $actor */
        $actor = $request->user();

        app(ArchiveCatalogRecordAction::class)->execute($supply, $actor);

        return response()->json(['data' => null]);
    }

    public function restore(Request $request, Supply $supply): JsonResponse
    {
        Gate::authorize('restore', $supply);

        /** @var User $actor */
        $actor = $request->user();

        $supply = app(RestoreCatalogRecordAction::class)->execute($supply, $actor);

        return (new SupplyResource($supply))->response();
    }
}
