import { draftFromSale, itemDetail } from '@/components/light-orders/lightOrderDraft';
import ConfirmSaleDialog, { type CheckoutItem } from '@/components/sales/ConfirmSaleDialog';
import { useSaleQuote } from '@/hooks/useSales';
import { asApiError } from '@/lib/api';
import type { Combo, Product, Sale, SalePaymentInput } from '@/types';
import { useMemo, useRef } from 'react';

type Props = {
  sale: Sale | null;
  products: Product[];
  combos: Combo[];
  takeawayFeeBs: string;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (sale: Sale, payments: SalePaymentInput) => void;
  onSessionExpired?: () => void;
};

export default function LightOrderPaymentDialog({
  sale,
  products,
  combos,
  takeawayFeeBs,
  busy,
  error,
  onClose,
  onConfirm,
  onSessionExpired,
}: Props) {
  const keyCounter = useRef(0);
  const createKey = (): string => { keyCounter.current += 1; return `pay-${keyCounter.current}`; };

  const activeProducts = useMemo(() => products.filter((product) => product.active && !product.deletedAt), [products]);
  const activeCombos = useMemo(() => combos.filter((combo) => combo.active && !combo.deletedAt), [combos]);

  const draft = useMemo(
    () => (sale ? draftFromSale(sale, activeProducts, activeCombos, createKey) : null),
    // El borrador se calcula solo al cambiar el pedido a cobrar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sale, activeProducts, activeCombos],
  );

  const quote = useSaleQuote(draft);
  const quoteErrorMessage = asApiError(quote.error)?.message ?? (sale !== null && draft === null
    ? 'Algún producto o combo del pedido ya no está activo en el catálogo.'
    : null);

  const checkoutItems: CheckoutItem[] = draft
    ? draft.items.map((item) => ({
        key: item.key,
        name: item.name,
        detail: itemDetail(item, activeProducts, activeCombos),
        quantity: item.quantity,
        unitPriceBs: item.unitPriceBs,
      }))
    : [];

  return (
    <ConfirmSaleDialog
      open={sale !== null}
      title="Cobrar pedido Light"
      showTakeawayToggle={false}
      saleCode={sale?.code ?? null}
      quote={quote.data ?? null}
      items={checkoutItems}
      quoteLoading={quote.isFetching}
      quoteError={quoteErrorMessage}
      isTakeaway={sale?.isTakeaway ?? false}
      takeawayFeeBs={takeawayFeeBs}
      onToggleTakeaway={() => undefined}
      busy={busy}
      error={error}
      onClose={onClose}
      onConfirm={(payments) => { if (sale) onConfirm(sale, payments); }}
      onSessionExpired={onSessionExpired}
    />
  );
}
