import { invalidateInventory, queryKeys } from '@/lib/queryKeys';
import { createPurchase, listInventoryMovements, listPurchases, listSupplyOptions, type MovementListParams, type PurchaseInput, type PurchaseListParams } from '@/lib/purchasesApi';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const purchasesKey = queryKeys.purchases;
const movementsKey = queryKeys.inventoryMovements;
const supplyOptionsKey = queryKeys.supplyOptions;

export function useSupplyOptions(enabled = true) {
  return useQuery({
    queryKey: supplyOptionsKey,
    queryFn: listSupplyOptions,
    enabled,
    staleTime: 0,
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
        invalidateInventory(queryClient),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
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
    staleTime: 0,
  });
}
