<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Dashboard\GetDashboardSummaryAction;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class DashboardController extends Controller
{
    public function summary(Request $request, GetDashboardSummaryAction $action): JsonResponse
    {
        Gate::authorize('view-global-reports');

        $validated = $request->validate([
            'date' => ['nullable', 'date_format:Y-m-d'],
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d'],
        ]);

        if (($validated['date_from'] ?? null) && ($validated['date_to'] ?? null) && $validated['date_to'] < $validated['date_from']) {
            return response()->json([
                'message' => 'El rango de fechas es inválido.',
                'errors' => ['date_to' => ['La fecha final debe ser mayor o igual a la fecha inicial.']],
            ], 422);
        }

        return response()->json([
            'data' => $action->execute(
                $validated['date'] ?? null,
                $validated['date_from'] ?? null,
                $validated['date_to'] ?? null,
            ),
        ]);
    }
}
