import CustomersByZone from '@/components/dashboard/CustomersByZone';
import DashboardBanner from '@/components/dashboard/DashboardBanner';
import PromotionBanner from '@/components/dashboard/PromotionBanner';
import SalesChart from '@/components/dashboard/SalesChart';
import StatCard from '@/components/dashboard/StatCard';
import StockAlerts from '@/components/dashboard/StockAlerts';
import TopProducts from '@/components/dashboard/TopProducts';
import PageHeader from '@/components/ui/PageHeader';
import { dashboardStats } from '@/data/demo';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Resumen operativo del club nutricional · Diciembre 2026"
        actions={
          <>
            <span className="pill pill-neutral">Hoy, 18 de diciembre</span>
            <Link to="/reportes" className="btn-secondary">
              Ver reportes
            </Link>
          </>
        }
      />

      <DashboardBanner />

      <section aria-label="Indicadores principales">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardStats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
        <SalesChart />
        <TopProducts />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <CustomersByZone />
        <StockAlerts />
      </div>

      <PromotionBanner />
    </div>
  );
}
