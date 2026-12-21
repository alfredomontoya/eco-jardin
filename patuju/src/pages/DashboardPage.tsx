import DashboardBanner from '@/components/dashboard/DashboardBanner';
import SalesChart from '@/components/dashboard/SalesChart';
import StatCard from '@/components/dashboard/StatCard';
import StockAlerts from '@/components/dashboard/StockAlerts';
import TopProducts from '@/components/dashboard/TopProducts';
import EmptyState from '@/components/ui/EmptyState';
import PageHeader from '@/components/ui/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useDashboardSummary } from '@/hooks/useSales';
import { asApiError } from '@/lib/api';
import { formatBs, formatNumber } from '@/lib/utils';
import { AlertCircle, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';


function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function DashboardPage() {
  const { permissions } = useAuth();
  const canView = permissions.viewGlobalReports;
  const summary = useDashboardSummary({ date: todayIso() }, canView);

  const dateLabel = new Intl.DateTimeFormat('es-BO', { dateStyle: 'long' }).format(new Date());

  if (!canView) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard" description="Resumen operativo del club nutricional" />
        <div className="patuju-card p-5 sm:p-6">
          <EmptyState
            icon={AlertCircle}
            title="Sin acceso a reportes globales"
            description="Tu rol puede operar ventas y catálogo, pero el dashboard consolidado está disponible para administrador y propietario."
          />
        </div>
      </div>
    );
  }

  const data = summary.data;
  const stats = data
    ? [
        {
          title: 'Ventas del día',
          value: formatBs(data.salesToday.totalBs),
          change: `${data.salesToday.transactions} transacción(es)`,
          icon: 'sales',
          hint: 'Ventas confirmadas (todos los usuarios)',
        },
        {
          title: 'Transacciones',
          value: formatNumber(data.salesToday.transactions),
          change: data.salesToday.transactions > 0 ? 'Confirmadas hoy' : 'Sin ventas hoy',
          icon: 'orders',
          hint: 'Cantidad de ventas confirmadas',
        },
        {
          title: 'Puntos generados',
          value: formatNumber(data.salesToday.pointsEarned),
          change: 'Acumulación del día',
          icon: 'income',
          hint: 'Puntos por ventas confirmadas',
        },
        {
          title: 'Alertas de stock',
          value: formatNumber(data.lowStock.length),
          change: data.lowStock.some((item) => item.isExhausted) ? 'Hay insumos agotados' : 'Insumos bajo mínimo',
          icon: 'clients',
          hint: 'Insumos activos en nivel bajo o agotado',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Resumen operativo del club nutricional"
        actions={
          <>
            <span className="pill pill-neutral">Hoy, {dateLabel}</span>
            <Link to="/reportes" className="btn-secondary">
              Ver reportes
            </Link>
          </>
        }
      />

      <DashboardBanner />

      {summary.isError && (
        <div className="patuju-card p-5 sm:p-6" role="alert">
          <EmptyState
            icon={AlertCircle}
            title="No pudimos cargar el dashboard"
            description={asApiError(summary.error)?.message ?? 'Verifica la conexión con Toborochi.'}
          />
        </div>
      )}

      {summary.isPending && (
        <div className="patuju-card p-5 sm:p-6 text-sm text-[#7a7a7a]">Cargando resumen operativo...</div>
      )}

      {data && (
        <>
          <section aria-label="Indicadores principales">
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
              subtitle={`Ventas confirmadas del día (${data.date})`}
            />
            <TopProducts products={data.salesByProduct} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <section className="patuju-card p-5 sm:p-6" aria-labelledby="sales-by-seller-title">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="sales-by-seller-title" className="text-base font-bold text-[#4D4D4D]">Ventas por vendedor</h2>
                  <p className="text-xs text-[#7a7a7a]">Consolidado del día</p>
                </div>
              </div>

              {data.salesBySeller.length === 0 ? (
                <p className="mt-4 rounded-xl bg-[#f7f8f6] p-4 text-sm text-[#6f6f6f]">Sin ventas confirmadas hoy.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {data.salesBySeller.map((seller) => {
                    const max = Math.max(1, ...data.salesBySeller.map((row) => row.totalBs));
                    const width = Math.round((seller.totalBs / max) * 100);
                    return (
                      <li key={seller.sellerId}>
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                          <span className="font-medium text-[#4D4D4D]">{seller.sellerName}</span>
                          <span className="font-semibold text-[#4D4D4D]">{formatBs(seller.totalBs)}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#eeeeee]">
                          <div className="h-full rounded-full bg-[#7AC143]" style={{ width: `${width}%` }} />
                        </div>
                        <p className="mt-1 text-[11px] text-[#8a8a8a]">{seller.transactions} transacción(es)</p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <StockAlerts alerts={data.lowStock} />
          </div>
        </>
      )}
    </div>
  );
}
