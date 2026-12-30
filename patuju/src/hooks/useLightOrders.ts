import {
  confirmLightOrder,
  createLightOrder,
  discardLightOrder,
  getLightConsumption,
  updateLightOrder,
} from '@/lib/lightOrdersApi';
import { invalidateInventory, queryKeys } from '@/lib/queryKeys';
import { cancelSale } from '@/lib/salesApi';
import type { LightConsumptionParams, SaleDraft, SalePaymentInput } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const lightOrdersKey = queryKeys.lightOrders;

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
      queryClient.invalidateQueries({ queryKey: queryKeys.sales }),
      queryClient.invalidateQueries({ queryKey: queryKeys.clients }),
      invalidateInventory(queryClient),
      queryClient.invalidateQueries({ queryKey: queryKeys.cashRegister }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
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
