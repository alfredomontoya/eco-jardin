import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { salesSeries as demoSeries } from '@/data/demo';
import { formatBs } from '@/lib/utils';

type Point = { label: string; totalBs: number };

type Props = {
  data?: Point[];
  title?: string;
  subtitle?: string;
};

export default function SalesChart({ data, title = 'Evolución de ventas', subtitle = 'Últimos 6 meses · Club Nutricional' }: Props) {
  const series = data
    ? data.map((point) => ({ mes: point.label, ventas: point.totalBs }))
    : demoSeries;

  const total = series.reduce((sum, item) => sum + item.ventas, 0);

  return (
    <section className="patuju-card p-5 sm:p-6" aria-labelledby="sales-chart-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="sales-chart-title" className="text-base font-bold text-[#4D4D4D]">
            {title}
          </h2>
          <p className="mt-1 text-sm text-[#7a7a7a]">{subtitle}</p>
        </div>
        <div className="rounded-xl bg-[#7AC143]/10 px-3 py-2 text-right ring-1 ring-[#7AC143]/20">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4f8f1f]">
            {data ? 'Total del día' : 'Acumulado'}
          </p>
          <p className="text-sm font-bold text-[#4D4D4D]">{formatBs(total)}</p>
        </div>
      </div>

      <div className="mt-6 h-[260px] w-full" role="img" aria-label="Gráfico de ventas">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="patujuSales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7AC143" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#7AC143" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#DDDDDD" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="mes"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#7a7a7a', fontSize: 12 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#7a7a7a', fontSize: 12 }}
              tickFormatter={(value: number) => `${Math.round(value / 1000)}k`}
            />
            <Tooltip
              cursor={{ stroke: '#C7C7C7', strokeDasharray: '4 4' }}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #DDDDDD',
                boxShadow: '0 12px 30px -12px rgba(77,77,77,0.35)',
                fontSize: 13,
              }}
              labelStyle={{ color: '#4D4D4D', fontWeight: 700 }}
              itemStyle={{ color: '#67BC2A' }}
              formatter={(value) => [formatBs(Number(value ?? 0)), 'Ventas (Bs)']}
            />
            <Area
              type="monotone"
              dataKey="ventas"
              name="Ventas (Bs)"
              stroke="#67BC2A"
              strokeWidth={3}
              fill="url(#patujuSales)"
              activeDot={{ r: 5, fill: '#7AC143', stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
