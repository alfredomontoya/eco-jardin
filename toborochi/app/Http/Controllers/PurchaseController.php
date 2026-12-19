<?php

namespace App\Http\Controllers;

use App\Actions\Inventory\RegisterPurchaseAction;
use App\Http\Requests\StorePurchaseRequest;
use App\Http\Resources\PurchaseResource;
use App\Models\Purchase;
use App\Models\Supply;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PurchaseController extends Controller
{
    public function __construct(private readonly RegisterPurchaseAction $registerPurchase) {}

    public function index(): Response
    {
        Gate::authorize('viewAny', Purchase::class);

        $purchases = Purchase::query()
            ->with(['supply', 'user'])
            ->orderByDesc('purchased_at')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('Purchases/Index', [
            'purchases' => PurchaseResource::collection($purchases)->resolve(),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Purchase::class);

        $supplies = Supply::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'yield_per_container'])
            ->map(fn (Supply $supply): array => [
                'id' => $supply->id,
                'name' => $supply->name,
                'yield_per_container' => (string) $supply->yield_per_container,
            ]);

        return Inertia::render('Purchases/Create', [
            'supplies' => $supplies,
            'today' => now()->toDateString(),
        ]);
    }

    public function store(StorePurchaseRequest $request): RedirectResponse
    {
        $this->registerPurchase->execute($request->toDto());

        return redirect()->route('purchases.index')->with('success', 'Compra registrada y stock actualizado.');
    }
}
