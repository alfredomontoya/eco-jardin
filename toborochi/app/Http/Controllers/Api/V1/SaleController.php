<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Sales\CancelSaleAction;
use App\Actions\Sales\ConfirmSaleAction;
use App\Actions\Sales\CreateSaleAction;
use App\Actions\Sales\DiscardSaleAction;
use App\Actions\Sales\QuoteSaleAction;
use App\Actions\Sales\UpdateSaleAction;
use App\DataTransferObjects\SaleDraftData;
use App\DataTransferObjects\SalePaymentInput;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\CancelSaleRequest;
use App\Http\Requests\Api\V1\ConfirmSaleRequest;
use App\Http\Requests\Api\V1\DiscardSaleRequest;
use App\Http\Requests\Api\V1\QuoteSaleRequest;
use App\Http\Requests\Api\V1\StoreSaleRequest;
use App\Http\Requests\Api\V1\UpdateSaleRequest;
use App\Http\Resources\SaleQuoteResource;
use App\Http\Resources\SaleResource;
use App\Models\AppSetting;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class SaleController extends Controller
{
    private const SORTABLE = ['created_at', 'code', 'total_bs'];

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Sale::class);

        $validated = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
            'status' => ['nullable', 'string', 'max:20'],
            'search' => ['nullable', 'string', 'max:120'],
            'q' => ['nullable', 'string', 'max:120'],
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_from'],
            'sort' => ['nullable', 'string', 'max:30'],
            'direction' => ['nullable', 'in:asc,desc'],
        ]);

        $perPage = (int) ($validated['per_page'] ?? 10);
        $sort = in_array($validated['sort'] ?? null, self::SORTABLE, true) ? $validated['sort'] : 'created_at';
        $direction = $validated['direction'] ?? 'desc';
        $search = trim((string) ($validated['search'] ?? $validated['q'] ?? ''));
        $status = $validated['status'] ?? null;
        if ($status === 'all' || $status === '') {
            $status = null;
        }

        $sales = Sale::query()
            ->with([
                'client', 'seller', 'payments',
                'items.flavors.variant', 'items.options.product', 'items.options.variant',
            ])
            ->withCount('items')
            ->when($status, fn ($q, string $status) => $q->where('status', $status))
            ->when($search !== '', function ($q) use ($search): void {
                $q->where(function ($inner) use ($search): void {
                    $inner->where('code', 'like', "%{$search}%")
                        ->orWhere('customer_name', 'like', "%{$search}%")
                        ->orWhereHas('client', fn ($clientQuery) => $clientQuery
                            ->where('nick', 'like', "%{$search}%")
                            ->orWhere('nombre_completo', 'like', "%{$search}%")
                            ->orWhere('ci', 'like', "%{$search}%"));
                });
            })
            ->when($validated['date_from'] ?? null, fn ($q, string $date) => $q->whereDate('created_at', '>=', $date))
            ->when($validated['date_to'] ?? null, fn ($q, string $date) => $q->whereDate('created_at', '<=', $date))
            ->orderBy($sort, $direction)
            ->paginate($perPage)
            ->withQueryString();

        return SaleResource::collection($sales)->response();
    }

    public function store(StoreSaleRequest $request, CreateSaleAction $action): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $sale = $action->execute(SaleDraftData::fromValidated(
            $request->validated(),
            $user->id,
            $this->takeawayFeeBs(),
        ), $user);

        return (new SaleResource($sale))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Sale $sale): SaleResource
    {
        Gate::authorize('view', $sale);

        return new SaleResource($sale->load(['client', 'seller', 'items.flavors.variant', 'items.options.product', 'items.options.variant', 'payments', 'cashRegisterSession']));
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

    public function quote(QuoteSaleRequest $request, QuoteSaleAction $action): SaleQuoteResource
    {
        /** @var User $user */
        $user = $request->user();
        $quote = $action->execute(SaleDraftData::fromValidated(
            $request->validated(),
            $user->id,
            $this->takeawayFeeBs(),
        ));

        return new SaleQuoteResource($quote);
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
        $discarded = $action->execute($sale, $user);

        return new SaleResource($discarded);
    }

    public function cancel(CancelSaleRequest $request, Sale $sale, CancelSaleAction $action): SaleResource
    {
        /** @var User $user */
        $user = $request->user();
        $canceled = $action->execute($sale, $user);

        return new SaleResource($canceled);
    }

    private function takeawayFeeBs(): string
    {
        return AppSetting::getDecimal(AppSetting::TAKEAWAY_FEE, '0.00');
    }
}
