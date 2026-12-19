<?php

namespace App\Http\Controllers;

use App\Actions\Catalog\SaveComboAction;
use App\Enums\PointsMultiplier;
use App\Http\Requests\StoreComboRequest;
use App\Http\Requests\UpdateComboRequest;
use App\Http\Resources\ComboResource;
use App\Models\Combo;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ComboController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Combo::class);

        $combos = Combo::query()
            ->with(['items.options.product', 'items.options.variant'])
            ->orderBy('name')
            ->get();

        return Inertia::render('Combos/Index', [
            'combos' => ComboResource::collection($combos)->resolve(),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Combo::class);

        return Inertia::render('Combos/Create', [
            'points_multipliers' => $this->pointsMultipliers(),
            'products' => $this->productOptions(),
        ]);
    }

    public function store(StoreComboRequest $request): RedirectResponse
    {
        app(SaveComboAction::class)->execute($request->validated());

        return redirect()->route('combos.index')->with('success', 'Combo registrado.');
    }

    public function edit(Combo $combo): Response
    {
        Gate::authorize('update', $combo);

        $combo->load(['items.options.product', 'items.options.variant']);

        return Inertia::render('Combos/Edit', [
            'combo' => (new ComboResource($combo))->resolve(),
            'points_multipliers' => $this->pointsMultipliers(),
            'products' => $this->productOptions(),
        ]);
    }

    public function update(UpdateComboRequest $request, Combo $combo): RedirectResponse
    {
        app(SaveComboAction::class)->execute($request->validated(), $combo);

        return redirect()->route('combos.index')->with('success', 'Combo actualizado.');
    }

    public function destroy(Combo $combo): RedirectResponse
    {
        Gate::authorize('delete', $combo);

        $combo->delete();

        return redirect()->route('combos.index')->with('success', 'Combo eliminado.');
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

    /**
     * @return array<int, array<string, mixed>>
     */
    private function productOptions(): array
    {
        $products = Product::query()
            ->with(['variants' => fn ($q) => $q->orderBy('name')])
            ->orderBy('name')
            ->get(['id', 'name', 'price_bs', 'is_active']);

        return $products->map(fn (Product $p): array => [
            'id' => $p->id,
            'name' => $p->name,
            'price_bs' => (string) $p->price_bs,
            'is_active' => (bool) $p->is_active,
            'variants' => $p->variants->map(fn ($v): array => [
                'id' => $v->id,
                'name' => $v->name,
                'is_active' => (bool) $v->is_active,
            ])->values()->all(),
        ])->values()->all();
    }
}
