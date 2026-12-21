import type { DashboardSummary } from '@/types';
import { formatBs } from '@/lib/utils';

type Props = {
  products: DashboardSummary['salesByProduct'];
};

export default function TopProducts({ products }: Props) {
  const max = Math.max(1, ...products.map((product) => product.totalBs));

  return (
    <section className="patuju-card p-5 sm:p-6" aria-labelledby="top-products-title">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="top-products-title" className="text-base font-bold text-[#4D4D4D]">
            Productos más vendidos
          </h2>
          <p className="mt-1 text-sm text-[#7a7a7a]">Ventas confirmadas del día</p>
        </div>
        <span className="pill pill-green">Top {Math.max(products.length, 0)}</span>
      </div>

      {products.length === 0 ? (
        <p className="mt-5 rounded-xl bg-[#f7f8f6] p-4 text-sm text-[#6f6f6f]">
          Aún no hay ventas confirmadas hoy.
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {products.map((product, index) => {
            const share = Math.round((product.totalBs / max) * 100);
            return (
              <li key={`${product.name}-${index}`} className="flex items-center gap-3">
                <span className="w-4 text-xs font-bold text-[#9a9a9a]">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-[#4D4D4D]">{product.name}</p>
                    <p className="shrink-0 text-sm font-bold text-[#4D4D4D]">{formatBs(product.totalBs)}</p>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eeeeee]">
                    <div
                      className="h-full rounded-full bg-[#7AC143]"
                      style={{ width: `${share}%` }}
                      role="progressbar"
                      aria-valuenow={share}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Participación de ${product.name}`}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-[#8a8a8a]">{product.quantity} unidad(es) vendida(s)</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
