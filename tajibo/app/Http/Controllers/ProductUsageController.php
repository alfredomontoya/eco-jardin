<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProductUsageRequest;
use App\Http\Requests\UpdateProductUsageRequest;
use App\Http\Resources\ProductUsageResource;
use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\Supply;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ProductUsageController extends Controller
{
    public function index(Product $product): Response
    {
        Gate::authorize('viewAny', ProductUsage::class);

        $product->load(['usages.supply']);

        return Inertia::render('ProductUsages/Index', [
            'product' => ['id' => $product->id, 'name' => $product->name],
            'usages' => ProductUsageResource::collection($product->usages)->resolve(),
        ]);
    }

    public function create(Product $product): Response
    {
        Gate::authorize('create', ProductUsage::class);

        return Inertia::render('ProductUsages/Create', [
            'product' => ['id' => $product->id, 'name' => $product->name],
            'supplies' => $this->activeSupplies(),
        ]);
    }

    public function store(StoreProductUsageRequest $request, Product $product): RedirectResponse
    {
        $product->usages()->create($request->validated());

        return redirect()->route('products.usages.index', $product)->with('success', 'Receta registrada.');
    }

    public function edit(Product $product, ProductUsage $usage): Response
    {
        Gate::authorize('update', $usage);

        return Inertia::render('ProductUsages/Edit', [
            'product' => ['id' => $product->id, 'name' => $product->name],
            'usage' => (new ProductUsageResource($usage))->resolve(),
            'supplies' => $this->activeSupplies(),
        ]);
    }

    public function update(UpdateProductUsageRequest $request, Product $product, ProductUsage $usage): RedirectResponse
    {
        $usage->update($request->validated());

        return redirect()->route('products.usages.index', $product)->with('success', 'Receta actualizada.');
    }

    public function destroy(Product $product, ProductUsage $usage): RedirectResponse
    {
        Gate::authorize('delete', $usage);

        $usage->delete();

        return redirect()->route('products.usages.index', $product)->with('success', 'Receta eliminada.');
    }

    /**
     * @return array<int, array{id:int,name:string}>
     */
    private function activeSupplies(): array
    {
        return Supply::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Supply $supply): array => ['id' => $supply->id, 'name' => $supply->name])
            ->all();
    }
}
