import PatujuImage from '@/components/ui/PatujuImage';
import { topProducts } from '@/data/demo';

export default function TopProducts() {
  return (
    <section className="patuju-card p-5 sm:p-6" aria-labelledby="top-products-title">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="top-products-title" className="text-base font-bold text-[#4D4D4D]">
            Productos más vendidos
          </h2>
          <p className="mt-1 text-sm text-[#7a7a7a]">Participación sobre el total</p>
        </div>
        <span className="pill pill-green">Top 3</span>
      </div>

      <ul className="mt-5 space-y-4">
        {topProducts.map((product, index) => (
          <li key={product.name} className="flex items-center gap-3">
            <span className="w-4 text-xs font-bold text-[#9a9a9a]">{index + 1}</span>
            <PatujuImage
              src={product.image}
              alt={product.name}
              className="h-11 w-11 shrink-0 rounded-xl"
              fallbackLabel="Producto"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-sm font-semibold text-[#4D4D4D]">{product.name}</p>
                <p className="shrink-0 text-sm font-bold text-[#4D4D4D]">{product.price}</p>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eeeeee]">
                <div
                  className="h-full rounded-full bg-[#7AC143]"
                  style={{ width: `${product.share}%` }}
                  role="progressbar"
                  aria-valuenow={product.share}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Participación de ${product.name}`}
                />
              </div>
              <p className="mt-1 text-[11px] text-[#8a8a8a]">{product.share}% de las ventas</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
