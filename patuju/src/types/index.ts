export type UserRole = 'admin' | 'owner' | 'assistant';

export interface ClientPermissions {
  viewClients: boolean;
  createClients: boolean;
  createPosClients: boolean;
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

export interface SalesPermissions {
  viewSales: boolean;
  createSales: boolean;
  confirmSales: boolean;
  discardSales: boolean;
  cancelSales: boolean;
  manageTakeawayFee: boolean;
  managePointsCampaign: boolean;
}

export interface ReportPermissions {
  viewGlobalReports: boolean;
}

export type AppPermissions = ClientPermissions & CatalogPermissions & SalesPermissions & ReportPermissions;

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
  icon: 'dashboard' | 'products' | 'inventory' | 'clients' | 'orders' | 'lightOrders' | 'reports' | 'promotions' | 'settings' | 'help' | 'about';
}

export interface Client {
  id: number;
  fullName: string;
  nick: string;
  ci: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  pointsBalance?: number;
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
export type ProductCategory = 'batido' | 'te' | 'wafle' | 'otro';

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  flavorColor: string | null;
  category: ProductCategory;
  categoryLabel: string;
  priceBs: number;
  pointsMultiplier: number;
  maxFlavorsPerUnit: number;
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
  flavorColor: string;
  category: ProductCategory;
  priceBs: number;
  pointsMultiplier: PointsMultiplierValue;
  maxFlavorsPerUnit: 1 | 2 | 3;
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
  supplyId: number;
  supplyName: string;
  yieldPerContainer: number | null;
  quantityContainers: number;
  portionsAdded: number | null;
  unitCostBs: number | null;
  totalCostBs: number | null;
  purchasedAt: string | null;
  reference: string | null;
  userName: string | null;
}

export interface InventoryMovement {
  id: number;
  supplyId: number;
  supplyName: string;
  movementType: string;
  movementTypeLabel: string;
  isEntry: boolean;
  quantityPortions: number;
  balanceAfterPortions: number;
  reference: string | null;
  happenedAt: string | null;
  userName: string | null;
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

export type SaleStatus = 'pendiente' | 'confirmada' | 'descartada' | 'anulada';
export type SaleItemType = 'producto' | 'combo';

export interface PosClientInput {
  fullName: string;
  nick: string;
  ci: string;
  email: string;
  phone: string;
  address: string;
}

export type SaleClientSelection =
  | { kind: 'existing'; clientId: number; label: string; pointsBalance?: number }
  | { kind: 'new'; client: PosClientInput; label: string }
  | { kind: 'named'; name: string; label: string }
  | { kind: 'anonymous'; label: string };

export type SaleDraftItem =
  | {
      key: string;
      type: 'producto';
      productId: number;
      variantIds: number[];
      quantity: number;
      name: string;
      unitPriceBs: number;
    }
  | {
      key: string;
      type: 'combo';
      comboId: number;
      optionIds: number[];
      quantity: number;
      name: string;
      unitPriceBs: number;
    };

export interface SaleDraft {
  client: SaleClientSelection;
  isTakeaway: boolean;
  items: SaleDraftItem[];
}

export interface SaleQuoteItem {
  itemType: SaleItemType;
  name: string;
  quantity: number;
  unitPriceBs: number;
  pointsMultiplier: number;
  lineTotalBs: number;
  pointsEarned: number;
  productId: number | null;
  comboId: number | null;
  variantIds: number[];
  options: Array<{
    optionId: number;
    comboItemId: number;
    productId: number;
    productVariantId: number | null;
    productName: string;
    variantName: string | null;
  }>;
}

export interface SaleQuoteConsumption {
  supplyId: number;
  supplyName: string;
  quantityPortions: number;
  availablePortions: number;
  sufficient: boolean;
}

export interface SaleQuote {
  items: SaleQuoteItem[];
  consumption: SaleQuoteConsumption[];
  subtotalBs: number;
  takeawayFeeBs: number;
  totalBs: number;
  pointsEarned: number;
  pointsPromotionActive: boolean;
}

export interface SaleClientSnapshot {
  id: number;
  fullName: string;
  nick: string;
  ci: string | null;
  pointsBalance: number;
}

export interface SaleItemFlavor {
  id: number;
  productVariantId: number;
  variantName: string | null;
}

export interface SaleItemOption {
  id: number;
  comboItemOptionId: number;
  comboItemId: number;
  productId: number;
  productVariantId: number | null;
  productName: string | null;
  variantName: string | null;
}

export interface SaleItem {
  id: number;
  itemType: SaleItemType;
  nameSnapshot: string;
  productId: number | null;
  comboId: number | null;
  quantity: number;
  unitPriceBs: number;
  pointsMultiplier: number;
  lineTotalBs: number;
  pointsEarned: number;
  sortOrder: number;
  flavors: SaleItemFlavor[];
  options: SaleItemOption[];
}

export type PaymentMethod = 'qr' | 'efectivo';

export interface SalePayment {
  method: PaymentMethod;
  methodLabel: string;
  amountBs: number;
}

export interface SalePaymentInput {
  qr: number;
  efectivo: number;
}

export interface CashRegisterSession {
  id: number;
  businessDate: string | null;
  mode: string;
  status: 'abierta' | 'cerrada';
  openingAmountBs: number;
  expectedCashBs: number;
  expectedQrBs: number;
  expectedTotalBs: number;
  countedCashBs: number | null;
  differenceBs: number | null;
  openedAt: string | null;
  closedAt: string | null;
  autoClosedAt: string | null;
  notes: string | null;
}

export interface Sale {
  id: number;
  code: string;
  clientId: number | null;
  customerName: string | null;
  client: SaleClientSnapshot | null;
  sellerId: number;
  sellerName: string | null;
  cashRegisterSessionId: number | null;
  status: SaleStatus;
  statusLabel: string;
  isTakeaway: boolean;
  takeawayFeeBs: number;
  subtotalBs: number;
  totalBs: number;
  paidTotalBs: number;
  changeBs: number;
  pointsEarned: number;
  clientPointsBalance: number | null;
  confirmedAt: string | null;
  stockDeductedAt: string | null;
  stockDeducted: boolean;
  discardedAt: string | null;
  canceledAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  items: SaleItem[];
  payments: SalePayment[];
}

export type SaleListStatus = 'all' | SaleStatus;

export interface SaleListParams {
  q: string;
  status: SaleListStatus;
  dateFrom: string;
  dateTo: string;
  page: number;
  perPage: number;
}

export interface SaleListResult {
  data: Sale[];
  meta: PaginationMeta;
}

export interface LightOrder extends Sale {
  day: string;
}

export interface LightOrderTotals {
  pendingCount: number;
  paidCount: number;
  pendingBs: number;
  paidBs: number;
  totalBs: number;
}

export interface LightOrderDayBucket extends LightOrderTotals {
  date: string;
  orders: LightOrder[];
}

export interface LightOrderGroup {
  key: string;
  kind: 'client' | 'name';
  clientId: number | null;
  label: string;
  displayName: string;
  nick: string | null;
  totals: LightOrderTotals;
  days: LightOrderDayBucket[];
  orders: LightOrder[];
}

export interface LightConsumptionParams {
  dateFrom: string;
  dateTo: string;
  q: string;
}

export interface LightConsumptionResponse {
  data: LightOrderGroup[];
  meta: {
    today: string;
    dateFrom: string;
    dateTo: string;
    days: string[];
    timezone: string;
    totals: LightOrderTotals;
  };
}

export interface AppSettings {
  takeawayFeeBs: string;
}

export type PointsCampaignStatus = 'base' | 'activa' | 'dada_de_baja' | 'finalizada';

export interface PointsCampaign {
  id: number | null;
  name: string;
  startsOn: string | null;
  endsOn: string | null;
  status: PointsCampaignStatus;
  statusLabel: string;
  isGeneratingPoints: boolean;
  hasCampaign: boolean;
  activatedAt: string | null;
  deactivatedAt: string | null;
}

export interface PointsCampaignInput {
  name: string;
  startsOn: string;
  endsOn: string;
}

export type PointMovementType = 'acumulacion' | 'canje' | 'ajuste' | 'reversion';

export interface PointsCampaignOption {
  id: number | null;
  name: string;
  status: string;
  startsOn: string | null;
  endsOn: string | null;
  points: number;
  movementsCount: number;
}

export interface PointMovement {
  id: number;
  clientId: number;
  saleId: number | null;
  pointsCampaignId: number | null;
  pointsCampaignName: string | null;
  pointsCampaignStatus: PointsCampaignStatus | null;
  movementType: PointMovementType;
  movementLabel: string;
  points: number;
  balanceAfterPoints: number;
  reference: string | null;
  happenedAt: string | null;
}

export interface PointMovementListResult {
  data: PointMovement[];
  meta: PaginationMeta & {
    pointsBalance: number;
    campaignPointsBalance: number;
    campaign: string;
    campaigns: PointsCampaignOption[];
  };
}

export interface DashboardSummary {
  date: string;
  dateFrom: string;
  dateTo: string;
  salesToday: {
    totalBs: number;
    transactions: number;
    pointsEarned: number;
  };
  salesByHour: Array<{
    hour: string;
    label: string;
    totalBs: number;
    transactions: number;
  }>;
  salesBySeller: Array<{
    sellerId: number;
    sellerName: string;
    totalBs: number;
    transactions: number;
  }>;
  salesByProduct: Array<{
    name: string;
    quantity: number;
    totalBs: number;
  }>;
  lowStock: Array<{
    id: number;
    name: string;
    stockPortions: number;
    minStockPortions: number;
    isExhausted: boolean;
  }>;
}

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



