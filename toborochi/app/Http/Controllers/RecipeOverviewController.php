<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductUsageResource;
use App\Models\Product;
use App\Models\ProductUsage;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class RecipeOverviewController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', ProductUsage::class);

        $products = Product::query()
            ->with(['usages' => fn ($query) => $query->orderBy('id'), 'usages.supply'])
            ->orderBy('name')
            ->get()
            ->map(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->name,
                'usages' => ProductUsageResource::collection($product->usages)->resolve(),
            ]);

        return Inertia::render('ProductUsages/Overview', [
            'products' => $products,
        ]);
    }
}
