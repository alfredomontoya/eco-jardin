import {
  cancelSale,
  closeCashRegister,
  confirmSale,
  createSale,
  discardSale,
  getCurrentCashRegister,
  getDashboardSummary,
  getSale,
  listSales,
  listSettings,
  openCashRegister,
  quoteSale,
  updateSale,
  updateTakeawayFee,
} from '@/lib/salesApi';
import { invalidateInventory, queryKeys } from '@/lib/queryKeys';
import type { SaleDraft, SaleListParams, SalePaymentInput } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const salesKey = queryKeys.sales;
const quoteKey = ['sales', 'quote'] as const;
const settingsKey = queryKeys.settings;
const cashRegisterKey = queryKeys.cashRegister;

type IdentifiedDraft = { id: number; draft: SaleDraft };
type ConfirmPayload = { id: number; payments: SalePaymentInput };

export function useSalesList(params: SaleListParams) {
  return useQuery({
    queryKey: [...salesKey, params],
    queryFn: () => listSales(params),
    placeholderData: (previous) => previous,
  });
}

export function useSale(id: number | null) {
  return useQuery({
    queryKey: [...salesKey, 'detail', id],
    queryFn: () => {
      if (id === null) throw new Error('Falta el identificador del pedido.');
      return getSale(id);
    },
    enabled: id !== null,
    staleTime: 0,
  });
}

export function useSaleQuote(draft: SaleDraft | null) {
  return useQuery({
    queryKey: [...quoteKey, draft],
    queryFn: () => {
      if (!draft) throw new Error('No hay una venta para cotizar.');
      return quoteSale(draft);
    },
    enabled: draft !== null,
    retry: false,
    staleTime: 0,
  });
}

export function useCurrentCashRegister(enabled = true) {
  return useQuery({
    queryKey: cashRegisterKey,
    queryFn: getCurrentCashRegister,
    enabled,
    staleTime: 15_000,
  });
}

export function useSalesActions() {
  const queryClient = useQueryClient();

  const invalidate = async (): Promise<void> => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: salesKey }),
      queryClient.invalidateQueries({ queryKey: cashRegisterKey }),
      queryClient.invalidateQueries({ queryKey: queryKeys.clients }),
      invalidateInventory(queryClient),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
    ]);
  };

  const create = useMutation({ mutationFn: createSale, onSuccess: invalidate });
  const update = useMutation({
    mutationFn: ({ id, draft }: IdentifiedDraft) => updateSale(id, draft),
    onSuccess: invalidate,
  });
  const confirm = useMutation({
    mutationFn: ({ id, payments }: ConfirmPayload) => confirmSale(id, payments),
    onSuccess: invalidate,
  });
  const discard = useMutation({
    mutationFn: (id: number) => discardSale(id),
    onSuccess: invalidate,
  });
  const cancel = useMutation({
    mutationFn: (id: number) => cancelSale(id),
    onSuccess: invalidate,
  });
  const openRegister = useMutation({ mutationFn: openCashRegister, onSuccess: invalidate });
  const closeRegister = useMutation({
    mutationFn: closeCashRegister,
    onSuccess: invalidate,
  });

  return { create, update, confirm, discard, cancel, openRegister, closeRegister };
}

export function useAppSettings() {
  const queryClient = useQueryClient();
  const invalidate = (): Promise<void> =>
    queryClient.invalidateQueries({ queryKey: settingsKey });

  const settings = useQuery({
    queryKey: settingsKey,
    queryFn: listSettings,
    staleTime: 5 * 60 * 1000,
  });

  const updateFee = useMutation({
    mutationFn: (value: string) => updateTakeawayFee(value),
    onSuccess: invalidate,
  });

  return { settings, updateFee };
}

export function useDashboardSummary(params?: { date?: string; dateFrom?: string; dateTo?: string }, enabled = true) {
  const key = params?.dateFrom || params?.dateTo
    ? `${params?.dateFrom ?? ''}_${params?.dateTo ?? ''}`
    : (params?.date ?? 'today');

  return useQuery({
    queryKey: ['dashboard', 'summary', key],
    queryFn: () => getDashboardSummary(params),
    enabled,
    staleTime: 30_000,
  });
}
