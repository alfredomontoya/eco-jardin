import PromotionBanner from '@/components/dashboard/PromotionBanner';
import Badge from '@/components/ui/Badge';
import DataTable, { type DataTableColumn } from '@/components/ui/DataTable';
import Field from '@/components/ui/Field';
import PageHeader from '@/components/ui/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { usePointsCampaign } from '@/hooks/usePoints';
import { asApiError, type ValidationErrors } from '@/lib/api';
import { demoCombos } from '@/data/demo';
import { formatBs } from '@/lib/utils';
import { buildPromotionsTextFromCatalog, openWhatsApp } from '@/lib/whatsapp';
import type { Combo } from '@/types';
import { AlertCircle, Gift, MessageCircle, Power, RotateCcw, Trophy } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

const columns: DataTableColumn<Combo>[] = [
  { key: 'name', header: 'Combo', cell: (combo) => <span className="font-semibold">{combo.name}</span> },
  { key: 'components', header: 'Incluye', cell: (combo) => combo.components },
  { key: 'price', header: 'Precio', cell: (combo) => formatBs(combo.priceBs) },
  {
    key: 'points',
    header: 'Puntos',
    cell: (combo) => `${combo.pointsMultiplier} x Bs`,
  },
  {
    key: 'promo',
    header: 'Etiqueta',
    cell: (combo) => (
      <Badge variant={combo.isPromo ? 'green' : 'neutral'}>
        {combo.isPromo ? 'Promoción' : 'Combo'}
      </Badge>
    ),
  },
];

function todayInLaPaz(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/La_Paz',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function addDays(date: string, days: number): string {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function formatDate(value: string | null): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat('es-BO', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${value}T12:00:00Z`),
  );
}

type Notice = { kind: 'success' | 'error'; message: string };

export default function PromotionsPage() {
  const { permissions } = useAuth();
  const { campaign, activate, deactivate } = usePointsCampaign();
  const canManage = permissions.managePointsCampaign;
  const today = todayInLaPaz();

  const [name, setName] = useState('Promoción de puntos');
  const [startsOn, setStartsOn] = useState(today);
  const [endsOn, setEndsOn] = useState(() => addDays(today, 90));
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);

  const current = campaign.data;

  useEffect(() => {
    if (!current) return;
    setName(current.hasCampaign && current.name !== 'Regla base de puntos' ? current.name : 'Promoción de puntos');
    setStartsOn(current.startsOn ?? todayInLaPaz());
    setEndsOn(current.endsOn ?? addDays(todayInLaPaz(), 90));
  }, [current]);

  const active = current?.isGeneratingPoints ?? false;
  const busy = activate.isPending || deactivate.isPending || campaign.isPending;

  const handleActivate = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setNotice(null);
    setErrors({});

    try {
      const result = await activate.mutateAsync({ name, startsOn, endsOn });
      setNotice({
        kind: 'success',
        message: result.isGeneratingPoints
          ? 'Promoción de puntos iniciada. Las compras con cliente vuelven a acumular puntos.'
          : 'Campaña registrada, pero la vigencia aún no generará puntos hoy.',
      });
    } catch (error) {
      const apiError = asApiError(error);
      setErrors(apiError?.errors ?? {});
      setNotice({
        kind: 'error',
        message: apiError?.message ?? 'No pudimos iniciar la promoción de puntos.',
      });
    }
  };

  const handleDeactivate = async (): Promise<void> => {
    setNotice(null);
    setErrors({});

    try {
      await deactivate.mutateAsync();
      setNotice({
        kind: 'success',
        message: 'Promoción dada de baja. Las compras ya no generarán puntos; los saldos se conservan.',
      });
    } catch (error) {
      const apiError = asApiError(error);
      setErrors(apiError?.errors ?? {});
      setNotice({
        kind: 'error',
        message: apiError?.message ?? 'No pudimos dar de baja la promoción.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Promociones y campañas"
        description="Parámetros de puntos, rifas y combos promocionales"
        actions={
          <>
            {campaign.isPending ? (
              <Badge variant="neutral">Cargando...</Badge>
            ) : (
              <Badge variant={active ? 'green' : 'neutral'}>
                {active ? 'Puntos activos' : 'Puntos desactivados'}
              </Badge>
            )}
            <button
              type="button"
              className="btn-secondary"
              disabled={campaign.isPending}
              onClick={() => openWhatsApp(null, buildPromotionsTextFromCatalog(current, demoCombos))}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Compartir promociones
            </button>
          </>
        }
      />

      <PromotionBanner />

      {notice && (
        <div
          className={
            notice.kind === 'error'
              ? 'flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700'
              : 'flex items-center gap-2 rounded-xl border border-[#7AC143]/30 bg-[#7AC143]/10 p-3 text-sm text-[#3f6b1c]'
          }
          role={notice.kind === 'error' ? 'alert' : 'status'}
        >
          {notice.kind === 'error' && <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
          <span>{notice.message}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="patuju-card p-5 sm:p-6" aria-labelledby="campaign-title">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
              <Gift className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="campaign-title" className="text-base font-bold text-[#4D4D4D]">
                Promoción de puntos
              </h2>
              <p className="text-xs text-[#7a7a7a]">Vigencia y activación de acumulación por compra</p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[#4D4D4D]">{current?.name ?? 'Cargando...'}</p>
              <Badge variant={active ? 'green' : 'alert'}>{current?.statusLabel ?? '—'}</Badge>
            </div>
            <p className="mt-2 text-xs leading-5 text-[#6f6f6f]">
              {active
                ? 'Las compras confirmadas con cliente registrado acumulan puntos según el multiplicador de cada producto (1 Bs = 1 punto en productos base).'
                : 'La acumulación está dada de baja: las compras no generan puntos. Los saldos y el historial de los socios se conservan.'}
            </p>
            {current?.hasCampaign && (
              <p className="mt-2 text-xs text-[#7a7a7a]">
                Vigencia: {formatDate(current.startsOn)} al {formatDate(current.endsOn)}
              </p>
            )}
          </div>

          {canManage ? (
            <form className="mt-5 space-y-4" onSubmit={(event) => void handleActivate(event)}>
              <Field label="Nombre de la campaña" htmlFor="campaign-name" error={errors.name?.[0]} required>
                <input
                  id="campaign-name"
                  className="field-control"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={120}
                  required
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Fecha inicial" htmlFor="campaign-starts" error={errors.starts_on?.[0]} required>
                  <input
                    id="campaign-starts"
                    className="field-control"
                    type="date"
                    value={startsOn}
                    onChange={(event) => setStartsOn(event.target.value)}
                    required
                  />
                </Field>
                <Field label="Fecha final" htmlFor="campaign-ends" error={errors.ends_on?.[0]} required>
                  <input
                    id="campaign-ends"
                    className="field-control"
                    type="date"
                    value={endsOn}
                    min={startsOn}
                    onChange={(event) => setEndsOn(event.target.value)}
                    required
                  />
                </Field>
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="submit" className="btn-primary" disabled={busy}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {current?.hasCampaign ? 'Iniciar nueva promoción' : 'Iniciar promoción de puntos'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={busy || !active}
                  onClick={() => void handleDeactivate()}
                >
                  <Power className="h-4 w-4" aria-hidden="true" />
                  Dar de baja
                </button>
              </div>
              <p className="text-xs text-[#8a8a8a]">
                Iniciar o reiniciar reemplaza la campaña activa sin borrar saldos ni movimientos.
                En Clientes → Puntos podés filtrar el historial de cada socio por campaña anterior.
              </p>
            </form>
          ) : (
            <p className="mt-4 text-xs text-[#7a7a7a]">
              Solo un Administrador o el Propietario puede iniciar, reiniciar o dar de baja la promoción de puntos.
            </p>
          )}
        </section>

        <section className="patuju-card p-5 sm:p-6" aria-labelledby="raffle-title">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4D4D4D]/8 text-[#4D4D4D]">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="raffle-title" className="text-base font-bold text-[#4D4D4D]">
                Parámetros del sorteo
              </h2>
              <p className="text-xs text-[#7a7a7a]">Configuración de números de rifa</p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <Field label="Puntos por número de rifa" htmlFor="raffle-points" required>
              <input
                id="raffle-points"
                className="field-control"
                type="number"
                min={1}
                defaultValue={50}
                disabled
              />
            </Field>
            <Field label="Regla base de puntos" htmlFor="points-rule" hint="1 Bs de compra = 1 punto">
              <select id="points-rule" className="field-control" defaultValue="1" disabled>
                <option value="0">0 puntos por Bs</option>
                <option value="0.5">0,5 puntos por Bs</option>
                <option value="1">1 punto por Bs</option>
              </select>
            </Field>
            <p className="rounded-xl border border-dashed border-[#DDDDDD] p-3 text-xs text-[#8a8a8a]">
              Los canjes de números de rifa y productos por puntos se conectarán cuando se defina su
              parametrización en el servidor.
            </p>
          </div>
        </section>
      </div>

      <section className="patuju-card overflow-hidden" aria-labelledby="promo-combos-title">
        <div className="border-b border-[#DDDDDD] p-5 sm:p-6">
          <h2 id="promo-combos-title" className="text-base font-bold text-[#4D4D4D]">
            Combos y productos canjeables
          </h2>
          <p className="mt-1 text-sm text-[#7a7a7a]">
            Catálogo promocional disponible para puntos y venta normal
          </p>
        </div>
        <DataTable
          caption="Listado de combos promocionales"
          columns={columns}
          rows={demoCombos}
          rowKey={(row) => row.id}
        />
      </section>
    </div>
  );
}
