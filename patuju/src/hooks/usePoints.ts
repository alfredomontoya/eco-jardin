import {
  activatePointsCampaign,
  deactivatePointsCampaign,
  getPointsCampaign,
  listClientPointMovements,
} from '@/lib/pointsApi';
import type { PointsCampaignInput } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const campaignKey = ['points-campaign'] as const;
const movementsKey = ['client-point-movements'] as const;

export function usePointsCampaign() {
  const queryClient = useQueryClient();
  const invalidate = (): Promise<void> =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: campaignKey }),
      queryClient.invalidateQueries({ queryKey: ['clients'] }),
      queryClient.invalidateQueries({ queryKey: ['sales'] }),
      queryClient.invalidateQueries({ queryKey: ['light-orders'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ]).then(() => undefined);

  const campaign = useQuery({
    queryKey: campaignKey,
    queryFn: getPointsCampaign,
  });

  const activate = useMutation({
    mutationFn: (input: PointsCampaignInput) => activatePointsCampaign(input),
    onSuccess: invalidate,
  });

  const deactivate = useMutation({
    mutationFn: () => deactivatePointsCampaign(),
    onSuccess: invalidate,
  });

  return { campaign, activate, deactivate };
}

export function useClientPointMovements(
  clientId: number | null,
  page = 1,
  enabled = true,
  campaign = 'all',
) {
  return useQuery({
    queryKey: [...movementsKey, clientId, page, campaign],
    queryFn: () => listClientPointMovements(clientId as number, page, campaign),
    enabled: enabled && clientId !== null,
  });
}
