import SalesOrderGrid from '@/components/sales/SalesOrderGrid';
import SaleReceiptDialog from '@/components/sales/SaleReceiptDialog';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import Field from '@/components/ui/Field';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import { useAuth } from '@/context/AuthContext';
import { useSalesActions, useSalesList } from '@/hooks/useSales';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { asApiError } from '@/lib/api';
import { formatBs } from '@/lib/utils';
import type { Sale } from '@/types';
import { AlertCircle, ClipboardList, Plus, Search } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

type Notice = { kind: 'success' | 'error'; message: string };

export default function OrdersPage() {
  const { user, permissions } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null);
  const [discardSaleTarget, setDiscardSaleTarget] = useState<Sale | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const debouncedSearch = useDebouncedValue(search);
  const params = useMemo(
    () => ({ q: debouncedSearch.trim(), status: 'pendiente' as const, dateFrom: '', dateTo: '', page, perPage }),
    [debouncedSearch, page, perPage],
  );

  const salesQuery = useSalesList(params);
  const actions = useSalesActions();

  const sales = salesQuery.data?.data ?? [];
  const meta = salesQuery.data?.meta ?? { currentPage: page, perPage, total: 0, lastPage: 1 };
  const pageTotal = sales.reduce((sum, sale) => sum + sale.totalBs, 0);

  const canDiscard = useCallback(
    (sale: Sale): boolean => permissions.discardSales && (user?.role !== 'assistant' || sale.sellerId === user.id),
    [permissions.discardSales, user?.id, user?.role],
  );

  const handleDiscard = async (): Promise<void> => {
    if (!discardSaleTarget) return;
    setNotice(null);
    try {
      await actions.discard.mutateAsync(discardSaleTarget.id);
      setNotice({ kind: 'success', message: `Pedido ${discardSaleTarget.code} descartado.` });
      setDiscardSaleTarget(null);
    } catch (error) {
      const apiError = asApiError(error);
      setNotice({ kind: 'error', message: apiError?.message ?? 'No pudimos descartar el pedido.' });
      setDiscardSaleTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pedidos"
        description="Pedidos pendientes por cobrar. Editalos para agregar productos o cobralos cuando el cliente pague."
        actions={permissions.createSales ? (
          <Link to="/pedidos/nuevo" className="btn-primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nuevo pedido
          </Link>
        ) : undefined}
      />

      {notice && (
        <p className={`patuju-card p-4 text-sm ${notice.kind === 'success' ? 'text-[#4f8f1f]' : 'text-[#8c3535]'}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
          {notice.message}
        </p>
      )}

      <section aria-label="Resumen de pedidos pendientes" className="grid gap-4 sm:grid-cols-3">
        <div className="patuju-card flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[#4D4D4D]">{meta.total}</p>
            <p className="text-xs text-[#7a7a7a]">Pedidos pendientes</p>
          </div>
        </div>
        <div className="patuju-card p-4">
          <p className="text-2xl font-bold text-[#4D4D4D]">{sales.length}</p>
          <p className="text-xs text-[#7a7a7a]">Visibles en esta página</p>
        </div>
        <div className="patuju-card p-4">
          <p className="text-2xl font-bold text-[#4D4D4D]">{formatBs(pageTotal)}</p>
          <p className="text-xs text-[#7a7a7a]">Total en esta página</p>
        </div>
      </section>

      <section className="space-y-4" aria-labelledby="pending-orders-title">
        <div className="patuju-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="pending-orders-title" className="text-base font-bold text-[#4D4D4D]">Pedidos en atención</h2>
              <p className="mt-1 text-sm text-[#7a7a7a]">Solo se muestran pedidos pendientes (no cobrados). Cuando se pagan o se cancelan, salen de esta lista.</p>
            </div>
            {meta.total > 0 && <span className="pill pill-yellow">{meta.total} pendiente{meta.total === 1 ? '' : 's'}</span>}
          </div>

          <div className="mt-5 max-w-md">
            <Field label="Buscar pedido" htmlFor="orders-search">
              <input
                id="orders-search"
                className="field-control"
                type="search"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                placeholder="Código, cliente, nick o CI"
              />
            </Field>
          </div>
        </div>

        {salesQuery.isPending && <div className="patuju-card overflow-hidden"><LoadingSkeleton rows={5} /></div>}

        {salesQuery.isError && (
          <div className="patuju-card p-5 sm:p-6" role="alert">
            <EmptyState icon={AlertCircle} title="No pudimos cargar los pedidos" description={asApiError(salesQuery.error)?.message ?? 'Verificá la conexión con el servidor.'} />
          </div>
        )}

        {salesQuery.isSuccess && sales.length === 0 && (
          <div className="patuju-card p-5 sm:p-6">
            <EmptyState
              icon={Search}
              title={search.trim() ? 'Sin pedidos pendientes para esa búsqueda' : 'No hay pedidos pendientes'}
              description={search.trim() ? 'Probá con otro código, nick o nombre.' : 'Creá un nuevo pedido para empezar a atender. Los pedidos cobrados o cancelados no aparecen aquí.'}
            />
          </div>
        )}

        {salesQuery.isSuccess && sales.length > 0 && (
          <SalesOrderGrid
            sales={sales}
            canEdit={permissions.createSales}
            canConfirm={permissions.confirmSales}
            canDiscard={canDiscard}
            canCancel={permissions.cancelSales}
            onEdit={(sale) => navigate(`/pedidos/${sale.id}/editar`)}
            onConfirm={(sale) => navigate(`/pedidos/${sale.id}/editar?cobrar=1`)}
            onDiscard={(sale) => setDiscardSaleTarget(sale)}
            onCancel={() => undefined}
            onReceipt={(sale) => setReceiptSale(sale)}
          />
        )}

        <div className="patuju-card overflow-hidden">
          <Pagination
            meta={meta}
            perPage={perPage}
            onPageChange={setPage}
            onPerPageChange={(next) => { setPerPage(next); setPage(1); }}
          />
        </div>
      </section>

      <ConfirmDialog
        open={discardSaleTarget !== null}
        title={discardSaleTarget ? `Descartar pedido ${discardSaleTarget.code}` : 'Descartar pedido'}
        description="El pedido quedará descartado y saldrá de la lista de pendientes. No afecta stock ni puntos."
        confirmLabel="Descartar"
        danger
        onConfirm={() => void handleDiscard()}
        onCancel={() => setDiscardSaleTarget(null)}
      />

      <SaleReceiptDialog sale={receiptSale} onClose={() => setReceiptSale(null)} />
    </div>
  );
}
