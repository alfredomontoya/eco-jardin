import Badge from '@/components/ui/Badge';
import type { DashboardSummary } from '@/types';
import { AlertTriangle, PackageX } from 'lucide-react';
import { Link } from 'react-router-dom';

type Props = {
  alerts: DashboardSummary['lowStock'];
};

export default function StockAlerts({ alerts }: Props) {
  return (
    <section className="patuju-card p-5 sm:p-6" aria-labelledby="stock-alerts-title">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4D4D4D]/8 text-[#4D4D4D]">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 id="stock-alerts-title" className="text-base font-bold text-[#4D4D4D]">
              Alertas de stock
            </h2>
            <p className="text-xs text-[#7a7a7a]">Insumos por debajo del mínimo</p>
          </div>
        </div>
        <Badge variant="alert">{alerts.length} alerta{alerts.length === 1 ? '' : 's'}</Badge>
      </div>

      {alerts.length === 0 ? (
        <p className="mt-4 rounded-xl bg-[#f7f8f6] p-4 text-sm text-[#6f6f6f]">
          Todos los insumos están por encima del umbral mínimo.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[#eeeeee]">
          {alerts.map((alert) => (
            <li key={alert.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3f3f3] text-[#6f6f6f]">
                <PackageX className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#4D4D4D]">{alert.name}</p>
                <p className="text-xs text-[#7a7a7a]">
                  {alert.isExhausted
                    ? 'Agotado — requiere compra urgente'
                    : `Mínimo: ${alert.minStockPortions} porciones`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-[#4D4D4D]">{alert.stockPortions}</p>
                <p className="text-[11px] text-[#8a8a8a]">porciones</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link
        to="/productos"
        className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#67BC2A] hover:text-[#4f8f1f]"
      >
        Ir a inventario →
      </Link>
    </section>
  );
}
