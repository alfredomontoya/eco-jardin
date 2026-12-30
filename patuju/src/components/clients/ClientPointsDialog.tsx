import Badge from '@/components/ui/Badge';
import { useClientPointMovements } from '@/hooks/usePoints';
import { formatNumber } from '@/lib/utils';
import type { Client, PointMovement } from '@/types';
import { AlertCircle, ChevronLeft, ChevronRight, Coins, History } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

type Props = {
  client: Client | null;
  onClose: () => void;
};

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-BO', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

function movementBadge(movement: PointMovement): 'green' | 'alert' | 'neutral' {
  if (movement.points > 0) return 'green';
  if (movement.points < 0) return 'alert';
  return 'neutral';
}

export default function ClientPointsDialog({ client, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const selectId = useId();
  const [page, setPage] = useState(1);
  const [campaign, setCampaign] = useState('all');
  const open = client !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    setPage(1);
    setCampaign('all');
  }, [client?.id]);

  const movements = useClientPointMovements(client?.id ?? null, page, open, campaign);
  const balance = movements.data?.meta.pointsBalance ?? client?.pointsBalance ?? 0;
  const campaignBalance = movements.data?.meta.campaignPointsBalance ?? balance;
  const meta = movements.data?.meta;

  const options = (meta?.campaigns ?? []).map((option) => {
    const value = option.status === 'all'
      ? 'all'
      : option.status === 'base'
        ? 'base'
        : String(option.id ?? '');
    const range = option.startsOn || option.endsOn
      ? ` (${option.startsOn ?? '—'} al ${option.endsOn ?? '—'})`
      : '';
    return { value, label: `${option.name}${range} · ${formatNumber(option.points)} pts` };
  });
  if (options.length === 0) options.push({ value: 'all', label: 'Todas las campañas' });
  if (!options.some((option) => option.value === campaign)) {
    options.push({ value: campaign, label: campaign === 'base' ? 'Regla base (sin campaña)' : 'Campaña anterior' });
  }

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose}>
      <form className="dialog-form p-5 sm:p-6" onSubmit={(event) => event.preventDefault()}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#67BC2A]">Puntos del socio</p>
            <h2 id={titleId} className="mt-1 text-lg font-bold text-[#4D4D4D]">
              {client?.fullName ?? ''}
            </h2>
            {client && <p className="mt-1 text-xs text-[#7a7a7a]">@{client.nick}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="rounded-xl bg-[#7AC143]/12 px-4 py-2 text-right">
              <p className="text-xs text-[#5b7e36]">Saldo acumulado</p>
              <p className="flex items-center justify-end gap-1 text-xl font-bold text-[#4f8f1f]">
                <Coins className="h-4 w-4" aria-hidden="true" />
                {formatNumber(balance)} pts
              </p>
            </div>
            {campaign !== 'all' && (
              <div className="rounded-xl bg-[#4D4D4D]/8 px-4 py-2 text-right">
                <p className="text-xs text-[#6f6f6f]">Puntos en esta campaña</p>
                <p className="text-xl font-bold text-[#4D4D4D]">{formatNumber(campaignBalance)} pts</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-3">
          <label className="text-xs font-semibold text-[#4D4D4D]" htmlFor={selectId}>
            Consultar campaña
          </label>
          <select
            id={selectId}
            className="field-control min-h-9 w-auto max-w-full text-xs"
            value={campaign}
            onChange={(event) => {
              setCampaign(event.target.value);
              setPage(1);
            }}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        <div className="dialog-scroll mt-5 pr-1">
          {movements.isPending ? (
            <p className="py-8 text-center text-sm text-[#7a7a7a]" aria-busy="true">
              Cargando historial de puntos...
            </p>
          ) : movements.isError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
              <p className="flex items-center gap-2 font-semibold">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                No pudimos cargar los movimientos
              </p>
              <button type="button" className="btn-secondary mt-3" onClick={() => void movements.refetch()}>
                Reintentar
              </button>
            </div>
          ) : movements.data?.data.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDDDDD] p-8 text-center">
              <History className="mx-auto h-6 w-6 text-[#8a8a8a]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-[#4D4D4D]">Sin movimientos de puntos</p>
              <p className="mt-1 text-xs text-[#7a7a7a]">
                No hay movimientos registrados para esta campaña o las compras aún no generaron puntos.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#DDDDDD] rounded-xl border border-[#DDDDDD] bg-white">
              {movements.data?.data.map((movement) => (
                <li key={movement.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={movementBadge(movement)}>{movement.movementLabel}</Badge>
                      {movement.reference && (
                        <span className="text-xs font-medium text-[#4D4D4D]">{movement.reference}</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#7a7a7a]">{formatDateTime(movement.happenedAt)}</p>
                    <p className="mt-0.5 text-[11px] text-[#5b7e36]">
                      {movement.pointsCampaignName ?? 'Regla base (sin campaña)'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={
                        movement.points < 0
                          ? 'text-sm font-bold text-[#8c3535]'
                          : 'text-sm font-bold text-[#4f8f1f]'
                      }
                    >
                      {movement.points > 0 ? '+' : ''}
                      {formatNumber(movement.points)} pts
                    </p>
                    <p className="text-xs text-[#7a7a7a]">
                      Saldo: {formatNumber(movement.balanceAfterPoints)} pts
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-5 flex shrink-0 flex-wrap items-center justify-between gap-3">
          {meta && meta.lastPage > 1 ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn-icon"
                aria-label="Página anterior"
                disabled={meta.currentPage <= 1 || movements.isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-xs text-[#7a7a7a]">
                Página {meta.currentPage} de {meta.lastPage}
              </span>
              <button
                type="button"
                className="btn-icon"
                aria-label="Página siguiente"
                disabled={meta.currentPage >= meta.lastPage || movements.isFetching}
                onClick={() => setPage((current) => current + 1)}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <span />
          )}
          <button type="button" className="btn-primary" onClick={() => dialogRef.current?.close()}>
            Cerrar
          </button>
        </div>
      </form>
    </dialog>
  );
}
