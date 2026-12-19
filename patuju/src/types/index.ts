export type UserRole = 'admin' | 'owner' | 'assistant';

export interface ClientPermissions {
  viewClients: boolean;
  createClients: boolean;
  updateClients: boolean;
  deleteClients: boolean;
  restoreClients: boolean;
}

export interface CatalogPermissions {
  viewCatalog: boolean;
  manageProducts: boolean;
  manageSupplies: boolean;
  manageCombos: boolean;
  deleteCatalog: boolean;
  restoreCatalog: boolean;
}

export type AppPermissions = ClientPermissions & CatalogPermissions;

export interface AuthUser {
  id: number;
  name: string;
  role: UserRole;
  roleLabel: string;
  email: string;
  canDeleteRecords: boolean;
  canManageInventory: boolean;
  canViewInventoryCosts: boolean;
}

export interface AuthSession {
  user: AuthUser;
  permissions: AppPermissions;
}

export interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: 'dashboard' | 'products' | 'clients' | 'orders' | 'reports' | 'promotions' | 'settings' | 'help';
}

export interface Client {
  id: number;
  fullName: string;
  nick: string;
  ci: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  deletedAt: string | null;
}

export type ClientInput = Pick<Client, 'fullName' | 'nick' | 'ci' | 'email' | 'phone' | 'address'>;

export interface PaginationMeta {
  currentPage: number;
  perPage: number;
  total: number;
  lastPage: number;
}

export interface ProductVariant {
  id: number;
  name: string;
  visibleOnWeb: boolean;
  active: boolean;
}

export type PointsMultiplierValue = '0.00' | '0.50' | '1.00';

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  priceBs: number;
  pointsMultiplier: number;
  visibleOnWeb: boolean;
  isPromo: boolean;
  isFeatured: boolean;
  active: boolean;
  deletedAt: string | null;
  variants: ProductVariant[];
  image: string;
}

export type ProductVariantInput = Pick<ProductVariant, 'name' | 'visibleOnWeb' | 'active'> & {
  id?: number;
};

export type ProductInput = {
  name: string;
  slug: string;
  description: string;
  priceBs: number;
  pointsMultiplier: PointsMultiplierValue;
  visibleOnWeb: boolean;
  isPromo: boolean;
  isFeatured: boolean;
  active: boolean;
  variants: ProductVariantInput[];
};

export interface Supply {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  yieldPerContainer: number;
  stockPortions: number;
  minStockPortions: number;
  isLowStock: boolean;
  active: boolean;
  deletedAt: string | null;
}

export type SupplyInput = {
  name: string;
  slug: string;
  description: string;
  yieldPerContainer: number;
  minStockPortions: number;
  active: boolean;
};

export interface Purchase {
  id: number;
  date: string;
  supplyName: string;
  containers: number;
  unitCostBs: number;
  totalBs: number;
  reference: string | null;
  registeredBy: string;
}

export interface StockAlert {
  id: number;
  name: string;
  stockPortions: number;
  minStockPortions: number;
  exhausted: boolean;
}

export interface ComboItemOption {
  id: number;
  productId: number;
  productVariantId: number | null;
  productName: string | null;
  variantName: string | null;
}

export interface ComboItem {
  id: number;
  label: string;
  quantity: number;
  sortOrder: number;
  options: ComboItemOption[];
}

export type ComboItemOptionInput = {
  productId: number;
  productVariantId: number | null;
};

export type ComboItemInput = {
  label: string;
  quantity: number;
  sortOrder: number;
  options: ComboItemOptionInput[];
};

export interface Combo {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  priceBs: number;
  pointsMultiplier: number;
  visibleOnWeb: boolean;
  isPromo: boolean;
  isFeatured: boolean;
  active: boolean;
  deletedAt: string | null;
  items: ComboItem[];
  components: string;
}

export type ComboInput = {
  name: string;
  slug: string;
  description: string;
  priceBs: number;
  pointsMultiplier: PointsMultiplierValue;
  visibleOnWeb: boolean;
  isPromo: boolean;
  isFeatured: boolean;
  active: boolean;
  items: ComboItemInput[];
};

export interface Order {
  id: number;
  code: string;
  client: string;
  totalBs: number;
  status: 'Completado' | 'Pendiente' | 'Anulado';
  date: string;
  seller: string;
}

export interface ApiResult<T> {
  data: T;
  meta?: Record<string, unknown>;
}
