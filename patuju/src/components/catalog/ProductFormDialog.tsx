import Field from '@/components/ui/Field';
import { firstValidationError, type ValidationErrors } from '@/lib/api';
import { pointsMultiplierOptions, productCategoryOptions, slugify } from '@/lib/catalogOptions';
import type { PointsMultiplierValue, Product, ProductCategory, ProductInput, ProductVariantInput } from '@/types';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

type VariantDraft = ProductVariantInput & { key: string };

type Props = {
  open: boolean;
  product: Product | null;
  errors: ValidationErrors;
  submitting: boolean;
  canDeleteVariants: boolean;
  onClose: () => void;
  onSave: (input: ProductInput) => void;
};

function emptyForm(): ProductInput {
  return {
    name: '',
    slug: '',
    description: '',
    flavorColor: '',
    category: 'otro',
    priceBs: 0,
    pointsMultiplier: '1.00',
    maxFlavorsPerUnit: 1,
    visibleOnWeb: false,
    isPromo: false,
    isFeatured: false,
    active: true,
    variants: [],
  };
}

function formFromProduct(product: Product | null): ProductInput {
  if (!product) return emptyForm();

  return {
    name: product.name,
    slug: product.slug,
    description: product.description ?? '',
    flavorColor: product.flavorColor ?? '',
    category: product.category ?? 'otro',
    priceBs: product.priceBs,
    pointsMultiplier: product.pointsMultiplier.toFixed(2) as PointsMultiplierValue,
    maxFlavorsPerUnit:
      product.maxFlavorsPerUnit === 2 || product.maxFlavorsPerUnit === 3
        ? product.maxFlavorsPerUnit
        : 1,
    visibleOnWeb: product.visibleOnWeb,
    isPromo: product.isPromo,
    isFeatured: product.isFeatured,
    active: product.active,
    variants: product.variants,
  };
}

function draftsFromProduct(product: Product | null): VariantDraft[] {
  if (!product) return [];
  return product.variants.map((variant, index) => ({ ...variant, key: `existing-${index}` }));
}

export default function ProductFormDialog({
  open,
  product,
  errors,
  submitting,
  canDeleteVariants,
  onClose,
  onSave,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const baseId = useId();
  const nextKey = useRef(0);
  const [form, setForm] = useState<ProductInput>(() => formFromProduct(product));
  const [variants, setVariants] = useState<VariantDraft[]>(() => draftsFromProduct(product));
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setForm(formFromProduct(product));
    setVariants(draftsFromProduct(product));
    setSlugTouched(false);
  }, [open, product]);

  const setField = <K extends keyof ProductInput>(field: K, value: ProductInput[K]): void => {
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
    onSave({ ...form, variants });
  };

  const updateVariant = (key: string, changes: Partial<VariantDraft>): void => {
    setVariants((current) =>
      current.map((variant) => (variant.key === key ? { ...variant, ...changes } : variant)),
    );
  };

  const removeVariant = (variant: VariantDraft): void => {
    setVariants((current) => current.filter((item) => item.key !== variant.key));
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className="wide">
      <form onSubmit={handleSubmit} className="dialog-form p-5 sm:p-6">
        <h2 id={titleId} className="text-lg font-bold text-[#4D4D4D]">
          {product ? 'Editar producto' : 'Nuevo producto'}
        </h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">
          Sabores, publicación y puntos se guardan en el sistema.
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
            hint="Identificador único para catálogo y URL"
            required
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
              required
            />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Descripción" htmlFor={`${baseId}-description`} error={firstValidationError(errors, 'description')}>
              <textarea
                id={`${baseId}-description`}
                className="field-control min-h-24"
                value={form.description}
                onChange={(event) => setField('description', event.target.value)}
              />
            </Field>
          </div>

          <Field label="Categoría" htmlFor={`${baseId}-category`} required error={firstValidationError(errors, 'category')}>
            <select
              id={`${baseId}-category`}
              className="field-control"
              value={form.category}
              onChange={(event) => setField('category', event.target.value as ProductCategory)}
              required
            >
              {productCategoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Color del sabor"
            htmlFor={`${baseId}-flavor-color`}
            hint="Opcional. Identifica el sabor (ej. limón, chocolate)."
            error={firstValidationError(errors, 'flavor_color')}
          >
            <div className="flex items-center gap-2">
              <input
                id={`${baseId}-flavor-color`}
                className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-[#DDDDDD] bg-white p-1"
                type="color"
                value={/^#[0-9A-Fa-f]{6}$/.test(form.flavorColor) ? form.flavorColor : '#7AC143'}
                onChange={(event) => setField('flavorColor', event.target.value.toUpperCase())}
                aria-label="Elegir color del sabor"
              />
              <input
                className="field-control"
                value={form.flavorColor}
                onChange={(event) => setField('flavorColor', event.target.value.toUpperCase())}
                placeholder="#A3D977"
                maxLength={7}
                inputMode="text"
                autoComplete="off"
              />
              {form.flavorColor && (
                <button type="button" className="btn-secondary shrink-0" onClick={() => setField('flavorColor', '')}>
                  Quitar
                </button>
              )}
            </div>
          </Field>

          <Field label="Precio (Bs)" htmlFor={`${baseId}-price`} required error={firstValidationError(errors, 'price_bs')}>
            <input
              id={`${baseId}-price`}
              className="field-control"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.priceBs}
              onChange={(event) => setField('priceBs', Number(event.target.value))}
              required
            />
          </Field>

          <Field
            label="Puntos por Bs"
            htmlFor={`${baseId}-points`}
            required
            error={firstValidationError(errors, 'points_multiplier')}
          >
            <select
              id={`${baseId}-points`}
              className="field-control"
              value={form.pointsMultiplier}
              onChange={(event) =>
                setField('pointsMultiplier', event.target.value as PointsMultiplierValue)
              }
              required
            >
              {pointsMultiplierOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Sabores por unidad"
            htmlFor={`${baseId}-max-flavors`}
            hint="Cantidad máxima de sabores que se pueden combinar en una unidad"
            required
            error={firstValidationError(errors, 'max_flavors_per_unit')}
          >
            <select
              id={`${baseId}-max-flavors`}
              className="field-control"
              value={form.maxFlavorsPerUnit}
              onChange={(event) =>
                setField('maxFlavorsPerUnit', Number(event.target.value) as 1 | 2 | 3)
              }
              required
            >
              <option value={1}>1 sabor</option>
              <option value={2}>Hasta 2 sabores</option>
              <option value={3}>Hasta 3 sabores</option>
            </select>
          </Field>

          <div className="sm:col-span-2 grid gap-2 sm:grid-cols-2">
            {(
              [
                ['visibleOnWeb', 'visible_en_web', 'Visible en web'],
                ['isPromo', 'is_promo', 'Etiqueta promoción'],
                ['isFeatured', 'is_featured', 'Destacado'],
                ['active', 'is_active', 'Activo'],
              ] as const
            ).map(([field, requestField, label]) => (
              <label key={field} className="flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form[field]}
                  onChange={(event) => setField(field, event.target.checked)}
                  aria-invalid={firstValidationError(errors, requestField) ? true : undefined}
                />
                {label}
              </label>
            ))}
          </div>

          <fieldset className="sm:col-span-2 rounded-xl border border-[#DDDDDD] p-4">
            <legend className="px-1 text-sm font-semibold text-[#4D4D4D]">Sabores configurables</legend>
            {variants.length === 0 && (
              <p className="mb-3 text-xs text-[#7a7a7a]">Sin sabores registrados.</p>
            )}
            <div className="space-y-3">
              {variants.map((variant, index) => (
                <div key={variant.key} className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
                  <Field
                    label={`Sabor ${index + 1}`}
                    htmlFor={`${baseId}-variant-${variant.key}`}
                    error={firstValidationError(errors, `variants.${index}.name`)}
                  >
                    <input
                      id={`${baseId}-variant-${variant.key}`}
                      className="field-control"
                      value={variant.name}
                      onChange={(event) => updateVariant(variant.key, { name: event.target.value })}
                      maxLength={255}
                      required
                    />
                  </Field>
                  <label className="flex min-h-11 items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={variant.visibleOnWeb}
                      onChange={(event) => updateVariant(variant.key, { visibleOnWeb: event.target.checked })}
                    />
                    Web
                  </label>
                  <label className="flex min-h-11 items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={variant.active}
                      onChange={(event) => updateVariant(variant.key, { active: event.target.checked })}
                    />
                    Activo
                  </label>
                  <button
                    type="button"
                    className="btn-icon btn-icon-danger justify-self-start"
                    aria-label={`Quitar sabor ${index + 1}`}
                    disabled={variant.id !== undefined && !canDeleteVariants}
                    title={
                      variant.id !== undefined && !canDeleteVariants
                        ? 'Solo un administrador puede dar de baja sabores'
                        : 'Quitar sabor'
                    }
                    onClick={() => removeVariant(variant)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn-secondary mt-4"
              onClick={() => {
                nextKey.current += 1;
                setVariants((current) => [
                  ...current,
                  { key: `new-${nextKey.current}`, name: '', visibleOnWeb: false, active: true },
                ]);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Agregar sabor
            </button>
          </fieldset>
        </div>

        <div className="mt-6 flex shrink-0 flex-wrap justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => dialogRef.current?.close()} disabled={submitting}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Guardando…' : product ? 'Guardar cambios' : 'Crear producto'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
