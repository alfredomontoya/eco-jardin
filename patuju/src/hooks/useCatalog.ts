import {
  archiveCatalogRecord,
  archiveVariant,
  createCombo,
  createProduct,
  createSupply,
  listCombos,
  listProducts,
  listSupplies,
  restoreCatalogRecord,
  updateCombo,
  updateProduct,
  updateSupply,
  type CatalogListParams,
} from '@/lib/catalogApi';
import { queryKeys } from '@/lib/queryKeys';
import type { ComboInput, ProductInput, SupplyInput } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const productsKey = queryKeys.catalogProducts;
const suppliesKey = queryKeys.catalogSupplies;
const combosKey = queryKeys.catalogCombos;
const productOptionsKey = queryKeys.catalogProductOptions;

export type CatalogResource = 'products' | 'supplies' | 'combos';

type IdentifiedInput<TInput> = { id: number; input: TInput };

export function useProducts(params: CatalogListParams, enabled = true) {
  const queryClient = useQueryClient();
  const invalidate = (): Promise<void> => queryClient.invalidateQueries({ queryKey: productsKey });

  const list = useQuery({
    queryKey: [...productsKey, params],
    queryFn: () => listProducts(params),
    enabled,
    placeholderData: (previous) => previous,
  });

  const create = useMutation({ mutationFn: createProduct, onSuccess: invalidate });
  const update = useMutation({
    mutationFn: ({ id, input }: IdentifiedInput<ProductInput>) => updateProduct(id, input),
    onSuccess: invalidate,
  });
  const archive = useMutation({ mutationFn: (id: number) => archiveCatalogRecord('products', id), onSuccess: invalidate });
  const restore = useMutation({ mutationFn: (id: number) => restoreCatalogRecord('products', id), onSuccess: invalidate });
  const removeVariant = useMutation({ mutationFn: archiveVariant, onSuccess: invalidate });

  return { list, create, update, archive, restore, removeVariant };
}

export function useSupplies(params: CatalogListParams, enabled = true) {
  const queryClient = useQueryClient();
  const invalidate = (): Promise<void> =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: suppliesKey }),
      queryClient.invalidateQueries({ queryKey: queryKeys.supplyOptions }),
    ]).then(() => undefined);

  const list = useQuery({
    queryKey: [...suppliesKey, params],
    queryFn: () => listSupplies(params),
    enabled,
    placeholderData: (previous) => previous,
  });

  const create = useMutation({ mutationFn: createSupply, onSuccess: invalidate });
  const update = useMutation({
    mutationFn: ({ id, input }: IdentifiedInput<SupplyInput>) => updateSupply(id, input),
    onSuccess: invalidate,
  });
  const archive = useMutation({ mutationFn: (id: number) => archiveCatalogRecord('supplies', id), onSuccess: invalidate });
  const restore = useMutation({ mutationFn: (id: number) => restoreCatalogRecord('supplies', id), onSuccess: invalidate });

  return { list, create, update, archive, restore };
}

export function useCombos(params: CatalogListParams, enabled = true) {
  const queryClient = useQueryClient();
  const invalidate = (): Promise<void> => queryClient.invalidateQueries({ queryKey: combosKey });

  const list = useQuery({
    queryKey: [...combosKey, params],
    queryFn: () => listCombos(params),
    enabled,
    placeholderData: (previous) => previous,
  });

  const create = useMutation({ mutationFn: createCombo, onSuccess: invalidate });
  const update = useMutation({
    mutationFn: ({ id, input }: IdentifiedInput<ComboInput>) => updateCombo(id, input),
    onSuccess: invalidate,
  });
  const archive = useMutation({ mutationFn: (id: number) => archiveCatalogRecord('combos', id), onSuccess: invalidate });
  const restore = useMutation({ mutationFn: (id: number) => restoreCatalogRecord('combos', id), onSuccess: invalidate });

  return { list, create, update, archive, restore };
}

export function useProductOptions(enabled = true) {
  return useQuery({
    queryKey: productOptionsKey,
    queryFn: () =>
      listProducts({ q: '', status: 'active', page: 1, perPage: 50 }),
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
