import { formatBs } from '@/lib/utils';
import type { LightOrder, LightOrderTotals } from '@/types';

/** Formatea fechas de calendario (YYYY-MM-DD) sin desplazamiento por zona horaria. */
export function formatDayLabel(day: string): string {
  const date = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  return new Intl.DateTimeFormat('es-BO', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  }).format(date);
}

export function shiftCalendarDate(day: string, deltaDays: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  date.setUTCDate(date.getUTCDate() + deltaDays);
  return date.toISOString().slice(0, 10);
}

const shortDayFormatter = new Intl.DateTimeFormat('es-BO', {
  day: '2-digit',
  month: 'short',
  timeZone: 'UTC',
});
const fullDayFormatter = new Intl.DateTimeFormat('es-BO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Etiqueta compacta de un rango YYYY-MM-DD sin desplazamientos de zona horaria. */
export function formatRangeLabel(from: string, to: string, today?: string): string {
  if (from === to) {
    return from === today ? 'Hoy' : fullDayFormatter.format(new Date(`${from}T12:00:00Z`)).replace(/\./g, '');
  }
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  const leftFormatter = sameYear ? shortDayFormatter : fullDayFormatter;
  const left = leftFormatter.format(new Date(`${from}T12:00:00Z`)).replace(/\./g, '');
  const right = fullDayFormatter.format(new Date(`${to}T12:00:00Z`)).replace(/\./g, '');
  return `${left} – ${right}`;
}

export function formatOrderTime(iso: string | null): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' });
}

export function orderItemsSummary(order: LightOrder): string {
  return order.items
    .map((item) => {
      const flavors = item.flavors.map((flavor) => flavor.variantName).filter(Boolean).join(' + ');
      return `${item.quantity}× ${item.nameSnapshot}${flavors ? ` (${flavors})` : ''}`;
    })
    .join(' · ');
}

export function OrderChips({ totals }: { totals: LightOrderTotals }) {
  return (
    <span className="light-chips">
      {totals.pendingCount > 0 && (
        <span className="pill pill-neutral" title={`${totals.pendingCount} pendiente(s)`}>
          {totals.pendingCount} pend
        </span>
      )}
      {totals.paidCount > 0 && (
        <span className="pill pill-green" title={`${totals.paidCount} pagado(s)`}>
          {totals.paidCount} pag
        </span>
      )}
    </span>
  );
}

export function TotalText({ value }: { value: number }) {
  return <span className="light-total">{formatBs(value)}</span>;
}
