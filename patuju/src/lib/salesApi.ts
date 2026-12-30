import { apiRequest } from '@/lib/api';
import type {
  AppSettings,
  DashboardSummary,
  CashRegisterSession,
  Client,
  Sale,
  SaleClientSelection,
  SaleClientSnapshot,
  SaleDraft,
  SaleItem,
  SaleItemType,
  SaleListParams,
  SaleListResult,
  SalePayment,
  SalePaymentInput,
  SaleQuote,
  SaleQuoteConsumption,
  SaleQuoteItem,
  SaleStatus,
} from '@/types';

type ApiSaleClient = {
  id: number;
  nombre_completo: string;
  nick: string;
  ci: string | null;
  email?: string | null;
  telefono?: string | null;
  direccion?: string | null;
  points_balance?: string | number;
};

type ApiSaleFlavor = {
  id: number;
  product_variant_id: number;
  variant_name?: string | null;
};

type ApiSaleOption = {
  id: number;
  combo_item_option_id: number;
  combo_item_id: number;
  product_id: number;
  product_variant_id: number | null;
  product_name?: string | null;
  variant_name?: string | null;
};

type ApiSaleItem = {
  id: number;
  item_type: SaleItemType;
  name_snapshot: string;
  product_id: number | null;
  combo_id: number | null;
  quantity: number;
  unit_price_bs: string;
  points_multiplier: string;
  line_total_bs: string;
  points_earned: string;
  sort_order: number;
  flavors?: ApiSaleFlavor[];
  options?: ApiSaleOption[];
};

type ApiSalePayment = {
  method: 'qr' | 'efectivo';
  method_label?: string;
  amount_bs: string | number;
};

export type ApiSale = {
  id: number;
  code: string;
  client_id: number | null;
  customer_name?: string | null;
  client?: ApiSaleClient | null;
  seller_id: number;
  seller_name?: string | null;
  cash_register_session_id?: number | null;
  status: SaleStatus;
  status_label?: string;
  is_takeaway: boolean;
  takeaway_fee_bs: string;
  subtotal_bs: string;
  total_bs: string;
  paid_total_bs?: string | number;
  change_bs?: string | number;
  points_earned: string;
  client_points_balance?: string | null;
  confirmed_at: string | null;
  stock_deducted_at?: string | null;
  stock_deducted?: boolean;
  discarded_at: string | null;
  canceled_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  items?: ApiSaleItem[];
  payments?: ApiSalePayment[];
};

type ApiQuoteOption = {
  option_id: number;
  combo_item_id: number;
  product_id: number;
  product_variant_id: number | null;
  product_name: string | null;
  variant_name: string | null;
};

type ApiQuoteItem = {
  item_type: SaleItemType;
  name: string;
  quantity: number;
  unit_price_bs: string;
  points_multiplier: string;
  line_total_bs: string;
  points_earned: string;
  product_id: number | null;
  combo_id: number | null;
  variant_ids: number[];
  sort_order: number;
  options?: ApiQuoteOption[];
};

type ApiQuoteConsumption = {
  supply_id: number;
  supply_name: string;
  quantity_portions: string;
  available_portions: string;
  sufficient: boolean;
};

type ApiQuote = {
  items: ApiQuoteItem[];
  consumption: ApiQuoteConsumption[];
  subtotal_bs: string;
  takeaway_fee_bs: string;
  total_bs: string;
  points_earned: string;
  points_promotion_active?: boolean;
};

type ApiCashRegister = {
  id: number;
  business_date: string | null;
  mode: string;
  status: 'abierta' | 'cerrada';
  opening_amount_bs: string | number;
  expected_cash_bs: string | number;
  expected_qr_bs: string | number;
  expected_total_bs: string | number;
  counted_cash_bs: string | number | null;
  difference_bs: string | number | null;
  opened_at: string | null;
  closed_at: string | null;
  auto_closed_at: string | null;
  notes: string | null;
};

type ApiPagination = {
  current_page?: number;
  per_page?: number;
  total?: number;
  last_page?: number;
};

type Decimal = string | number | null | undefined;

function toNumber(value: Decimal): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function optionalText(value: string): string | null {
  const normalized = value.trim();
  return normalized === '' ? null : normalized;
}

function mapSaleClient(resource: ApiSaleClient | null | undefined): SaleClientSnapshot | null {
  if (!resource) return null;

  return {
    id: resource.id,
    fullName: resource.nombre_completo,
    nick: resource.nick,
    ci: resource.ci,
    pointsBalance: toNumber(resource.points_balance),
  };
}

function mapSaleItem(resource: ApiSaleItem): SaleItem {
  return {
    id: resource.id,
    itemType: resource.item_type,
    nameSnapshot: resource.name_snapshot,
    productId: resource.product_id,
    comboId: resource.combo_id,
    quantity: Number(resource.quantity),
    unitPriceBs: toNumber(resource.unit_price_bs),
    pointsMultiplier: toNumber(resource.points_multiplier),
    lineTotalBs: toNumber(resource.line_total_bs),
    pointsEarned: toNumber(resource.points_earned),
    sortOrder: Number(resource.sort_order),
    flavors: (resource.flavors ?? []).map((flavor) => ({
      id: flavor.id,
      productVariantId: Number(flavor.product_variant_id),
      variantName: flavor.variant_name ?? null,
    })),
    options: (resource.options ?? []).map((option) => ({
      id: option.id,
      comboItemOptionId: Number(option.combo_item_option_id),
      comboItemId: Number(option.combo_item_id),
      productId: Number(option.product_id),
      productVariantId:
        option.product_variant_id === null ? null : Number(option.product_variant_id),
      productName: option.product_name ?? null,
      variantName: option.variant_name ?? null,
    })),
  };
}

function mapPayment(resource: ApiSalePayment): SalePayment {
  return {
    method: resource.method,
    methodLabel: resource.method_label ?? (resource.method === 'qr' ? 'QR' : 'Efectivo'),
    amountBs: toNumber(resource.amount_bs),
  };
}

export function mapSale(resource: ApiSale): Sale {
  return {
    id: resource.id,
    code: resource.code,
    clientId: resource.client_id === null ? null : Number(resource.client_id),
    customerName: resource.customer_name ?? null,
    client: mapSaleClient(resource.client),
    sellerId: Number(resource.seller_id),
    sellerName: resource.seller_name ?? null,
    cashRegisterSessionId:
      resource.cash_register_session_id === null || resource.cash_register_session_id === undefined
        ? null
        : Number(resource.cash_register_session_id),
    status: resource.status,
    statusLabel:
      resource.status_label ??
      {
        pendiente: 'Pendiente',
        confirmada: 'Confirmada',
        descartada: 'Descartada',
        anulada: 'Anulada',
      }[resource.status],
    isTakeaway: Boolean(resource.is_takeaway),
    takeawayFeeBs: toNumber(resource.takeaway_fee_bs),
    subtotalBs: toNumber(resource.subtotal_bs),
    totalBs: toNumber(resource.total_bs),
    paidTotalBs: toNumber(resource.paid_total_bs),
    changeBs: toNumber(resource.change_bs),
    pointsEarned: toNumber(resource.points_earned),
    clientPointsBalance:
      resource.client_points_balance === null || resource.client_points_balance === undefined
        ? null
        : toNumber(resource.client_points_balance),
    confirmedAt: resource.confirmed_at,
    stockDeductedAt: resource.stock_deducted_at ?? null,
    stockDeducted: Boolean(resource.stock_deducted ?? resource.stock_deducted_at),
    discardedAt: resource.discarded_at,
    canceledAt: resource.canceled_at,
    createdAt: resource.created_at,
    updatedAt: resource.updated_at,
    items: (resource.items ?? []).map(mapSaleItem),
    payments: (resource.payments ?? []).map(mapPayment),
  };
}

function mapQuoteItem(resource: ApiQuoteItem): SaleQuoteItem {
  return {
    itemType: resource.item_type,
    name: resource.name,
    quantity: Number(resource.quantity),
    unitPriceBs: toNumber(resource.unit_price_bs),
    pointsMultiplier: toNumber(resource.points_multiplier),
    lineTotalBs: toNumber(resource.line_total_bs),
    pointsEarned: toNumber(resource.points_earned),
    productId: resource.product_id,
    comboId: resource.combo_id,
    variantIds: resource.variant_ids.map(Number),
    options: (resource.options ?? []).map((option) => ({
      optionId: Number(option.option_id),
      comboItemId: Number(option.combo_item_id),
      productId: Number(option.product_id),
      productVariantId:
        option.product_variant_id === null ? null : Number(option.product_variant_id),
      productName: option.product_name ?? '',
      variantName: option.variant_name ?? null,
    })),
  };
}

function mapConsumption(resource: ApiQuoteConsumption): SaleQuoteConsumption {
  return {
    supplyId: Number(resource.supply_id),
    supplyName: resource.supply_name,
    quantityPortions: toNumber(resource.quantity_portions),
    availablePortions: toNumber(resource.available_portions),
    sufficient: Boolean(resource.sufficient),
  };
}

function mapQuote(resource: ApiQuote): SaleQuote {
  return {
    items: resource.items.map(mapQuoteItem),
    consumption: resource.consumption.map(mapConsumption),
    subtotalBs: toNumber(resource.subtotal_bs),
    takeawayFeeBs: toNumber(resource.takeaway_fee_bs),
    totalBs: toNumber(resource.total_bs),
    pointsEarned: toNumber(resource.points_earned),
    pointsPromotionActive: resource.points_promotion_active ?? true,
  };
}

function mapCashRegister(resource: ApiCashRegister): CashRegisterSession {
  return {
    id: resource.id,
    businessDate: resource.business_date,
    mode: resource.mode,
    status: resource.status,
    openingAmountBs: toNumber(resource.opening_amount_bs),
    expectedCashBs: toNumber(resource.expected_cash_bs),
    expectedQrBs: toNumber(resource.expected_qr_bs),
    expectedTotalBs: toNumber(resource.expected_total_bs),
    countedCashBs: resource.counted_cash_bs === null ? null : toNumber(resource.counted_cash_bs),
    differenceBs: resource.difference_bs === null ? null : toNumber(resource.difference_bs),
    openedAt: resource.opened_at,
    closedAt: resource.closed_at,
    autoClosedAt: resource.auto_closed_at,
    notes: resource.notes,
  };
}

export function toRequestBody(draft: SaleDraft): Record<string, unknown> {
  const client =
    draft.client.kind === 'existing'
      ? { client_id: draft.client.clientId, customer_name: null }
      : draft.client.kind === 'new'
        ? {
            client_id: null,
            customer_name: null,
            client: {
              nombre_completo: draft.client.client.fullName.trim(),
              nick: draft.client.client.nick.trim(),
              ci: optionalText(draft.client.client.ci),
              email: optionalText(draft.client.client.email),
              telefono: optionalText(draft.client.client.phone),
              direccion: optionalText(draft.client.client.address),
            },
          }
        : draft.client.kind === 'named'
          ? { client_id: null, customer_name: draft.client.name.trim() }
          : { client_id: null, customer_name: null };

  return {
    ...client,
    is_takeaway: draft.isTakeaway,
    items: draft.items.map((item) =>
      item.type === 'producto'
        ? {
            type: 'producto',
            product_id: item.productId,
            quantity: item.quantity,
            variant_ids: item.variantIds,
          }
        : {
            type: 'combo',
            combo_id: item.comboId,
            quantity: item.quantity,
            option_ids: item.optionIds,
          },
    ),
  };
}

export function clientFromSale(sale: Sale): SaleClientSelection {
  if (sale.client) {
    return {
      kind: 'existing',
      clientId: sale.client.id,
      label: sale.client.fullName,
      pointsBalance: sale.client.pointsBalance,
    };
  }

  if (sale.customerName && sale.customerName.trim() !== '') {
    return { kind: 'named', name: sale.customerName, label: sale.customerName };
  }

  return { kind: 'anonymous', label: 'Venta anónima' };
}

export function saleClientLabel(sale: Pick<Sale, 'client' | 'customerName'>): string {
  if (sale.client) return sale.client.fullName;
  if (sale.customerName && sale.customerName.trim() !== '') return sale.customerName;
  return 'Sin cliente';
}

export function toClientOption(client: Client): SaleClientSelection {
  return {
    kind: 'existing',
    clientId: client.id,
    label: client.fullName,
    pointsBalance: client.pointsBalance,
  };
}

export async function listSales(params: SaleListParams): Promise<SaleListResult> {
  const query = new URLSearchParams();
  if (params.q.trim() !== '') query.set('q', params.q.trim());
  if (params.status !== 'all') query.set('status', params.status);
  if (params.dateFrom) query.set('date_from', params.dateFrom);
  if (params.dateTo) query.set('date_to', params.dateTo);
  query.set('page', String(params.page));
  query.set('per_page', String(params.perPage));

  const { data, meta } = await apiRequest<ApiSale[]>(`/v1/sales?${query.toString()}`);
  const pagination = (meta?.pagination ?? {}) as ApiPagination;

  return {
    data: data.map(mapSale),
    meta: {
      currentPage: pagination.current_page ?? params.page,
      perPage: pagination.per_page ?? params.perPage,
      total: pagination.total ?? data.length,
      lastPage: pagination.last_page ?? 1,
    },
  };
}

export async function getSale(id: number): Promise<Sale> {
  const { data } = await apiRequest<ApiSale>(`/v1/sales/${id}`);
  return mapSale(data);
}

export async function quoteSale(draft: SaleDraft): Promise<SaleQuote> {
  const { data } = await apiRequest<ApiQuote>('/v1/sales/quote', {
    method: 'POST',
    body: JSON.stringify(toRequestBody(draft)),
  });

  return mapQuote(data);
}

export async function createSale(draft: SaleDraft): Promise<Sale> {
  const { data } = await apiRequest<ApiSale>('/v1/sales', {
    method: 'POST',
    body: JSON.stringify(toRequestBody(draft)),
  });

  return mapSale(data);
}

export async function updateSale(id: number, draft: SaleDraft): Promise<Sale> {
  const { data } = await apiRequest<ApiSale>(`/v1/sales/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(toRequestBody(draft)),
  });

  return mapSale(data);
}

export async function confirmSale(id: number, payments: SalePaymentInput): Promise<Sale> {
  const { data } = await apiRequest<ApiSale>(`/v1/sales/${id}/confirm`, {
    method: 'POST',
    body: JSON.stringify({ payments }),
  });
  return mapSale(data);
}

export async function discardSale(id: number): Promise<Sale> {
  const { data } = await apiRequest<ApiSale>(`/v1/sales/${id}/discard`, { method: 'POST' });
  return mapSale(data);
}

export async function cancelSale(id: number): Promise<Sale> {
  const { data } = await apiRequest<ApiSale>(`/v1/sales/${id}/cancel`, { method: 'POST' });
  return mapSale(data);
}

export async function getCurrentCashRegister(): Promise<CashRegisterSession | null> {
  const { data } = await apiRequest<ApiCashRegister | null>('/v1/cash-register/current');
  return data ? mapCashRegister(data) : null;
}

export async function openCashRegister(): Promise<CashRegisterSession> {
  const { data } = await apiRequest<ApiCashRegister>('/v1/cash-register/open', { method: 'POST' });
  return mapCashRegister(data);
}

export async function closeCashRegister(payload: {
  countedCashBs?: number | null;
  notes?: string | null;
}): Promise<CashRegisterSession> {
  const { data } = await apiRequest<ApiCashRegister>('/v1/cash-register/close', {
    method: 'POST',
    body: JSON.stringify({
      counted_cash_bs: payload.countedCashBs ?? null,
      notes: payload.notes ?? null,
    }),
  });
  return mapCashRegister(data);
}

export async function listSettings(): Promise<AppSettings> {
  const { data } = await apiRequest<{ takeaway_fee_bs?: string | number }>('/v1/settings/takeaway-fee');
  return { takeawayFeeBs: String(data.takeaway_fee_bs ?? '0.00') };
}

export async function updateTakeawayFee(value: string): Promise<AppSettings> {
  const { data } = await apiRequest<{ takeaway_fee_bs?: string | number }>('/v1/settings/takeaway-fee', {
    method: 'PUT',
    body: JSON.stringify({ takeaway_fee_bs: Number(value) }),
  });

  return { takeawayFeeBs: String(data.takeaway_fee_bs ?? value) };
}

type ApiDashboardSummary = {
  date: string;
  date_from?: string;
  date_to?: string;
  sales_today: { total_bs: string | number; transactions: number; points_earned: string | number };
  sales_by_hour: Array<{ hour: string; label: string; total_bs: string | number; transactions: number }>;
  sales_by_seller: Array<{ seller_id: number; seller_name: string; total_bs: string | number; transactions: number }>;
  sales_by_product: Array<{ name: string; quantity: number; total_bs: string | number }>;
  low_stock: Array<{ id: number; name: string; stock_portions: string | number; min_stock_portions: string | number; is_exhausted: boolean }>;
};

export async function getDashboardSummary(params?: { date?: string; dateFrom?: string; dateTo?: string }): Promise<DashboardSummary> {
  const query = new URLSearchParams();
  if (params?.date) query.set('date', params.date);
  if (params?.dateFrom) query.set('date_from', params.dateFrom);
  if (params?.dateTo) query.set('date_to', params.dateTo);
  const qs = query.toString();
  const { data } = await apiRequest<ApiDashboardSummary>(`/v1/dashboard/summary${qs ? `?${qs}` : ''}`);

  return {
    date: data.date,
    dateFrom: data.date_from ?? data.date,
    dateTo: data.date_to ?? data.date,
    salesToday: {
      totalBs: toNumber(data.sales_today.total_bs),
      transactions: Number(data.sales_today.transactions ?? 0),
      pointsEarned: toNumber(data.sales_today.points_earned),
    },
    salesByHour: (data.sales_by_hour ?? []).map((row) => ({
      hour: row.hour,
      label: row.label,
      totalBs: toNumber(row.total_bs),
      transactions: Number(row.transactions ?? 0),
    })),
    salesBySeller: (data.sales_by_seller ?? []).map((row) => ({
      sellerId: Number(row.seller_id),
      sellerName: row.seller_name,
      totalBs: toNumber(row.total_bs),
      transactions: Number(row.transactions ?? 0),
    })),
    salesByProduct: (data.sales_by_product ?? []).map((row) => ({
      name: row.name,
      quantity: Number(row.quantity ?? 0),
      totalBs: toNumber(row.total_bs),
    })),
    lowStock: (data.low_stock ?? []).map((row) => ({
      id: Number(row.id),
      name: row.name,
      stockPortions: toNumber(row.stock_portions),
      minStockPortions: toNumber(row.min_stock_portions),
      isExhausted: Boolean(row.is_exhausted),
    })),
  };
}

