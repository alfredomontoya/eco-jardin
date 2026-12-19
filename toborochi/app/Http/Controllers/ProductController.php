<?php

namespace App\Http\Controllers;

use App\Enums\PointsMultiplier;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Product::class);

        $products = Product::query()
            ->with(['variants' => fn ($q) => $q->orderBy('name')])
            ->orderBy('name')
            ->get();

        return Inertia::render('Products/Index', [
            'products' => ProductResource::collection($products)->resolve(),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Product::class);

        return Inertia::render('Products/Create', [
            'points_multipliers' => $this->pointsMultipliers(),
        ]);
    }

    public function store(StoreProductRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = $data['slug'] ?? Str::slug($data['name']).'-'.Str::lower(Str::random(4));

        Product::query()->create($data);

        return redirect()->route('products.index')->with('success', 'Producto registrado.');
    }

    public function edit(Product $product): Response
    {
        Gate::authorize('update', $product);

        $product->load(['variants' => fn ($q) => $q->orderBy('name')]);

        return Inertia::render('Products/Edit', [
            'product' => (new ProductResource($product))->resolve(),
            'points_multipliers' => $this->pointsMultipliers(),
        ]);
    }

    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = $data['slug'] ?? $product->slug;

        $product->update($data);

        return redirect()->route('products.index')->with('success', 'Producto actualizado.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        Gate::authorize('delete', $product);

        $product->delete();

        return redirect()->route('products.index')->with('success', 'Producto eliminado.');
    }

    /**
     * @return array<int, array{value:string,label:string}>
     */
    private function pointsMultipliers(): array
    {
        return array_map(
            fn (PointsMultiplier $m): array => ['value' => $m->value, 'label' => $m->label()],
            PointsMultiplier::cases()
        );
    }
}
