import Field from '@/components/ui/Field';
import { firstValidationError, type ValidationErrors } from '@/lib/api';
import { slugify } from '@/lib/catalogOptions';
import type { Supply, SupplyInput } from '@/types';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

type Props = {
  open: boolean;
  supply: Supply | null;
  errors: ValidationErrors;
  submitting: boolean;
  onClose: () => void;
  onSave: (input: SupplyInput) => void;
};

function emptyForm(): SupplyInput {
  return {
    name: '',
    slug: '',
    description: '',
    yieldPerContainer: 1,
    minStockPortions: 0,
    active: true,
  };
}

function formFromSupply(supply: Supply | null): SupplyInput {
  if (!supply) return emptyForm();

  return {
    name: supply.name,
    slug: supply.slug,
    description: supply.description ?? '',
    yieldPerContainer: supply.yieldPerContainer,
    minStockPortions: supply.minStockPortions,
    active: supply.active,
  };
}

export default function SupplyFormDialog({
  open,
  supply,
  errors,
  submitting,
  onClose,
  onSave,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const baseId = useId();
  const [form, setForm] = useState<SupplyInput>(() => formFromSupply(supply));
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setForm(formFromSupply(supply));
    setSlugTouched(false);
  }, [open, supply]);

  const setField = <K extends keyof SupplyInput>(field: K, value: SupplyInput[K]): void => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleNameChange = (value: string): void => {
    setForm((current) => ({
      ...current,
      name: value,
      slug: slugTouched ? current.slug : slugify(value),
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSave(form);
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose}>
      <form onSubmit={handleSubmit} className="dialog-form p-5 sm:p-6">
        <h2 id={titleId} className="text-lg font-bold text-[#4D4D4D]">
          {supply ? 'Editar insumo' : 'Nuevo insumo'}
        </h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">
          El stock se actualiza al registrar compras de envases.
        </p>

        <div className="dialog-scroll mt-5 grid gap-4 pr-1 sm:grid-cols-2">
          <Field label="Nombre" htmlFor={`${baseId}-name`} required error={firstValidationError(errors, 'name')}>
            <input
              id={`${baseId}-name`}
              className="field-control"
              value={form.name}
              onChange={(event) => handleNameChange(event.target.value)}
              maxLength={255}
              autoFocus
              required
            />
          </Field>

          <Field
            label="Slug"
            htmlFor={`${baseId}-slug`}
            hint="Se genera desde el nombre si se deja vacío"
            error={firstValidationError(errors, 'slug')}
          >
            <input
              id={`${baseId}-slug`}
              className="field-control"
              value={form.slug}
              onChange={(event) => {
                setSlugTouched(true);
                setField('slug', slugify(event.target.value));
              }}
              maxLength={255}
            />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Descripción" htmlFor={`${baseId}-description`} error={firstValidationError(errors, 'description')}>
              <textarea
                id={`${baseId}-description`}
                className="field-control min-h-20"
                value={form.description}
                onChange={(event) => setField('description', event.target.value)}
              />
            </Field>
          </div>

          <Field
            label="Rendimiento por envase"
            htmlFor={`${baseId}-yield`}
            hint="Porciones o unidades que produce un envase cerrado"
            required
            error={firstValidationError(errors, 'yield_per_container')}
          >
            <input
              id={`${baseId}-yield`}
              className="field-control"
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={form.yieldPerContainer}
              onChange={(event) => setField('yieldPerContainer', Number(event.target.value))}
              required
            />
          </Field>

          <Field
            label="Mínimo de porciones"
            htmlFor={`${baseId}-min`}
            required
            error={firstValidationError(errors, 'min_stock_portions')}
          >
            <input
              id={`${baseId}-min`}
              className="field-control"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.minStockPortions}
              onChange={(event) => setField('minStockPortions', Number(event.target.value))}
              required
            />
          </Field>

          <label className="flex min-h-11 items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => setField('active', event.target.checked)}
              aria-invalid={firstValidationError(errors, 'is_active') ? true : undefined}
            />
            Insumo activo
          </label>
        </div>

        <div className="mt-6 flex shrink-0 flex-wrap justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => dialogRef.current?.close()} disabled={submitting}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Guardando…' : supply ? 'Guardar cambios' : 'Crear insumo'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
