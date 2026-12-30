import LightClientCombobox, { clientOptionLabel, resolveClientSelection } from '@/components/light-orders/LightClientCombobox';
import { draftFromSale, itemDetail } from '@/components/light-orders/lightOrderDraft';
import LightProductGrid from '@/components/light-orders/LightProductGrid';
import type { NewSaleItem } from '@/components/sales/SaleItemDialog';
import { useAuth } from '@/context/AuthContext';
import { useLightOrderActions } from '@/hooks/useLightOrders';
import { useSaleQuote } from '@/hooks/useSales';
import { asApiError, type ValidationErrors } from '@/lib/api';
import { formatBs } from '@/lib/utils';
import type { Client, Combo, LightOrderGroup, Product, Sale, SaleClientSelection, SaleDraft, SaleDraftItem } from '@/types';
import { CircleAlert, Minus, Plus, Save, Wallet, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

type Props = {
  open: boolean;
  group: LightOrderGroup | null;
  sale: Sale | null;
  clients: Client[];
  products: Product[];
  combos: Combo[];
  onClose: () => void;
  onSaved: (sale: Sale, payNow: boolean) => void;
};

function configurationKey(item: Pick<SaleDraftItem, 'type'> & { variantIds?: number[]; optionIds?: number[]; productId?: number; comboId?: number }): string {
  if (item.type === 'producto') {
    return `producto-${item.productId}-${[...(item.variantIds ?? [])].sort((a, b) => a - b).join(',')}`;
  }
  return `combo-${item.comboId}-${[...(item.optionIds ?? [])].sort((a, b) => a - b).join(',')}`;
}

export default function LightOrderEditorDialog({
  open,
  group,
  sale,
  clients,
  products,
  combos,
  onClose,
  onSaved,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const nextKey = useRef(0);
  const createKey = (): string => { nextKey.current += 1; return `light-${nextKey.current}`; };

  const { permissions, clearSession } = useAuth();
  const actions = useLightOrderActions();

  const [clientQuery, setClientQuery] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [items, setItems] = useState<SaleDraftItem[]>([]);
  const [isTakeaway, setIsTakeaway] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setErrors({});
      setError(null);
      setIsTakeaway(sale?.isTakeaway ?? false);

      const existingId = sale?.clientId ?? (group?.kind === 'client' ? group.clientId : null);
      const client = existingId !== null ? clients.find((candidate) => candidate.id === existingId) : undefined;
      const named = sale?.customerName ?? (group?.kind === 'name' ? group.displayName : '');
      setClientQuery(client ? clientOptionLabel(client) : named);
      setSelectedClientId(client?.id ?? null);

      if (sale) {
        const converted = draftFromSale(sale, products, combos, createKey);
        setItems(converted?.items ?? []);
        if (!converted) setError('Algún producto o combo del pedido ya no está activo en el catálogo.');
      } else {
        setItems([]);
      }
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
    // La inicialización ocurre solo al abrir el diálogo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, sale, group]);

  const activeProducts = useMemo(() => products.filter((product) => product.active && !product.deletedAt), [products]);
  const activeCombos = useMemo(() => combos.filter((combo) => combo.active && !combo.deletedAt), [combos]);

  const clientSelection = useMemo<SaleClientSelection | null>(
    () => resolveClientSelection(clients, clientQuery, selectedClientId),
    [clients, clientQuery, selectedClientId],
  );

  const draft = useMemo<SaleDraft | null>(
    () => (items.length > 0 && clientSelection ? { client: clientSelection, isTakeaway, items } : null),
    [clientSelection, isTakeaway, items],
  );

  const quote = useSaleQuote(draft);
  const hasInsufficientStock = quote.data?.consumption.some((line) => !line.sufficient) ?? false;
  const busy = actions.create.isPending || actions.update.isPending;
  const canSubmit = draft !== null && quote.data !== undefined && !quote.isFetching && !hasInsufficientStock && !busy;
  const validationMessages = Object.values(errors).flat();
  const quoteMessage = asApiError(quote.error)?.message ?? null;
  const sessionProblem = quote.error !== null && (asApiError(quote.error)?.status === 401 || asApiError(quote.error)?.status === 419);

  const selectedCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of items) {
      const key = item.type === 'producto' ? `producto-${item.productId}` : `combo-${item.comboId}`;
      counts[key] = (counts[key] ?? 0) + item.quantity;
    }
    return counts;
  }, [items]);

  const localSubtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPriceBs * item.quantity, 0),
    [items],
  );

  const addItem = (newItem: NewSaleItem): void => {
    const incoming = configurationKey(newItem);
    setItems((current) => {
      const match = current.find((item) => configurationKey(item) === incoming);
      if (match) {
        return current.map((item) => item.key === match.key ? { ...item, quantity: Math.min(100, item.quantity + newItem.quantity) } : item);
      }
      return [...current, { ...newItem, key: createKey() }];
    });
    setError(null);
    setErrors({});
  };

  const changeQuantity = (key: string, delta: number): void => {
    setItems((current) => current
      .map((item) => item.key === key ? { ...item, quantity: Math.min(100, item.quantity + delta) } : item)
      .filter((item) => item.quantity > 0));
  };

  const handleSave = async (payNow: boolean): Promise<void> => {
    if (!draft || !canSubmit) return;
    setError(null);
    setErrors({});
    try {
      const saved = sale
        ? await actions.update.mutateAsync({ id: sale.id, draft })
        : await actions.create.mutateAsync(draft);
      onSaved(saved, payNow && permissions.confirmSales);
    } catch (saveError) {
      const apiError = asApiError(saveError);
      setErrors(apiError?.errors ?? {});
      setError(apiError?.message ?? 'No pudimos guardar el pedido. Intentá nuevamente.');
    }
  };

  return (
    <dialog ref={dialogRef} className="wide" aria-labelledby={titleId} onClose={onClose}>
      <form
        className="dialog-form p-5 sm:p-6"
        onSubmit={(event) => { event.preventDefault(); void handleSave(false); }}
      >
        <h2 id={titleId} className="text-lg font-bold text-[#4D4D4D]">
          {sale ? `Editar pedido ${sale.code}` : 'Nuevo pedido Light'}
        </h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">
          Las porciones se descuentan al guardar y se reponen si se descarta el pedido.
        </p>

        <div className="dialog-scroll mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-4">
            <fieldset className="rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-4">
              <legend className="visually-hidden">Cliente o nombre del pedido</legend>
              <LightClientCombobox
                clients={clients}
                query={clientQuery}
                selectedClientId={selectedClientId}
                onChange={(query, clientId) => {
                  setClientQuery(query);
                  setSelectedClientId(clientId);
                  setErrors({});
                }}
              />
            </fieldset>

            <div className="rounded-xl border border-[#DDDDDD] p-4">
              <LightProductGrid
                products={activeProducts}
                combos={activeCombos}
                selectedCounts={selectedCounts}
                onAdd={addItem}
              />
            </div>
          </div>

          <aside className="light-editor-summary" aria-label="Resumen del pedido">
            <h3 className="text-sm font-bold text-[#4D4D4D]">Resumen</h3>
            {items.length === 0 ? (
              <p className="light-editor-summary-empty">Elegí productos del catálogo para armar el pedido.</p>
            ) : (
              <ul className="light-editor-items">
                {items.map((item) => (
                  <li key={item.key} className="light-editor-item">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#4D4D4D]">{item.name}</p>
                      <p className="truncate text-xs text-[#7a7a7a]">{itemDetail(item, activeProducts, activeCombos)}</p>
                      <p className="text-xs text-[#7a7a7a]">
                        {item.quantity} × {formatBs(item.unitPriceBs)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className="text-sm font-bold text-[#4D4D4D]">{formatBs(item.unitPriceBs * item.quantity)}</span>
                      <div className="flex items-center gap-0.5">
                        <button type="button" className="btn-icon light-step" aria-label={`Quitar una unidad de ${item.name}`} onClick={() => changeQuantity(item.key, -1)}>
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold" aria-label={`Cantidad: ${item.quantity}`}>{item.quantity}</span>
                        <button type="button" className="btn-icon light-step" aria-label={`Agregar una unidad de ${item.name}`} onClick={() => changeQuantity(item.key, 1)}>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button type="button" className="btn-icon light-step" aria-label={`Quitar ${item.name} del pedido`} onClick={() => setItems((current) => current.filter((candidate) => candidate.key !== item.key))}>
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <label className="mt-3 flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={isTakeaway} onChange={(event) => setIsTakeaway(event.target.checked)} />
              Para llevar (+ tarifa configurada)
            </label>

            {quote.isFetching && <p className="mt-3 text-xs text-[#7a7a7a]" aria-busy="true">Cotizando...</p>}
            {quoteMessage && (
              <p className="mt-3 flex items-start gap-2 text-xs text-[#8c3535]" role="alert">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {quoteMessage}
                {sessionProblem && (
                  <button type="button" className="btn-secondary mt-2" onClick={clearSession}>Iniciar sesión</button>
                )}
              </p>
            )}
            <dl className="light-editor-totals mt-3 text-sm">
              <div className="flex justify-between"><dt className="text-[#7a7a7a]">Subtotal</dt><dd>{formatBs(quote.data?.subtotalBs ?? localSubtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-[#7a7a7a]">Llevado</dt><dd>{formatBs(quote.data?.takeawayFeeBs ?? 0)}</dd></div>
              <div className="flex justify-between border-t border-[#DDDDDD] pt-2 font-bold">
                <dt>Total</dt>
                <dd>{formatBs(quote.data?.totalBs ?? localSubtotal)}</dd>
              </div>
            </dl>
            {hasInsufficientStock && (
              <p className="mt-3 flex items-start gap-2 text-xs font-semibold text-[#8c3535]" role="alert">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                Stock insuficiente para este pedido. Ajustá cantidades o registrá una compra.
              </p>
            )}
            {quote.data && clientSelection?.kind === 'named' && (
              <p className="mt-3 text-[11px] text-[#7a7a7a]">Los pedidos a nombre libre no acumulan puntos.</p>
            )}
          </aside>
        </div>

        {error && <p className="field-error mt-3 text-[#8c3535]" role="alert">{error}</p>}
        {validationMessages.length > 0 && (
          <ul className="mt-2 list-inside list-disc text-xs text-[#8c3535]" role="alert">
            {validationMessages.slice(0, 4).map((message, index) => (<li key={`${message}-${index}`}>{message}</li>))}
          </ul>
        )}

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => dialogRef.current?.close()} disabled={busy}>Cancelar</button>
          <button type="submit" className="btn-secondary" disabled={!canSubmit}>
            <Save className="h-4 w-4" aria-hidden="true" /> Guardar pendiente
          </button>
          {permissions.confirmSales && (
            <button type="button" className="btn-primary" disabled={!canSubmit} onClick={() => void handleSave(true)}>
              <Wallet className="h-4 w-4" aria-hidden="true" /> Guardar y cobrar
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
