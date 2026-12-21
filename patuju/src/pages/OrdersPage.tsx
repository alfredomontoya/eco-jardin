import PosBuilder from '@/components/sales/PosBuilder';
import SalesHistoryTable from '@/components/sales/SalesHistoryTable';
import SaleReceiptDialog from '@/components/sales/SaleReceiptDialog';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import Field from '@/components/ui/Field';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import { useAuth } from '@/context/AuthContext';
import { useProducts, useCombos } from '@/hooks/useCatalog';
import { useAppSettings, useCurrentCashRegister, useSalesActions, useSalesList } from '@/hooks/useSales';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { asApiError } from '@/lib/api';
import { formatBs } from '@/lib/utils';
import type { Sale, SaleListStatus } from '@/types';
import { AlertCircle, Search, ShoppingBag, Wallet } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

type Notice = { kind: 'success' | 'error'; message: string };
type Confirmation =
  | { kind: 'discard' | 'cancel'; sale: Sale }
  | { kind: 'closeCash' };

const statusOptions: Array<{ value: SaleListStatus; label: string }> = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'pendiente', label: 'Pendientes' },
  { value: 'confirmada', label: 'Confirmadas' },
  { value: 'descartada', label: 'Descartadas' },
  { value: 'anulada', label: 'Anuladas' },
];

export default function OrdersPage() {
  const { user, permissions } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<SaleListStatus>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [confirmSaleId, setConfirmSaleId] = useState<number | null>(null);
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const debouncedSearch = useDebouncedValue(search);
  const params = useMemo(
    () => ({ q: debouncedSearch.trim(), status, dateFrom, dateTo, page, perPage }),
    [debouncedSearch, status, dateFrom, dateTo, page, perPage],
  );
  const catalogParams = useMemo(() => ({ q: '', status: 'active' as const, page: 1, perPage: 50 }), []);

  const salesQuery = useSalesList(params);
  const settingsQuery = useAppSettings();
  const cashRegisterQuery = useCurrentCashRegister(true);
  const productsQuery = useProducts(catalogParams, permissions.viewCatalog);
  const combosQuery = useCombos(catalogParams, permissions.viewCatalog);
  const actions = useSalesActions();

  const sales = salesQuery.data?.data ?? [];
  const meta = salesQuery.data?.meta ?? { currentPage: page, perPage, total: 0, lastPage: 1 };
  const pageTotal = sales.reduce((sum, sale) => sum + sale.totalBs, 0);
  const pendingOnPage = sales.filter((sale) => sale.status === 'pendiente').length;
  const canManageCash = user?.role === 'admin' || user?.role === 'owner';

  useEffect(() => { setPage(1); }, [debouncedSearch, status, dateFrom, dateTo]);

  const canDiscard = useCallback(
    (sale: Sale): boolean => permissions.discardSales && (user?.role !== 'assistant' || sale.sellerId === user.id),
    [permissions.discardSales, user?.id, user?.role],
  );

  const handleEdit = useCallback((sale: Sale): void => {
    setNotice(null);
    setEditingSale(sale);
  }, []);

  const handleConfirmation = async (): Promise<void> => {
    if (!confirmation) return;
    setNotice(null);
    try {
      if (confirmation.kind === 'discard') {
        await actions.discard.mutateAsync(confirmation.sale.id);
        setNotice({ kind: 'success', message: `Borrador ${confirmation.sale.code} descartado.` });
        if (editingSale?.id === confirmation.sale.id) setEditingSale(null);
      } else if (confirmation.kind === 'cancel') {
        await actions.cancel.mutateAsync(confirmation.sale.id);
        setNotice({ kind: 'success', message: `Venta ${confirmation.sale.code} anulada.` });
        if (editingSale?.id === confirmation.sale.id) setEditingSale(null);
      } else {
        await actions.closeRegister.mutateAsync({ countedCashBs: null, notes: null });
        setNotice({ kind: 'success', message: 'Caja cerrada correctamente.' });
      }
      setConfirmation(null);
    } catch (error) {
      const apiError = asApiError(error);
      setNotice({ kind: 'error', message: apiError?.message ?? 'No pudimos completar la operación.' });
      setConfirmation(null);
    }
  };

  const confirmationText = (() => {
    if (!confirmation) return { title: '', description: '', label: '' };
    if (confirmation.kind === 'discard') {
      return { title: `Descartar borrador ${confirmation.sale.code}`, description: 'El borrador quedará descartado. No afecta stock ni puntos.', label: 'Descartar' };
    }
    if (confirmation.kind === 'cancel') {
      return { title: `Anular venta ${confirmation.sale.code}`, description: 'Operación exclusiva de administrador: se devolverán las porciones y se revertirán los puntos.', label: 'Anular venta' };
    }
    return { title: 'Cerrar caja del día', description: 'Se cerrará la caja diaria compartida. Puedes volver a abrirla si se necesita continuar vendiendo.', label: 'Cerrar caja' };
  })();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pedidos y punto de venta"
        description="Registra ventas, cobra con QR/efectivo y comparte la caja diaria entre turnos"
        actions={<span className="pill pill-green">{meta.total} venta{meta.total === 1 ? '' : 's'} registrada{meta.total === 1 ? '' : 's'}</span>}
      />

      {notice && (
        <p className={`patuju-card p-4 text-sm ${notice.kind === 'success' ? 'text-[#4f8f1f]' : 'text-[#8c3535]'}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
          {notice.message}
        </p>
      )}

      {(productsQuery.list.isError || combosQuery.list.isError) && (
        <p className="patuju-card flex items-start gap-2 p-4 text-sm text-[#8c3535]" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          No pudimos cargar el catálogo activo. Las operaciones del POS estarán limitadas hasta que Toborochi responda.
        </p>
      )}

      <section className="patuju-card p-4 sm:p-5" aria-labelledby="cash-register-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="cash-register-title" className="text-base font-bold text-[#4D4D4D]">Caja diaria compartida</h2>
              <p className="mt-1 text-sm text-[#7a7a7a]">
                {cashRegisterQuery.data
                  ? `Abierta (${cashRegisterQuery.data.businessDate ?? 'hoy'}). Se cerrará automáticamente a las 23:59:59 si queda abierta.`
                  : 'No hay caja abierta. Se abrirá automáticamente al confirmar la primera venta del día.'}
              </p>
            </div>
          </div>
          {canManageCash && (
            <div className="flex flex-wrap gap-2">
              {!cashRegisterQuery.data && (
                <button type="button" className="btn-secondary" onClick={() => void actions.openRegister.mutateAsync().then(() => setNotice({ kind: 'success', message: 'Caja abierta.' })).catch((e) => setNotice({ kind: 'error', message: asApiError(e)?.message ?? 'No se pudo abrir la caja.' }))} disabled={actions.openRegister.isPending}>
                  Abrir caja
                </button>
              )}
              {cashRegisterQuery.data && (
                <button type="button" className="btn-secondary" onClick={() => setConfirmation({ kind: 'closeCash' })} disabled={actions.closeRegister.isPending}>
                  Cerrar caja
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      <PosBuilder
        products={productsQuery.list.data?.data ?? []}
        combos={combosQuery.list.data?.data ?? []}
        takeawayFeeBs={settingsQuery.settings.data?.takeawayFeeBs ?? '0.00'}
        editingSale={editingSale}
        onEditingChange={setEditingSale}
        autoOpenConfirmForSaleId={confirmSaleId}
        onAutoOpenConfirmHandled={() => setConfirmSaleId(null)}
      />

      <section aria-label="Resumen del historial" className="grid gap-4 sm:grid-cols-3">
        <div className="patuju-card flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[#4D4D4D]">{sales.length}</p>
            <p className="text-xs text-[#7a7a7a]">Ventas en esta página</p>
          </div>
        </div>
        <div className="patuju-card p-4">
          <p className="text-2xl font-bold text-[#4D4D4D]">{formatBs(pageTotal)}</p>
          <p className="text-xs text-[#7a7a7a]">Total en esta página</p>
        </div>
        <div className="patuju-card p-4">
          <p className="text-2xl font-bold text-[#4D4D4D]">{pendingOnPage}</p>
          <p className="text-xs text-[#7a7a7a]">Pendientes en esta página</p>
        </div>
      </section>

      <section className="patuju-card overflow-hidden" aria-labelledby="sales-history-title">
        <div className="p-5 sm:p-6">
          <h2 id="sales-history-title" className="text-base font-bold text-[#4D4D4D]">Historial de ventas</h2>
          <p className="mt-1 text-sm text-[#7a7a7a]">Búsqueda y filtros servidos por la API de Toborochi.</p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(200px,1.4fr)_minmax(180px,1fr)_minmax(160px,1fr)_minmax(160px,1fr)]">
            <Field label="Buscar" htmlFor="sales-search">
              <input id="sales-search" className="field-control" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Código, cliente, nick o CI" />
            </Field>
            <Field label="Estado" htmlFor="sales-status">
              <select id="sales-status" className="field-control" value={status} onChange={(event) => setStatus(event.target.value as SaleListStatus)}>
                {statusOptions.map((option) => (<option key={option.value} value={option.value}>{option.label}</option>))}
              </select>
            </Field>
            <Field label="Desde" htmlFor="sales-date-from">
              <input id="sales-date-from" className="field-control" type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
            </Field>
            <Field label="Hasta" htmlFor="sales-date-to">
              <input id="sales-date-to" className="field-control" type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
            </Field>
          </div>
        </div>

        {salesQuery.isPending && <LoadingSkeleton rows={5} />}

        {salesQuery.isError && (
          <div className="p-5 sm:p-6" role="alert">
            <EmptyState icon={AlertCircle} title="No pudimos cargar las ventas" description={asApiError(salesQuery.error)?.message ?? 'Verificá la conexión con Toborochi.'} />
          </div>
        )}

        {salesQuery.isSuccess && sales.length === 0 && (
          <div className="p-5 sm:p-6">
            <EmptyState icon={Search} title="Sin ventas para estos filtros" description="Probá con otro estado, rango de fechas o término de búsqueda." />
          </div>
        )}

        {salesQuery.isSuccess && sales.length > 0 && (
          <SalesHistoryTable
            sales={sales}
            canEdit={permissions.createSales}
            canConfirm={permissions.confirmSales}
            canDiscard={canDiscard}
            canCancel={permissions.cancelSales}
            onEdit={handleEdit}
            onConfirm={(sale) => { setNotice(null); setConfirmSaleId(sale.id); setEditingSale(sale); }}
            onDiscard={(sale) => setConfirmation({ kind: 'discard', sale })}
            onCancel={(sale) => setConfirmation({ kind: 'cancel', sale })}
            onReceipt={(sale) => setReceiptSale(sale)}
          />
        )}

        <Pagination
          meta={meta}
          perPage={perPage}
          onPageChange={setPage}
          onPerPageChange={(next) => { setPerPage(next); setPage(1); }}
        />
      </section>

      <ConfirmDialog
        open={confirmation !== null}
        title={confirmationText.title}
        description={confirmationText.description}
        confirmLabel={confirmationText.label}
        danger={confirmation?.kind !== 'closeCash'}
        onConfirm={() => void handleConfirmation()}
        onCancel={() => setConfirmation(null)}
      />

      <SaleReceiptDialog sale={receiptSale} onClose={() => setReceiptSale(null)} />
    </div>
  );
}
