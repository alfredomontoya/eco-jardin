import { asApiError, type ValidationErrors } from '@/lib/api';
import { usePurchases, useSupplyOptions } from '@/hooks/usePurchases';
import type { SupplyOption } from '@/lib/purchasesApi';
import { Boxes, PackagePlus } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatBs(value: number | null): string {
  if (value === null) return '—';
  return `Bs ${value.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

type Props = {
  canViewCosts: boolean;
  onCreated: (message: string) => void;
};

export default function PurchaseCreateForm({ canViewCosts, onCreated }: Props) {
  const supplies = useSupplyOptions();
  const { create } = usePurchases({ q: '', supplyId: '', dateFrom: '', dateTo: '', page: 1, perPage: 10 }, false);
  const [supplyId, setSupplyId] = useState<number | ''>('');
  const [quantityContainers, setQuantityContainers] = useState('1');
  const [unitCostBs, setUnitCostBs] = useState('');
  const [purchasedAt, setPurchasedAt] = useState(todayIso());
  const [reference, setReference] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});

  const selected = useMemo<SupplyOption | null>(
    () => supplies.data?.find((supply) => supply.id === supplyId) ?? null,
    [supplies.data, supplyId],
  );

  const qty = Number(quantityContainers);
  const unitCost = Number(unitCostBs);
  const portionsToAdd = selected && Number.isFinite(qty) && qty > 0 ? qty * selected.yieldPerContainer : null;
  const stockAfter = selected && portionsToAdd !== null ? selected.stockPortions + portionsToAdd : null;
  const totalCost = Number.isFinite(qty) && Number.isFinite(unitCost) && qty > 0 && unitCost > 0 ? qty * unitCost : null;

  const firstError = (field: string): string | undefined => errors[field]?.[0];

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setErrors({});

    if (supplyId === '') {
      setErrors({ supply_id: ['Selecciona un insumo.'] });
      return;
    }

    try {
      const purchase = await create.mutateAsync({
        supplyId,
        quantityContainers: Math.max(1, Math.trunc(qty || 0)),
        unitCostBs: unitCostBs.trim(),
        purchasedAt,
        reference,
      });

      setQuantityContainers('1');
      setUnitCostBs('');
      setReference('');
      onCreated(`Compra registrada: ${purchase.quantityContainers} envase(s) de ${purchase.supplyName}. Stock actualizado.`);
    } catch (error) {
      const apiError = asApiError(error);
      setErrors(apiError?.errors ?? {});
      if (!apiError?.errors) {
        setErrors({ form: [apiError?.message ?? 'No pudimos registrar la compra.'] });
      }
    }
  };

  return (
    <form className="patuju-card p-5 sm:p-6" onSubmit={(event) => void submit(event)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#4D4D4D]">Registrar compra de envases</h2>
          <p className="mt-1 text-sm text-[#7a7a7a]">Ingresá envases cerrados y el sistema sumará porciones al stock (Kardex).</p>
        </div>
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#5a9a2a]">
          <PackagePlus className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      {firstError('form') && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {firstError('form')}
        </p>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="field-group md:col-span-2">
          <span className="field-label">Insumo / envase</span>
          <select className="field-control" value={supplyId} onChange={(e) => setSupplyId(e.target.value === '' ? '' : Number(e.target.value))} required disabled={supplies.isPending || create.isPending}>
            <option value="">{supplies.isPending ? 'Cargando insumos…' : 'Selecciona un insumo'}</option>
            {(supplies.data ?? []).map((supply) => (
              <option key={supply.id} value={supply.id}>
                {supply.name} ({supply.yieldPerContainer} porciones/envase)
              </option>
            ))}
          </select>
          {firstError('supply_id') && <span className="field-error">{firstError('supply_id')}</span>}
        </label>

        <label className="field-group">
          <span className="field-label">Cantidad de envases</span>
          <input type="number" min={1} step={1} className="field-control" value={quantityContainers} onChange={(e) => setQuantityContainers(e.target.value)} required disabled={create.isPending} />
          {firstError('quantity_containers') && <span className="field-error">{firstError('quantity_containers')}</span>}
        </label>

        <label className="field-group">
          <span className="field-label">Costo unitario (Bs / envase)</span>
          <input type="number" min={0.01} step="0.01" className="field-control" value={unitCostBs} onChange={(e) => setUnitCostBs(e.target.value)} required disabled={create.isPending} placeholder="0.00" />
          {firstError('unit_cost_bs') && <span className="field-error">{firstError('unit_cost_bs')}</span>}
        </label>

        <label className="field-group">
          <span className="field-label">Fecha de compra</span>
          <input type="date" className="field-control" value={purchasedAt} max={todayIso()} onChange={(e) => setPurchasedAt(e.target.value)} required disabled={create.isPending} />
          {firstError('purchased_at') && <span className="field-error">{firstError('purchased_at')}</span>}
        </label>

        <label className="field-group">
          <span className="field-label">Referencia <span className="font-normal text-[#9a9a9a]">(opcional)</span></span>
          <input type="text" className="field-control" value={reference} onChange={(e) => setReference(e.target.value)} maxLength={255} disabled={create.isPending} placeholder="Factura / nota" />
          {firstError('reference') && <span className="field-error">{firstError('reference')}</span>}
        </label>
      </div>

      <div className="mt-5 rounded-xl bg-[#f7f8f6] p-4 text-sm text-[#4D4D4D]">
        <div className="flex items-center gap-2 font-semibold">
          <Boxes className="h-4 w-4 text-[#5a9a2a]" aria-hidden="true" />
          Impacto en inventario
        </div>
        {selected ? (
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            <div><dt className="text-xs text-[#7a7a7a]">Stock actual</dt><dd className="font-semibold">{selected.stockPortions} porciones</dd></div>
            <div><dt className="text-xs text-[#7a7a7a]">Rendimiento</dt><dd className="font-semibold">{selected.yieldPerContainer} porciones / envase</dd></div>
            <div><dt className="text-xs text-[#7a7a7a]">Porciones a ingresar</dt><dd className="font-semibold text-[#4f8f1f]">{portionsToAdd !== null ? `+${portionsToAdd}` : '—'}</dd></div>
            <div><dt className="text-xs text-[#7a7a7a]">Stock resultante</dt><dd className="font-semibold">{stockAfter !== null ? `${stockAfter} porciones` : '—'}</dd></div>
            {canViewCosts && <div className="sm:col-span-2"><dt className="text-xs text-[#7a7a7a]">Costo total</dt><dd className="font-semibold">{formatBs(totalCost)}</dd></div>}
          </dl>
        ) : (
          <p className="mt-2 text-[#7a7a7a]">Selecciona un insumo para ver el cálculo de porciones.</p>
        )}
      </div>

      <div className="mt-5 flex justify-end">
        <button type="submit" className="btn-primary" disabled={create.isPending || supplies.isPending}>
          {create.isPending ? 'Registrando…' : 'Registrar compra'}
        </button>
      </div>
    </form>
  );
}
