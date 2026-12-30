import PurchaseCreateForm from '@/components/inventory/PurchaseCreateForm';
import Badge from '@/components/ui/Badge';
import DataTable, { type DataTableColumn } from '@/components/ui/DataTable';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import { useAuth } from '@/context/AuthContext';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useInventoryMovements, usePurchases, useSupplyOptions } from '@/hooks/usePurchases';
import { asApiError } from '@/lib/api';
import { formatBs } from '@/lib/utils';
import type { InventoryMovement, Purchase } from '@/types';
import { AlertCircle, Boxes, PackagePlus } from 'lucide-react';
import { useMemo, useState } from 'react';

function formatDate(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('es-BO');
}

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' });
}

export default function InventoryPage() {
  const { permissions, user } = useAuth();
  const canManage = permissions.manageSupplies;
  const canViewCosts = user?.canViewInventoryCosts ?? false;

  const [q, setQ] = useState('');
  const [supplyId, setSupplyId] = useState<number | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [movementPage, setMovementPage] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);

  const debouncedQ = useDebouncedValue(q);
  const supplies = useSupplyOptions(canManage);
  const purchases = usePurchases(
    { q: debouncedQ.trim(), supplyId, dateFrom, dateTo, page, perPage },
    canManage,
  );
  const movements = useInventoryMovements(
    { q: debouncedQ.trim(), supplyId, page: movementPage, perPage: 10 },
    canManage,
  );

  const purchaseColumns = useMemo<DataTableColumn<Purchase>[]>(() => {
    const columns: DataTableColumn<Purchase>[] = [
      { key: 'date', header: 'Fecha', cell: (row) => formatDate(row.purchasedAt) },
      {
        key: 'supply',
        header: 'Insumo',
        cell: (row) => (
          <div>
            <p className="font-semibold text-[#4D4D4D]">{row.supplyName}</p>
            <p className="text-xs text-[#7a7a7a]">{row.reference ?? 'Sin referencia'}</p>
          </div>
        ),
      },
      { key: 'containers', header: 'Envases', cell: (row) => `${row.quantityContainers}` },
      {
        key: 'portions',
        header: 'Porciones ingresadas',
        cell: (row) => <span className="font-semibold text-[#4f8f1f]">+{row.portionsAdded ?? '—'}</span>,
      },
    ];

    if (canViewCosts) {
      columns.push(
        { key: 'unit', header: 'Costo unitario', cell: (row) => formatBs(row.unitCostBs ?? 0) },
        { key: 'total', header: 'Total', cell: (row) => <span className="font-semibold">{formatBs(row.totalCostBs ?? 0)}</span> },
      );
    }

    columns.push({ key: 'user', header: 'Registrado por', cell: (row) => row.userName ?? '—' });
    return columns;
  }, [canViewCosts]);

  const movementColumns = useMemo<DataTableColumn<InventoryMovement>[]>(
    () => [
      { key: 'date', header: 'Fecha / hora', cell: (row) => formatDateTime(row.happenedAt) },
      { key: 'supply', header: 'Insumo', cell: (row) => <span className="font-semibold">{row.supplyName}</span> },
      {
        key: 'type',
        header: 'Movimiento',
        cell: (row) => <Badge variant={row.isEntry ? 'green' : 'alert'}>{row.movementTypeLabel}</Badge>,
      },
      {
        key: 'qty',
        header: 'Porciones',
        cell: (row) => (
          <span className={row.quantityPortions >= 0 ? 'font-semibold text-[#4f8f1f]' : 'font-semibold text-[#c24141]'}>
            {row.quantityPortions > 0 ? '+' : ''}
            {row.quantityPortions}
          </span>
        ),
      },
      { key: 'balance', header: 'Saldo', cell: (row) => `${row.balanceAfterPortions}` },
      { key: 'ref', header: 'Referencia', cell: (row) => row.reference ?? '—' },
      { key: 'user', header: 'Usuario', cell: (row) => row.userName ?? '—' },
    ],
    [],
  );

  if (!canManage) {
    return (
      <div className="space-y-6">
        <PageHeader title="Inventario" description="Compras de envases e historial de movimientos (Kardex)" />
        <div className="patuju-card p-5 sm:p-6">
          <EmptyState
            icon={AlertCircle}
            title="Sin acceso a inventario"
            description="Este módulo está disponible para administrador y propietario."
          />
        </div>
      </div>
    );
  }

  const purchaseError = asApiError(purchases.list.error);
  const movementError = asApiError(movements.error);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventario"
        description="Compra envases, repone porciones y revisa el Kardex real de el servidor."
      />

      {notice && (
        <div className="rounded-xl border border-[#7AC143]/30 bg-[#7AC143]/10 p-3 text-sm text-[#3f6b1c]" role="status">
          {notice}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <PurchaseCreateForm
          canViewCosts={canViewCosts}
          onCreated={(message) => {
            setNotice(message);
            setPage(1);
            setMovementPage(1);
          }}
        />

        <section className="patuju-card p-5 sm:p-6" aria-labelledby="stock-actual-title">
          <div className="flex items-center gap-2">
            <Boxes className="h-5 w-5 text-[#5a9a2a]" aria-hidden="true" />
            <div>
              <h2 id="stock-actual-title" className="text-base font-bold text-[#4D4D4D]">Stock actual de insumos</h2>
              <p className="text-sm text-[#7a7a7a]">Saldo por porciones. Las ventas descuentan automáticamente al confirmar.</p>
            </div>
          </div>

          {supplies.isPending ? (
            <div className="mt-4"><LoadingSkeleton rows={4} /></div>
          ) : supplies.isError ? (
            <div className="mt-4">
              <EmptyState icon={AlertCircle} title="No pudimos cargar insumos" description={asApiError(supplies.error)?.message ?? 'Revisa la conexión con el servidor.'} />
            </div>
          ) : (supplies.data ?? []).length === 0 ? (
            <div className="mt-4">
              <EmptyState icon={PackagePlus} title="No hay insumos activos" description="Crea insumos en Productos > Insumos antes de registrar compras." />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#ececec]">
              {(supplies.data ?? []).map((supply) => {
                const low = supply.stockPortions <= supply.minStockPortions;
                return (
                  <li key={supply.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#4D4D4D]">{supply.name}</p>
                      <p className="text-xs text-[#7a7a7a]">Mínimo: {supply.minStockPortions} · Rend.: {supply.yieldPerContainer}/envase</p>
                    </div>
                    <Badge variant={low ? 'alert' : 'green'}>
                      {supply.stockPortions} porciones{low ? ' · bajo' : ''}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="patuju-card overflow-hidden" aria-label="Historial de compras">
        <div className="border-b border-[#ececec] p-5 sm:p-6">
          <h2 className="text-base font-bold text-[#4D4D4D]">Compras registradas</h2>
          <p className="mt-1 text-sm text-[#7a7a7a]">Cada compra incrementa stock y genera una entrada en el Kardex.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-4">
            <label className="field-group">
              <span className="field-label">Buscar</span>
              <input className="field-control" type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); setMovementPage(1); }} placeholder="Insumo o referencia" />
            </label>
            <label className="field-group">
              <span className="field-label">Insumo</span>
              <select className="field-control" value={supplyId} onChange={(e) => { setSupplyId(e.target.value === '' ? '' : Number(e.target.value)); setPage(1); setMovementPage(1); }}>
                <option value="">Todos</option>
                {(supplies.data ?? []).map((supply) => <option key={supply.id} value={supply.id}>{supply.name}</option>)}
              </select>
            </label>
            <label className="field-group">
              <span className="field-label">Desde</span>
              <input className="field-control" type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} />
            </label>
            <label className="field-group">
              <span className="field-label">Hasta</span>
              <input className="field-control" type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} />
            </label>
          </div>
        </div>

        {purchases.list.isPending ? (
          <LoadingSkeleton rows={5} />
        ) : purchases.list.isError ? (
          <div className="p-5"><EmptyState icon={AlertCircle} title="No pudimos cargar compras" description={purchaseError?.message ?? 'Revisa la conexión con el servidor.'} action={<button type="button" className="btn-secondary" onClick={() => void purchases.list.refetch()}>Reintentar</button>} /></div>
        ) : (
          <>
            <DataTable
              caption="Historial de compras"
              columns={purchaseColumns}
              rows={purchases.list.data?.data ?? []}
              rowKey={(row) => row.id}
              empty={<EmptyState title="Sin compras" description="Registra una compra para ver el historial y el ingreso al Kardex." />}
            />
            {purchases.list.data?.meta && (
              <Pagination meta={purchases.list.data.meta} perPage={perPage} onPageChange={setPage} onPerPageChange={(n) => { setPerPage(n); setPage(1); }} />
            )}
          </>
        )}
      </section>

      <section className="patuju-card overflow-hidden" aria-label="Kardex de inventario">
        <div className="border-b border-[#ececec] p-5 sm:p-6">
          <h2 className="text-base font-bold text-[#4D4D4D]">Kardex / movimientos de inventario</h2>
          <p className="mt-1 text-sm text-[#7a7a7a]">Entradas por compras y salidas por ventas confirmadas. El Kardex es de solo lectura.</p>
        </div>

        {movements.isPending ? (
          <LoadingSkeleton rows={5} />
        ) : movements.isError ? (
          <div className="p-5"><EmptyState icon={AlertCircle} title="No pudimos cargar el Kardex" description={movementError?.message ?? 'Revisa la conexión con el servidor.'} action={<button type="button" className="btn-secondary" onClick={() => void movements.refetch()}>Reintentar</button>} /></div>
        ) : (
          <>
            <DataTable
              caption="Kardex de inventario"
              columns={movementColumns}
              rows={movements.data?.data ?? []}
              rowKey={(row) => row.id}
              empty={<EmptyState title="Sin movimientos" description="Los movimientos aparecerán cuando registres compras o confirmes ventas." />}
            />
            {movements.data?.meta && (
              <Pagination meta={movements.data.meta} perPage={10} onPageChange={setMovementPage} onPerPageChange={() => {}} />
            )}
          </>
        )}
      </section>
    </div>
  );
}
