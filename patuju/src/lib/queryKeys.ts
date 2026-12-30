import type { QueryClient } from '@tanstack/react-query';

/**
 * Claves de caché de React Query.
 *
 * Todo dato que depende del stock de insumos vive bajo la raíz `['inventory']`:
 * catálogo de insumos, opciones de stock, compras y Kardex. Así cualquier
 * mutación que modifique porciones puede invalidarlos a todos con una sola
 * llamada, sin depender de que cada vista esté montada en ese momento.
 */
export const queryKeys = {
  inventory: ['inventory'] as const,
  catalogSupplies: ['inventory', 'catalog', 'supplies'] as const,
  supplyOptions: ['inventory', 'supply-options'] as const,
  purchases: ['inventory', 'purchases'] as const,
  inventoryMovements: ['inventory', 'movements'] as const,

  catalogProducts: ['catalog', 'products'] as const,
  catalogCombos: ['catalog', 'combos'] as const,
  catalogProductOptions: ['catalog', 'product-options'] as const,

  sales: ['sales'] as const,
  lightOrders: ['light-orders'] as const,
  clients: ['clients'] as const,
  dashboard: ['dashboard'] as const,
  cashRegister: ['cash-register', 'current'] as const,
  settings: ['settings'] as const,
} as const;

/** Marca como obsoletas todas las consultas que leen stock o movimientos. */
export function invalidateInventory(queryClient: QueryClient): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: queryKeys.inventory }).then(() => undefined);
}
