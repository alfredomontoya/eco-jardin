<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\LightOrders\GetClientConsumptionAction;
use App\Actions\Sales\ConfirmSaleAction;
use App\Actions\Sales\CreateSaleAction;
use App\Actions\Sales\DiscardSaleAction;
use App\Actions\Sales\UpdateSaleAction;
use App\DataTransferObjects\SaleDraftData;
use App\DataTransferObjects\SalePaymentInput;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ConfirmSaleRequest;
use App\Http\Requests\Api\V1\DiscardSaleRequest;
use App\Http\Requests\Api\V1\GetLightConsumptionRequest;
use App\Http\Requests\Api\V1\StoreSaleRequest;
use App\Http\Requests\Api\V1\UpdateSaleRequest;
use App\Http\Resources\SaleResource;
use App\Models\AppSetting;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Http\JsonResponse;

final class LightOrderController extends Controller
{
    public function consumption(GetLightConsumptionRequest $request, GetClientConsumptionAction $action): JsonResponse
    {
        $validated = $request->validated();
        $today = now(config('app.timezone'))->toDateString();

        return response()->json($action->execute(
            $validated['date_from'] ?? $today,
            $validated['date_to'] ?? $today,
            $validated['q'] ?? null,
        ));
    }

    public function store(StoreSaleRequest $request, CreateSaleAction $action): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $sale = $action->execute(SaleDraftData::fromValidated(
            $request->validated(),
            $user->id,
            $this->takeawayFeeBs(),
            deductStockOnCreate: true,
        ), $user);

        return (new SaleResource($sale))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateSaleRequest $request, Sale $sale, UpdateSaleAction $action): SaleResource
    {
        /** @var User $user */
        $user = $request->user();
        $updated = $action->execute($sale, SaleDraftData::fromValidated(
            $request->validated(),
            $user->id,
            $this->takeawayFeeBs(),
        ), $user);

        return new SaleResource($updated);
    }

    public function confirm(ConfirmSaleRequest $request, Sale $sale, ConfirmSaleAction $action): SaleResource
    {
        /** @var User $user */
        $user = $request->user();

        $confirmed = $action->execute(
            $sale,
            $user,
            SalePaymentInput::fromAmounts($request->qrAmount(), $request->cashAmount()),
        );

        return new SaleResource($confirmed);
    }

    public function discard(DiscardSaleRequest $request, Sale $sale, DiscardSaleAction $action): SaleResource
    {
        /** @var User $user */
        $user = $request->user();

        return new SaleResource($action->execute($sale, $user));
    }

    private function takeawayFeeBs(): string
    {
        return AppSetting::getDecimal(AppSetting::TAKEAWAY_FEE, '0.00');
    }
}
