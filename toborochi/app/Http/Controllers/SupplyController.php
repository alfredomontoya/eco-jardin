<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSupplyRequest;
use App\Http\Requests\UpdateSupplyRequest;
use App\Http\Resources\SupplyResource;
use App\Models\Supply;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SupplyController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Supply::class);

        $supplies = Supply::query()->orderBy('name')->get();

        return Inertia::render('Supplies/Index', [
            'supplies' => SupplyResource::collection($supplies)->resolve(),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Supply::class);

        return Inertia::render('Supplies/Create');
    }

    public function store(StoreSupplyRequest $request): RedirectResponse
    {
        Supply::query()->create($request->validated());

        return redirect()->route('supplies.index')->with('success', 'Insumo registrado.');
    }

    public function edit(Supply $supply): Response
    {
        Gate::authorize('update', $supply);

        return Inertia::render('Supplies/Edit', [
            'supply' => (new SupplyResource($supply))->resolve(),
        ]);
    }

    public function update(UpdateSupplyRequest $request, Supply $supply): RedirectResponse
    {
        $supply->update($request->validated());

        return redirect()->route('supplies.index')->with('success', 'Insumo actualizado.');
    }

    public function destroy(Supply $supply): RedirectResponse
    {
        Gate::authorize('delete', $supply);

        $supply->delete();

        return redirect()->route('supplies.index')->with('success', 'Insumo eliminado.');
    }
}
