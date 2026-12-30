import SalesChart from '@/components/dashboard/SalesChart';
import StatCard from '@/components/dashboard/StatCard';
import EmptyState from '@/components/ui/EmptyState';
import PageHeader from '@/components/ui/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useDashboardSummary } from '@/hooks/useSales';
import { asApiError } from '@/lib/api';
import { formatBs, formatNumber } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function ReportsPage() {
  const { permissions } = useAuth();
  const canView = permissions.viewGlobalReports;
  const today = todayIso();
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(today);
  const summary = useDashboardSummary({ dateFrom, dateTo }, canView);
  const data = summary.data;

  const rangeLabel = useMemo(() => {
    if (!data) return '';
    return data.dateFrom === data.dateTo ? data.dateFrom : `${data.dateFrom} a ${data.dateTo}`;
  }, [data]);

  if (!canView) {
    return (
      <div className="space-y-6">
        <PageHeader title="Reportes" description="Indicadores consolidados para seguimiento del club" />
        <div className="patuju-card p-5 sm:p-6">
          <EmptyState icon={AlertCircle} title="Sin acceso a reportes globales" description="Disponible solo para administrador y propietario." />
        </div>
      </div>
    );
  }

  const stats = data
    ? [
        { title: 'Ventas del periodo', value: formatBs(data.salesToday.totalBs), change: `${data.salesToday.transactions} transacción(es)`, icon: 'sales', hint: 'Confirmadas (todos los usuarios)' },
        { title: 'Transacciones', value: formatNumber(data.salesToday.transactions), change: data.salesToday.transactions > 0 ? 'Confirmadas' : 'Sin ventas', icon: 'orders', hint: 'Ventas confirmadas' },
        { title: 'Puntos generados', value: formatNumber(data.salesToday.pointsEarned), change: 'Acumulación', icon: 'income', hint: 'Puntos por ventas confirmadas' },
        { title: 'Alertas de stock', value: formatNumber(data.lowStock.length), change: data.lowStock.some((i) => i.isExhausted) ? 'Hay agotados' : 'Bajo mínimo', icon: 'clients', hint: 'Insumos activos en alerta (actual)' },
      ]
    : [];

  const maxSeller = Math.max(1, ...(data?.salesBySeller.map((seller) => seller.totalBs) ?? [0]));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes"
        description="Indicadores consolidados para seguimiento del club"
        actions={
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex items-center gap-2 text-sm text-[#6f6f6f]">
              <span className="font-medium">Desde</span>
              <input type="date" className="field-control !min-h-10 !w-auto" value={dateFrom} max={dateTo || today} onChange={(e) => setDateFrom(e.target.value)} />
            </label>
            <label className="flex items-center gap-2 text-sm text-[#6f6f6f]">
              <span className="font-medium">Hasta</span>
              <input type="date" className="field-control !min-h-10 !w-auto" value={dateTo} min={dateFrom} max={today} onChange={(e) => setDateTo(e.target.value)} />
            </label>
          </div>
        }
      />

      {summary.isError && (
        <div className="patuju-card p-5 sm:p-6" role="alert">
          <EmptyState icon={AlertCircle} title="No pudimos cargar los reportes" description={asApiError(summary.error)?.message ?? 'Verifica la conexión con el servidor.'} />
        </div>
      )}

      {summary.isPending && <div className="patuju-card p-5 sm:p-6 text-sm text-[#7a7a7a]">Cargando reporte...</div>}

      {data && (
        <>
          <section aria-label="Indicadores del periodo">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <StatCard key={stat.title} {...stat} />
              ))}
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
            <SalesChart
              data={data.salesByHour.map((point) => ({ label: point.label, totalBs: point.totalBs }))}
              title="Ventas por hora"
              subtitle={`Ventas confirmadas (${rangeLabel})`}
            />
            <section className="patuju-card p-5 sm:p-6" aria-labelledby="report-products-title">
              <h2 id="report-products-title" className="text-base font-bold text-[#4D4D4D]">Productos más vendidos</h2>
              <p className="mt-1 text-sm text-[#7a7a7a]">Por monto confirmado</p>
              {data.salesByProduct.length === 0 ? (
                <p className="mt-4 rounded-xl bg-[#f7f8f6] p-4 text-sm text-[#6f6f6f]">Sin ventas confirmadas en este periodo.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {data.salesByProduct.map((product, index) => (
                    <li key={`${product.name}-${index}`} className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="min-w-0 truncate text-[#4D4D4D]"><span className="mr-2 text-[#9a9a9a]">{index + 1}.</span>{product.name}</span>
                      <span className="shrink-0 font-semibold text-[#4D4D4D]">{formatBs(product.totalBs)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="patuju-card p-5 sm:p-6" aria-labelledby="sellers-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="sellers-title" className="text-base font-bold text-[#4D4D4D]">Ventas por vendedor</h2>
                <p className="mt-1 text-sm text-[#7a7a7a]">Consolidado del periodo seleccionado (todos los usuarios)</p>
              </div>
              <div className="rounded-xl bg-[#f7f8f6] px-3 py-2">
                <p className="text-[11px] uppercase tracking-wide text-[#7a7a7a]">Total periodo</p>
                <p className="text-sm font-bold text-[#4D4D4D]">{formatBs(data.salesToday.totalBs)}</p>
              </div>
            </div>

            {data.salesBySeller.length === 0 ? (
              <p className="mt-5 rounded-xl bg-[#f7f8f6] p-4 text-sm text-[#6f6f6f]">Sin ventas confirmadas en este periodo.</p>
            ) : (
              <ul className="mt-5 space-y-5">
                {data.salesBySeller.map((seller) => (
                  <li key={seller.sellerId}>
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm font-semibold text-[#4D4D4D]">{seller.sellerName}</p>
                      <p className="text-sm font-bold text-[#4D4D4D]">{formatBs(seller.totalBs)}</p>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#eeeeee]">
                      <div
                        className="h-full rounded-full bg-[#67BC2A]"
                        style={{ width: `${(seller.totalBs / maxSeller) * 100}%` }}
                        role="progressbar"
                        aria-valuenow={seller.totalBs}
                        aria-valuemin={0}
                        aria-valuemax={maxSeller}
                        aria-label={`Ventas de ${seller.sellerName}`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-[#8a8a8a]">{seller.transactions} transacciones</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
