/**
 * Rutas locales de los siete recursos gráficos extraídos del boceto Patujú.
 * No se usan URLs externas. Si un archivo falta, PatujuImage muestra un placeholder.
 */
export const PatujuAssets = {
  logoTransparent: '/images/patuju/logo-transparete.png',
  logoLight: '/images/patuju/logo-blanco.png',
  banner: '/images/patuju/banner-persona-producto.jpg',
  promotion: '/images/patuju/promo-batido-botanico.jpg',
  sidebarLeaves: '/images/patuju/decoracion-hojas-sidebar.png',
  products: {
    formula1: '/images/patuju/producto-batido-formula.jpg',
    shakeProtein: '/images/patuju/producto-shake-protein.jpg',
    aloe: '/images/patuju/producto-aloe.jpg',
  },
  avatar: '/images/patuju/avatar-perfil.jpg',
} as const;

/** Imagen local del catálogo según el tipo de producto; nunca usa URLs externas. */
export function catalogImageFor(name: string): string {
  const value = name.toLocaleLowerCase('es-BO');

  if (value.includes('chupapanza') || value.includes('té') || value.includes('te ')) {
    return PatujuAssets.products.aloe;
  }

  if (value.includes('wafle')) {
    return PatujuAssets.products.shakeProtein;
  }

  return PatujuAssets.products.formula1;
}
