<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Inventory\RegisterPurchaseAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\StorePurchaseRequest;
use App\Http\Resources\PurchaseResource;
use App\Models\Purchase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class PurchaseController extends Controller
{
    public function __construct(private readonly RegisterPurchaseAction $registerPurchase) {}

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Purchase::class);

        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'supply_id' => ['nullable', 'integer', 'min:1'],
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_from'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $search = trim((string) ($validated['q'] ?? ''));
        $supplyId = $validated['supply_id'] ?? null;
        $dateFrom = $validated['date_from'] ?? null;
        $dateTo = $validated['date_to'] ?? null;
        $perPage = (int) ($validated['per_page'] ?? 15);

        $purchases = Purchase::query()
            ->with(['supply', 'user'])
            ->when($search !== '', function ($query) use ($search): void {
                $term = '%'.addcslashes($search, '%_\\').'%';

                $query->where(function ($query) use ($term): void {
                    $query->where('reference', 'like', $term)
                        ->orWhereHas('supply', fn ($supplyQuery) => $supplyQuery->where('name', 'like', $term));
                });
            })
            ->when($supplyId !== null, fn ($query) => $query->where('supply_id', (int) $supplyId))
            ->when($dateFrom !== null, fn ($query) => $query->whereDate('purchased_at', '>=', $dateFrom))
            ->when($dateTo !== null, fn ($query) => $query->whereDate('purchased_at', '<=', $dateTo))
            ->orderByDesc('purchased_at')
            ->orderByDesc('id')
            ->paginate(min(max($perPage, 1), 50))
            ->withQueryString();

        return PurchaseResource::collection($purchases)
            ->additional([
                'meta' => [
                    'pagination' => [
                        'current_page' => $purchases->currentPage(),
                        'per_page' => $purchases->perPage(),
                        'total' => $purchases->total(),
                        'last_page' => $purchases->lastPage(),
                    ],
                ],
            ])
            ->response();
    }

    public function store(StorePurchaseRequest $request): JsonResponse
    {
        $purchase = $this->registerPurchase->execute($request->toDto());
        $purchase->load(['supply', 'user']);

        return (new PurchaseResource($purchase))
            ->response()
            ->setStatusCode(201);
    }
}
