import { formatDayLabel, OrderChips, TotalText } from '@/components/light-orders/LightOrderBits';
import { formatBs } from '@/lib/utils';
import type { LightOrderGroup } from '@/types';

type Props = {
  groups: LightOrderGroup[];
  days: string[];
  selectedKey: string | null;
  selectedDay: string | null;
  onSelect: (groupKey: string, day?: string) => void;
};

export default function LightConsumptionMatrix({ groups, days, selectedKey, selectedDay, onSelect }: Props) {
  // `meta.days` llega en orden descendente; mostramos los 7 días más recientes
  // de izquierda (más antiguo) a derecha (más reciente).
  const headerDays = days.length > 0 ? [...days.slice(0, 7)].reverse() : [''];

  return (
    <div className="light-matrix-region" role="region" aria-label="Matriz de consumo por cliente y día" tabIndex={0}>
      <table className="light-matrix">
        <caption className="visually-hidden">Consumo por cliente y día. Cada celda muestra el total y la cantidad de pedidos pendientes y pagados.</caption>
        <thead>
          <tr>
            <th scope="col" className="light-matrix-client-col">Cliente / Nombre</th>
            {headerDays.map((day) => (
              <th key={day} scope="col">{day ? formatDayLabel(day) : 'Día'}</th>
            ))}
            <th scope="col" className="light-matrix-summary-col">Resumen del rango</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => {
            const buckets = new Map(group.days.map((bucket) => [bucket.date, bucket]));
            const active = selectedKey === group.key;

            return (
              <tr key={group.key} className={active ? 'light-row-active' : undefined}>
                <th scope="row">
                  <button
                    type="button"
                    className="light-client-button"
                    onClick={() => onSelect(group.key)}
                    aria-label={`Ver pedidos de ${group.label}`}
                  >
                    <span className="light-client-name">{group.label}</span>
                    <span className="light-client-sub">
                      {group.kind === 'client' ? group.displayName : 'Pedido a nombre'}
                    </span>
                  </button>
                </th>
                {headerDays.map((day) => {
                  const bucket = day ? buckets.get(day) : undefined;
                  const cellActive = active && selectedDay === day && bucket !== undefined;
                  return (
                    <td key={day} data-label={day ? formatDayLabel(day) : 'Día'} className={cellActive ? 'light-cell-active' : undefined}>
                      {bucket ? (
                        <button
                          type="button"
                          className="light-cell-button"
                          onClick={() => onSelect(group.key, day)}
                          aria-label={`${group.label}, ${day}: ${formatBs(bucket.totalBs)}, ${bucket.pendingCount} pendientes y ${bucket.paidCount} pagados`}
                        >
                          <TotalText value={bucket.totalBs} />
                          <OrderChips totals={bucket} />
                        </button>
                      ) : (
                        <span className="light-cell-empty" aria-hidden="true">·</span>
                      )}
                    </td>
                  );
                })}
                <td data-label="Resumen del rango">
                  <button
                    type="button"
                    className="light-cell-button light-summary-button"
                    onClick={() => onSelect(group.key)}
                    aria-label={`Resumen de ${group.label}: ${formatBs(group.totals.totalBs)}, ${group.totals.pendingCount} pendientes y ${group.totals.paidCount} pagados`}
                  >
                    <TotalText value={group.totals.totalBs} />
                    <OrderChips totals={group.totals} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
