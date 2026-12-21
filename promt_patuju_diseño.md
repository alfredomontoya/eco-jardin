# PROMPT MAESTRO — PATUJÚ
## Club Nutricional | Eco-Jardín

Actúa como Senior UI/UX Designer, Design System Architect y Senior Frontend Engineer especializado en aplicaciones SaaS administrativas.

Tu objetivo es construir el esqueleto visual completo de PATUJÚ, un subsistema de Eco-Jardín destinado a administrar un Club Nutricional de productos Herbalife.

La interfaz debe reproducir el lenguaje visual del boceto de referencia proporcionado, respetando su composición, distribución, colores, fotografías, proporciones y comportamiento responsive.

---

# 1. TECNOLOGÍAS

Utilizar las tecnologías existentes en el proyecto:

- Laravel 13.
- React.
- TypeScript.
- Inertia.js.
- Tailwind CSS 4.
- shadcn/ui.
- Lucide React.
- Recharts.

Antes de comenzar:

1. Inspeccionar la arquitectura existente.
2. Revisar dependencias instaladas.
3. Identificar layouts y componentes compartidos.
4. Revisar convenciones de rutas y navegación.
5. Identificar cómo están implementados los demás subsistemas de Eco-Jardín.

No modificar configuraciones globales innecesariamente.

No instalar dependencias si ya existen alternativas disponibles.

No modificar otros subsistemas.

---

# 2. IDENTIDAD VISUAL

Nombre: PATUJÚ.

Organización: Eco-Jardín.

Descripción: Club Nutricional.

Concepto: Natural Wellness Dashboard.

La interfaz debe transmitir:

- Bienestar.
- Nutrición.
- Naturaleza.
- Confianza.
- Profesionalismo.
- Modernidad.
- Organización comercial.

Diseñar una aplicación administrativa SaaS con apariencia premium, limpia y elegante.

# 3. PALETA DE COLORES OBLIGATORIA

Utilizar estos cinco colores:

Primary Green: #7AC143
Secondary Green: #67BC2A
Light Gray: #DDDDDD
Medium Gray: #C7C7C7
Graphite: #4D4D4D

Distribución:

SIDEBAR:
- Fondo grafito #4D4D4D.
- Texto blanco.
- Iconos blancos.
- Navegación activa verde #7AC143.
- Hover verde #67BC2A.

BOTONES:
- Principal #7AC143.
- Hover #67BC2A.
- Texto blanco o grafito según contraste.

TARJETAS:
- Fondo blanco.
- Bordes #DDDDDD.
- Sombras suaves.
- Indicadores verdes.

FONDOS:
- Fondo general blanco o gris muy claro.
- Separadores #DDDDDD.

TEXTOS:
- Principal #4D4D4D.
- Secundario en tonalidades grises accesibles.

No introducir colores adicionales como azul, morado o naranja.

Se permiten transparencias y variaciones de opacidad de los colores establecidos.

---

# 4. RECURSOS GRÁFICOS OBLIGATORIOS

IMPORTANTE: El proyecto dispone de imágenes extraídas del boceto original del dashboard.

Estas imágenes deben utilizarse directamente.

NO generar nuevas imágenes.
NO sustituirlas por fotografías de bancos de imágenes.
NO utilizar imágenes aleatorias de internet.
NO utilizar URLs externas.
NO crear versiones alternativas de las fotografías.

Directorio de recursos:

public/images/patuju/

Archivos disponibles:

1. banner-persona-producto.jpg
   Fotografía principal del banner del dashboard.

2. promo-batido-botanico.jpg
   Imagen promocional de batido nutricional y elementos botánicos.

3. decoracion-hojas-sidebar.jpg
   Elemento decorativo vegetal para el sidebar.

4. producto-batido-formula.jpg
   Miniatura del producto Batido Fórmula 1.

5. producto-shake-protein.jpg
   Miniatura de Shake Protein.

6. producto-aloe.jpg
   Miniatura de Aloe Concentrado.

7. avatar-perfil.jpg
   Fotografía para el perfil del usuario.

Utilizar las rutas locales:

/images/patuju/banner-persona-producto.jpg
/images/patuju/promo-batido-botanico.jpg
/images/patuju/decoracion-hojas-sidebar.jpg
/images/patuju/producto-batido-formula.jpg
/images/patuju/producto-shake-protein.jpg
/images/patuju/producto-aloe.jpg
/images/patuju/avatar-perfil.jpg

Crear un archivo centralizado de constantes para administrar estas rutas.

Ejemplo conceptual:

PatujuAssets = {
  banner: '/images/patuju/banner-persona-producto.jpg',
  promotion: '/images/patuju/promo-batido-botanico.jpg',
  sidebarLeaves: '/images/patuju/decoracion-hojas-sidebar.jpg',
  products: {
    formula1: '/images/patuju/producto-batido-formula.jpg',
    shakeProtein: '/images/patuju/producto-shake-protein.jpg',
    aloe: '/images/patuju/producto-aloe.jpg',
  },
  avatar: '/images/patuju/avatar-perfil.jpg',
};

Utilizar object-fit: cover o contain según el tipo de imagen.

Las fotografías deben conservar sus proporciones.

No deformar ni estirar las imágenes.

Las imágenes de productos deben utilizar object-fit: contain.

El banner debe utilizar object-fit: cover.

El elemento decorativo de hojas debe integrarse en el sidebar sin interferir con la navegación.

El avatar debe mostrarse circularmente.

Si algún archivo todavía no existe, conservar su referencia local y mostrar un placeholder elegante; no sustituirlo por una imagen externa.

---

# 5. LAYOUT PRINCIPAL

Reproducir la estructura visual del boceto:

SIDEBAR IZQUIERDO:

Ancho aproximado: 175-195 px en el diseño de referencia, adaptable a una distribución de escritorio de 250 px cuando sea necesario para la legibilidad.

Contenido:

- Identidad gráfica Herbalife.
- Dashboard.
- Productos.
- Clientes.
- Pedidos.
- Reportes.
- Promociones.
- Configuración.
- Ayuda.

Parte inferior:

- Imagen decorativa de hojas.
- Avatar del usuario.
- Nombre del usuario.
- Rol.
- Cerrar sesión.

Utilizar Lucide React.

HEADER:

- Buscador global.
- Notificaciones con indicador.
- Acceso a configuración o preferencias.
- Identificación del usuario.

ÁREA PRINCIPAL:

- Banner promocional.
- Tarjetas estadísticas.
- Gráficos.
- Productos más vendidos.
- Clientes por zona.
- Promociones.

---

# 6. DASHBOARD PRINCIPAL

Crear un dashboard visualmente similar al boceto.

Banner superior:

Utilizar:
banner-persona-producto.jpg

Textos:

Herbalife

Nutrición para una vida mejor.

Cuida tu salud, alcanza tus metas.

El banner debe tener una composición equilibrada entre texto e imagen.

Indicadores principales:

1. Ventas este mes.
   Valor demostrativo: 1.248.
   Variación: +12%.

2. Clientes activos.
   Valor demostrativo: 892.
   Variación: +8%.

3. Pedidos vendidos.
   Valor demostrativo: 320.
   Variación: +5%.

4. Ingresos este mes.
   Valor demostrativo: Bs 42.580.
   Variación: +14%.

Los valores son exclusivamente demostrativos.

GRÁFICOS:

A. Ventas por mes.
- Gráfico de líneas.
- Últimos seis meses.
- Indicadores verdes.
- Área con transparencia.
- Tooltip personalizado.

B. Productos más vendidos.
- Batido Fórmula 1.
- Shake Protein.
- Aloe Concentrado.
- Imagen individual de cada producto.
- Precio.
- Porcentaje de participación.

C. Clientes por zona.
- Gráfico circular.
- Santa Cruz.
- Beni.
- Otros.

PROMOCIÓN:

Utilizar:
promo-batido-botanico.jpg

Texto:

Tu bienestar es nuestra prioridad.

Botón:
Conoce más.

---

# 7. RESPONSIVE DESIGN

El diseño debe adaptarse a tres dispositivos.

DESKTOP:

- Sidebar permanente.
- Header horizontal.
- Cuatro indicadores en una fila.
- Gráfico de ventas.
- Productos más vendidos.
- Clientes por zona.
- Banner promocional.

TABLET:

- Sidebar contraíble.
- Dos indicadores por fila.
- Gráficos adaptables.
- Tarjetas reorganizadas.
- Navegación accesible.

MÓVIL:

- Sidebar convertido en drawer.
- Header compacto.
- Indicadores en dos columnas cuando el ancho lo permita.
- Gráficos adaptados.
- Tarjetas apiladas.
- Navegación inferior con accesos principales.
- Fotografías optimizadas para pantallas pequeñas.

Probar los siguientes anchos:

- 375 px.
- 768 px.
- 1024 px.
- 1440 px.

No limitarse a reducir el tamaño de escritorio: reorganizar los componentes para cada dispositivo.

---

# 8. EFECTOS Y MICROINTERACCIONES

Implementar:

- Transiciones de 200-300 ms.
- Hover en tarjetas.
- Elevación sutil.
- Sombras progresivas.
- Botones animados.
- Sidebar contraíble.
- Drawer móvil.
- Tooltips.
- Dropdowns.
- Modales.
- Skeleton loaders.
- Animaciones de entrada.
- Animación progresiva de gráficos.
- Indicadores de carga.

Utilizar preferentemente CSS y las capacidades existentes de Tailwind.

Respetar prefers-reduced-motion.

No abusar de animaciones.

---

# 9. COMPONENTES REUTILIZABLES

Crear componentes:

- AppSidebar.
- AppHeader.
- GlobalSearch.
- NotificationDropdown.
- UserDropdown.
- DashboardBanner.
- StatCard.
- SalesChart.
- TopProducts.
- CustomersByZone.
- PromotionBanner.
- ProductThumbnail.
- MobileNavigation.
- PageHeader.
- LoadingSkeleton.
- EmptyState.

Centralizar las constantes de diseño y los recursos gráficos.

Evitar duplicación de código.

---

# 10. ESTRUCTURA DE MÓDULOS

Preparar navegación para:

- Dashboard.
- Productos.
- Clientes.
- Pedidos.
- Reportes.
- Promociones.
- Configuración.
- Ayuda.

Las páginas iniciales deben compartir el mismo layout y sistema visual.

No desarrollar todavía reglas de negocio complejas.

Preparar interfaces visuales navegables y datos ficticios tipados.

---

# 11. CALIDAD VISUAL

El resultado debe aproximarse al boceto de referencia.

Priorizar:

- Fidelidad visual.
- Jerarquía tipográfica.
- Alineación.
- Espaciado.
- Consistencia.
- Proporciones.
- Uso correcto de fotografías.
- Contraste.
- Adaptabilidad.

No entregar una interfaz genérica de administración.

No cambiar la identidad visual por una plantilla predeterminada de shadcn/ui.

Personalizar todos los componentes para mantener la identidad Patujú.

---

# 12. IMPLEMENTACIÓN POR ETAPAS

ETAPA 1:
Inspeccionar el repositorio y elaborar un plan.

ETAPA 2:
Crear los tokens de diseño y el sistema visual.

ETAPA 3:
Implementar sidebar, header y layout responsive.

ETAPA 4:
Implementar dashboard y gráficos.

ETAPA 5:
Implementar las vistas iniciales de los módulos.

ETAPA 6:
Integrar las siete imágenes locales.

ETAPA 7:
Probar responsive design en los cuatro anchos indicados.

ETAPA 8:
Revisar errores de TypeScript, consola y compilación.

No detenerse después de presentar el plan: continuar con la implementación cuando la estructura existente permita hacerlo de forma segura.

---

# 13. ENTREGA

Al finalizar:

1. Presentar archivos creados y modificados.
2. Explicar la estructura de componentes.
3. Indicar dónde se utilizan las siete imágenes.
4. Informar las rutas disponibles.
5. Verificar que el proyecto compile.
6. Mostrar cualquier tarea pendiente.

El resultado debe ser un esqueleto de aplicación profesional, visualmente coherente con el boceto de Patujú y preparado para integrar posteriormente las funcionalidades reales de Laravel.