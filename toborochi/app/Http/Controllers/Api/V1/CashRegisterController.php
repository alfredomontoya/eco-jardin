<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\CashRegister\CloseCashRegisterAction;
use App\Actions\CashRegister\ResolveCashRegisterSessionAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\CashRegisterSessionResource;
use App\Models\CashRegisterSession;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class CashRegisterController extends Controller
{
    public function current(ResolveCashRegisterSessionAction $resolver): JsonResponse
    {
        Gate::authorize('view-cash-register');

        $session = $resolver->current();

        return response()->json([
            'data' => $session ? new CashRegisterSessionResource($session->load(['openedBy', 'closedBy'])) : null,
        ]);
    }

    public function open(Request $request, ResolveCashRegisterSessionAction $resolver): CashRegisterSessionResource
    {
        Gate::authorize('manage-cash-register');

        /** @var User $user */
        $user = $request->user();
        $session = $resolver->execute($user);

        return new CashRegisterSessionResource($session->load(['openedBy', 'closedBy']));
    }

    public function close(Request $request, CloseCashRegisterAction $action): CashRegisterSessionResource
    {
        Gate::authorize('manage-cash-register');

        $validated = $request->validate([
            'counted_cash_bs' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        /** @var User $user */
        $user = $request->user();

        $session = $action->execute(
            $user,
            isset($validated['counted_cash_bs']) ? number_format((float) $validated['counted_cash_bs'], 2, '.', '') : null,
            $validated['notes'] ?? null,
            false,
        );

        return new CashRegisterSessionResource($session->load(['openedBy', 'closedBy']));
    }
}
