<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProductVariantRequest;
use App\Http\Requests\UpdateProductVariantRequest;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class ProductVariantController extends Controller
{
    public function store(StoreProductVariantRequest $request, Product $product): RedirectResponse
    {
        $product->variants()->create($request->validated());

        return redirect()->route('products.edit', $product)->with('success', 'Sabor/variante agregado.');
    }

    public function update(UpdateProductVariantRequest $request, Product $product, ProductVariant $variant): RedirectResponse
    {
        $variant->update($request->validated());

        return redirect()->route('products.edit', $product)->with('success', 'Sabor/variante actualizado.');
    }

    public function destroy(Product $product, ProductVariant $variant): RedirectResponse
    {
        Gate::authorize('delete', $variant);
        abort_unless($variant->product_id === $product->id, 404);

        $variant->delete();

        return redirect()->route('products.edit', $product)->with('success', 'Sabor/variante eliminado.');
    }
}
