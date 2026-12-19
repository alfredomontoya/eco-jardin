# Patujú

Frontend React + TypeScript del panel operativo del Club de Nutrición Herbalife (ecosistema Jardín).

## Estado actual

El módulo de **Clientes** está conectado a la API REST de **Toborochi**: listado paginado, búsqueda, alta, edición, baja lógica y restauración según permisos reales.

Los demás módulos siguen mostrando datos demostrativos tipados mientras se definen sus contratos. La autenticación ya es real: la sesión se mantiene con cookies httpOnly de Sanctum y los permisos provienen de `/api/v1/auth/me`.

## Ejecutar

```bash
cp .env.example .env
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173` (Vite puede elegir `5174` u otro puerto si aquel está ocupado; usá la URL que muestre la terminal). Toborochi debe estar sirviendo en `http://localhost:8000` con `CORS_ALLOWED_ORIGINS` y `SANCTUM_STATEFUL_DOMAINS` configurados para el origen exacto desde el que abras Patujú.

Usá `localhost` de forma consistente en ambos lados: `VITE_API_URL=http://localhost:8000/api` y `http://localhost:5173` o `http://localhost:5174`. Mezclar `localhost` con `127.0.0.1` rompe la lectura de la cookie CSRF desde JavaScript.

### Usuarios semilla de Toborochi

| Usuario | Contraseña | Rol |
| --- | --- | --- |
| `admin` | `admin` | Administrador |
| `propietario` | `propietario` | Propietario |

El rol Asistente también existe en las políticas del backend. El Propietario **no puede dar de baja ni restaurar registros**; esas acciones son exclusivas del Administrador.

## Build

```bash
npm run typecheck
npm run build
npm run preview
```

## Estructura

- `src/components/layout`: sidebar, header, navegación móvil y layout general.
- `src/components/dashboard`: banner, métricas, gráficos, alertas y promociones.
- `src/components/clients`: diálogo de formulario de clientes.
- `src/components/ui`: tablas responsivas, diálogos nativos, campos, paginación y estados vacíos.
- `src/context/AuthContext.tsx`: sesión real contra Toborochi.
- `src/hooks`: debounce y hooks de TanStack Query para clientes.
- `src/lib/api.ts`: cliente HTTP con `credentials: include`, CSRF y errores tipados.
- `src/lib/authApi.ts` y `src/lib/clientsApi.ts`: contratos de la API.
- `src/pages`: Dashboard, Productos, Clientes, Pedidos, Reportes, Promociones, Configuración, Ayuda y Login.
- `src/data/demo.ts`: datos demostrativos de los módulos aún no integrados.

## Imágenes

Se usan únicamente las siete imágenes locales en `public/images/patuju/`. Si algún archivo falta, `PatujuImage` renderiza un placeholder elegante.

## Paleta

`#7AC143`, `#67BC2A`, `#DDDDDD`, `#C7C7C7`, `#4D4D4D`.
