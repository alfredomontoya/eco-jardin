import { createPurchase, listInventoryMovements, listPurchases, listSupplyOptions, type MovementListParams, type PurchaseInput, type PurchaseListParams } from '@/lib/purchasesApi';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const purchasesKey = ['purchases'] as const;
const movementsKey = ['inventory-movements'] as const;
const supplyOptionsKey = ['supplies', 'options'] as const;

export function useSupplyOptions(enabled = true) {
  return useQuery({
    queryKey: supplyOptionsKey,
    queryFn: listSupplyOptions,
    enabled,
    staleTime: 60_000,
  });
}

export function usePurchases(params: PurchaseListParams, enabled = true) {
  const queryClient = useQueryClient();

  const list = useQuery({
    queryKey: [...purchasesKey, params],
    queryFn: () => listPurchases(params),
    enabled,
    placeholderData: (previous) => previous,
  });

  const create = useMutation({
    mutationFn: (input: PurchaseInput) => createPurchase(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: purchasesKey }),
        queryClient.invalidateQueries({ queryKey: movementsKey }),
        queryClient.invalidateQueries({ queryKey: ['catalog', 'supplies'] }),
        queryClient.invalidateQueries({ queryKey: supplyOptionsKey }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]);
    },
  });

  return { list, create };
}

export function useInventoryMovements(params: MovementListParams, enabled = true) {
  return useQuery({
    queryKey: [...movementsKey, params],
    queryFn: () => listInventoryMovements(params),
    enabled,
    placeholderData: (previous) => previous,
  });
}
