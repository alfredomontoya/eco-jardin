import { apiRequest } from '@/lib/api';
import type { Client, ClientInput, PaginationMeta } from '@/types';

type ApiClient = {
  id: number;
  nombre_completo: string;
  nick: string;
  ci: string | null;
  email: string | null;
  telefono: string | null;
  direccion: string | null;
  points_balance?: string;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
};

type ApiPagination = {
  current_page?: number;
  per_page?: number;
  total?: number;
  last_page?: number;
};

export type ClientListParams = {
  q: string;
  status: 'active' | 'trashed';
  page: number;
  perPage?: number;
};

export type ClientListResult = {
  data: Client[];
  meta: PaginationMeta;
};

export const clientRequestFields: Record<keyof ClientInput, string> = {
  fullName: 'nombre_completo',
  nick: 'nick',
  ci: 'ci',
  email: 'email',
  phone: 'telefono',
  address: 'direccion',
};

function mapClient(resource: ApiClient): Client {
  return {
    id: resource.id,
    fullName: resource.nombre_completo,
    nick: resource.nick,
    ci: resource.ci,
    email: resource.email,
    phone: resource.telefono,
    address: resource.direccion,
    ...(resource.points_balance === undefined
      ? {}
      : { pointsBalance: Number(resource.points_balance) }),
    createdAt: resource.created_at,
    updatedAt: resource.updated_at,
    deletedAt: resource.deleted_at,
  };
}

function toRequestValues(input: ClientInput): Record<string, string | null> {
  const optional = (value: string | null): string | null => {
    const normalized = value?.trim();
    return normalized === '' || normalized === undefined ? null : normalized;
  };

  return {
    nombre_completo: input.fullName.trim(),
    nick: input.nick.trim(),
    ci: optional(input.ci),
    email: optional(input.email),
    telefono: optional(input.phone),
    direccion: optional(input.address),
  };
}

export async function listClients(params: ClientListParams): Promise<ClientListResult> {
  const query = new URLSearchParams({
    q: params.q,
    status: params.status,
    page: String(params.page),
    per_page: String(params.perPage ?? 10),
  });

  const { data, meta } = await apiRequest<ApiClient[]>(`/v1/clients?${query.toString()}`);
  const pagination = (meta?.pagination ?? {}) as ApiPagination;

  return {
    data: data.map(mapClient),
    meta: {
      currentPage: pagination.current_page ?? params.page,
      perPage: pagination.per_page ?? params.perPage ?? 10,
      total: pagination.total ?? data.length,
      lastPage: pagination.last_page ?? 1,
    },
  };
}

export async function getClient(clientId: number): Promise<Client> {
  const { data } = await apiRequest<ApiClient>(`/v1/clients/${clientId}`);
  return mapClient(data);
}

export async function createClient(input: ClientInput): Promise<Client> {
  const { data } = await apiRequest<ApiClient>('/v1/clients', {
    method: 'POST',
    body: JSON.stringify(toRequestValues(input)),
  });

  return mapClient(data);
}

export async function updateClient(id: number, input: ClientInput): Promise<Client> {
  const { data } = await apiRequest<ApiClient>(`/v1/clients/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(toRequestValues(input)),
  });

  return mapClient(data);
}

export async function archiveClient(id: number): Promise<void> {
  await apiRequest<null>(`/v1/clients/${id}`, { method: 'DELETE' });
}

export async function restoreClient(id: number): Promise<Client> {
  const { data } = await apiRequest<ApiClient>(`/v1/clients/${id}/restore`, { method: 'POST' });
  return mapClient(data);
}
