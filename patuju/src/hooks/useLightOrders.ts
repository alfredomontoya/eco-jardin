import {
  confirmLightOrder,
  createLightOrder,
  discardLightOrder,
  getLightConsumption,
  updateLightOrder,
} from '@/lib/lightOrdersApi';
import { cancelSale } from '@/lib/salesApi';
import type { LightConsumptionParams, SaleDraft, SalePaymentInput } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const lightOrdersKey = ['light-orders'] as const;

type IdentifiedDraft = { id: number; draft: SaleDraft };
type ConfirmPayload = { id: number; payments: SalePaymentInput };

export function useLightConsumption(params: LightConsumptionParams) {
  return useQuery({
    queryKey: [...lightOrdersKey, 'consumption', params],
    queryFn: () => getLightConsumption(params),
    placeholderData: (previous) => previous,
    staleTime: 0,
  });
}

export function useLightOrderActions() {
  const queryClient = useQueryClient();

  const invalidate = async (): Promise<void> => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: lightOrdersKey }),
      queryClient.invalidateQueries({ queryKey: ['sales'] }),
      queryClient.invalidateQueries({ queryKey: ['clients'] }),
      queryClient.invalidateQueries({ queryKey: ['catalog', 'supplies'] }),
      queryClient.invalidateQueries({ queryKey: ['cash-register', 'current'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ]);
  };

  const create = useMutation({ mutationFn: createLightOrder, onSuccess: invalidate });
  const update = useMutation({
    mutationFn: ({ id, draft }: IdentifiedDraft) => updateLightOrder(id, draft),
    onSuccess: invalidate,
  });
  const confirm = useMutation({
    mutationFn: ({ id, payments }: ConfirmPayload) => confirmLightOrder(id, payments),
    onSuccess: invalidate,
  });
  const discard = useMutation({ mutationFn: discardLightOrder, onSuccess: invalidate });
  const cancel = useMutation({ mutationFn: cancelSale, onSuccess: invalidate });

  return { create, update, confirm, discard, cancel };
}
