<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\UpdateTakeawayFeeRequest;
use App\Http\Resources\SettingResource;
use App\Models\AppSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

final class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        Gate::authorize('viewAny', new AppSetting);

        $settings = AppSetting::query()
            ->whereIn('key', [AppSetting::TAKEAWAY_FEE])
            ->orderBy('key')
            ->get();

        if ($settings->doesntContain('key', AppSetting::TAKEAWAY_FEE)) {
            AppSetting::setDecimal(AppSetting::TAKEAWAY_FEE, '0.00');

            $settings = AppSetting::query()->where('key', AppSetting::TAKEAWAY_FEE)->get();
        }

        return SettingResource::collection($settings)->response();
    }

    public function updateTakeawayFee(UpdateTakeawayFeeRequest $request): JsonResponse
    {
        AppSetting::setDecimal(
            AppSetting::TAKEAWAY_FEE,
            (string) $request->validated('takeaway_fee_bs'),
        );

        return (new SettingResource(AppSetting::query()->where('key', AppSetting::TAKEAWAY_FEE)->firstOrFail()))->response();
    }
}
