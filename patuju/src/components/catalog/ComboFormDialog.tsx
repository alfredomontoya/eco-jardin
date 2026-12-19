import Field from '@/components/ui/Field';
import { firstValidationError, type ValidationErrors } from '@/lib/api';
import { pointsMultiplierOptions, slugify } from '@/lib/catalogOptions';
import type {
  Combo,
  ComboInput,
  ComboItemInput,
  PointsMultiplierValue,
  Product,
} from '@/types';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

type OptionDraft = ComboItemInput['options'][number] & { key: string };
type ItemDraft = Omit<ComboItemInput, 'options'> & { key: string; options: OptionDraft[] };

type Props = {
  open: boolean;
  combo: Combo | null;
  products: Product[];
  errors: ValidationErrors;
  submitting: boolean;
  onClose: () => void;
  onSave: (input: ComboInput) => void;
};

function emptyForm(): ComboInput {
  return {
    name: '',
    slug: '',
    description: '',
    priceBs: 0,
    pointsMultiplier: '1.00',
    visibleOnWeb: false,
    isPromo: true,
    isFeatured: false,
    active: true,
    items: [],
  };
}

function formFromCombo(combo: Combo | null): ComboInput {
  if (!combo) return emptyForm();

  return {
    name: combo.name,
    slug: combo.slug,
    description: combo.description ?? '',
    priceBs: combo.priceBs,
    pointsMultiplier: combo.pointsMultiplier.toFixed(2) as PointsMultiplierValue,
    visibleOnWeb: combo.visibleOnWeb,
    isPromo: combo.isPromo,
    isFeatured: combo.isFeatured,
    active: combo.active,
    items: combo.items.map((item) => ({
      label: item.label,
      quantity: item.quantity,
      sortOrder: item.sortOrder,
      options: item.options.map((option) => ({
        productId: option.productId,
        productVariantId: option.productVariantId,
      })),
    })),
  };
}

function itemDraftsFromCombo(combo: Combo | null): ItemDraft[] {
  if (!combo) return [];
  return combo.items.map((item, itemIndex) => ({
    key: `existing-${itemIndex}`,
    label: item.label,
    quantity: item.quantity,
    sortOrder: item.sortOrder,
    options: item.options.map((option, optionIndex) => ({
      key: `existing-${itemIndex}-${optionIndex}`,
      productId: option.productId,
      productVariantId: option.productVariantId,
    })),
  }));
}

export default function ComboFormDialog({
  open,
  combo,
  products,
  errors,
  submitting,
  onClose,
  onSave,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const baseId = useId();
  const nextKey = useRef(0);
  const [form, setForm] = useState<ComboInput>(() => formFromCombo(combo));
  const [items, setItems] = useState<ItemDraft[]>(() => itemDraftsFromCombo(combo));
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setForm(formFromCombo(combo));
    setItems(itemDraftsFromCombo(combo));
    setSlugTouched(false);
  }, [open, combo]);

  const setField = <K extends keyof ComboInput>(field: K, value: ComboInput[K]): void => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleNameChange = (value: string): void => {
    setForm((current) => ({
      ...current,
      name: value,
      slug: slugTouched ? current.slug : slugify(value),
    }));
  };

  const updateItem = (key: string, changes: Partial<ItemDraft>): void => {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, ...changes } : item)),
    );
  };

  const updateOption = (
    itemKey: string,
    optionKey: string,
    changes: Partial<OptionDraft>,
  ): void => {
    setItems((current) =>
      current.map((item) =>
        item.key === itemKey
          ? {
              ...item,
              options: item.options.map((option) =>
                option.key === optionKey ? { ...option, ...changes } : option,
              ),
            }
          : item,
      ),
    );
  };

  const addItem = (): void => {
    const product = products[0];
    if (!product) return;

    nextKey.current += 1;
    setItems((current) => [
      ...current,
      {
        key: `new-item-${nextKey.current}`,
        label: product.name,
        quantity: 1,
        sortOrder: current.length,
        options: [
          {
            key: `new-option-${nextKey.current}`,
            productId: product.id,
            productVariantId: null,
          },
        ],
      },
    ]);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSave({ ...form, items });
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className="wide">
      <form onSubmit={handleSubmit} className="dialog-form p-5 sm:p-6">
        <h2 id={titleId} className="text-lg font-bold text-[#4D4D4D]">
          {combo ? 'Editar combo' : 'Nuevo combo'}
        </h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">
          Cada ítem admite uno o más productos/sabores a elección.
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

          <Field label="Slug" htmlFor={`${baseId}-slug`} required error={firstValidationError(errors, 'slug')}>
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
                className="field-control min-h-20"
                value={form.description}
                onChange={(event) => setField('description', event.target.value)}
              />
            </Field>
          </div>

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
            <legend className="px-1 text-sm font-semibold text-[#4D4D4D]">Ítems del combo</legend>
            {items.length === 0 && (
              <p className="mb-3 text-xs text-[#7a7a7a]">Agregá al menos un producto al combo.</p>
            )}
            <div className="space-y-4">
              {items.map((item, itemIndex) => (
                <div key={item.key} className="rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-3">
                  <div className="grid gap-2 sm:grid-cols-[1fr_5rem_auto] sm:items-end">
                    <Field
                      label={`Etiqueta ${itemIndex + 1}`}
                      htmlFor={`${baseId}-item-${item.key}-label`}
                      error={firstValidationError(errors, `items.${itemIndex}.label`)}
                    >
                      <input
                        id={`${baseId}-item-${item.key}-label`}
                        className="field-control"
                        value={item.label}
                        onChange={(event) => updateItem(item.key, { label: event.target.value })}
                        maxLength={255}
                        required
                      />
                    </Field>
                    <Field label="Cant." htmlFor={`${baseId}-item-${item.key}-qty`}>
                      <input
                        id={`${baseId}-item-${item.key}-qty`}
                        className="field-control"
                        type="number"
                        min="1"
                        max="100"
                        value={item.quantity}
                        onChange={(event) => updateItem(item.key, { quantity: Number(event.target.value) })}
                        required
                      />
                    </Field>
                    <button
                      type="button"
                      className="btn-icon btn-icon-danger justify-self-start"
                      aria-label={`Quitar ítem ${itemIndex + 1}`}
                      onClick={() => setItems((current) => current.filter((entry) => entry.key !== item.key))}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="mt-3 text-xs font-semibold text-[#6f6f6f]">Opciones</p>
                  <div className="mt-2 space-y-2">
                    {item.options.map((option, optionIndex) => {
                      const product = products.find((entry) => entry.id === option.productId);
                      return (
                        <div key={option.key} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                          <Field
                            label={`Producto ${optionIndex + 1}`}
                            htmlFor={`${baseId}-option-${option.key}-product`}
                            error={firstValidationError(
                              errors,
                              `items.${itemIndex}.options.${optionIndex}.product_id`,
                            )}
                          >
                            <select
                              id={`${baseId}-option-${option.key}-product`}
                              className="field-control"
                              value={option.productId}
                              onChange={(event) => {
                                const productId = Number(event.target.value);
                                updateOption(item.key, option.key, { productId, productVariantId: null });
                              }}
                              required
                            >
                              <option value={0}>Seleccioná un producto</option>
                              {products.map((entry) => (
                                <option key={entry.id} value={entry.id}>
                                  {entry.name}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <Field
                            label="Sabor"
                            htmlFor={`${baseId}-option-${option.key}-variant`}
                            error={firstValidationError(
                              errors,
                              `items.${itemIndex}.options.${optionIndex}.product_variant_id`,
                            )}
                          >
                            <select
                              id={`${baseId}-option-${option.key}-variant`}
                              className="field-control"
                              value={option.productVariantId ?? ''}
                              onChange={(event) =>
                                updateOption(item.key, option.key, {
                                  productVariantId: event.target.value === '' ? null : Number(event.target.value),
                                })
                              }
                            >
                              <option value="">Sin sabor específico</option>
                              {(product?.variants ?? []).map((variant) => (
                                <option key={variant.id} value={variant.id}>
                                  {variant.name}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <button
                            type="button"
                            className="btn-icon btn-icon-danger justify-self-start"
                            aria-label={`Quitar opción ${optionIndex + 1}`}
                            disabled={item.options.length === 1}
                            onClick={() =>
                              updateItem(item.key, {
                                options: item.options.filter((entry) => entry.key !== option.key),
                              })
                            }
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    className="btn-secondary mt-3"
                    onClick={() => {
                      nextKey.current += 1;
                      const firstOption = item.options[0];
                      updateItem(item.key, {
                        options: [
                          ...item.options,
                          {
                            key: `new-option-${nextKey.current}`,
                            productId: firstOption?.productId ?? products[0]?.id ?? 0,
                            productVariantId: null,
                          },
                        ],
                      });
                    }}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Agregar opción
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn-secondary mt-4"
              disabled={products.length === 0}
              onClick={addItem}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Agregar ítem
            </button>
            {products.length === 0 && (
              <p className="mt-2 text-xs text-[#7a7a7a]">Registrá productos antes de armar combos.</p>
            )}
          </fieldset>
        </div>

        <div className="mt-6 flex shrink-0 flex-wrap justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => dialogRef.current?.close()} disabled={submitting}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Guardando…' : combo ? 'Guardar cambios' : 'Crear combo'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
