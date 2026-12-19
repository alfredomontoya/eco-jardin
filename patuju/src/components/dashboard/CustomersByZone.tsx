import { customersByZone } from '@/data/demo';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

export default function CustomersByZone() {
  return (
    <section className="patuju-card p-5 sm:p-6" aria-labelledby="zones-title">
      <h2 id="zones-title" className="text-base font-bold text-[#4D4D4D]">
        Clientes por zona
      </h2>
      <p className="mt-1 text-sm text-[#7a7a7a]">Distribución de socios activos</p>

      <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row">
        <div
          className="h-[190px] w-full max-w-[210px] shrink-0"
          role="img"
          aria-label="Distribución de clientes: Santa Cruz 58%, Beni 27%, otros 15%"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={customersByZone}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={3}
                stroke="none"
              >
                {customersByZone.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #DDDDDD',
                  fontSize: 13,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="w-full space-y-2">
          {customersByZone.map((zone) => (
            <li key={zone.name} className="flex items-center gap-3 text-sm">
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: zone.color }}
                aria-hidden="true"
              />
              <span className="flex-1 text-[#6f6f6f]">{zone.name}</span>
              <span className="font-bold text-[#4D4D4D]">{zone.value}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
