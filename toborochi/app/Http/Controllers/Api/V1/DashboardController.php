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
        ]);

        return response()->json([
            'data' => $action->execute($validated['date'] ?? null),
        ]);
    }
}
