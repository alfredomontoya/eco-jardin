import LightClientPanel from '@/components/light-orders/LightClientPanel';
import LightConsumptionList from '@/components/light-orders/LightConsumptionList';
import LightConsumptionMatrix from '@/components/light-orders/LightConsumptionMatrix';
import LightDateFilter from '@/components/light-orders/LightDateFilter';
import LightOrderEditorDialog from '@/components/light-orders/LightOrderEditorDialog';
import LightOrderPaymentDialog from '@/components/light-orders/LightOrderPaymentDialog';
import LightSearchToggle from '@/components/light-orders/LightSearchToggle';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';
import SaleReceiptDialog from '@/components/sales/SaleReceiptDialog';
import { useAuth } from '@/context/AuthContext';
import { useClients } from '@/hooks/useClients';
import { useCombos, useProducts } from '@/hooks/useCatalog';
import { useLightConsumption, useLightOrderActions } from '@/hooks/useLightOrders';
import { usePointsCampaign } from '@/hooks/usePoints';
import { useAppSettings } from '@/hooks/useSales';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { asApiError } from '@/lib/api';
import { demoCombos } from '@/data/demo';
import { formatBs } from '@/lib/utils';
import { buildPromotionsTextFromCatalog } from '@/lib/whatsapp';
import type { LightOrderGroup, LightOrderTotals, Sale, SalePaymentInput } from '@/types';
import { AlertCircle, ClipboardList, LayoutGrid, List, Plus, Wallet } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

type Notice = { kind: 'success' | 'error'; message: string };
type ViewMode = 'matrix' | 'list';
type EditorState = { open: boolean; group: LightOrderGroup | null; sale: Sale | null };

function boliviaToday(): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/La_Paz',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === 'year')?.value ?? '2026';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

function groupKeyForSale(sale: Sale): string {
  return sale.clientId !== null
    ? `client:${sale.clientId}`
    : `name:${(sale.customerName ?? 'Sin nombre').trim().toLowerCase()}`;
}

export default function LightOrdersPage() {
  const { user, permissions, clearSession } = useAuth();
  const [today, setToday] = useState(boliviaToday);
  const [range, setRange] = useState(() => ({ from: boliviaToday(), to: boliviaToday() }));
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('matrix');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [editor, setEditor] = useState<EditorState>({ open: false, group: null, sale: null });
  const [paymentSale, setPaymentSale] = useState<Sale | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [discardTarget, setDiscardTarget] = useState<Sale | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Sale | null>(null);
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const debouncedSearch = useDebouncedValue(search);
  const consumptionParams = useMemo(
    () => ({ dateFrom: range.from, dateTo: range.to, q: debouncedSearch }),
    [range.from, range.to, debouncedSearch],
  );
  const consumption = useLightConsumption(consumptionParams);
  const actions = useLightOrderActions();
  const settings = useAppSettings();
  const pointsCampaign = usePointsCampaign();
  const clientsQuery = useClients({ q: '', status: 'active', page: 1, perPage: 50 });
  const catalogParams = useMemo(() => ({ q: '', status: 'active' as const, page: 1, perPage: 50 }), []);
  const productsQuery = useProducts(catalogParams, permissions.viewCatalog);
  const combosQuery = useCombos(catalogParams, permissions.viewCatalog);

  const serverToday = consumption.data?.meta.today ?? null;
  useEffect(() => {
    if (!serverToday || serverToday === today) return;
    setToday(serverToday);
    setRange((current) => (current.from === today && current.to === today
      ? { from: serverToday, to: serverToday }
      : current));
  }, [serverToday, today]);

  const groups = consumption.data?.data ?? [];
  const days = consumption.data?.meta.days ?? [];
  const totals: LightOrderTotals = consumption.data?.meta.totals ?? {
    pendingCount: 0,
    paidCount: 0,
    pendingBs: 0,
    paidBs: 0,
    totalBs: 0,
  };
  const selectedGroup = groups.find((group) => group.key === selectedKey) ?? null;
  const takeawayFeeBs = settings.settings.data?.takeawayFeeBs ?? '0.00';
  const promotionsText = buildPromotionsTextFromCatalog(pointsCampaign.campaign.data, demoCombos);
  const selectedClientPhone = selectedGroup?.clientId !== null && selectedGroup?.clientId !== undefined
    ? (clientsQuery.list.data?.data.find((client) => client.id === selectedGroup.clientId)?.phone ?? null)
    : null;

  const handleRangeChange = (from: string, to: string): void => {
    setRange({ from, to });
    setSelectedDay(null);
  };

  const handleSelect = (groupKey: string, day?: string): void => {
    setSelectedKey((current) => (current === groupKey && day === undefined ? null : groupKey));
    setSelectedDay(day ?? null);
  };

  const openNewOrder = (): void => {
    setNotice(null);
    setEditor({ open: true, group: selectedGroup, sale: null });
  };

  const openEditOrder = (sale: Sale): void => {
    setNotice(null);
    setEditor({ open: true, group: selectedGroup, sale });
  };

  const handleSaved = (saved: Sale, payNow: boolean): void => {
    setEditor({ open: false, group: null, sale: null });
    setSelectedKey(groupKeyForSale(saved));
    setSelectedDay(null);
    if (payNow) {
      setPaymentError(null);
      setPaymentSale(saved);
      return;
    }
    setNotice({ kind: 'success', message: `Pedido ${saved.code} guardado pendiente. Las porciones ya están descontadas.` });
  };

  const handleConfirmPayment = async (sale: Sale, payments: SalePaymentInput): Promise<void> => {
    setPaymentError(null);
    try {
      const confirmed = await actions.confirm.mutateAsync({ id: sale.id, payments });
      setPaymentSale(null);
      setReceiptSale(confirmed);
      setNotice({
        kind: 'success',
        message: `Pedido ${confirmed.code} cobrado.${confirmed.clientId ? ' Puntos acreditados.' : ''}`,
      });
    } catch (error) {
      setPaymentError(asApiError(error)?.message ?? 'No pudimos confirmar el cobro.');
    }
  };

  const handleDiscard = async (): Promise<void> => {
    if (!discardTarget) return;
    const target = discardTarget;
    setNotice(null);
    try {
      await actions.discard.mutateAsync(target.id);
      setDiscardTarget(null);
      setNotice({ kind: 'success', message: `Pedido ${target.code} descartado; las porciones de stock fueron repuestas.` });
    } catch (error) {
      setDiscardTarget(null);
      setNotice({ kind: 'error', message: asApiError(error)?.message ?? 'No pudimos descartar el pedido.' });
    }
  };

  const handleCancel = async (): Promise<void> => {
    if (!cancelTarget) return;
    const target = cancelTarget;
    setNotice(null);
    try {
      await actions.cancel.mutateAsync(target.id);
      setCancelTarget(null);
      setNotice({ kind: 'success', message: `Pedido ${target.code} anulado; las porciones de stock fueron repuestas.` });
    } catch (error) {
      setCancelTarget(null);
      setNotice({ kind: 'error', message: asApiError(error)?.message ?? 'No pudimos anular el pedido.' });
    }
  };

  const canDiscard = useCallback(
    (sale: Sale): boolean => permissions.discardSales && (user?.role !== 'assistant' || sale.sellerId === user.id),
    [permissions.discardSales, user?.id, user?.role],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pedidos Light"
        description="Consumo por cliente y día: registra varios pedidos pendientes, descuenta porciones al anotarlos y cobra uno por uno."
        actions={permissions.createSales ? (
          <button type="button" className="btn-primary" onClick={openNewOrder}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nuevo pedido
          </button>
        ) : undefined}
      />

      {notice && (
        <p className={`patuju-card p-4 text-sm ${notice.kind === 'success' ? 'text-[#4f8f1f]' : 'text-[#8c3535]'}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
          {notice.message}
        </p>
      )}

      <search className="patuju-card light-toolbar" aria-label="Filtros de consumo">
        <LightDateFilter
          today={today}
          dateFrom={range.from}
          dateTo={range.to}
          onRangeChange={handleRangeChange}
        />
        <LightSearchToggle value={search} onChange={setSearch} />
        <div className="light-view-group" role="group" aria-label="Cambiar vista de consumo">
          <button
            type="button"
            className={`light-toolbar-button ${viewMode === 'matrix' ? 'light-toolbar-button-active' : ''}`}
            aria-label="Vista de matriz por cliente y día"
            aria-pressed={viewMode === 'matrix'}
            title="Vista A · Matriz"
            onClick={() => setViewMode('matrix')}
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`light-toolbar-button ${viewMode === 'list' ? 'light-toolbar-button-active' : ''}`}
            aria-label="Vista de lista compacta por cliente"
            aria-pressed={viewMode === 'list'}
            title="Vista B · Lista"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </search>

      <section className="light-totals-grid" aria-label="Totales del rango">
        <div className="patuju-card p-4">
          <p className="text-xs text-[#7a7a7a]">Total del rango</p>
          <p className="mt-1 text-xl font-bold text-[#4D4D4D]">{formatBs(totals.totalBs)}</p>
        </div>
        <div className="patuju-card p-4">
          <p className="text-xs text-[#7a7a7a]">Por cobrar</p>
          <p className="mt-1 text-xl font-bold text-[#4D4D4D]">{formatBs(totals.pendingBs)}</p>
          <p className="mt-0.5 text-[11px] text-[#7a7a7a]">{totals.pendingCount} pedido{totals.pendingCount === 1 ? '' : 's'} pendiente{totals.pendingCount === 1 ? '' : 's'}</p>
        </div>
        <div className="patuju-card p-4">
          <p className="text-xs text-[#7a7a7a]">Cobrado</p>
          <p className="mt-1 text-xl font-bold text-[#4f8f1f]">{formatBs(totals.paidBs)}</p>
          <p className="mt-0.5 text-[11px] text-[#7a7a7a]">{totals.paidCount} pedido{totals.paidCount === 1 ? '' : 's'} pagado{totals.paidCount === 1 ? '' : 's'}</p>
        </div>
        <div className="patuju-card p-4">
          <p className="text-xs text-[#7a7a7a]">Clientes / nombres</p>
          <p className="mt-1 text-xl font-bold text-[#4D4D4D]">{groups.length}</p>
          <p className="mt-0.5 text-[11px] text-[#7a7a7a]">Zona horaria {consumption.data?.meta.timezone ?? 'America/La_Paz'}</p>
        </div>
      </section>

      {consumption.isPending && <div className="patuju-card overflow-hidden"><LoadingSkeleton rows={6} /></div>}

      {consumption.isError && (
        <div className="patuju-card space-y-3 p-5 sm:p-6" role="alert">
          <EmptyState icon={AlertCircle} title="No pudimos cargar el consumo" description={asApiError(consumption.error)?.message ?? 'Verificá la conexión con el servidor.'} />
          <button type="button" className="btn-secondary" onClick={() => void consumption.refetch()}>
            Reintentar
          </button>
        </div>
      )}

      {consumption.isSuccess && groups.length === 0 && (
        <div className="patuju-card p-5 sm:p-6">
          <EmptyState
            icon={ClipboardList}
            title="No hay consumo en el rango seleccionado"
            description={search.trim() !== '' || range.from !== today || range.to !== today
              ? 'Probá con otro rango de fechas o limpiá la búsqueda.'
              : 'Registrá el primer pedido Light para empezar a reemplazar el cuaderno.'}
          />
        </div>
      )}

      {consumption.isSuccess && groups.length > 0 && (
        <div className={`light-workspace ${selectedGroup ? 'light-workspace-detail' : ''}`}>
          <div className="patuju-card light-browse overflow-hidden p-3 sm:p-4">
            {viewMode === 'matrix' ? (
              <LightConsumptionMatrix
                groups={groups}
                days={days}
                selectedKey={selectedKey}
                selectedDay={selectedDay}
                onSelect={handleSelect}
              />
            ) : (
              <LightConsumptionList groups={groups} selectedKey={selectedKey} onSelect={handleSelect} />
            )}
          </div>

          {selectedGroup ? (
            <LightClientPanel
              group={selectedGroup}
              selectedDay={selectedDay}
              canCreate={permissions.createSales}
              canEdit={permissions.createSales}
              canConfirm={permissions.confirmSales}
              canDiscard={canDiscard}
              canCancel={permissions.cancelSales}
              onNewOrder={openNewOrder}
              onEdit={openEditOrder}
              onPay={(sale) => { setPaymentError(null); setPaymentSale(sale); }}
              onDiscard={(sale) => setDiscardTarget(sale)}
              onCancel={(sale) => setCancelTarget(sale)}
              onReceipt={(sale) => setReceiptSale(sale)}
              onClose={() => { setSelectedKey(null); setSelectedDay(null); }}
              clientPhone={selectedClientPhone}
              promotionsText={promotionsText}
              rangeFrom={range.from}
              rangeTo={range.to}
            />
          ) : (
            <aside className="patuju-card light-workspace-help p-4 text-sm text-[#7a7a7a]" aria-label="Ayuda de selección">
              <Wallet className="h-5 w-5 shrink-0 text-[#67BC2A]" aria-hidden="true" />
              <p>Tocá un cliente o una celda del día para ver sus pedidos, agregar consumos y cobrarlos uno por uno.</p>
            </aside>
          )}
        </div>
      )}

      <LightOrderEditorDialog
        open={editor.open}
        group={editor.group}
        sale={editor.sale}
        clients={clientsQuery.list.data?.data ?? []}
        products={productsQuery.list.data?.data ?? []}
        combos={combosQuery.list.data?.data ?? []}
        onClose={() => setEditor({ open: false, group: null, sale: null })}
        onSaved={handleSaved}
      />

      <LightOrderPaymentDialog
        sale={paymentSale}
        products={productsQuery.list.data?.data ?? []}
        combos={combosQuery.list.data?.data ?? []}
        takeawayFeeBs={takeawayFeeBs}
        busy={actions.confirm.isPending}
        error={paymentError}
        onClose={() => { setPaymentSale(null); setPaymentError(null); }}
        onConfirm={(sale, payments) => void handleConfirmPayment(sale, payments)}
        onSessionExpired={clearSession}
      />

      <ConfirmDialog
        open={discardTarget !== null}
        title={discardTarget ? `Descartar pedido ${discardTarget.code}` : 'Descartar pedido'}
        description="El pedido quedará descartado y se repondrán las porciones de stock descontadas. El registro no se elimina."
        confirmLabel="Descartar"
        danger
        onConfirm={() => void handleDiscard()}
        onCancel={() => setDiscardTarget(null)}
      />

      <ConfirmDialog
        open={cancelTarget !== null}
        title={cancelTarget ? `Anular pedido ${cancelTarget.code}` : 'Anular pedido'}
        description="El pedido cobrado será anulado, se repondrán las porciones de stock y se revertirán los puntos. El registro no se elimina."
        confirmLabel="Anular"
        danger
        onConfirm={() => void handleCancel()}
        onCancel={() => setCancelTarget(null)}
      />

      <SaleReceiptDialog sale={receiptSale} onClose={() => setReceiptSale(null)} />
    </div>
  );
}
