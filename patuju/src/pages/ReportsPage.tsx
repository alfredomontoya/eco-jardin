import CustomersByZone from '@/components/dashboard/CustomersByZone';
import SalesChart from '@/components/dashboard/SalesChart';
import StatCard from '@/components/dashboard/StatCard';
import PageHeader from '@/components/ui/PageHeader';
import { dashboardStats, salesSeries } from '@/data/demo';
import { formatBs } from '@/lib/utils';

interface SellerRow {
  seller: string;
  total: number;
  transactions: number;
}

const sellers: SellerRow[] = [
  { seller: 'Ana María Rojas', total: 24800, transactions: 96 },
  { seller: 'Jorge Salazar', total: 17780, transactions: 74 },
];

export default function ReportsPage() {
  const max = Math.max(...sellers.map((seller) => seller.total));
  const periodTotal = salesSeries.reduce((sum, item) => sum + item.ventas, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes"
        description="Indicadores consolidados para seguimiento del club"
        actions={<span className="pill pill-neutral">Julio — Diciembre 2026</span>}
      />

      <section aria-label="Indicadores del periodo">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardStats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
        <SalesChart />
        <CustomersByZone />
      </div>

      <section className="patuju-card p-5 sm:p-6" aria-labelledby="sellers-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="sellers-title" className="text-base font-bold text-[#4D4D4D]">
              Ventas por vendedor
            </h2>
            <p className="mt-1 text-sm text-[#7a7a7a]">Consolidado del periodo seleccionado</p>
          </div>
          <div className="rounded-xl bg-[#f7f8f6] px-3 py-2">
            <p className="text-[11px] uppercase tracking-wide text-[#7a7a7a]">Total periodo</p>
            <p className="text-sm font-bold text-[#4D4D4D]">{formatBs(periodTotal)}</p>
          </div>
        </div>

        <ul className="mt-5 space-y-5">
          {sellers.map((seller) => (
            <li key={seller.seller}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-semibold text-[#4D4D4D]">{seller.seller}</p>
                <p className="text-sm font-bold text-[#4D4D4D]">{formatBs(seller.total)}</p>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#eeeeee]">
                <div
                  className="h-full rounded-full bg-[#67BC2A]"
                  style={{ width: `${(seller.total / max) * 100}%` }}
                  role="progressbar"
                  aria-valuenow={seller.total}
                  aria-valuemin={0}
                  aria-valuemax={max}
                  aria-label={`Ventas de ${seller.seller}`}
                />
              </div>
              <p className="mt-1 text-xs text-[#8a8a8a]">
                {seller.transactions} transacciones
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
