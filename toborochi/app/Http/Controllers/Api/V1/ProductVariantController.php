<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Catalog\ArchiveCatalogRecordAction;
use App\Actions\Catalog\RestoreCatalogRecordAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\ProductVariantResource;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class ProductVariantController extends Controller
{
    public function destroy(Request $request, ProductVariant $variant): JsonResponse
    {
        Gate::authorize('delete', $variant);

        /** @var User $actor */
        $actor = $request->user();

        app(ArchiveCatalogRecordAction::class)->execute($variant, $actor);

        return response()->json(['data' => null]);
    }

    public function restore(Request $request, ProductVariant $variant): JsonResponse
    {
        Gate::authorize('restore', $variant);

        /** @var User $actor */
        $actor = $request->user();

        $variant = app(RestoreCatalogRecordAction::class)->execute($variant, $actor);

        return (new ProductVariantResource($variant))->response();
    }
}
