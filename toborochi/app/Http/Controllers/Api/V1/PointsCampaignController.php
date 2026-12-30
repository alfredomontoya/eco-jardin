<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Points\ActivatePointsCampaignAction;
use App\Actions\Points\DeactivatePointsCampaignAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ActivatePointsCampaignRequest;
use App\Http\Requests\Api\V1\DeactivatePointsCampaignRequest;
use App\Http\Resources\PointsCampaignResource;
use App\Models\PointsCampaign;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

final class PointsCampaignController extends Controller
{
    public function show(): PointsCampaignResource
    {
        Gate::authorize('viewAny', PointsCampaign::class);

        return new PointsCampaignResource(PointsCampaign::current() ?? new PointsCampaign);
    }

    public function activate(
        ActivatePointsCampaignRequest $request,
        ActivatePointsCampaignAction $action,
    ): JsonResponse {
        /** @var User $actor */
        $actor = $request->user();

        $campaign = $action->execute(
            $actor,
            (string) $request->validated('name'),
            (string) $request->validated('starts_on'),
            (string) $request->validated('ends_on'),
        );

        return (new PointsCampaignResource($campaign))->response()->setStatusCode(200);
    }

    public function deactivate(
        DeactivatePointsCampaignRequest $request,
        DeactivatePointsCampaignAction $action,
    ): JsonResponse {
        /** @var User $actor */
        $actor = $request->user();

        return (new PointsCampaignResource($action->execute($actor)))->response()->setStatusCode(200);
    }
}
