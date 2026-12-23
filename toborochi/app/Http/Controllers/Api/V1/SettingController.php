<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\UpdateTakeawayFeeRequest;
use App\Models\AppSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

final class SettingController extends Controller
{
    public function showTakeawayFee(): JsonResponse
    {
        Gate::authorize('viewAny', AppSetting::class);

        $setting = AppSetting::query()->firstOrCreate(
            ['key' => AppSetting::TAKEAWAY_FEE],
            ['value' => '0.00'],
        );

        return response()->json([
            'data' => [
                'takeaway_fee_bs' => number_format((float) $setting->value, 2, '.', ''),
            ],
        ]);
    }

    public function updateTakeawayFee(UpdateTakeawayFeeRequest $request): JsonResponse
    {
        Gate::authorize('update', new AppSetting);

        AppSetting::setDecimal(
            AppSetting::TAKEAWAY_FEE,
            (string) $request->validated('takeaway_fee_bs'),
        );

        $setting = AppSetting::query()->where('key', AppSetting::TAKEAWAY_FEE)->firstOrFail();

        return response()->json([
            'data' => [
                'takeaway_fee_bs' => number_format((float) $setting->value, 2, '.', ''),
            ],
        ]);
    }
}
