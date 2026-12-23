import Badge from '@/components/ui/Badge';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import Field from '@/components/ui/Field';
import PatujuImage from '@/components/ui/PatujuImage';
import AssignClientDialog from '@/components/sales/AssignClientDialog';
import ConfirmSaleDialog from '@/components/sales/ConfirmSaleDialog';
import SaleItemDialog, { type NewSaleItem } from '@/components/sales/SaleItemDialog';
import SaleReceiptDialog from '@/components/sales/SaleReceiptDialog';
import { useAuth } from '@/context/AuthContext';
import { useSaleQuote, useSalesActions } from '@/hooks/useSales';
import { asApiError, firstValidationError, type ValidationErrors } from '@/lib/api';
import { clientFromSale } from '@/lib/salesApi';
import { formatBs } from '@/lib/utils';
import type { Combo, Product, Sale, SaleClientSelection, SaleDraft, SaleDraftItem, SalePaymentInput } from '@/types';
import { Package, Pencil, Plus, Save, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type Props = {
  products: Product[];
  combos: Combo[];
  takeawayFeeBs: string;
  editingSale: Sale | null;
  onEditingChange: (sale: Sale | null) => void;
  autoOpenConfirmForSaleId?: number | null;
  onAutoOpenConfirmHandled?: () => void;
  onExit?: () => void;
  onCompleted?: () => void;
};

type Notice = { kind: 'success' | 'error'; message: string };

function configurationKey(item: Pick<NewSaleItem, 'type'> & { variantIds?: number[]; optionIds?: number[]; productId?: number; comboId?: number }): string {
  if (item.type === 'producto') return `producto-${item.productId}-${[...(item.variantIds ?? [])].sort((a, b) => a - b).join(',')}`;
  return `combo-${item.comboId}-${[...(item.optionIds ?? [])].sort((a, b) => a - b).join(',')}`;
}

function draftItemsFromSale(sale: Sale, products: Product[], combos: Combo[], createKey: () => string): SaleDraftItem[] | null {
  const items: SaleDraftItem[] = [];
  for (const item of sale.items) {
    if (item.itemType === 'producto') {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) return null;
      items.push({
        key: createKey(),
        type: 'producto',
        productId: product.id,
        variantIds: item.flavors.map((flavor) => flavor.productVariantId).filter((id) => product.variants.some((variant) => variant.id === id)).slice(0, product.maxFlavorsPerUnit),
        quantity: item.quantity,
        name: product.name,
        unitPriceBs: item.unitPriceBs,
      });
      continue;
    }
    const combo = combos.find((candidate) => candidate.id === item.comboId);
    if (!combo) return null;
    items.push({
      key: createKey(),
      type: 'combo',
      comboId: combo.id,
      optionIds: item.options.map((option) => option.comboItemOptionId),
      quantity: item.quantity,
      name: combo.name,
      unitPriceBs: item.unitPriceBs,
    });
  }
  return items;
}

function itemDetail(item: SaleDraftItem, products: Product[], combos: Combo[]): string {
  if (item.type === 'producto') {
    const product = products.find((candidate) => candidate.id === item.productId);
    const names = item.variantIds.map((id) => product?.variants.find((variant) => variant.id === id)?.name).filter((name): name is string => Boolean(name));
    return names.length > 0 ? names.join(' + ') : 'Sin sabor';
  }
  const combo = combos.find((candidate) => candidate.id === item.comboId);
  if (!combo) return 'Opciones del combo';
  return combo.items.map((comboItem) => {
    const option = comboItem.options.find((candidate) => item.optionIds.includes(candidate.id));
    const label = option ? [option.productName, option.variantName].filter(Boolean).join(' · ') : comboItem.label;
    return `${comboItem.label}: ${label || '-'}`;
  }).join(' · ');
}

export default function PosBuilder({ products, combos, takeawayFeeBs, editingSale, onEditingChange, autoOpenConfirmForSaleId = null, onAutoOpenConfirmHandled, onExit, onCompleted }: Props) {
  const { user, permissions, clearSession } = useAuth();
  const actions = useSalesActions();
  const [clientSelection, setClientSelection] = useState<SaleClientSelection | null>(null);
  const [items, setItems] = useState<SaleDraftItem[]>([]);
  const [isTakeaway, setIsTakeaway] = useState(false);
  const [catalogQuery, setCatalogQuery] = useState('');
  const [catalogKind, setCatalogKind] = useState<'all' | 'producto' | 'combo'>('all');
  const [catalogCategory, setCatalogCategory] = useState<'all' | 'batido' | 'te' | 'wafle' | 'otro'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'producto' | 'combo'>('producto');
  const [dialogProductId, setDialogProductId] = useState<number | null>(null);
  const [dialogComboId, setDialogComboId] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saleToConfirm, setSaleToConfirm] = useState<Sale | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [assignClientMode, setAssignClientMode] = useState<'save' | 'confirm' | null>(null);
  const nextKey = useRef(0);
  const handledEditId = useRef<number | null>(null);
  const failedEditId = useRef<number | null>(null);
  const autoConfirmHandledRef = useRef<number | null>(null);

  const createKey = (): string => { nextKey.current += 1; return `draft-${nextKey.current}`; };

  useEffect(() => {
    if (!editingSale) {
      handledEditId.current = null;
      failedEditId.current = null;
      autoConfirmHandledRef.current = null;
      return;
    }
    if (handledEditId.current === editingSale.id) return;
    const converted = draftItemsFromSale(editingSale, products, combos, createKey);
    const convertedClient = clientFromSale(editingSale);
    if (!converted) {
      if (failedEditId.current !== editingSale.id) {
        setNotice({ kind: 'error', message: `No se puede editar ${editingSale.code}: algún producto o combo ya no está activo en el catálogo.` });
        failedEditId.current = editingSale.id;
      }
      return;
    }
    failedEditId.current = null;
    setClientSelection(convertedClient);
    setItems(converted);
    setIsTakeaway(editingSale.isTakeaway);
    setErrors({});
    setNotice(null);
    handledEditId.current = editingSale.id;
  }, [editingSale, products, combos]);

  useEffect(() => {
    if (!autoOpenConfirmForSaleId || !editingSale) return;
    if (editingSale.id !== autoOpenConfirmForSaleId) return;
    if (handledEditId.current !== editingSale.id) return;
    if (autoConfirmHandledRef.current === editingSale.id) return;
    if (items.length === 0) return;

    autoConfirmHandledRef.current = editingSale.id;
    setConfirmError(null);
    setNotice(null);
    setSaleToConfirm(editingSale);
    setConfirmOpen(true);
    onAutoOpenConfirmHandled?.();
  }, [autoOpenConfirmForSaleId, editingSale, items.length, onAutoOpenConfirmHandled]);

  const buildDraft = (client: SaleClientSelection | null): SaleDraft | null =>
    items.length > 0 ? { client: client ?? { kind: 'anonymous', label: 'Venta anónima' }, isTakeaway, items } : null;

  const draft = useMemo<SaleDraft | null>(() => buildDraft(clientSelection), [clientSelection, isTakeaway, items]);
  const quote = useSaleQuote(draft);
  const quoteData = quote.data;
  const hasInsufficientStock = quoteData?.consumption.some((line) => !line.sufficient) ?? false;
  const quoteBusy = quote.isFetching;
  const canSubmit = draft !== null && quoteData !== undefined && !quoteBusy && !hasInsufficientStock && !actions.create.isPending && !actions.update.isPending && !actions.confirm.isPending;

  const activeProducts = useMemo(() => products.filter((product) => product.active && !product.deletedAt), [products]);
  const activeCombos = useMemo(() => combos.filter((combo) => combo.active && !combo.deletedAt), [combos]);
  const normalizedQuery = catalogQuery.trim().toLocaleLowerCase('es-BO');

  const visibleProducts = useMemo(() => {
    if (catalogKind === 'combo') return [];
    return activeProducts.filter((product) => {
      if (catalogCategory !== 'all' && product.category !== catalogCategory) return false;
      if (!normalizedQuery) return true;
      return [product.name, product.slug, ...product.variants.map((variant) => variant.name)].join(' ').toLocaleLowerCase('es-BO').includes(normalizedQuery);
    });
  }, [activeProducts, catalogCategory, catalogKind, normalizedQuery]);

  const visibleCombos = useMemo(() => {
    if (catalogKind === 'producto') return [];
    if (!normalizedQuery) return activeCombos;
    return activeCombos.filter((combo) => [combo.name, combo.slug, combo.components].join(' ').toLocaleLowerCase('es-BO').includes(normalizedQuery));
  }, [activeCombos, catalogKind, normalizedQuery]);

  const selectedProductIds = useMemo(() => new Set(items.filter((item) => item.type === 'producto').map((item) => item.productId)), [items]);
  const selectedComboIds = useMemo(() => new Set(items.filter((item) => item.type === 'combo').map((item) => item.comboId)), [items]);
  const totalItemsCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  const reportError = (error: unknown, fallback: string): void => {
    const apiError = asApiError(error);
    setErrors(apiError?.errors ?? {});
    setNotice({ kind: 'error', message: apiError?.message ?? fallback });
  };

  const clearDraft = (): void => {
    setClientSelection(null);
    setItems([]);
    setIsTakeaway(false);
    setErrors({});
    setNotice(null);
    setConfirmOpen(false);
    setSaleToConfirm(null);
    setConfirmError(null);
    handledEditId.current = null;
    failedEditId.current = null;
    onEditingChange(null);
  };

  const exitEditor = (): void => {
    clearDraft();
    onExit?.();
  };

  const addItem = (newItem: NewSaleItem): void => {
    setNotice(null);
    setErrors({});
    const incomingKey = configurationKey(newItem);
    setItems((current) => {
      const existing = current.find((item) => configurationKey(item) === incomingKey);
      if (existing) return current.map((item) => item.key === existing.key ? { ...item, quantity: Math.min(100, item.quantity + newItem.quantity) } : item);
      return [...current, { ...newItem, key: createKey() }];
    });
  };

  const productNeedsConfiguration = (product: Product): boolean =>
    product.maxFlavorsPerUnit > 1 || product.variants.some((variant) => variant.active);

  const addProductDirect = (product: Product): void => {
    addItem({
      type: 'producto',
      productId: product.id,
      variantIds: [],
      quantity: 1,
      name: product.name,
      unitPriceBs: product.priceBs,
    });
  };

  const openItemDialog = (type: 'producto' | 'combo', id?: number): void => {
    if (type === 'producto' && id !== undefined) {
      const product = activeProducts.find((candidate) => candidate.id === id);
      if (product && !productNeedsConfiguration(product)) {
        addProductDirect(product);
        return;
      }
    }

    setDialogType(type);
    setDialogProductId(type === 'producto' ? id ?? visibleProducts[0]?.id ?? activeProducts[0]?.id ?? null : null);
    setDialogComboId(type === 'combo' ? id ?? visibleCombos[0]?.id ?? activeCombos[0]?.id ?? null : null);
    setDialogOpen(true);
  };

  const changeQuantity = (key: string, delta: number): void => {
    setItems((current) => current.map((item) => item.key === key ? { ...item, quantity: Math.min(100, Math.max(1, item.quantity + delta)) } : item));
  };

  const persistDraft = async (client: SaleClientSelection | null, options?: { silent?: boolean; navigateOnSuccess?: boolean }): Promise<Sale | null> => {
    const nextDraft = buildDraft(client);
    if (!nextDraft) {
      setNotice({ kind: 'error', message: 'Agrega al menos un producto o combo.' });
      return null;
    }
    setErrors({});
    if (!options?.silent) setNotice(null);
    try {
      const saved = editingSale ? await actions.update.mutateAsync({ id: editingSale.id, draft: nextDraft }) : await actions.create.mutateAsync(nextDraft);
      onEditingChange(saved);
      if (options?.navigateOnSuccess) {
        clearDraft();
        onCompleted?.();
        return saved;
      }
      setNotice({ kind: 'success', message: `Venta ${saved.code} guardada como pendiente.` });
      return saved;
    } catch (error) {
      reportError(error, 'No pudimos guardar la venta. Intentá nuevamente.');
      return null;
    }
  };

  const handleSavePending = (): void => {
    if (!draft) {
      setNotice({ kind: 'error', message: 'Agrega al menos un producto o combo.' });
      return;
    }
    setNotice(null);
    setErrors({});
    setAssignClientMode('save');
  };

  const handleOpenConfirm = (): void => {
    if (!draft) {
      setNotice({ kind: 'error', message: 'Agrega al menos un producto o combo.' });
      return;
    }
    setConfirmError(null);
    setNotice(null);
    setErrors({});
    setAssignClientMode('confirm');
  };

  const handleAssignClientConfirm = async (selection: SaleClientSelection | null): Promise<void> => {
    const mode = assignClientMode;
    setClientSelection(selection);
    setAssignClientMode(null);
    if (mode === 'save') {
      await persistDraft(selection, { navigateOnSuccess: true });
      return;
    }
    if (mode === 'confirm') {
      const saved = await persistDraft(selection, { silent: true });
      if (saved) {
        setSaleToConfirm(saved);
        setConfirmError(null);
        setConfirmOpen(true);
      }
    }
  };

  const confirmWithPayment = async (payments: SalePaymentInput): Promise<void> => {
    const target = saleToConfirm ?? editingSale;
    if (!target) return;
    setConfirmError(null);
    try {
      const confirmed = await actions.confirm.mutateAsync({ id: target.id, payments });
      setConfirmOpen(false);
      setSaleToConfirm(null);
      clearDraft();
      if (onCompleted) {
        onCompleted();
        return;
      }
      setReceiptSale(confirmed);
      setNotice({ kind: 'success', message: `Venta ${confirmed.code} confirmada. Stock${confirmed.clientId ? ', puntos' : ''} y caja actualizados.` });
    } catch (error) {
      const apiError = asApiError(error);
      setConfirmError(apiError?.message ?? 'No pudimos confirmar la venta.');
    }
  };

  const discard = async (): Promise<void> => {
    if (!editingSale) return;
    setErrors({});
    setNotice(null);
    try {
      await actions.discard.mutateAsync(editingSale.id);
      const code = editingSale.code;
      clearDraft();
      if (onCompleted) {
        onCompleted();
        return;
      }
      setNotice({ kind: 'success', message: `Borrador ${code} descartado.` });
    } catch (error) {
      reportError(error, 'No pudimos descartar el borrador.');
    }
  };

  const errorMessages = Object.values(errors).flat();
  const canDiscard = editingSale?.status === 'pendiente' && permissions.discardSales && (user?.role !== 'assistant' || editingSale.sellerId === user.id);
  const quoteError = asApiError(quote.error);
  const quoteErrorMessage = quote.isError ? (quoteError?.message ?? 'No pudimos cotizar la venta.') : null;
  const sessionProblem = quoteError?.status === 401 || quoteError?.status === 419 || /sesión|csrf|unauthenticated/i.test(notice?.message ?? '');

  return (
    <section className="patuju-card p-5 sm:p-6" aria-labelledby="pos-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="pos-title" className="text-lg font-bold text-[#4D4D4D]">Punto de venta</h2>
          <p className="mt-1 text-sm text-[#7a7a7a]">Selecciona productos, arma el detalle y cobra en el modal de confirmación.</p>
        </div>
        <Badge variant={editingSale ? 'green' : 'neutral'}>{editingSale ? `Editando ${editingSale.code}` : 'Nueva venta'}</Badge>
      </div>

      <div className="mt-5 space-y-5">
        <section aria-labelledby="pos-catalog-title">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 id="pos-catalog-title" className="text-sm font-bold text-[#4D4D4D]">Productos y detalle</h3>
              <p className="mt-1 text-xs text-[#7a7a7a]">Filtra por categoría y toca un producto para agregarlo al detalle. El cliente se asigna al guardar o cobrar.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary" onClick={() => openItemDialog('producto')} disabled={activeProducts.length === 0}><Plus className="h-4 w-4" aria-hidden="true" />Producto</button>
              <button type="button" className="btn-secondary" onClick={() => openItemDialog('combo')} disabled={activeCombos.length === 0}><Plus className="h-4 w-4" aria-hidden="true" />Combo</button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
            <Field label="Filtrar productos" htmlFor="pos-catalog-search">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a7a7a]" aria-hidden="true" />
                <input id="pos-catalog-search" className="field-control pl-9" value={catalogQuery} onChange={(event) => setCatalogQuery(event.target.value)} placeholder="Buscar por nombre o sabor" />
              </div>
            </Field>
            <Field label="Tipo" htmlFor="pos-catalog-kind">
              <select id="pos-catalog-kind" className="field-control" value={catalogKind} onChange={(event) => setCatalogKind(event.target.value as 'all' | 'producto' | 'combo')}>
                <option value="all">Todos</option>
                <option value="producto">Productos</option>
                <option value="combo">Combos</option>
              </select>
            </Field>
          </div>

          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Categoría de producto">
            {([
              ['all', 'Todos'],
              ['batido', 'Batidos'],
              ['te', 'Tés'],
              ['wafle', 'Wafles'],
              ['otro', 'Otros'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`filter-toggle ${catalogCategory === value ? 'filter-toggle-active' : ''}`}
                aria-pressed={catalogCategory === value}
                onClick={() => { setCatalogCategory(value); if (value !== 'all') setCatalogKind('producto'); }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] xl:items-start">
            <div>
              <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3" aria-label="Catálogo seleccionable">
                {visibleProducts.map((product) => {
                  const selectedCount = items.filter((item) => item.type === 'producto' && item.productId === product.id).length;
                  const selected = selectedProductIds.has(product.id);
                  return (
                    <button key={`product-${product.id}`} type="button" className={`overflow-hidden rounded-xl border text-left transition ${selected ? 'border-[#7AC143] bg-[#f6fbf1] shadow-sm' : 'border-[#DDDDDD] bg-white hover:border-[#b7d89a] hover:bg-[#fafcf8]'}`} onClick={() => openItemDialog('producto', product.id)} aria-pressed={selected} aria-label={`Agregar ${product.name}`}>
                      <PatujuImage
                        src={product.image}
                        alt={product.name}
                        className="aspect-[4/3] w-full border-b border-[#ececec] bg-[#f3f3f3]"
                        imageClassName="transition duration-300"
                        fallbackLabel={product.name}
                      />
                      <div className="p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 truncate font-semibold text-[#4D4D4D]">
                              {product.flavorColor && (
                                <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-[#DDDDDD]" style={{ backgroundColor: product.flavorColor }} aria-hidden="true" />
                              )}
                              <span className="truncate">{product.name}</span>
                            </p>
                            <p className="mt-1 text-xs text-[#7a7a7a]">
                              {product.maxFlavorsPerUnit > 1
                                ? `${product.variants.length} sabor(es) para combinar`
                                : product.flavorColor
                                  ? 'Producto por sabor'
                                  : product.variants.length > 0
                                    ? `${product.variants.length} sabor(es)`
                                    : 'Sin sabores configurados'}
                            </p>
                          </div>
                          {selected && <span className="pill pill-green shrink-0">{selectedCount} en venta</span>}
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#4D4D4D]">{formatBs(product.priceBs)}</span>
                          <span className="text-xs font-semibold text-[#67BC2A]">Agregar</span>
                        </div>
                      </div>
                    </button>
                  );
                })}

                {visibleCombos.map((combo) => {
                  const selectedCount = items.filter((item) => item.type === 'combo' && item.comboId === combo.id).length;
                  const selected = selectedComboIds.has(combo.id);
                  return (
                    <button key={`combo-${combo.id}`} type="button" className={`rounded-xl border p-3 text-left transition ${selected ? 'border-[#7AC143] bg-[#f6fbf1] shadow-sm' : 'border-[#DDDDDD] bg-white hover:border-[#b7d89a] hover:bg-[#fafcf8]'}`} onClick={() => openItemDialog('combo', combo.id)} aria-pressed={selected} aria-label={`Agregar ${combo.name}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#4D4D4D]">{combo.name}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-[#7a7a7a]">{combo.components || 'Combo configurable'}</p>
                        </div>
                        {selected && <span className="pill pill-green shrink-0">{selectedCount} en venta</span>}
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#4D4D4D]">{formatBs(combo.priceBs)}</span>
                        <span className="text-xs font-semibold text-[#67BC2A]">Agregar</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {visibleProducts.length === 0 && visibleCombos.length === 0 && (
                <div className="mt-4">
                  <EmptyState icon={Package} title="No hay productos para mostrar" description="Ajusta el filtro o verifica que existan productos/combos activos en Toborochi." />
                </div>
              )}
            </div>

            <div id="pos-order-detail" className="rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-3 xl:sticky xl:top-4 scroll-mt-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#4D4D4D]">Detalle de la venta</h4>
                <span className="text-xs text-[#7a7a7a]">{items.length} ítem(s)</span>
              </div>
              {items.length === 0 ? (
                <p className="text-sm text-[#7a7a7a]">Toca un producto para agregarlo aquí.</p>
              ) : (
                <ul className="space-y-2">
                  {items.map((item, index) => (
                    <li key={item.key} className="rounded-xl border border-[#DDDDDD] bg-white p-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="neutral">{item.type === 'producto' ? 'Producto' : 'Combo'}</Badge>
                            <p className="font-semibold text-[#4D4D4D]">{item.name}</p>
                          </div>
                          <p className="mt-1 text-xs text-[#7a7a7a]">{itemDetail(item, products, combos)}</p>
                          {(firstValidationError(errors, `items.${index}.variant_ids`) ?? firstValidationError(errors, `items.${index}.option_ids`)) && (
                            <p className="field-error mt-1" role="alert">{firstValidationError(errors, `items.${index}.variant_ids`) ?? firstValidationError(errors, `items.${index}.option_ids`)}</p>
                          )}
                        </div>
                        <button type="button" className="btn-icon btn-icon-danger" aria-label={`Quitar ${item.name}`} title="Quitar ítem" onClick={() => setItems((current) => current.filter((row) => row.key !== item.key))}>
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button type="button" className="btn-icon" aria-label={`Reducir cantidad de ${item.name}`} onClick={() => changeQuantity(item.key, -1)} disabled={item.quantity <= 1}>-</button>
                          <span className="min-w-8 text-center font-semibold" aria-live="polite">{item.quantity}</span>
                          <button type="button" className="btn-icon" aria-label={`Aumentar cantidad de ${item.name}`} onClick={() => changeQuantity(item.key, 1)} disabled={item.quantity >= 100}>+</button>
                        </div>
                        <p className="font-semibold text-[#4D4D4D]">{formatBs(item.unitPriceBs * item.quantity)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 rounded-xl border border-[#DDDDDD] bg-white p-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#7a7a7a]">Total estimado</span>
                  <span className="text-lg font-bold text-[#4D4D4D]">{formatBs(quoteData?.totalBs ?? 0)}</span>
                </div>
                <p className="mt-1 text-xs text-[#7a7a7a]">
                  {quoteBusy ? 'Calculando totales...' : hasInsufficientStock ? 'Hay faltante de stock (revisa al cobrar).' : 'El resumen completo y el pago se confirman en el modal.'}
                </p>

                {errorMessages.length > 0 && (
                  <div className="mt-3 rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-3" role="alert">
                    <p className="text-xs font-semibold text-[#4D4D4D]">Revisá estos datos:</p>
                    <ul className="mt-1 list-inside list-disc text-xs text-[#7a7a7a]">{errorMessages.slice(0, 4).map((message, index) => (<li key={`${message}-${index}`}>{message}</li>))}</ul>
                  </div>
                )}

                {quoteErrorMessage && !quoteData && (
                  <div className="mt-3 rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-3 text-xs text-[#8c3535]" role="alert">
                    <p>{quoteErrorMessage}</p>
                    {sessionProblem && <button type="button" className="btn-secondary mt-2" onClick={clearSession}>Iniciar sesión</button>}
                  </div>
                )}
                {notice && (
                  <div className={`mt-3 rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-3 text-xs ${notice.kind === 'success' ? 'text-[#4f8f1f]' : 'text-[#8c3535]'}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
                    <p>{notice.message}</p>
                    {notice.kind === 'error' && sessionProblem && <button type="button" className="btn-secondary mt-2" onClick={clearSession}>Iniciar sesión</button>}
                  </div>
                )}

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <button type="button" className="btn-secondary" disabled={!canSubmit} onClick={handleSavePending}><Save className="h-4 w-4" aria-hidden="true" />Guardar pendiente</button>
                  <button type="button" className="btn-primary" disabled={!canSubmit} onClick={handleOpenConfirm}><Pencil className="h-4 w-4" aria-hidden="true" />Cobrar y confirmar</button>
                  {canDiscard && <button type="button" className="btn-secondary btn-secondary-danger" onClick={() => setDiscardOpen(true)} disabled={actions.discard.isPending}><Trash2 className="h-4 w-4" aria-hidden="true" />Descartar borrador</button>}
                  <button type="button" className="btn-secondary" onClick={editingSale ? exitEditor : clearDraft} disabled={!editingSale && !clientSelection && items.length === 0}>{editingSale ? 'Volver a pedidos' : 'Limpiar'}</button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <button
        type="button"
        className="fixed bottom-4 right-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border border-[#7AC143]/35 bg-white px-4 py-3 text-left shadow-lg shadow-black/10 transition hover:bg-[#f6fbf1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7AC143] xl:hidden"
        onClick={() => document.getElementById('pos-order-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
        aria-label={editingSale ? `Ver detalle del pedido ${editingSale.code}` : 'Ver detalle del nuevo pedido'}
      >
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7AC143]/15 text-[#67BC2A]">
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-[#4D4D4D] px-1 text-[10px] font-bold leading-5 text-white">
            {totalItemsCount}
          </span>
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold text-[#4D4D4D]">
            {editingSale ? `Editando ${editingSale.code}` : 'Nuevo pedido'}
          </span>
          <span className="block truncate text-xs text-[#7a7a7a]">
            {totalItemsCount} producto{totalItemsCount === 1 ? '' : 's'} · Total {formatBs(quoteData?.totalBs ?? items.reduce((sum, item) => sum + item.unitPriceBs * item.quantity, 0))}
          </span>
          <span className="block text-[11px] font-semibold text-[#67BC2A]">Ver detalle / cobrar</span>
        </span>
      </button>

      <SaleItemDialog open={dialogOpen} initialType={dialogType} products={activeProducts} combos={activeCombos} initialProductId={dialogProductId} initialComboId={dialogComboId} onClose={() => setDialogOpen(false)} onAdd={addItem} />

      <AssignClientDialog
        open={assignClientMode !== null}
        title={assignClientMode === 'confirm' ? 'Asignar cliente antes de cobrar' : 'Asignar cliente al pedido'}
        description={assignClientMode === 'confirm' ? 'Puedes buscar un cliente existente, registrar uno nuevo o continuar sin cliente. Luego se abrirá el cobro.' : 'Puedes buscar un cliente existente, registrar uno nuevo o continuar sin cliente antes de guardar el pedido pendiente.'}
        confirmLabel={assignClientMode === 'confirm' ? 'Continuar al cobro' : 'Guardar pedido pendiente'}
        initialSelection={clientSelection}
        canRegister={permissions.createPosClients}
        busy={actions.create.isPending || actions.update.isPending}
        onClose={() => setAssignClientMode(null)}
        onConfirm={(selection) => void handleAssignClientConfirm(selection)}
      />

      <ConfirmSaleDialog
        open={confirmOpen}
        saleCode={saleToConfirm?.code ?? editingSale?.code ?? null}
        quote={quoteData ?? null}
        items={items.map((item) => ({
          key: item.key,
          name: item.name,
          detail: itemDetail(item, products, combos),
          quantity: item.quantity,
          unitPriceBs: item.unitPriceBs,
        }))}
        quoteLoading={quoteBusy}
        quoteError={quoteErrorMessage}
        isTakeaway={isTakeaway}
        takeawayFeeBs={takeawayFeeBs}
        onToggleTakeaway={setIsTakeaway}
        busy={actions.confirm.isPending}
        error={confirmError}
        onClose={() => { setConfirmOpen(false); setConfirmError(null); }}
        onConfirm={(payments) => void confirmWithPayment(payments)}
        onSessionExpired={clearSession}
      />

      <ConfirmDialog open={discardOpen} title="Descartar borrador" description={`El borrador ${editingSale?.code ?? ''} quedará descartado. No afecta stock ni puntos.`} confirmLabel="Descartar" danger onConfirm={() => { setDiscardOpen(false); void discard(); }} onCancel={() => setDiscardOpen(false)} />

      <SaleReceiptDialog sale={receiptSale} onClose={() => setReceiptSale(null)} />
    </section>
  );
}
