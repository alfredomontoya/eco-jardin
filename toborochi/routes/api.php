<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ClientController;
use App\Http\Controllers\Api\V1\ComboController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\ProductVariantController;
use App\Http\Controllers\Api\V1\SupplyController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::apiResource('clients', ClientController::class)->names('api.v1.clients');
        Route::post('clients/{client}/restore', [ClientController::class, 'restore'])
            ->name('api.v1.clients.restore')
            ->withTrashed();

        Route::apiResource('products', ProductController::class)->names('api.v1.products');
        Route::post('products/{product}/restore', [ProductController::class, 'restore'])
            ->name('api.v1.products.restore')
            ->withTrashed();
        Route::delete('variants/{variant}', [ProductVariantController::class, 'destroy'])
            ->name('api.v1.variants.destroy');
        Route::post('variants/{variant}/restore', [ProductVariantController::class, 'restore'])
            ->name('api.v1.variants.restore')
            ->withTrashed();

        Route::apiResource('supplies', SupplyController::class)->names('api.v1.supplies');
        Route::post('supplies/{supply}/restore', [SupplyController::class, 'restore'])
            ->name('api.v1.supplies.restore')
            ->withTrashed();

        Route::apiResource('combos', ComboController::class)->names('api.v1.combos');
        Route::post('combos/{combo}/restore', [ComboController::class, 'restore'])
            ->name('api.v1.combos.restore')
            ->withTrashed();
    });
});
