<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\InventoryMovementResource;
use App\Models\InventoryMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class InventoryMovementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', InventoryMovement::class);

        $search = trim((string) $request->query('q', ''));
        $supplyId = $request->query('supply_id');
        $movementType = $request->query('movement_type');
        $perPage = (int) $request->query('per_page', '20');

        $movements = InventoryMovement::query()
            ->with(['supply', 'user'])
            ->when($search !== '', function ($query) use ($search): void {
                $term = '%'.addcslashes($search, '%_\\').'%';

                $query->where(function ($query) use ($term): void {
                    $query->where('reference', 'like', $term)
                        ->orWhereHas('supply', fn ($supplyQuery) => $supplyQuery->where('name', 'like', $term));
                });
            })
            ->when(is_numeric($supplyId), fn ($query) => $query->where('supply_id', (int) $supplyId))
            ->when(is_string($movementType) && $movementType !== '', fn ($query) => $query->where('movement_type', $movementType))
            ->latest('happened_at')
            ->latest('id')
            ->paginate(min(max($perPage, 1), 50))
            ->withQueryString();

        return InventoryMovementResource::collection($movements)
            ->additional([
                'meta' => [
                    'pagination' => [
                        'current_page' => $movements->currentPage(),
                        'per_page' => $movements->perPage(),
                        'total' => $movements->total(),
                        'last_page' => $movements->lastPage(),
                    ],
                ],
            ])
            ->response();
    }
}
