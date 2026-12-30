import { formatRangeLabel } from '@/components/light-orders/LightOrderBits';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

type Props = {
  today: string;
  dateFrom: string;
  dateTo: string;
  onRangeChange: (from: string, to: string) => void;
};

const WEEKDAYS = [
  { short: 'L', full: 'Lunes' },
  { short: 'M', full: 'Martes' },
  { short: 'M', full: 'Miércoles' },
  { short: 'J', full: 'Jueves' },
  { short: 'V', full: 'Viernes' },
  { short: 'S', full: 'Sábado' },
  { short: 'D', full: 'Domingo' },
];

const monthTitleFormatter = new Intl.DateTimeFormat('es-BO', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const fullDayFormatter = new Intl.DateTimeFormat('es-BO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function monthOf(day: string): string {
  return day.slice(0, 7);
}

function shiftMonth(month: string, delta: number): string {
  const [year, currentMonth] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, currentMonth - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function monthTitle(month: string): string {
  const [year, currentMonth] = month.split('-').map(Number);
  const text = monthTitleFormatter.format(new Date(Date.UTC(year, currentMonth - 1, 1)));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function monthWeeks(month: string): Array<Array<string | null>> {
  const [year, currentMonth] = month.split('-').map(Number);
  const firstWeekday = new Date(Date.UTC(year, currentMonth - 1, 1)).getUTCDay();
  const offset = (firstWeekday + 6) % 7;
  const totalDays = new Date(Date.UTC(year, currentMonth, 0)).getUTCDate();
  const cells: Array<string | null> = Array.from({ length: offset }, () => null);

  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(`${month}-${String(day).padStart(2, '0')}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: Array<Array<string | null>> = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }
  return weeks;
}

function fullDayLabel(day: string): string {
  return fullDayFormatter.format(new Date(`${day}T12:00:00Z`));
}

/**
 * Calendario único que permite elegir día inicial y día final del rango.
 * El primer clic fija ambos extremos en el día tocado; un segundo clic amplía el rango.
 */
export default function LightDateFilter({ today, dateFrom, dateTo, onRangeChange }: Props) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => monthOf(dateFrom));
  const [anchorDay, setAnchorDay] = useState<string | null>(null);
  const [hoverDay, setHoverDay] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const weeks = useMemo(() => monthWeeks(viewMonth), [viewMonth]);
  const currentMonth = monthOf(today);

  useEffect(() => {
    if (!open) return;

    const closeOnOutside = (event: PointerEvent): void => {
      if (containerRef.current?.contains(event.target as Node)) return;
      setOpen(false);
      setAnchorDay(null);
      setHoverDay(null);
    };
    const closeOnEscape = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      setAnchorDay(null);
      setHoverDay(null);
      triggerRef.current?.focus();
    };

    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const preview = anchorDay !== null && hoverDay !== null
    ? (hoverDay < anchorDay ? { from: hoverDay, to: anchorDay } : { from: anchorDay, to: hoverDay })
    : null;
  const activeFrom = preview?.from ?? dateFrom;
  const activeTo = preview?.to ?? dateTo;

  const chooseDay = (day: string): void => {
    if (day > today) return;
    if (anchorDay !== null) {
      const from = day < anchorDay ? day : anchorDay;
      const to = day < anchorDay ? anchorDay : day;
      onRangeChange(from, to);
      setAnchorDay(null);
      setHoverDay(null);
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    setAnchorDay(day);
    setHoverDay(null);
    onRangeChange(day, day);
  };

  const toggle = (): void => {
    if (open) {
      setOpen(false);
      setAnchorDay(null);
      setHoverDay(null);
      return;
    }
    setViewMonth(monthOf(dateFrom));
    setAnchorDay(null);
    setHoverDay(null);
    setOpen(true);
  };

  return (
    <div className="light-date-wrap" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        className={`light-toolbar-button light-date-trigger ${open ? 'light-toolbar-button-active' : ''}`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={`Filtrar por rango de fechas: ${formatRangeLabel(dateFrom, dateTo, today)}`}
        title="Seleccionar rango de fechas"
        onClick={toggle}
      >
        <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="light-date-label">{formatRangeLabel(dateFrom, dateTo, today)}</span>
      </button>

      {open && (
        <div id={panelId} className="light-calendar-panel" role="dialog" aria-label="Seleccionar rango de fechas" onMouseLeave={() => setHoverDay(null)}>
          <div className="light-calendar-head">
            <button
              type="button"
              className="btn-icon light-cal-nav"
              aria-label="Mes anterior"
              onClick={() => setViewMonth((month) => shiftMonth(month, -1))}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <strong className="text-sm font-bold text-[#4D4D4D]" aria-live="polite">{monthTitle(viewMonth)}</strong>
            <button
              type="button"
              className="btn-icon light-cal-nav"
              aria-label="Mes siguiente"
              disabled={viewMonth >= currentMonth}
              onClick={() => setViewMonth((month) => shiftMonth(month, 1))}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="light-calendar-hint" role="status">
            {anchorDay !== null ? 'Ahora elegí el día final del rango' : 'Tocá un día para iniciar el rango'}
          </p>

          <div className="light-calendar-grid" role="grid" aria-label={monthTitle(viewMonth)}>
            <div className="light-calendar-week" role="row">
              {WEEKDAYS.map((weekday) => (
                <span key={weekday.full} className="light-cal-weekday" role="columnheader" aria-label={weekday.full} title={weekday.full}>
                  {weekday.short}
                </span>
              ))}
            </div>
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="light-calendar-week" role="row">
                {week.map((day, dayIndex) => {
                  if (day === null) {
                    return <span key={`empty-${weekIndex}-${dayIndex}`} className="light-cal-cell" role="gridcell" />;
                  }
                  const disabled = day > today;
                  const isEdge = day === activeFrom || day === activeTo;
                  const inRange = activeFrom !== activeTo && activeFrom < day && day < activeTo;
                  const className = [
                    'light-cal-day',
                    isEdge ? 'light-cal-day-edge' : '',
                    inRange ? 'light-cal-day-range' : '',
                    day === today ? 'light-cal-day-today' : '',
                    preview !== null ? 'light-cal-day-preview' : '',
                  ].filter(Boolean).join(' ');

                  return (
                    <span key={day} className="light-cal-cell" role="gridcell">
                      <button
                        type="button"
                        className={className}
                        disabled={disabled}
                        aria-label={fullDayLabel(day)}
                        aria-pressed={day === dateFrom || day === dateTo}
                        aria-current={day === today ? 'date' : undefined}
                        onMouseEnter={() => { if (anchorDay !== null) setHoverDay(day); }}
                        onFocus={() => { if (anchorDay !== null) setHoverDay(day); }}
                        onClick={() => chooseDay(day)}
                      >
                        {Number(day.slice(8, 10))}
                      </button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
