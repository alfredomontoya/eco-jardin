import { apiRequest } from '@/lib/api';
import { mapSale, toRequestBody, type ApiSale } from '@/lib/salesApi';
import type {
  LightConsumptionParams,
  LightConsumptionResponse,
  LightOrder,
  LightOrderDayBucket,
  LightOrderGroup,
  LightOrderTotals,
  Sale,
  SaleDraft,
  SalePaymentInput,
} from '@/types';

type ApiLightOrder = ApiSale & { day: string };

type ApiLightTotals = {
  pending_count: number;
  paid_count: number;
  pending_bs: string | number;
  paid_bs: string | number;
  total_bs: string | number;
};

type ApiLightDay = ApiLightTotals & {
  date: string;
  orders: ApiLightOrder[];
};

type ApiLightGroup = {
  key: string;
  kind: 'client' | 'name';
  client_id: number | null;
  label: string;
  display_name: string;
  nick: string | null;
  totals: ApiLightTotals;
  days: ApiLightDay[];
  orders: ApiLightOrder[];
};

function toNumber(value: string | number | null | undefined): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function mapTotals(value: ApiLightTotals | undefined): LightOrderTotals {
  return {
    pendingCount: Number(value?.pending_count ?? 0),
    paidCount: Number(value?.paid_count ?? 0),
    pendingBs: toNumber(value?.pending_bs),
    paidBs: toNumber(value?.paid_bs),
    totalBs: toNumber(value?.total_bs),
  };
}

function mapMeta(meta: Record<string, unknown> | undefined, fallbackDate: string): LightConsumptionResponse['meta'] {
  const readString = (key: string, fallback: string): string =>
    typeof meta?.[key] === 'string' ? (meta[key] as string) : fallback;

  return {
    today: readString('today', fallbackDate),
    dateFrom: readString('date_from', fallbackDate),
    dateTo: readString('date_to', fallbackDate),
    days: Array.isArray(meta?.days)
      ? meta.days.filter((day): day is string => typeof day === 'string')
      : [],
    timezone: readString('timezone', 'America/La_Paz'),
    totals: mapTotals(meta?.totals as ApiLightTotals | undefined),
  };
}

function mapOrder(resource: ApiLightOrder): LightOrder {
  return {
    ...mapSale(resource),
    day: resource.day,
  };
}

function mapDay(resource: ApiLightDay): LightOrderDayBucket {
  return {
    ...mapTotals(resource),
    date: resource.date,
    orders: resource.orders.map(mapOrder),
  };
}

function mapGroup(resource: ApiLightGroup): LightOrderGroup {
  return {
    key: resource.key,
    kind: resource.kind,
    clientId: resource.client_id === null ? null : Number(resource.client_id),
    label: resource.label,
    displayName: resource.display_name,
    nick: resource.nick,
    totals: mapTotals(resource.totals),
    days: resource.days.map(mapDay),
    orders: resource.orders.map(mapOrder),
  };
}

export async function getLightConsumption(params: LightConsumptionParams): Promise<LightConsumptionResponse> {
  const query = new URLSearchParams();
  query.set('date_from', params.dateFrom);
  query.set('date_to', params.dateTo);
  if (params.q.trim() !== '') query.set('q', params.q.trim());

  // `apiRequest` desempaqueta la clave `data` del response y expone `meta` aparte.
  const { data, meta } = await apiRequest<ApiLightGroup[]>(`/v1/light-orders/consumption?${query.toString()}`);

  return {
    data: (data ?? []).map(mapGroup),
    meta: mapMeta(meta, params.dateFrom),
  };
}

export async function createLightOrder(draft: SaleDraft): Promise<Sale> {
  const { data } = await apiRequest<ApiSale>('/v1/light-orders', {
    method: 'POST',
    body: JSON.stringify(toRequestBody(draft)),
  });
  return mapSale(data);
}

export async function updateLightOrder(id: number, draft: SaleDraft): Promise<Sale> {
  const { data } = await apiRequest<ApiSale>(`/v1/light-orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(toRequestBody(draft)),
  });
  return mapSale(data);
}

export async function confirmLightOrder(id: number, payments: SalePaymentInput): Promise<Sale> {
  const { data } = await apiRequest<ApiSale>(`/v1/light-orders/${id}/confirm`, {
    method: 'POST',
    body: JSON.stringify({ payments }),
  });
  return mapSale(data);
}

export async function discardLightOrder(id: number): Promise<Sale> {
  const { data } = await apiRequest<ApiSale>(`/v1/light-orders/${id}/discard`, {
    method: 'POST',
  });
  return mapSale(data);
}
