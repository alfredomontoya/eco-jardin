<?php

namespace App\Http\Controllers;

use App\Http\Resources\InventoryMovementResource;
use App\Models\InventoryMovement;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class InventoryMovementController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', InventoryMovement::class);

        $movements = InventoryMovement::query()
            ->with(['supply', 'user'])
            ->latest('happened_at')
            ->latest('id')
            ->get();

        return Inertia::render('InventoryMovements/Index', [
            'movements' => InventoryMovementResource::collection($movements)->resolve(),
        ]);
    }
}
