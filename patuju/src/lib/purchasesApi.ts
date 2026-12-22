import { apiRequest } from '@/lib/api';
import type { InventoryMovement, PaginationMeta, Purchase, Supply } from '@/types';

type ApiPurchase = {
  id: number;
  supply_id: number;
  supply_name: string | null;
  supply_yield_per_container: string | null;
  quantity_containers: number;
  portions_added: string | null;
  unit_cost_bs: string | null;
  total_cost_bs: string | null;
  purchased_at: string | null;
  reference: string | null;
  user_name: string | null;
};

type ApiInventoryMovement = {
  id: number;
  supply_id: number;
  supply_name: string | null;
  movement_type: string;
  movement_type_label: string;
  is_entry: boolean;
  quantity_portions: string;
  balance_after_portions: string;
  reference: string | null;
  happened_at: string | null;
  user_name: string | null;
};

type ApiPagination = {
  current_page?: number;
  per_page?: number;
  total?: number;
  last_page?: number;
};

export type PurchaseListParams = {
  q: string;
  supplyId: number | '';
  dateFrom: string;
  dateTo: string;
  page: number;
  perPage?: number;
};

export type PurchaseInput = {
  supplyId: number;
  quantityContainers: number;
  unitCostBs: string;
  purchasedAt: string;
  reference: string;
};

export type MovementListParams = {
  q: string;
  supplyId: number | '';
  page: number;
  perPage?: number;
};

function pagination(meta: unknown, fallbackPage: number, fallbackPerPage: number, count: number): PaginationMeta {
  const p = (meta as { pagination?: ApiPagination } | undefined)?.pagination ?? {};
  return {
    currentPage: p.current_page ?? fallbackPage,
    perPage: p.per_page ?? fallbackPerPage,
    total: p.total ?? count,
    lastPage: p.last_page ?? 1,
  };
}

function mapPurchase(resource: ApiPurchase): Purchase {
  return {
    id: resource.id,
    supplyId: resource.supply_id,
    supplyName: resource.supply_name ?? 'Insumo',
    yieldPerContainer: resource.supply_yield_per_container === null ? null : Number(resource.supply_yield_per_container),
    quantityContainers: resource.quantity_containers,
    portionsAdded: resource.portions_added === null ? null : Number(resource.portions_added),
    unitCostBs: resource.unit_cost_bs === null ? null : Number(resource.unit_cost_bs),
    totalCostBs: resource.total_cost_bs === null ? null : Number(resource.total_cost_bs),
    purchasedAt: resource.purchased_at,
    reference: resource.reference,
    userName: resource.user_name,
  };
}

function mapMovement(resource: ApiInventoryMovement): InventoryMovement {
  return {
    id: resource.id,
    supplyId: resource.supply_id,
    supplyName: resource.supply_name ?? 'Insumo',
    movementType: resource.movement_type,
    movementTypeLabel: resource.movement_type_label,
    isEntry: resource.is_entry,
    quantityPortions: Number(resource.quantity_portions),
    balanceAfterPortions: Number(resource.balance_after_portions),
    reference: resource.reference,
    happenedAt: resource.happened_at,
    userName: resource.user_name,
  };
}

export async function listPurchases(params: PurchaseListParams): Promise<{ data: Purchase[]; meta: PaginationMeta }> {
  const query = new URLSearchParams();
  if (params.q.trim() !== '') query.set('q', params.q.trim());
  if (params.supplyId !== '') query.set('supply_id', String(params.supplyId));
  if (params.dateFrom) query.set('date_from', params.dateFrom);
  if (params.dateTo) query.set('date_to', params.dateTo);
  query.set('page', String(params.page));
  query.set('per_page', String(params.perPage ?? 10));

  const { data, meta } = await apiRequest<ApiPurchase[]>(`/v1/purchases?${query.toString()}`);
  return { data: data.map(mapPurchase), meta: pagination(meta, params.page, params.perPage ?? 10, data.length) };
}

export async function createPurchase(input: PurchaseInput): Promise<Purchase> {
  const { data } = await apiRequest<ApiPurchase>('/v1/purchases', {
    method: 'POST',
    body: JSON.stringify({
      supply_id: input.supplyId,
      quantity_containers: input.quantityContainers,
      unit_cost_bs: input.unitCostBs,
      purchased_at: input.purchasedAt,
      reference: input.reference.trim() === '' ? null : input.reference.trim(),
    }),
  });

  return mapPurchase(data);
}

export async function listInventoryMovements(params: MovementListParams): Promise<{ data: InventoryMovement[]; meta: PaginationMeta }> {
  const query = new URLSearchParams();
  if (params.q.trim() !== '') query.set('q', params.q.trim());
  if (params.supplyId !== '') query.set('supply_id', String(params.supplyId));
  query.set('page', String(params.page));
  query.set('per_page', String(params.perPage ?? 10));

  const { data, meta } = await apiRequest<ApiInventoryMovement[]>(`/v1/inventory-movements?${query.toString()}`);
  return { data: data.map(mapMovement), meta: pagination(meta, params.page, params.perPage ?? 10, data.length) };
}

export type SupplyOption = Pick<Supply, 'id' | 'name' | 'yieldPerContainer' | 'stockPortions' | 'minStockPortions' | 'active'>;

export async function listSupplyOptions(): Promise<SupplyOption[]> {
  const query = new URLSearchParams({ status: 'active', page: '1', per_page: '100', sort: 'name', direction: 'asc' });
  const { data } = await apiRequest<Array<{
    id: number;
    name: string;
    yield_per_container: string;
    stock_portions: string;
    min_stock_portions: string;
    is_active: boolean;
  }>>(`/v1/supplies?${query.toString()}`);

  return data.map((supply) => ({
    id: supply.id,
    name: supply.name,
    yieldPerContainer: Number(supply.yield_per_container),
    stockPortions: Number(supply.stock_portions),
    minStockPortions: Number(supply.min_stock_portions),
    active: supply.is_active,
  }));
}
