<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    $endpoints = [
        ['method' => 'POST', 'path' => '/api/v1/auth/login', 'auth' => false, 'description' => 'Inicia sesión SPA (Sanctum) y devuelve usuario + permisos.'],
        ['method' => 'POST', 'path' => '/api/v1/auth/logout', 'auth' => true, 'description' => 'Cierra la sesión autenticada.'],
        ['method' => 'GET', 'path' => '/api/v1/auth/me', 'auth' => true, 'description' => 'Devuelve la sesión actual y permisos.'],

        ['method' => 'GET', 'path' => '/api/v1/clients', 'auth' => true, 'description' => 'Lista clientes (filtros: q, status, page, per_page).'],
        ['method' => 'POST', 'path' => '/api/v1/clients', 'auth' => true, 'description' => 'Crea un cliente.'],
        ['method' => 'GET', 'path' => '/api/v1/clients/{client}', 'auth' => true, 'description' => 'Muestra un cliente.'],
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

        ['method' => 'GET', 'path' => '/api/v1/sales', 'auth' => true, 'description' => 'Lista ventas/pedidos (filtros: q, status, date_from, date_to, page, per_page).'],
        ['method' => 'POST', 'path' => '/api/v1/sales', 'auth' => true, 'description' => 'Crea una venta/pedido (borrador/pendiente).'],
        ['method' => 'POST', 'path' => '/api/v1/sales/quote', 'auth' => true, 'description' => 'Cotiza una venta (totales, puntos, consumo de stock).'],
        ['method' => 'GET', 'path' => '/api/v1/sales/{sale}', 'auth' => true, 'description' => 'Muestra una venta/pedido.'],
        ['method' => 'PATCH', 'path' => '/api/v1/sales/{sale}', 'auth' => true, 'description' => 'Actualiza una venta/pedido pendiente.'],
        ['method' => 'POST', 'path' => '/api/v1/sales/{sale}/confirm', 'auth' => true, 'description' => 'Confirma/cobra una venta (stock, puntos, caja).'],
        ['method' => 'POST', 'path' => '/api/v1/sales/{sale}/discard', 'auth' => true, 'description' => 'Descarta un borrador pendiente.'],
        ['method' => 'POST', 'path' => '/api/v1/sales/{sale}/cancel', 'auth' => true, 'description' => 'Anula una venta confirmada (Admin).'],

        ['method' => 'GET', 'path' => '/api/v1/cash-register/current', 'auth' => true, 'description' => 'Obtiene la caja diaria actual.'],
        ['method' => 'POST', 'path' => '/api/v1/cash-register/open', 'auth' => true, 'description' => 'Abre la caja diaria.'],
        ['method' => 'POST', 'path' => '/api/v1/cash-register/close', 'auth' => true, 'description' => 'Cierra la caja diaria.'],
        ['method' => 'GET', 'path' => '/api/v1/dashboard/summary', 'auth' => true, 'description' => 'Resumen del dashboard (ventas, por hora, por vendedor, stock bajo).'],
        ['method' => 'GET', 'path' => '/api/v1/settings/takeaway-fee', 'auth' => true, 'description' => 'Obtiene la tarifa de llevado.'],
        ['method' => 'PUT', 'path' => '/api/v1/settings/takeaway-fee', 'auth' => true, 'description' => 'Actualiza la tarifa de llevado.'],
    ];

    return response()->json([
        'name' => config('app.name', 'Toborochi'),
        'status' => 'ok',
        'message' => 'Toborochi API. Este backend no sirve frontend; usa Patujú para la interfaz.',
        'api_base' => url('/api/v1'),
        'health' => url('/up'),
        'auth' => [
            'scheme' => 'Laravel Sanctum SPA (cookie de sesión + XSRF-TOKEN)',
            'csrf_cookie' => url('/sanctum/csrf-cookie'),
            'login' => url('/api/v1/auth/login'),
        ],
        'endpoint_count' => count($endpoints),
        'endpoints' => $endpoints,
    ]);
});
