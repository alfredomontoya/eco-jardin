import PromotionBanner from '@/components/dashboard/PromotionBanner';
import Badge from '@/components/ui/Badge';
import DataTable, { type DataTableColumn } from '@/components/ui/DataTable';
import Field from '@/components/ui/Field';
import PageHeader from '@/components/ui/PageHeader';
import { demoCombos } from '@/data/demo';
import { formatBs } from '@/lib/utils';
import type { Combo } from '@/types';
import { Gift, Trophy } from 'lucide-react';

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

export default function PromotionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Promociones y campañas"
        description="Parámetros de puntos, rifas y combos promocionales"
        actions={<Badge variant="green">Campaña vigente</Badge>}
      />

      <PromotionBanner />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="patuju-card p-5 sm:p-6" aria-labelledby="campaign-title">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
              <Gift className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="campaign-title" className="text-base font-bold text-[#4D4D4D]">
                Campaña de incentivo
              </h2>
              <p className="text-xs text-[#7a7a7a]">Vigencia y configuración general</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="field-label">Fecha inicial</p>
              <p className="field-control flex items-center">01 de octubre de 2026</p>
            </div>
            <div>
              <p className="field-label">Fecha final</p>
              <p className="field-control flex items-center">31 de diciembre de 2026</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" disabled>
              Dar de baja
            </button>
            <button type="button" className="btn-primary" disabled>
              Reiniciar campaña
            </button>
          </div>
          <p className="mt-3 text-xs text-[#8a8a8a]">
            Estas acciones requieren permiso de Administrador y se conectarán con Toborochi.
          </p>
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
