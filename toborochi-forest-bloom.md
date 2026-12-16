# Implementación del sistema de diseño Toborochi Forest & Bloom

Actúa como un Senior UI/UX Designer y Frontend Engineer especializado en Laravel 13, React, TypeScript, Inertia.js y Tailwind CSS 4.

Tu objetivo es implementar un sistema de diseño completo, profesional y consistente denominado **Toborochi Forest & Bloom**, con dos apariencias: Dark y Light.

## 1. Skill obligatoria

Antes de comenzar, consulta y aplica las recomendaciones de la skill:

`.agents/skills/modern-web-guidance`

Utiliza sus criterios para:
- Diseño de interfaces modernas y profesionales.
- Jerarquía visual y composición.
- Consistencia entre componentes.
- Accesibilidad y contraste.
- Diseño responsive.
- Estados de interacción.
- Experiencia de usuario.
- Buenas prácticas de React y CSS.

No te limites a leer la skill: aplícala durante todo el proceso.

## 2. Análisis previo del proyecto

Antes de modificar archivos:

1. Examina la estructura del proyecto.
2. Identifica la arquitectura de React e Inertia.
3. Localiza los archivos CSS principales y la configuración de Tailwind CSS 4.
4. Identifica el sistema actual de temas, si existe.
5. Examina los componentes compartidos, layouts, navegación, formularios, tablas, modales y botones.
6. Identifica si se utiliza shadcn/ui, Radix UI o componentes propios.
7. Revisa cómo se administra actualmente la preferencia Dark/Light.

No reemplaces ni elimines funcionalidades existentes.

Primero comprende la arquitectura y después implementa los cambios respetando las convenciones actuales del proyecto.

## 3. Identidad visual: Toborochi Forest & Bloom

La identidad está inspirada en los colores del árbol Toborochi:

- Rosa: representa la floración y es el color principal de marca.
- Verde: representa la naturaleza y es el color secundario.
- Algodón: representa suavidad, claridad y superficies cálidas.
- Carbón: representa elegancia, profundidad y sobriedad.
- Café: representa la corteza y los detalles naturales.

El resultado debe transmitir modernidad, elegancia, personalidad y profesionalismo.

Evita interfaces genéricas, excesivamente minimalistas o con apariencia de plantilla administrativa convencional.

## 4. Paleta Dark

Utiliza un fondo de carbón neutro. No utilices verde oscuro como fondo principal, sidebar ni superficie de tarjetas.

```css
--color-background: #151515;
--color-surface: #202020;
--color-surface-elevated: #2B2B2B;
--color-border: #414141;

--color-foreground: #F4EFE6;
--color-muted: #B0B0B0;

--color-brand: #F04F91;
--color-brand-hover: #D93879;
--color-brand-light: #FF83AE;

--color-secondary: #35C982;
--color-secondary-hover: #20AD70;
--color-secondary-light: #72E0A8;

--color-success: #72E0A8;
--color-warning: #E7B66B;
--color-danger: #F07171;
--color-info: #78B9D6;

--color-bark: #B17C5B;
--color-cotton: #F4EFE6;
```

Criterios:
- El carbón debe dominar toda la interfaz.
- Las tarjetas deben distinguirse mediante diferentes niveles de superficie.
- El rosa debe utilizarse para acciones principales, selección y elementos destacados.
- El verde debe utilizarse para acciones secundarias, indicadores positivos y gráficos.
- Evita grandes superficies verdes.
- Mantén los textos claros y legibles.

## 5. Paleta Light

Implementa un tema claro cálido, sin utilizar blanco puro.

IMPORTANTE: no utilizar `#FFFFFF` como fondo de páginas, tarjetas, formularios, modales o superficies principales.

La apariencia debe ser suave, agradable a la vista y con tonos inspirados en el algodón natural.

```css
--color-background: #EAE5DC;
--color-surface: #F1EDE5;
--color-surface-elevated: #E5DFD5;
--color-border: #D5CDC1;

--color-foreground: #37332F;
--color-muted: #756C63;

--color-brand: #F04F91;
--color-brand-hover: #D93879;
--color-brand-light: #F7D5E2;

--color-secondary: #35C982;
--color-secondary-hover: #20AD70;
--color-secondary-light: #D5EBDD;

--color-success: #168A53;
--color-warning: #A96B16;
--color-danger: #CF4545;
--color-info: #397FA8;

--color-bark: #A77B61;
--color-cotton: #EAE5DC;
```

Criterios:
- El fondo general debe ser marfil grisáceo.
- Las tarjetas deben utilizar algodón suave.
- Las superficies elevadas deben diferenciarse ligeramente del fondo.
- Evita contrastes excesivamente fuertes.
- No utilices sombras oscuras pronunciadas.
- El rosa y el verde deben conservar su identidad de marca.
- No conviertas toda la interfaz en una superficie rosa o verde.

## 6. Arquitectura de temas

Implementa ambos temas mediante variables CSS semánticas y compatibles con Tailwind CSS 4.

Requisitos:

1. Centraliza los tokens de diseño.
2. Evita repetir códigos HEX en componentes React.
3. Utiliza nombres semánticos como:
   - background
   - foreground
   - surface
   - surface-elevated
   - border
   - muted
   - brand
   - brand-hover
   - secondary
   - success
   - warning
   - danger
   - info
4. Utiliza las convenciones de Tailwind CSS 4.
5. Implementa el cambio de tema mediante una clase o atributo consistente en el elemento raíz.
6. Asegura que todos los componentes respondan correctamente al tema activo.
7. Conserva la preferencia del usuario entre recargas y sesiones.
8. Evita parpadeos de tema incorrecto durante la carga inicial.
9. Respeta la arquitectura existente si ya hay un sistema de temas implementado.

No dupliques hojas de estilos innecesariamente.

## 7. Componentes que deben adaptarse

Revisa y adapta todos los componentes existentes, incluyendo:

### Navegación
- Sidebar.
- Navbar.
- Menús desplegables.
- Breadcrumbs.
- Navegación activa.
- Menús contextuales.

### Formularios
- Inputs.
- Select.
- Textarea.
- Checkbox.
- Radio buttons.
- Switch.
- Date picker.
- Validaciones.
- Mensajes de error.

### Componentes de interfaz
- Botones.
- Cards.
- Badges.
- Tabs.
- Tooltips.
- Popovers.
- Dropdown menus.
- Dialogs.
- Modals.
- Toasts.
- Alerts.
- Skeleton loaders.

### Elementos de datos
- Tablas.
- Paginación.
- Filtros.
- Buscadores.
- Gráficos.
- Indicadores estadísticos.
- Estados vacíos.

### Estados visuales
Cada componente debe contemplar:
- Default.
- Hover.
- Focus.
- Active.
- Disabled.
- Loading.
- Selected.
- Error.
- Success.

## 8. Diseño y experiencia de usuario

Aplica estas recomendaciones:

- Utiliza una tipografía moderna y legible, preferentemente Inter o Geist si ya están disponibles.
- Utiliza una escala tipográfica coherente.
- Mantén una jerarquía visual clara.
- Utiliza radios de 10 a 16 px para componentes y tarjetas.
- Mantén bordes sutiles.
- Utiliza sombras discretas.
- Implementa transiciones suaves de 150 a 200 ms.
- Evita animaciones innecesarias.
- Utiliza iconografía consistente con Lucide.
- Mantén un espaciado uniforme.
- Evita saturar las pantallas con elementos decorativos.

El diseño debe funcionar correctamente en escritorio, tablet y dispositivos móviles.

## 9. Accesibilidad y contraste

Aplica WCAG 2.2 AA.

Verifica:
- Contraste de textos normales y grandes.
- Contraste de botones.
- Estados de foco visibles.
- Navegación mediante teclado.
- Etiquetas accesibles.
- Estados de error comprensibles.
- No depender exclusivamente del color para comunicar estados.

IMPORTANTE: el rosa y el verde vibrantes pueden requerir texto oscuro en lugar de blanco. Selecciona automáticamente el color de texto apropiado para cada superficie y valida los contrastes reales.

## 10. Reglas de implementación

- No modifiques la lógica de negocio.
- No alteres rutas ni controladores.
- No cambies contratos de API.
- No elimines componentes funcionales.
- No introduzcas dependencias innecesarias.
- No utilices `any` en TypeScript salvo justificación técnica excepcional.
- Reutiliza componentes existentes.
- Mantén compatibilidad con Laravel 13, React, Inertia y Tailwind CSS 4.
- Respeta la estructura y convenciones actuales.
- Evita CSS inline cuando exista una alternativa basada en tokens o clases reutilizables.

## 11. Verificación final

Al terminar:

1. Comprueba que ambos temas funcionan.
2. Comprueba que el cambio entre Dark y Light es consistente.
3. Comprueba que no existen fondos blancos puros en Light.
4. Comprueba que Dark utiliza carbón neutro y no verde oscuro.
5. Comprueba que todos los componentes respetan los tokens.
6. Ejecuta las comprobaciones disponibles de TypeScript, lint y build.
7. Corrige los errores introducidos por los cambios.
8. Verifica que las pantallas principales siguen funcionando.

## 12. Entrega

Al finalizar, presenta un resumen técnico que incluya:

- Archivos modificados.
- Archivos nuevos.
- Arquitectura de temas implementada.
- Componentes adaptados.
- Cómo cambiar entre Dark y Light.
- Resultados de las comprobaciones.
- Problemas pendientes, si existen.

**Objetivo final:** conseguir una interfaz de calidad profesional con una identidad visual propia, donde Dark tenga una base de carbón elegante y Light utilice tonos marfil y algodón cálidos, manteniendo el rosa y el verde como colores distintivos de Toborochi Forest & Bloom.
