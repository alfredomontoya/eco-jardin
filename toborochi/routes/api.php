<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CashRegisterController;
use App\Http\Controllers\Api\V1\ClientController;
use App\Http\Controllers\Api\V1\ComboController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\ProductVariantController;
use App\Http\Controllers\Api\V1\SaleController;
use App\Http\Controllers\Api\V1\SettingController;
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

        Route::apiResource('products.variants', ProductVariantController::class)
            ->only(['index', 'store'])
            ->scoped()
            ->names('api.v1.products.variants');
        Route::patch('variants/{variant}', [ProductVariantController::class, 'update'])->name('api.v1.variants.update');
        Route::delete('variants/{variant}', [ProductVariantController::class, 'destroy'])->name('api.v1.variants.destroy');

        Route::get('supplies', [SupplyController::class, 'index'])->name('api.v1.supplies.index');
        Route::post('supplies', [SupplyController::class, 'store'])->name('api.v1.supplies.store');
        Route::patch('supplies/{supply}', [SupplyController::class, 'update'])->name('api.v1.supplies.update');

        Route::apiResource('combos', ComboController::class)->names('api.v1.combos');
        Route::post('combos/{combo}/restore', [ComboController::class, 'restore'])
            ->name('api.v1.combos.restore')
            ->withTrashed();

        Route::get('sales', [SaleController::class, 'index'])->name('api.v1.sales.index');
        Route::post('sales', [SaleController::class, 'store'])->name('api.v1.sales.store');
        Route::post('sales/quote', [SaleController::class, 'quote'])->name('api.v1.sales.quote');
        Route::get('sales/{sale}', [SaleController::class, 'show'])->name('api.v1.sales.show');
        Route::patch('sales/{sale}', [SaleController::class, 'update'])->name('api.v1.sales.update');
        Route::post('sales/{sale}/confirm', [SaleController::class, 'confirm'])->name('api.v1.sales.confirm');
        Route::post('sales/{sale}/discard', [SaleController::class, 'discard'])->name('api.v1.sales.discard');
        Route::post('sales/{sale}/cancel', [SaleController::class, 'cancel'])->name('api.v1.sales.cancel');

        Route::get('cash-register/current', [CashRegisterController::class, 'current'])->name('api.v1.cash-register.current');
        Route::get('dashboard/summary', [DashboardController::class, 'summary'])->name('api.v1.dashboard.summary');
        Route::post('cash-register/open', [CashRegisterController::class, 'open'])->name('api.v1.cash-register.open');
        Route::post('cash-register/close', [CashRegisterController::class, 'close'])->name('api.v1.cash-register.close');

        Route::get('settings/takeaway-fee', [SettingController::class, 'showTakeawayFee'])->name('api.v1.settings.takeaway-fee.show');
        Route::put('settings/takeaway-fee', [SettingController::class, 'updateTakeawayFee'])->name('api.v1.settings.takeaway-fee.update');
    });
});
