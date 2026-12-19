# Toborochi

Backend core del ecosistema **Jardín** del Club de Nutrición Herbalife. El renombre a **Toborochi** ya está aplicado en código, configuración, documentación e interfaz; no deben quedar referencias al nombre anterior.

Toborochi es la **única fuente de verdad**: gestiona autenticación, RBAC, catálogo, sabores, combos, inventario por envases/porciones, compras, ventas, pedidos, puntos, campañas, sorteo, canjes y muro social. Expone una **API REST versionada** para los clientes y conserva sus propias vistas Inertia internas.

## Stack

- Laravel 13
- MySQL
- Inertia.js + React + TypeScript para las vistas internas del backend
- Pest para pruebas

## Clientes del ecosistema

- `patuju/`: frontend React + TypeScript standalone del ERP. Consume esta API mediante `VITE_API_URL`.
- Lirio y App Móvil CRM: React Native + TypeScript.
- Tarumá: chatbot de WhatsApp Cloud API conectado por webhooks y colas.

## Configuración

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm run build
php artisan serve
```

La base de la API REST versionada es `http://localhost:8000/api`. La autenticación SPA usa Sanctum con cookies httpOnly: el cliente solicita `/sanctum/csrf-cookie` y envía el token en `X-XSRF-TOKEN`.

### Endpoints implementados en la fase 1

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`
- `GET|POST /api/v1/clients`
- `GET|PATCH|DELETE /api/v1/clients/{client}`
- `POST /api/v1/clients/{client}/restore`

Las respuestas usan el envelope `{ data, meta }` y los errores `{ message, errors }`. Las bajas son `SoftDeletes`; solo el Administrador puede dar de baja y restaurar.

## Pruebas y calidad

```bash
php artisan test
npm run build
vendor/bin/pint
```

## Estructura relevante

- `app/Actions`: lógica de negocio reutilizable.
- `app/DataTransferObjects` y `app/Enums`: contratos y estados tipados.
- `app/Http/Requests`: validaciones.
- `app/Policies`: autorización por rol.
- `app/Models`: Eloquent con relaciones y `casts`.
- `routes/web.php`: vistas Inertia internas.
- `routes/api.php`: API REST versionada bajo `/api/v1`.

## Licencia

Laravel es software de código abierto bajo licencia [MIT](https://opensource.org/licenses/MIT).
