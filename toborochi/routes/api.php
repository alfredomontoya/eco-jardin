<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CashRegisterController;
use App\Http\Controllers\Api\V1\ClientController;
use App\Http\Controllers\Api\V1\ComboController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\InventoryMovementController;
use App\Http\Controllers\Api\V1\LightOrderController;
use App\Http\Controllers\Api\V1\PointsCampaignController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\ProductVariantController;
use App\Http\Controllers\Api\V1\PurchaseController;
use App\Http\Controllers\Api\V1\SaleController;
use App\Http\Controllers\Api\V1\SettingController;
use App\Http\Controllers\Api\V1\SupplyController;
use Illuminate\Support\Facades\Route;

$catalog = static fn () => [
    'name' => 'Club Ojitos',
    'status' => 'ok',
    'message' => 'Club Ojitos API. Este backend expone los servicios del club de suplementos nutricionales Herbalife.',
    'api_base' => url('/api/v1'),
    'health' => url('/up'),
    'auth' => [
        'scheme' => 'Laravel Sanctum SPA (cookie de sesión + XSRF-TOKEN)',
        'csrf_cookie' => url('/sanctum/csrf-cookie'),
        'login' => url('/api/v1/auth/login'),
        'current_session' => url('/api/v1/auth/me'),
    ],
    'notes' => [
        'Las rutas marcadas con auth=true requieren sesión autenticada.',
        'Para clientes SPA, primero pedir /sanctum/csrf-cookie y luego enviar X-XSRF-TOKEN en mutaciones.',
        'Las respuestas JSON siguen el formato { data, meta? } cuando aplica.',
    ],
    'endpoints' => [
        ['method' => 'GET', 'path' => '/api', 'auth' => false, 'description' => 'Información de la API y catálogo de métodos.'],
        ['method' => 'GET', 'path' => '/api/v1', 'auth' => false, 'description' => 'Información de la API v1 y catálogo de métodos.'],
        ['method' => 'POST', 'path' => '/api/v1/auth/login', 'auth' => false, 'description' => 'Inicia sesión SPA (Sanctum) y devuelve usuario + permisos.'],
        ['method' => 'POST', 'path' => '/api/v1/auth/logout', 'auth' => true, 'description' => 'Cierra la sesión autenticada.'],
        ['method' => 'GET', 'path' => '/api/v1/auth/me', 'auth' => true, 'description' => 'Devuelve la sesión actual y permisos.'],

        ['method' => 'GET', 'path' => '/api/v1/clients', 'auth' => true, 'description' => 'Lista clientes. Query: q, status, page, per_page.'],
        ['method' => 'POST', 'path' => '/api/v1/clients', 'auth' => true, 'description' => 'Crea un cliente.'],
        ['method' => 'GET', 'path' => '/api/v1/clients/{client}', 'auth' => true, 'description' => 'Muestra un cliente (incluye saldo de puntos).'],
        ['method' => 'GET', 'path' => '/api/v1/clients/{client}/point-movements', 'auth' => true, 'description' => 'Historial de movimientos de puntos del cliente (campaign=all|base|<id>, page, per_page).'],
        ['method' => 'PATCH', 'path' => '/api/v1/clients/{client}', 'auth' => true, 'description' => 'Actualiza un cliente.'],
        ['method' => 'DELETE', 'path' => '/api/v1/clients/{client}', 'auth' => true, 'description' => 'Elimina (soft delete) un cliente.'],
        ['method' => 'POST', 'path' => '/api/v1/clients/{client}/restore', 'auth' => true, 'description' => 'Restaura un cliente eliminado.'],

        ['method' => 'GET', 'path' => '/api/v1/products', 'auth' => true, 'description' => 'Lista productos.'],
        ['method' => 'POST', 'path' => '/api/v1/products', 'auth' => true, 'description' => 'Crea un producto.'],
        ['method' => 'GET', 'path' => '/api/v1/products/{product}', 'auth' => true, 'description' => 'Muestra un producto.'],
        ['method' => 'PATCH', 'path' => '/api/v1/products/{product}', 'auth' => true, 'description' => 'Actualiza un producto.'],
        ['method' => 'DELETE', 'path' => '/api/v1/products/{product}', 'auth' => true, 'description' => 'Elimina (soft delete) un producto.'],
        ['method' => 'POST', 'path' => '/api/v1/products/{product}/restore', 'auth' => true, 'description' => 'Restaura un producto eliminado.'],
        ['method' => 'GET', 'path' => '/api/v1/products/{product}/variants', 'auth' => true, 'description' => 'Lista variantes/sabores del producto.'],
        ['method' => 'POST', 'path' => '/api/v1/products/{product}/variants', 'auth' => true, 'description' => 'Crea una variante/sabor.'],
        ['method' => 'PATCH', 'path' => '/api/v1/variants/{variant}', 'auth' => true, 'description' => 'Actualiza una variante/sabor.'],
        ['method' => 'DELETE', 'path' => '/api/v1/variants/{variant}', 'auth' => true, 'description' => 'Elimina una variante/sabor.'],

        ['method' => 'GET', 'path' => '/api/v1/supplies', 'auth' => true, 'description' => 'Lista insumos/envases.'],
        ['method' => 'POST', 'path' => '/api/v1/supplies', 'auth' => true, 'description' => 'Crea un insumo/envase.'],
        ['method' => 'PATCH', 'path' => '/api/v1/supplies/{supply}', 'auth' => true, 'description' => 'Actualiza un insumo/envase.'],

        ['method' => 'GET', 'path' => '/api/v1/purchases', 'auth' => true, 'description' => 'Lista compras de envases (Admin/Propietario).'],
        ['method' => 'POST', 'path' => '/api/v1/purchases', 'auth' => true, 'description' => 'Registra una compra e incrementa stock (transaccional).'],
        ['method' => 'GET', 'path' => '/api/v1/inventory-movements', 'auth' => true, 'description' => 'Lista Kardex/movimientos de inventario.'],

        ['method' => 'GET', 'path' => '/api/v1/combos', 'auth' => true, 'description' => 'Lista combos.'],
        ['method' => 'POST', 'path' => '/api/v1/combos', 'auth' => true, 'description' => 'Crea un combo.'],
        ['method' => 'GET', 'path' => '/api/v1/combos/{combo}', 'auth' => true, 'description' => 'Muestra un combo.'],
        ['method' => 'PATCH', 'path' => '/api/v1/combos/{combo}', 'auth' => true, 'description' => 'Actualiza un combo.'],
        ['method' => 'DELETE', 'path' => '/api/v1/combos/{combo}', 'auth' => true, 'description' => 'Elimina (soft delete) un combo.'],
        ['method' => 'POST', 'path' => '/api/v1/combos/{combo}/restore', 'auth' => true, 'description' => 'Restaura un combo eliminado.'],

        ['method' => 'GET', 'path' => '/api/v1/sales', 'auth' => true, 'description' => 'Lista ventas/pedidos. Query: q, status, date_from, date_to, page, per_page.'],
        ['method' => 'POST', 'path' => '/api/v1/sales', 'auth' => true, 'description' => 'Crea una venta/pedido pendiente.'],
        ['method' => 'POST', 'path' => '/api/v1/sales/quote', 'auth' => true, 'description' => 'Cotiza una venta (totales, puntos, consumo de stock).'],
        ['method' => 'GET', 'path' => '/api/v1/sales/{sale}', 'auth' => true, 'description' => 'Muestra una venta/pedido.'],
        ['method' => 'PATCH', 'path' => '/api/v1/sales/{sale}', 'auth' => true, 'description' => 'Actualiza una venta/pedido pendiente.'],
        ['method' => 'POST', 'path' => '/api/v1/sales/{sale}/confirm', 'auth' => true, 'description' => 'Confirma/cobra una venta (stock, puntos, caja).'],
        ['method' => 'POST', 'path' => '/api/v1/sales/{sale}/discard', 'auth' => true, 'description' => 'Descarta un borrador pendiente.'],
        ['method' => 'POST', 'path' => '/api/v1/sales/{sale}/cancel', 'auth' => true, 'description' => 'Anula una venta confirmada (Admin).'],

        ['method' => 'GET', 'path' => '/api/v1/light-orders/consumption', 'auth' => true, 'description' => 'Consumo agrupado por cliente/nombre y día (created_at). Query: date_from, date_to, q.'],
        ['method' => 'POST', 'path' => '/api/v1/light-orders', 'auth' => true, 'description' => 'Crea un pedido Light pendiente y descuenta porciones al iniciar.'],
        ['method' => 'PATCH', 'path' => '/api/v1/light-orders/{sale}', 'auth' => true, 'description' => 'Edita un pedido Light pendiente y reconcilia porciones.'],
        ['method' => 'POST', 'path' => '/api/v1/light-orders/{sale}/confirm', 'auth' => true, 'description' => 'Cobra un pedido Light sin volver a descontar stock.'],
        ['method' => 'POST', 'path' => '/api/v1/light-orders/{sale}/discard', 'auth' => true, 'description' => 'Descarta un pedido Light y repone las porciones.'],

        ['method' => 'GET', 'path' => '/api/v1/cash-register/current', 'auth' => true, 'description' => 'Obtiene la caja diaria actual.'],
        ['method' => 'POST', 'path' => '/api/v1/cash-register/open', 'auth' => true, 'description' => 'Abre la caja diaria.'],
        ['method' => 'POST', 'path' => '/api/v1/cash-register/close', 'auth' => true, 'description' => 'Cierra la caja diaria.'],
        ['method' => 'GET', 'path' => '/api/v1/dashboard/summary', 'auth' => true, 'description' => 'Resumen de la pantalla Principal (ventas, por hora, por vendedor, stock bajo).'],
        ['method' => 'GET', 'path' => '/api/v1/settings/takeaway-fee', 'auth' => true, 'description' => 'Obtiene la tarifa de llevado.'],
        ['method' => 'PUT', 'path' => '/api/v1/settings/takeaway-fee', 'auth' => true, 'description' => 'Actualiza la tarifa de llevado.'],
        ['method' => 'GET', 'path' => '/api/v1/points-campaign', 'auth' => true, 'description' => 'Consulta la promoción de puntos vigente o la regla base.'],
        ['method' => 'POST', 'path' => '/api/v1/points-campaign/activate', 'auth' => true, 'description' => 'Inicia o reinicia la promoción de puntos (Admin/Propietario).'],
        ['method' => 'POST', 'path' => '/api/v1/points-campaign/deactivate', 'auth' => true, 'description' => 'Da de baja la promoción de puntos; las compras dejan de generar puntos (Admin/Propietario).'],
    ],
];

Route::get('/', fn () => response()->json($catalog()));

Route::prefix('v1')->group(function () use ($catalog): void {
    Route::get('/', fn () => response()->json($catalog()));

    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::apiResource('clients', ClientController::class)->names('api.v1.clients');
        Route::post('clients/{client}/restore', [ClientController::class, 'restore'])
            ->name('api.v1.clients.restore')
            ->withTrashed();
        Route::get('clients/{client}/point-movements', [ClientController::class, 'pointMovements'])
            ->name('api.v1.clients.point-movements');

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

        Route::get('purchases', [PurchaseController::class, 'index'])->name('api.v1.purchases.index');
        Route::post('purchases', [PurchaseController::class, 'store'])->name('api.v1.purchases.store');
        Route::get('inventory-movements', [InventoryMovementController::class, 'index'])->name('api.v1.inventory-movements.index');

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

        Route::get('light-orders/consumption', [LightOrderController::class, 'consumption'])->name('api.v1.light-orders.consumption');
        Route::post('light-orders', [LightOrderController::class, 'store'])->name('api.v1.light-orders.store');
        Route::patch('light-orders/{sale}', [LightOrderController::class, 'update'])->name('api.v1.light-orders.update');
        Route::post('light-orders/{sale}/confirm', [LightOrderController::class, 'confirm'])->name('api.v1.light-orders.confirm');
        Route::post('light-orders/{sale}/discard', [LightOrderController::class, 'discard'])->name('api.v1.light-orders.discard');

        Route::get('cash-register/current', [CashRegisterController::class, 'current'])->name('api.v1.cash-register.current');
        Route::get('dashboard/summary', [DashboardController::class, 'summary'])->name('api.v1.dashboard.summary');
        Route::post('cash-register/open', [CashRegisterController::class, 'open'])->name('api.v1.cash-register.open');
        Route::post('cash-register/close', [CashRegisterController::class, 'close'])->name('api.v1.cash-register.close');

        Route::get('settings/takeaway-fee', [SettingController::class, 'showTakeawayFee'])->name('api.v1.settings.takeaway-fee.show');
        Route::put('settings/takeaway-fee', [SettingController::class, 'updateTakeawayFee'])->name('api.v1.settings.takeaway-fee.update');

        Route::get('points-campaign', [PointsCampaignController::class, 'show'])->name('api.v1.points-campaign.show');
        Route::post('points-campaign/activate', [PointsCampaignController::class, 'activate'])->name('api.v1.points-campaign.activate');
        Route::post('points-campaign/deactivate', [PointsCampaignController::class, 'deactivate'])->name('api.v1.points-campaign.deactivate');
    });
});
