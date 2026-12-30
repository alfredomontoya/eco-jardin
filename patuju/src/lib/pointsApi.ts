import { apiRequest } from '@/lib/api';
import type {
  PointMovement,
  PointMovementListResult,
  PointsCampaign,
  PointsCampaignInput,
  PointsCampaignOption,
  PointsCampaignStatus,
} from '@/types';

type ApiPointsCampaign = {
  id: number | null;
  name: string;
  starts_on: string | null;
  ends_on: string | null;
  status: PointsCampaignStatus;
  status_label: string;
  is_generating_points: boolean;
  has_campaign: boolean;
  activated_at: string | null;
  deactivated_at: string | null;
};

type ApiPointMovement = {
  id: number;
  client_id: number;
  sale_id: number | null;
  points_campaign_id: number | null;
  points_campaign_name: string | null;
  points_campaign_status: PointsCampaignStatus | null;
  movement_type: PointMovement['movementType'];
  movement_label: string;
  points: string;
  balance_after_points: string;
  reference: string | null;
  happened_at: string | null;
};

type ApiCampaignOption = {
  id: number | null;
  name: string;
  status: string;
  starts_on: string | null;
  ends_on: string | null;
  points: string;
  movements_count: number;
};

type ApiPagination = {
  current_page?: number;
  per_page?: number;
  total?: number;
  last_page?: number;
};

function mapCampaign(resource: ApiPointsCampaign): PointsCampaign {
  return {
    id: resource.id,
    name: resource.name,
    startsOn: resource.starts_on,
    endsOn: resource.ends_on,
    status: resource.status,
    statusLabel: resource.status_label,
    isGeneratingPoints: resource.is_generating_points,
    hasCampaign: resource.has_campaign,
    activatedAt: resource.activated_at,
    deactivatedAt: resource.deactivated_at,
  };
}

function mapMovement(resource: ApiPointMovement): PointMovement {
  return {
    id: resource.id,
    clientId: Number(resource.client_id),
    saleId: resource.sale_id === null ? null : Number(resource.sale_id),
    pointsCampaignId: resource.points_campaign_id === null ? null : Number(resource.points_campaign_id),
    pointsCampaignName: resource.points_campaign_name ?? null,
    pointsCampaignStatus: resource.points_campaign_status ?? null,
    movementType: resource.movement_type,
    movementLabel: resource.movement_label,
    points: Number(resource.points),
    balanceAfterPoints: Number(resource.balance_after_points),
    reference: resource.reference,
    happenedAt: resource.happened_at,
  };
}

export async function getPointsCampaign(): Promise<PointsCampaign> {
  const { data } = await apiRequest<ApiPointsCampaign>('/v1/points-campaign');
  return mapCampaign(data);
}

export async function activatePointsCampaign(input: PointsCampaignInput): Promise<PointsCampaign> {
  const { data } = await apiRequest<ApiPointsCampaign>('/v1/points-campaign/activate', {
    method: 'POST',
    body: JSON.stringify({
      name: input.name.trim(),
      starts_on: input.startsOn,
      ends_on: input.endsOn,
    }),
  });
  return mapCampaign(data);
}

export async function deactivatePointsCampaign(): Promise<PointsCampaign> {
  const { data } = await apiRequest<ApiPointsCampaign>('/v1/points-campaign/deactivate', {
    method: 'POST',
  });
  return mapCampaign(data);
}

function mapCampaignOption(resource: ApiCampaignOption): PointsCampaignOption {
  return {
    id: resource.id === null ? null : Number(resource.id),
    name: resource.name,
    status: resource.status,
    startsOn: resource.starts_on,
    endsOn: resource.ends_on,
    points: Number(resource.points ?? 0),
    movementsCount: Number(resource.movements_count ?? 0),
  };
}

export async function listClientPointMovements(
  clientId: number,
  page = 1,
  campaign = 'all',
): Promise<PointMovementListResult> {
  const query = new URLSearchParams({ page: String(page), per_page: '15', campaign });
  const { data, meta } = await apiRequest<ApiPointMovement[]>(
    `/v1/clients/${clientId}/point-movements?${query.toString()}`,
  );
  const pagination = (meta?.pagination ?? {}) as ApiPagination;
  const rawCampaigns = Array.isArray(meta?.campaigns) ? (meta.campaigns as ApiCampaignOption[]) : [];
  const resultMeta: PointMovementListResult['meta'] = {
    currentPage: pagination.current_page ?? page,
    perPage: pagination.per_page ?? 15,
    total: pagination.total ?? data.length,
    lastPage: pagination.last_page ?? 1,
    pointsBalance: Number(meta?.points_balance ?? 0),
    campaignPointsBalance: Number(meta?.campaign_points_balance ?? 0),
    campaign: String(meta?.campaign ?? campaign),
    campaigns: rawCampaigns.map(mapCampaignOption),
  };

  return { data: data.map(mapMovement), meta: resultMeta };
}
