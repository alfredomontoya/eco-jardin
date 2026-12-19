<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Catalog\ArchiveCatalogRecordAction;
use App\Actions\Catalog\RestoreCatalogRecordAction;
use App\Actions\Catalog\SaveComboAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreComboRequest;
use App\Http\Requests\UpdateComboRequest;
use App\Http\Resources\ComboResource;
use App\Models\Combo;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class ComboController extends Controller
{
    private const SORTABLE = ['name', 'price_bs', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Combo::class);

        $search = trim((string) $request->query('q', ''));
        $status = (string) $request->query('status', 'active');
        $sort = (string) $request->query('sort', 'name');
        $direction = strtolower((string) $request->query('direction', 'asc'));
        $perPage = (int) $request->query('per_page', '15');

        $combos = Combo::query()
            ->when($search !== '', function ($query) use ($search): void {
                $term = '%'.addcslashes($search, '%_\\').'%';

                $query->where(function ($query) use ($term): void {
                    $query->where('name', 'like', $term)
                        ->orWhere('description', 'like', $term)
                        ->orWhere('slug', 'like', $term);
                });
            })
            ->when($status === 'trashed', fn ($query) => $query->onlyTrashed())
            ->when($status === 'with', fn ($query) => $query->withTrashed())
            ->with(['items.options.product', 'items.options.variant'])
            ->orderBy(in_array($sort, self::SORTABLE, true) ? $sort : 'name', $direction === 'desc' ? 'desc' : 'asc')
            ->orderBy('id')
            ->paginate(min(max($perPage, 1), 50))
            ->withQueryString();

        return ComboResource::collection($combos)
            ->additional([
                'meta' => [
                    'pagination' => [
                        'current_page' => $combos->currentPage(),
                        'per_page' => $combos->perPage(),
                        'total' => $combos->total(),
                        'last_page' => $combos->lastPage(),
                    ],
                ],
            ])
            ->response();
    }

    public function store(StoreComboRequest $request): JsonResponse
    {
        $combo = app(SaveComboAction::class)->execute($request->validated());

        return (new ComboResource($combo))->response()->setStatusCode(201);
    }

    public function show(Combo $combo): JsonResponse
    {
        Gate::authorize('view', $combo);

        return (new ComboResource($combo->load('items.options.product', 'items.options.variant')))->response();
    }

    public function update(UpdateComboRequest $request, Combo $combo): JsonResponse
    {
        $combo = app(SaveComboAction::class)->execute($request->validated(), $combo);

        return (new ComboResource($combo))->response();
    }

    public function destroy(Request $request, Combo $combo): JsonResponse
    {
        Gate::authorize('delete', $combo);

        /** @var User $actor */
        $actor = $request->user();

        app(ArchiveCatalogRecordAction::class)->execute($combo, $actor);

        return response()->json(['data' => null]);
    }

    public function restore(Request $request, Combo $combo): JsonResponse
    {
        Gate::authorize('restore', $combo);

        /** @var User $actor */
        $actor = $request->user();

        $combo = app(RestoreCatalogRecordAction::class)->execute($combo, $actor);

        return (new ComboResource($combo->load('items.options.product', 'items.options.variant')))->response();
    }
}
