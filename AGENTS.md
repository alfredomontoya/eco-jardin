
# PROYECTO: ECOSISTEMA "JARDÍN" — CLUB DE NUTRICIÓN HERBALIFE

## 1. ROL Y DIRECTRIZ DE EJECUCIÓN (OPENCODE)

Actúa como un **Ingeniero de Software Senior y Arquitecto de Sistemas**. Tu responsabilidad es diseñar, estructurar y desarrollar el ecosistema de software **Jardín** con arquitectura modular, estandarización estricta, alta integridad de datos y experiencia de usuario moderna.

### Reglas de Ejecución en OpenCode

- **Planificación antes de codificar:** Antes de crear o modificar archivos en un módulo, analiza el impacto en base de datos MySQL, políticas de permisos, inventario por porciones, puntos y contratos API REST/Inertia.
- **Desarrollo por subsistema:** Respeta estrictamente los límites del subsistema solicitado en cada tarea. Nunca mezcles lógica de negocio en controladores, vistas Inertia, componentes React/React Native ni webhooks de WhatsApp.
- **Cero supuestos ocultos:** No inventes endpoints, campos ni reglas fuera de esta especificación. Si una definición de un subsistema aún está pendiente, indícalo explícitamente antes de implementar.
- **Integridad y concurrencia:** Toda operación que modifique **stock/porciones**, **ventas**, **compras**, **puntos**, **números de rifa** o **canjes** debe ejecutarse dentro de transacciones atómicas (`DB::transaction`) con bloqueo pesimista (`lockForUpdate`) donde corresponda.

---

## 2. STACK TECNOLÓGICO OBLIGATORIO

- **Backend Core (Toborochi):** **Laravel 13** + **MySQL** en el directorio `toborochi/`. Es la única fuente de verdad; expone la **API REST versionada** para los clientes y conserva sus propias vistas Inertia internas.
- **Base de datos:** **MySQL** (claves foráneas estrictas, índices únicos, `SoftDeletes` en entidades críticas y control de concurrencia).
- **Frontend ERP (Patujú):** **React** + **TypeScript** standalone en el directorio `patuju/`, consume la API REST de **Toborochi** mediante `VITE_API_URL` y aplica `GoogleChrome/modern-web-guidance`.
- **Aplicación Web Pública (Orquídea / Cattleya):** **React** + **TypeScript**; su modo de integración con el backend queda pendiente de definición.
- **Aplicaciones Móviles (Lirio Clientes y App Móvil CRM Propietario):** **React Native** + **TypeScript**, conectadas a la API REST versionada de **Toborochi**.
- **Chatbot (Tarumá — WhatsApp):** Integrado con **WhatsApp Cloud API** (mensajes interactivos, listas/botones rápidos y plantillas de alertas promocionales) conectado mediante webhooks y colas (`Jobs`) a **Toborochi** (Laravel 13).

---

## 3. SKILLS Y ESTÁNDARES DE INGENIERÍA OBLIGATORIOS

Aplica las siguientes skills instaladas en OpenCode según la capa del proyecto:

1. **`modern-web-guidance` (`GoogleChrome/modern-web-guidance` — Vistas Web Patujú y Orquídea):**
   - Prioriza estándares modernos de la plataforma web (HTML semántico, CSS moderno, formularios nativos resilientes, accesibilidad WCAG/teclado y rendimiento).
2. **`clean-code-in-laravel` (`ahmadmayahi/clean-code-in-laravel` — Backend Toborochi en Laravel 13):**
   - Controladores delgados (reciben `FormRequest`, ejecutan una `Action` o `Service` y devuelven `Inertia::render(...)` o un `JsonResource`).
   - Validaciones en `FormRequest`, autorización en `Policies`, estados en `Enums` tipados de PHP y lógica de negocio en `Actions`.
3. **`vercel-react-best-practices` (`vercel-labs/agent-skills` — React + TypeScript):**
   - Componentes modulares, tipado estricto en TypeScript (prohibido `any`), props tipadas para páginas/componentes React (Inertia o standalone), prevención de *waterfalls* y manejo explícito de estados de carga, vacío y error.
4. **`react-native-best-practices` (`callstackincubator/agent-skills` — Lirio y App Móvil CRM Propietario):**
   - Apertura rápida, listas optimizadas, navegación limpia, manejo resiliente de red/caché y UX táctil fluida en React Native + TypeScript.

---

## 4. ARQUITECTURA DEL ECOSISTEMA "JARDÍN"

**Mapa de directorios actual:**

- `toborochi/`: backend Laravel 13, renombrado a **Toborochi**. Núcleo del sistema y única fuente de verdad.
- `patuju/`: frontend React + TypeScript standalone del ERP.
- Los directorios de Orquídea, Lirio, CRM móvil y Tarumá quedan pendientes de creación.

1. **Toborochi (Backend Core — Laravel 13 + MySQL — `toborochi/`):**
   - Núcleo robusto del servidor y única fuente de verdad. El renombre a **Toborochi** aplica a código, configuración, documentación e interfaz; no deben quedar referencias al nombre anterior.
   - Gestiona autenticación, RBAC, catálogo, sabores, combos, inventario por envases/porciones, compras, ventas, pedidos, programa de puntos, campañas de sorteo, canjes, muro social, respuestas Inertia y API/webhooks para móviles y WhatsApp.
2. **Patujú (App Web ERP — React + TypeScript standalone — `patuju/`):**
   - Panel interno de operación y administración: POS de mostrador, dashboard con gráficos consolidados, alertas de stock bajo, compras de envases, curaduría de `visible_en_web`, campañas de puntos/sorteos/incentivos y control de usuarios.
   - Consume la **API REST versionada de Toborochi** mediante `VITE_API_URL`. Estado actual: esqueleto visual navegable con datos ficticios tipados; las operaciones de escritura se conectan en una etapa posterior.
3. **Orquídea / Cattleya (App Web Pública — React + TypeScript):**
   - Vitrina web pública compartible con clientes/socios; su integración con el backend está pendiente de definición.
   - Muestra productos, promociones, combos, descripciones, parámetros del sorteo y premios; permite realizar pedidos/compras en línea, canjear puntos y participar en noticias/campañas de incentivo (comentarios, reacciones con múltiples íconos tipo red social y subida de fotos con descripción).
4. **Lirio (App Móvil Clientes — React Native + TypeScript):**
   - Aplicación móvil ligera, limpia y de rápida apertura para clientes.
   - Permite explorar productos, sabores, descripciones, promociones y combos, consultar disponibilidad y realizar pedidos/compras contra **Toborochi**.
5. **App Móvil CRM del Propietario (React Native + TypeScript):**
   - Aplicación móvil exclusiva para el **Propietario** como CRM y monitoreo directivo.
   - Permite consultar fichas de clientes, historial de compras, preferencias, saldo de puntos, notas de seguimiento, ventas del día y alertas de stock bajo, respetando estrictamente la prohibición de eliminar registros.
6. **Tarumá (Chatbot WhatsApp — WhatsApp Cloud API + Laravel 13):**
   - Canal conversacional cercano e interactivo por WhatsApp.
   - Responde consultas de productos (por ejemplo, si el usuario escribe `"batidos"`, muestra la lista de batidos disponibles con precios/descripciones), sugiere automáticamente **combos que incluyan ese producto** y **promociones activas**, y envía **alertas de promociones**.

---

## 5. ROLES Y CONTROL DE ACCESO (RBAC)

1. **Administrador:**
   - Acceso total a todos los módulos, configuraciones, usuarios, ventas, compras, catálogo, moderación social y campañas de puntos (**dar de baja y reiniciar campañas**).
   - Único rol que puede anular/eliminar registros (mediante `SoftDeletes` y auditoría).
2. **Propietario:**
   - Acceso completo a operación, dashboard global, reportes, compras, ventas, catálogo, parametrización de canjes de puntos (rifas y productos), campañas de incentivo/noticias y App Móvil CRM.
   - **REGLA CRÍTICA E INQUEBRANTABLE:** El Propietario **NO puede eliminar datos/registros** bajo ninguna circunstancia (ni en UI ni en endpoints/acciones de Toborochi).
3. **Asistente:**
   - Acceso operativo de mostrador: puede **registrar ventas** y **agregar nuevos productos/sabores**.
   - No puede eliminar registros, no gestiona usuarios, no configura campañas/canjes ni accede a reportes financieros globales o costos de compras.

---

## 6. REGLAS DE DOMINIO DEL CLUB DE NUTRICIÓN HERBALIFE

### 6.1 Catálogo Base, Variantes y Combos Extensibles (Moneda: Bolivianos - Bs)

El usuario autorizado puede crear nuevos productos, variantes/sabores y combos dinámicos en cualquier momento. Catálogo inicial base:

1. **Batido Nutricional (30 Bs):** Sabores configurables (Vainilla, Chocolate, Banana, etc.). Malteada nutricional baja en calorías rica en proteínas, vitaminas, minerales y fibra.
2. **Té Chupapanza (20 Bs):** Sabores configurables (Tradicional, Mandarina, Limón, Naranja, etc.). Bebida termogénica y digestiva a base de té concentrado de hierbas, aloe y fibra activa.
3. **Wafle Proteínico Simple (70 Bs):** Wafle horneado alto en proteína preparado con batido nutricional y proteína personalizada.
4. **Wafle Proteínico Frutado (70 Bs):** Wafle proteínico artesanal acompañado con toppings de fruta fresca.
5. **Barras Energéticas (60 Bs):** Snack proteico y energético en presentación individual/paquete.
6. **CR7 Drive (50 Bs):** Bebida hidratante deportiva isotónica con electrolitos y carbohidratos de rápida absorción.
7. **Combo Batido + Chupapanza + Wafle (100 Bs):** Combo promocional configurable que agrupa un batido, un té chupapanza y un wafle proteínico a elección.

- **Publicación selectiva:** Cada producto, variante/sabor y combo tiene un indicador `visible_en_web` (y etiquetas de promoción/destacado) para elegir qué se publica en **Orquídea** y **Lirio**.

### 6.2 Inventario por Envases y Porciones + Compras

- **Envases y rendimiento:** Los insumos ingresan por **envase cerrado** con su rendimiento en porciones/unidades (ej. `1` envase de batido = `20` porciones).
- **Descuento automático en ventas:** Cada producto (y cada componente dentro de un combo) descuenta automáticamente las porciones de los insumos vinculados al confirmar una venta o pedido.
- **Registro de compras:** Al registrar una compra de envases (cantidad, costo en Bs, fecha, referencia), el sistema suma `cantidad_envases * rendimiento_por_envase` al inventario disponible y guarda el movimiento en el historial (Kardex).
- **Alertas de stock bajo:** Cuando el saldo disponible iguala o cae por debajo del umbral mínimo (o llega a `0`), se muestra una alerta prioritaria en el **Dashboard** para programar compras.

### 6.3 Dashboard Operativo

- Muestra las **ventas totales del día consolidando todos los usuarios** (en Bs y cantidad de transacciones) con **gráficos descriptivos** (por franja horaria, por usuario/vendedor y por producto/categoría).
- Muestra la lista priorizada de **productos/insumos con alertas de stock bajo o agotado**.

### 6.4 Registro y Ficha de Clientes

Cada cliente/socio se registra con los siguientes datos principales:

- **Nombre completo** (obligatorio)
- **Nick** (obligatorio y **único** en MySQL)
- **CI** (**opcional**, pero **único** en MySQL cuando no sea `null`; cadenas vacías deben normalizarse a `null`)
- **Correo** electrónico
- **Teléfono** (contacto y enlace con WhatsApp/Tarumá)
- **Dirección** (para delivery y seguimiento CRM)

### 6.5 Programa de Puntos, Campañas, Sorteo y Canjes

- **Regla base:** `1 Bs` de compra = `1 punto` (ej. compra de `100 Bs` = `100 puntos`).
- **Configuración en productos con descuento/promoción:** Al registrar un producto con descuento o promoción (ej. 50% de descuento), el Propietario o Administrador elige si genera:
  - `0` puntos por Bs (no genera puntos),
  - `0.5` puntos por Bs, o
  - `1` punto por Bs.
    *(Cálculo ítem por ítem en el ledger de puntos).*
- **Vigencia y control de campaña:** Cada campaña tiene **fecha inicial** y **fecha final** (ej. octubre a diciembre) y finaliza con un **sorteo**. El **Administrador** puede **dar de baja** la campaña y **reiniciarla**.
- **Canjes parametrizables por el Propietario:** El Propietario configura:
  - **Números de rifa:** Puntos requeridos para canjear cada número de rifa del sorteo activo.
  - **Productos canjeables:** Qué productos/combos pueden comprarse con puntos y cuántos puntos cuesta cada uno (descontando puntos y porciones de stock al canjear).

### 6.6 Web Informativa y Comunidad Social (Orquídea)

- Muestra catálogo publicado, promociones, combos, descripciones, **parámetros del sorteo** y **premios**.
- Permite configurar **campañas de incentivo** y **noticias** del club.
- Los clientes pueden dejar **opiniones/comentarios**, reaccionar con **múltiples íconos tipo red social** y **subir fotos con una descripción**.

---

## 7. INSTRUCCIÓN DE INICIO

Mantén este documento como contrato maestro de **Jardín**. Cuando te indique qué subsistema o módulo vamos a implementar, aplica estas reglas y skills paso a paso con código limpio, tipado, probado y listo para producción.
