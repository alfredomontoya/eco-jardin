<?php

namespace App\Http\Controllers;

use App\Enums\PointsMultiplier;
use App\Http\Requests\StoreComboRequest;
use App\Http\Requests\UpdateComboRequest;
use App\Http\Resources\ComboResource;
use App\Http\Resources\ProductResource;
use App\Models\Combo;
use App\Models\ComboItem;
use App\Models\ComboItemOption;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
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
        $data = $request->validated();
        $this->validateComboOptions($data['items']);

        DB::transaction(function () use ($data): void {
            $combo = Combo::query()->create([
                'name' => $data['name'],
                'slug' => $data['slug'] ?? Str::slug($data['name']).'-'.Str::lower(Str::random(4)),
                'description' => $data['description'] ?? null,
                'price_bs' => $data['price_bs'],
                'visible_en_web' => $data['visible_en_web'] ?? false,
                'is_promo' => $data['is_promo'] ?? false,
                'is_featured' => $data['is_featured'] ?? false,
                'points_multiplier' => $data['points_multiplier'],
                'is_active' => $data['is_active'] ?? true,
            ]);

            $this->syncItems($combo, $data['items']);
        });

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
        $data = $request->validated();
        $this->validateComboOptions($data['items']);

        DB::transaction(function () use ($combo, $data): void {
            $combo->update([
                'name' => $data['name'],
                'slug' => $data['slug'] ?? $combo->slug,
                'description' => $data['description'] ?? null,
                'price_bs' => $data['price_bs'],
                'visible_en_web' => $data['visible_en_web'] ?? false,
                'is_promo' => $data['is_promo'] ?? false,
                'is_featured' => $data['is_featured'] ?? false,
                'points_multiplier' => $data['points_multiplier'],
                'is_active' => $data['is_active'] ?? true,
            ]);

            $combo->items()->delete();
            $this->syncItems($combo, $data['items']);
        });

        return redirect()->route('combos.index')->with('success', 'Combo actualizado.');
    }

    public function destroy(Combo $combo): RedirectResponse
    {
        Gate::authorize('delete', $combo);

        $combo->delete();

        return redirect()->route('combos.index')->with('success', 'Combo eliminado.');
    }

    /**
     * @param array<int, array<string, mixed>> $items
     */
    private function syncItems(Combo $combo, array $items): void
    {
        foreach ($items as $index => $itemData) {
            $item = $combo->items()->create([
                'label' => $itemData['label'],
                'quantity' => $itemData['quantity'],
                'sort_order' => $itemData['sort_order'] ?? $index,
            ]);

            foreach ($itemData['options'] as $optionData) {
                $item->options()->create([
                    'product_id' => $optionData['product_id'],
                    'product_variant_id' => $optionData['product_variant_id'] ?? null,
                ]);
            }
        }
    }

    /**
     * @param array<int, array<string, mixed>> $items
     */
    private function validateComboOptions(array $items): void
    {
        $variantIds = [];
        foreach ($items as $item) {
            foreach (($item['options'] ?? []) as $option) {
                if (! empty($option['product_variant_id'])) {
                    $variantIds[] = (int) $option['product_variant_id'];
                }
            }
        }

        $variantsById = ProductVariant::query()
            ->whereIn('id', array_values(array_unique($variantIds)))
            ->get(['id', 'product_id'])
            ->keyBy('id');

        foreach ($items as $itemIndex => $item) {
            foreach (($item['options'] ?? []) as $optionIndex => $option) {
                $variantId = $option['product_variant_id'] ?? null;
                if ($variantId === null) {
                    continue;
                }
                $variant = $variantsById->get((int) $variantId);
                if ($variant === null || (int) $variant->product_id !== (int) $option['product_id']) {
                    throw ValidationException::withMessages([
                        "items.$itemIndex.options.$optionIndex.product_variant_id" => 'La variante no pertenece al producto seleccionado.',
                    ]);
                }
            }
        }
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
