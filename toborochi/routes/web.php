<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    $endpoints = [
        ['method' => 'GET', 'path' => '/', 'auth' => false, 'description' => 'Página informativa HTML de la API.'],
        ['method' => 'GET', 'path' => '/api', 'auth' => false, 'description' => 'Catálogo de endpoints en JSON.'],
        ['method' => 'GET', 'path' => '/api/v1', 'auth' => false, 'description' => 'Catálogo de endpoints v1 en JSON.'],
        ['method' => 'POST', 'path' => '/api/v1/auth/login', 'auth' => false, 'description' => 'Inicia sesión SPA (Sanctum) y devuelve usuario + permisos.'],
        ['method' => 'POST', 'path' => '/api/v1/auth/logout', 'auth' => true, 'description' => 'Cierra la sesión autenticada.'],
        ['method' => 'GET', 'path' => '/api/v1/auth/me', 'auth' => true, 'description' => 'Devuelve la sesión actual y permisos.'],

        ['method' => 'GET', 'path' => '/api/v1/clients', 'auth' => true, 'description' => 'Lista clientes (filtros: q, status, page, per_page).'],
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
        ['method' => 'GET', 'path' => '/api/v1/dashboard/summary', 'auth' => true, 'description' => 'Resumen de la pantalla Principal (ventas, por hora, por vendedor, stock bajo).'],
        ['method' => 'GET', 'path' => '/api/v1/settings/takeaway-fee', 'auth' => true, 'description' => 'Obtiene la tarifa de llevado.'],
        ['method' => 'PUT', 'path' => '/api/v1/settings/takeaway-fee', 'auth' => true, 'description' => 'Actualiza la tarifa de llevado.'],
        ['method' => 'GET', 'path' => '/api/v1/points-campaign', 'auth' => true, 'description' => 'Consulta la promoción de puntos vigente o la regla base.'],
        ['method' => 'POST', 'path' => '/api/v1/points-campaign/activate', 'auth' => true, 'description' => 'Inicia o reinicia la promoción de puntos (Admin/Propietario).'],
        ['method' => 'POST', 'path' => '/api/v1/points-campaign/deactivate', 'auth' => true, 'description' => 'Da de baja la promoción de puntos; las compras dejan de generar puntos (Admin/Propietario).'],
    ];

    $groups = [];
    foreach ($endpoints as $endpoint) {
        $group = match (true) {
            str_starts_with($endpoint['path'], '/api/v1/auth') => 'Autenticación',
            str_starts_with($endpoint['path'], '/api/v1/clients') => 'Clientes',
            str_starts_with($endpoint['path'], '/api/v1/products') || str_starts_with($endpoint['path'], '/api/v1/variants') => 'Productos y variantes',
            str_starts_with($endpoint['path'], '/api/v1/supplies') => 'Insumos',
            str_starts_with($endpoint['path'], '/api/v1/purchases') || str_starts_with($endpoint['path'], '/api/v1/inventory-movements') => 'Compras e inventario',
            str_starts_with($endpoint['path'], '/api/v1/combos') => 'Combos',
            str_starts_with($endpoint['path'], '/api/v1/sales') => 'Ventas / pedidos',
            str_starts_with($endpoint['path'], '/api/v1/cash-register') => 'Caja',
            str_starts_with($endpoint['path'], '/api/v1/dashboard') => 'Dashboard',
            str_starts_with($endpoint['path'], '/api/v1/settings') || str_starts_with($endpoint['path'], '/api/v1/points-campaign') => 'Configuración',
            default => 'General',
        };
        $groups[$group][] = $endpoint;
    }

    $esc = static fn (string $value): string => e($value);
    $methodClass = static fn (string $method): string => 'method method-'.strtolower($method);
    $apiBase = url('/api/v1');
    $health = url('/up');
    $csrf = url('/sanctum/csrf-cookie');
    $name = 'Club Ojitos';

    ob_start();
    ?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= $esc($name) ?> API</title>
  <style>
    :root{--bg:#f6f8f5;--card:#fff;--text:#2f3a2e;--muted:#6a7468;--line:#dde5d8;--green:#4f8f1f;--green-soft:#edf6e6;--dark:#3f4a3d;--warn:#b45309;--warn-soft:#fff7ed;}
    *{box-sizing:border-box} body{margin:0;font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:linear-gradient(180deg,#eef5e8 0%,var(--bg) 180px);color:var(--text);line-height:1.45}
    .wrap{max-width:1180px;margin:0 auto;padding:24px 16px 40px}
    .hero{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:24px;box-shadow:0 8px 24px rgba(47,58,46,.04)}
    .eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--green);background:var(--green-soft);padding:6px 10px;border-radius:999px}
    h1{margin:14px 0 8px;font-size:clamp(28px,4vw,40px);line-height:1.1}
    .lead{margin:0;color:var(--muted);max-width:760px}
    .meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:18px}
    .meta-card{padding:14px;border:1px solid var(--line);border-radius:14px;background:#fbfcfa}
    .meta-label{font-size:12px;color:var(--muted);margin-bottom:4px}
    .meta-value{font-weight:600;word-break:break-word}
    .meta-value a{color:var(--green);text-decoration:none}
    .meta-value a:hover{text-decoration:underline}
    .grid{display:grid;gap:16px;margin-top:20px}
    .group{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden}
    .group-head{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:16px 18px;border-bottom:1px solid var(--line);background:#fafcf9}
    .group h2{margin:0;font-size:18px}
    .count{font-size:12px;color:var(--muted);background:#f2f5f1;padding:5px 9px;border-radius:999px}
    table{width:100%;border-collapse:collapse}
    th,td{padding:13px 14px;text-align:left;vertical-align:top;border-bottom:1px solid #edf1ea}
    th{font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
    tr:last-child td{border-bottom:none}
    .method{display:inline-block;min-width:68px;text-align:center;padding:5px 8px;border-radius:8px;font-size:12px;font-weight:800;letter-spacing:.02em}
    .method-get{background:#eff6ff;color:#1d4ed8}.method-post{background:#ecfdf5;color:#047857}.method-patch,.method-put{background:#fff7ed;color:#c2410c}.method-delete{background:#fef2f2;color:#b91c1c}
    .path{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:13px;color:var(--dark)}
    .auth{display:inline-flex;align-items:center;padding:4px 8px;border-radius:999px;font-size:12px;font-weight:600}
    .auth-yes{background:#fff7ed;color:var(--warn)} .auth-no{background:var(--green-soft);color:var(--green)}
    .desc{color:#4b554a}
    .note{margin-top:20px;padding:16px 18px;border:1px solid #e7ecd8;background:#fbfdf7;border-radius:16px;color:var(--muted)}
    .note strong{color:var(--text)}
    code{background:#f3f5f2;padding:2px 6px;border-radius:6px;font-size:.95em}
    @media (max-width:760px){.wrap{padding:16px 12px 28px}.hero{padding:18px} table,thead,tbody,tr,th,td{display:block} thead{display:none} tr{padding:12px 14px;border-bottom:1px solid #edf1ea} tr:last-child{border-bottom:none} td{padding:6px 0;border:none} td::before{content:attr(data-label);display:block;font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:4px}}
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <span class="eyebrow">Club Ojitos · Backend API</span>
      <h1><?= $esc($name) ?> API</h1>
      <p class="lead">Servicios del club de suplementos nutricionales Herbalife. Esta instancia expone la API REST que consume el panel de gestión de Club Ojitos.</p>
      <div class="meta">
        <div class="meta-card"><div class="meta-label">Base API</div><div class="meta-value"><a href="<?= $esc($apiBase) ?>"><?= $esc($apiBase) ?></a></div></div>
        <div class="meta-card"><div class="meta-label">Health</div><div class="meta-value"><a href="<?= $esc($health) ?>"><?= $esc($health) ?></a></div></div>
        <div class="meta-card"><div class="meta-label">CSRF Sanctum</div><div class="meta-value"><a href="<?= $esc($csrf) ?>"><?= $esc($csrf) ?></a></div></div>
        <div class="meta-card"><div class="meta-label">Endpoints</div><div class="meta-value"><?= count($endpoints) ?> disponibles</div></div>
      </div>
    </section>

    <div class="grid">
      <?php foreach ($groups as $groupName => $items) { ?>
        <section class="group">
          <div class="group-head">
            <h2><?= $esc($groupName) ?></h2>
            <span class="count"><?= count($items) ?> endpoint(s)</span>
          </div>
          <table>
            <thead><tr><th>Método</th><th>Ruta</th><th>Auth</th><th>Descripción</th></tr></thead>
            <tbody>
              <?php foreach ($items as $endpoint) { ?>
                <tr>
                  <td data-label="Método"><span class="<?= $esc($methodClass($endpoint['method'])) ?>"><?= $esc($endpoint['method']) ?></span></td>
                  <td data-label="Ruta"><span class="path"><?= $esc($endpoint['path']) ?></span></td>
                  <td data-label="Auth"><span class="auth <?= $endpoint['auth'] ? 'auth-yes' : 'auth-no' ?>"><?= $endpoint['auth'] ? 'Requiere sesión' : 'Público' ?></span></td>
                  <td data-label="Descripción" class="desc"><?= $esc($endpoint['description']) ?></td>
                </tr>
              <?php } ?>
            </tbody>
          </table>
        </section>
      <?php } ?>
    </div>

    <div class="note">
      <strong>Uso SPA:</strong> para el panel web de Club Ojitos la autenticación usa Sanctum con cookie de sesión. Antes de mutaciones pide <code>/sanctum/csrf-cookie</code> y envía <code>X-XSRF-TOKEN</code>. Las respuestas JSON usan el formato <code>{ data, meta? }</code>.
      <br><br>
      <strong>JSON:</strong> también puedes consultar <code>/api</code> o <code>/api/v1</code> para obtener este catálogo en formato JSON.
    </div>
  </div>
</body>
</html>
<?php
    $html = ob_get_clean();

    return response($html, 200)->header('Content-Type', 'text/html; charset=UTF-8');
});
