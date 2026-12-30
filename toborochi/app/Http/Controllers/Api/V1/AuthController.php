<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\AuthUserResource;
use App\Models\AppSetting;
use App\Models\Client;
use App\Models\Combo;
use App\Models\PointsCampaign;
use App\Models\Product;
use App\Models\Sale;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;

final class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        return $this->sessionResponse($request);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['data' => null]);
    }

    public function me(Request $request): JsonResponse
    {
        return $this->sessionResponse($request);
    }

    private function sessionResponse(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(401, 'No autenticado.');
        }

        $client = new Client;
        $product = new Product;
        $supply = new Supply;
        $combo = new Combo;
        $sale = new Sale;
        $setting = new AppSetting;
        $campaign = new PointsCampaign;

        return response()->json([
            'data' => [
                'user' => (new AuthUserResource($user))->resolve($request),
                'permissions' => [
                    'viewClients' => Gate::forUser($user)->allows('viewAny', $client),
                    'createClients' => Gate::forUser($user)->allows('create', $client),
                    'createPosClients' => Gate::forUser($user)->allows('register-pos-client'),
                    'updateClients' => Gate::forUser($user)->allows('update', $client),
                    'deleteClients' => Gate::forUser($user)->allows('delete', $client),
                    'restoreClients' => Gate::forUser($user)->allows('restore', $client),
                    'viewCatalog' => Gate::forUser($user)->allows('viewAny', $product),
                    'manageProducts' => Gate::forUser($user)->allows('create', $product),
                    'manageSupplies' => Gate::forUser($user)->allows('create', $supply),
                    'manageCombos' => Gate::forUser($user)->allows('create', $combo),
                    'deleteCatalog' => Gate::forUser($user)->allows('delete', $product),
                    'restoreCatalog' => Gate::forUser($user)->allows('restore', $product),
                    'viewSales' => Gate::forUser($user)->allows('viewAny', $sale),
                    'createSales' => Gate::forUser($user)->allows('create', $sale),
                    'confirmSales' => Gate::forUser($user)->allows('confirm-sales'),
                    'discardSales' => Gate::forUser($user)->allows('discard-sales'),
                    'cancelSales' => Gate::forUser($user)->allows('cancel-sales'),
                    'viewGlobalReports' => Gate::forUser($user)->allows('view-global-reports'),
                    'manageTakeawayFee' => Gate::forUser($user)->allows('update', $setting),
                    'managePointsCampaign' => Gate::forUser($user)->allows('create', $campaign),
                ],
            ],
        ]);
    }
}
