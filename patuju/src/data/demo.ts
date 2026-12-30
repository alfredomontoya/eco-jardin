import { PatujuAssets } from '@/lib/assets';
import type { Combo, NavItem, Order, Purchase, StockAlert, Supply } from '@/types';

export const navItems: NavItem[] = [
  { key: 'dashboard', label: 'Principal', href: '/', icon: 'dashboard' },
  { key: 'products', label: 'Productos', href: '/productos', icon: 'products' },
  { key: 'inventory', label: 'Inventario', href: '/inventario', icon: 'inventory' },
  { key: 'clients', label: 'Clientes', href: '/clientes', icon: 'clients' },
  { key: 'orders', label: 'Pedidos', href: '/pedidos', icon: 'orders' },
  { key: 'lightOrders', label: 'Pedidos Light', href: '/pedidos-light', icon: 'lightOrders' },
  { key: 'reports', label: 'Reportes', href: '/reportes', icon: 'reports' },
  { key: 'promotions', label: 'Promociones', href: '/promociones', icon: 'promotions' },
  { key: 'settings', label: 'Configuración', href: '/configuracion', icon: 'settings' },
  { key: 'help', label: 'Ayuda', href: '/ayuda', icon: 'help' },
  { key: 'about', label: 'Acerca de', href: '/acerca-de', icon: 'about' },
];

export const demoSupplies: Supply[] = [
  { id: 1, name: 'Batido Vainilla (envase)', slug: 'batido-vainilla-envase', description: null, yieldPerContainer: 20, stockPortions: 6, minStockPortions: 10, isLowStock: true, active: true, deletedAt: null },
  { id: 2, name: 'Té concentrado (envase)', slug: 'te-concentrado-envase', description: null, yieldPerContainer: 25, stockPortions: 18, minStockPortions: 8, isLowStock: false, active: true, deletedAt: null },
  { id: 3, name: 'Proteína personalizada (envase)', slug: 'proteina-personalizada-envase', description: null, yieldPerContainer: 15, stockPortions: 0, minStockPortions: 5, isLowStock: true, active: true, deletedAt: null },
  { id: 4, name: 'Wafle horneado (paquete)', slug: 'wafle-horneado-paquete', description: null, yieldPerContainer: 12, stockPortions: 24, minStockPortions: 6, isLowStock: false, active: true, deletedAt: null },
];

export const demoStockAlerts: StockAlert[] = demoSupplies
  .filter((supply) => supply.stockPortions <= supply.minStockPortions)
  .map((supply) => ({
    id: supply.id,
    name: supply.name,
    stockPortions: supply.stockPortions,
    minStockPortions: supply.minStockPortions,
    exhausted: supply.stockPortions === 0,
  }));

export const demoPurchases: Purchase[] = [
  { id: 1, supplyId: 1, supplyName: 'Batido Vainilla (envase)', yieldPerContainer: 20, quantityContainers: 3, portionsAdded: 60, unitCostBs: 210, totalCostBs: 630, purchasedAt: '2026-12-14', reference: 'F-00412', userName: 'Ana María Rojas' },
  { id: 2, supplyId: 2, supplyName: 'Té concentrado (envase)', yieldPerContainer: 25, quantityContainers: 2, portionsAdded: 50, unitCostBs: 145, totalCostBs: 290, purchasedAt: '2026-12-10', reference: 'F-00403', userName: 'Ana María Rojas' },
  { id: 3, supplyId: 4, supplyName: 'Wafle horneado (paquete)', yieldPerContainer: 12, quantityContainers: 4, portionsAdded: 48, unitCostBs: 88, totalCostBs: 352, purchasedAt: '2026-12-04', reference: 'F-00391', userName: 'Jorge Salazar' },
];

export const demoCombos: Combo[] = [
  {
    id: 1,
    name: 'Combo Batido + Chupapanza + Wafle',
    slug: 'combo-batido-chupapanza-wafle',
    description: null,
    priceBs: 100,
    pointsMultiplier: 1,
    visibleOnWeb: true,
    isPromo: true,
    isFeatured: true,
    active: true,
    deletedAt: null,
    items: [],
    components: '1 Batido · 1 Té Chupapanza · 1 Wafle proteínico',
  },
  {
    id: 2,
    name: 'Dúo Energía',
    slug: 'duo-energia',
    description: null,
    priceBs: 75,
    pointsMultiplier: 0.5,
    visibleOnWeb: true,
    isPromo: false,
    isFeatured: false,
    active: true,
    deletedAt: null,
    items: [],
    components: '1 Batido · 1 CR7 Drive',
  },
];

export const demoOrders: Order[] = [
  { id: 1, code: 'PED-1024', client: 'Camila Villarroel', totalBs: 100, status: 'Completado', date: '2026-12-17 11:24', seller: 'Jorge Salazar' },
  { id: 2, code: 'PED-1023', client: 'Diego Fernández', totalBs: 50, status: 'Pendiente', date: '2026-12-17 10:05', seller: 'Ana María Rojas' },
  { id: 3, code: 'PED-1022', client: 'Lucía Méndez', totalBs: 70, status: 'Completado', date: '2026-12-16 17:42', seller: 'Jorge Salazar' },
  { id: 4, code: 'PED-1021', client: 'Rolando Paz', totalBs: 20, status: 'Anulado', date: '2026-12-16 15:18', seller: 'Ana María Rojas' },
];

export const salesSeries = [
  { mes: 'Jul', ventas: 24500 },
  { mes: 'Ago', ventas: 28200 },
  { mes: 'Sep', ventas: 31400 },
  { mes: 'Oct', ventas: 29800 },
  { mes: 'Nov', ventas: 37100 },
  { mes: 'Dic', ventas: 42580 },
];

export const topProducts = [
  { name: 'Batido Fórmula 1', price: 'Bs 180', share: 42, image: PatujuAssets.products.formula1 },
  { name: 'Shake Protein', price: 'Bs 210', share: 33, image: PatujuAssets.products.shakeProtein },
  { name: 'Aloe Concentrado', price: 'Bs 145', share: 25, image: PatujuAssets.products.aloe },
];

export const customersByZone = [
  { name: 'Santa Cruz', value: 58, color: '#7AC143' },
  { name: 'Beni', value: 27, color: '#67BC2A' },
  { name: 'Otros', value: 15, color: '#C7C7C7' },
];

export const dashboardStats = [
  { title: 'Ventas este mes', value: '1.248', change: '+12%', icon: 'sales' as const },
  { title: 'Clientes activos', value: '892', change: '+8%', icon: 'clients' as const },
  { title: 'Pedidos vendidos', value: '320', change: '+5%', icon: 'orders' as const },
  { title: 'Ingresos este mes', value: 'Bs 42.580', change: '+14%', icon: 'income' as const },
];
