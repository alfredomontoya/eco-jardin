# Plan de continuación — Eco Jardín (Toborochi + Patujú)

> Documento de handoff para continuar el trabajo.  
> **Fuente de verdad:** Toborochi (`toborochi/`, Laravel 13 + MySQL).  
> **Frontend ERP:** Patujú (`patuju/`, React + TypeScript) consume `/api/v1` de Toborochi (`VITE_API_URL`, Sanctum SPA cookies).  
> **Regla:** no inventar endpoints/campos/modelos fuera de la especificación (`AGENTS.md`).

## Estado actual (ya implementado)

- POS/caja diaria compartida (Toborochi + Patujú): borrador/confirmación/anulación/descarte, cobro QR/efectivo/mixto, tarifa “para llevar”, cliente opcional (existente/nuevo/anónimo/solo nombre), auto-apertura de caja al confirmar y cierre manual/automático 23:59:59, historial con filtros.
- Catálogo por sabor: productos por sabor (producto distinto con receta/insumo propio y `flavor_color`), categoría (`batido/te/wafle/otro`) en BD/API, filtros por categoría en POS.
- UX POS/cobro: detalle al lado, modal único “Cobrar y confirmar” (resumen + pago), productos de sabor único se agregan directo, comprobante/ticket imprimible (80mm), “Ver comprobante” desde historial, cobro directo desde historial de pendientes.
- Sesión/CSRF: manejo de 401/419 con mensaje claro, retry 1 vez en escrituras ante 419, CTA “Iniciar sesión”, banner de sesión expirada en login.
- Dashboard/Reportes reales (Admin/Propietario): `GET /api/v1/dashboard/summary` (date/date_from/date_to) con ventas confirmadas consolidadas, por hora, por vendedor, por producto y alertas de stock bajo/agotado.
- Commits recientes en `main`: `689e15e`, `3e820f9`, `237c282`, `c2633cd`, `7a79f3e`, `e379504`, `7e8e6b1`, `cbd2151`, `6b19b43`.

## Pendiente operativo (no código)

- Prueba manual LAN pendiente: login/POS en `http://192.168.0.15:5174/pedidos` con Toborochi en `php artisan serve --host=0.0.0.0 --port=8000`; limpiar cookies del sitio. Si persiste 401/419, revisar CORS/Sanctum/origen compartido.
- Archivos locales sin seguimiento que **no** se deben commitear por accidente: `promt_patuju_diseño.md`, `toborochi/tmp_*.php`.

## Siguiente paso recomendado (implementar primero)

### Módulo: Compras de envases + ingreso de stock + Kardex (inventario por porciones)

Cierra el ciclo de inventario: el POS ya descuenta porciones al confirmar ventas y el dashboard ya muestra alertas de stock bajo; falta el flujo para reponer stock mediante compras.

#### Reglas de negocio (AGENTS.md 6.2)

- Insumos ingresan por **envase cerrado** con rendimiento en porciones/unidades (ej. 1 envase = 20 porciones).
- Al registrar una compra (cantidad de envases, costo en Bs, fecha, referencia) el sistema:
  - suma `cantidad_envases * rendimiento_por_envase` al inventario disponible del insumo;
  - guarda el movimiento en historial (Kardex).
- El descuento automático por ventas ya existe; no romperlo.
- Alertas de stock bajo ya existen (dashboard/API de insumos).

#### RBAC / seguridad

- Compras/inventario/costos: **Administrador y Propietario** (`manage-inventory`, `view-inventory-costs` según corresponda). **Asistente no accede** a costos de compras/reportes financieros globales.
- **Propietario NO puede eliminar datos/registros** (ni UI ni endpoint/acción).
- **Solo Administrador** puede anular/eliminar registros (soft delete + auditoría) si se define esa capacidad; por defecto evitar borrado de compras.
- Autorización con Policies/Gates de Toborochi; validar también en UI de Patujú.

#### Reglas técnicas obligatorias

- Toda mutación de stock/compras en `DB::transaction()` y con `lockForUpdate()` sobre el/los insumos afectados.
- Controladores delgados (FormRequest + Action/Service + JsonResource).
- Validaciones en FormRequest; estados/enums tipados cuando aplique.
- No exponer costos de compra a roles no autorizados (API y UI).
- API REST versionada bajo `/api/v1` para Patujú.

## Instrucciones para continuar (paso a paso)

1. **Revisar estado actual antes de tocar código**
   - `git status` (hay cambios/archivos locales no relacionados).
   - Revisar modelos/migraciones existentes de inventario: `Supply`, movimientos/Kardex, compras (hoy no hay módulo de compras expuesto en API).
   - Confirmar campos reales de `supplies` (`yield_per_container`, `stock_portions`, `min_stock_portions`, etc.) y el patrón usado por ventas para movimientos de inventario.

2. **Diseñar el modelo de datos mínimo (sin inventar campos extra)**
   - `purchases` (o nombre consistente con el proyecto): insumo (`supply_id`), cantidad de envases, costo total o costo unitario en Bs (definir claramente y consistente), fecha, referencia, usuario que registra, timestamps/soft deletes según convención.
   - Movimiento de inventario/Kardex por compra (entrada): tipo, cantidad de porciones (+), saldo después, referencia a compra, usuario, fecha/hora.
   - Calcular porciones ingresadas = `cantidad_envases * supply.yield_per_container` (usar valores del insumo bloqueado en transacción).

3. **Implementar backend Toborochi (API v1)**
   - Migración(es) + Model + Factory + relaciones.
   - Action transaccional `RegisterPurchaseAction` (o nombre claro):
     - lock `Supply` con `lockForUpdate()`;
     - validar datos;
     - crear compra;
     - incrementar `stock_portions` del insumo;
     - crear movimiento Kardex de entrada con `balance_after_portions`;
     - retornar compra con relaciones necesarias.
   - FormRequest(s) para store/list filtros.
   - Policy/Gate para compras (view/manage solo Admin/Propietario; sin delete para Propietario).
   - `PurchaseController` API (index/show/store según necesidad; evitar delete/restore si no corresponde).
   - Resource JSON (ocultar costos a quien no tenga `view-inventory-costs` si se expone a más roles; idealmente el endpoint ya queda restringido).
   - Rutas en `toborochi/routes/api.php` bajo `auth:sanctum`.
   - Seed/demo opcional solo si ayuda a pruebas manuales.

4. **Pruebas backend (mínimo)**
   - Feature tests en `toborochi/tests/Feature/Api/`:
     - Admin/Propietario pueden registrar compra y se incrementa stock.
     - Crea movimiento Kardex/entrada con saldo correcto.
     - Asistente no puede registrar/ver compras (403).
     - Validaciones (cantidad/costo/fecha/insumo).
     - No permite eliminar compra como Propietario (si endpoint existiera) / no exponer acción.
   - Ejecutar: `cd toborochi && php artisan test --compact --filter=Purchase` (o el nombre real).

5. **Implementar frontend Patujú**
   - Tipos TS en `patuju/src/types/index.ts`.
   - Cliente API `patuju/src/lib/*Api.ts` + hook/query/mutation.
   - UI (página/sección) para:
     - registrar compra (insumo, envases, costo Bs, fecha, referencia);
     - listar historial de compras;
     - mostrar impacto en porciones (envases × rendimiento) antes/after submit si es útil;
     - mostrar costos solo si `permissions.viewInventoryCosts`.
   - Respetar estados loading/error/empty y accesibilidad (formularios nativos, labels, foco).
   - Reusar patrones existentes (`api.ts` con CSRF/Sanctum, React Query, componentes UI).

6. **Verificación**
   - `cd toborochi && php artisan test --compact` (o al menos tests afectados).
   - `cd toborochi && ./vendor/bin/pint --dirty --format agent`.
   - `cd patuju && npm run build`.
   - Prueba manual: registrar compra, confirmar aumento de stock en insumo, ver alerta desaparecer en dashboard cuando corresponda, validar que Asistente no accede.

7. **Commit/entrega**
   - No incluir `toborochi/tmp_*.php` ni `promt_patuju_diseño.md`.
   - Commit pequeño y descriptivo; push solo cuando el usuario lo pida.

## Módulos siguientes (después de compras/Kardex)

1. **Programa de puntos/canjes/campañas/sorteos (AGENTS.md 6.5)**: campañas con vigencia, regla por producto con descuento (0 / 0.5 / 1 por Bs), canje de números de rifa y productos por puntos, reversas/atomicidad, Admin puede dar de baja/reiniciar campaña.
2. **Compras/reportes de costos** visibles en ERP (si se separa del módulo de compras).
3. **Orquídea (web pública)**: catálogo/promos/combos publicados (`visible_en_web`), sorteo/premios, comunidad (comentarios/reacciones/fotos) — integración con backend por definir.
4. **Lirio (RN clientes)** y **CRM móvil propietario (RN)**.
5. **Tarumá (WhatsApp Cloud API)**: webhook + jobs/colas, catálogo/combos/promos, alertas.

## Referencias rápidas

- Contrato del proyecto: `AGENTS.md`
- Backend API: `toborochi/routes/api.php`, `toborochi/app/Http/Controllers/Api/V1/`
- Permisos/auth API: `toborochi/app/Http/Controllers/Api/V1/AuthController.php`, policies/gates en `toborochi/app/Providers/`
- Inventario actual: `toborochi/app/Models/Supply.php`, `toborochi/app/Http/Controllers/Api/V1/SupplyController.php`
- Ventas/stock movements (patrón transaccional): `toborochi/app/Actions/Sales/ConfirmSaleAction.php`
- Front API/hooks: `patuju/src/lib/api.ts`, `patuju/src/lib/catalogApi.ts`, `patuju/src/hooks/useCatalog.ts`
- Dashboard/reportes: `toborochi/app/Actions/Dashboard/GetDashboardSummaryAction.php`, `patuju/src/pages/DashboardPage.tsx`, `patuju/src/pages/ReportsPage.tsx`
