<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Catalog\ArchiveCatalogRecordAction;
use App\Actions\Catalog\RestoreCatalogRecordAction;
use App\Actions\Catalog\SyncProductVariantsAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreProductRequest;
use App\Http\Requests\Api\V1\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

final class ProductController extends Controller
{
    private const SORTABLE = ['name', 'price_bs', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Product::class);

        $search = trim((string) $request->query('q', ''));
        $status = (string) $request->query('status', 'active');
        $sort = (string) $request->query('sort', 'name');
        $direction = strtolower((string) $request->query('direction', 'asc'));
        $perPage = (int) $request->query('per_page', '15');

        $products = Product::query()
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
            ->with(['variants' => fn ($query) => $query->orderBy('id')])
            ->orderBy(in_array($sort, self::SORTABLE, true) ? $sort : 'name', $direction === 'desc' ? 'desc' : 'asc')
            ->orderBy('id')
            ->paginate(min(max($perPage, 1), 50))
            ->withQueryString();

        return ProductResource::collection($products)
            ->additional([
                'meta' => [
                    'pagination' => [
                        'current_page' => $products->currentPage(),
                        'per_page' => $products->perPage(),
                        'total' => $products->total(),
                        'last_page' => $products->lastPage(),
                    ],
                ],
            ])
            ->response();
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $data = $request->validated();

        $product = DB::transaction(function () use ($data): Product {
            $product = Product::query()->create(Arr::except($data, ['variants']));
            app(SyncProductVariantsAction::class)->execute($product, $data['variants'] ?? []);

            return $product;
        });

        return (new ProductResource($product->load(['variants' => fn ($query) => $query->orderBy('id')])))->response()->setStatusCode(201);
    }

    public function show(Product $product): JsonResponse
    {
        Gate::authorize('view', $product);

        return (new ProductResource($product->load(['variants' => fn ($query) => $query->orderBy('id')])))->response();
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($product, $data): void {
            $product->fill(Arr::except($data, ['variants']))->save();
            app(SyncProductVariantsAction::class)->execute($product, $data['variants'] ?? []);
        });

        return (new ProductResource($product->load(['variants' => fn ($query) => $query->orderBy('id')])))->response();
    }

    public function destroy(Request $request, Product $product): JsonResponse
    {
        Gate::authorize('delete', $product);

        /** @var User $actor */
        $actor = $request->user();

        app(ArchiveCatalogRecordAction::class)->execute($product, $actor);

        return response()->json(['data' => null]);
    }

    public function restore(Request $request, Product $product): JsonResponse
    {
        Gate::authorize('restore', $product);

        /** @var User $actor */
        $actor = $request->user();

        $product = app(RestoreCatalogRecordAction::class)->execute($product, $actor);

        return (new ProductResource($product->load(['variants' => fn ($query) => $query->orderBy('id')])))->response();
    }
}
