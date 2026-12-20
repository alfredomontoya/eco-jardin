import Field from '@/components/ui/Field';
import { formatBs } from '@/lib/utils';
import type { Combo, Product } from '@/types';
import { Plus } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

export type NewSaleItem =
  | {
      type: 'producto';
      productId: number;
      variantIds: number[];
      quantity: number;
      name: string;
      unitPriceBs: number;
    }
  | {
      type: 'combo';
      comboId: number;
      optionIds: number[];
      quantity: number;
      name: string;
      unitPriceBs: number;
    };

type Props = {
  open: boolean;
  initialType: 'producto' | 'combo';
  products: Product[];
  combos: Combo[];
  initialProductId?: number | null;
  initialComboId?: number | null;
  onClose: () => void;
  onAdd: (item: NewSaleItem) => void;
};

export default function SaleItemDialog({
  open,
  initialType,
  products,
  combos,
  initialProductId = null,
  initialComboId = null,
  onClose,
  onAdd,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [type, setType] = useState<'producto' | 'combo'>(initialType);
  const [productId, setProductId] = useState(0);
  const [comboId, setComboId] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [variantIds, setVariantIds] = useState<number[]>([]);
  const [optionByItem, setOptionByItem] = useState<Record<number, number>>({});

  const activeProducts = products.filter((product) => product.active && !product.deletedAt);
  const activeCombos = combos.filter((combo) => combo.active && !combo.deletedAt);
  const selectedProduct = activeProducts.find((product) => product.id === productId) ?? null;
  const selectedCombo = activeCombos.find((combo) => combo.id === comboId) ?? null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setType(initialType);
      setProductId(initialProductId ?? activeProducts[0]?.id ?? 0);
      setComboId(initialComboId ?? activeCombos[0]?.id ?? 0);
      setQuantity(1);
      setVariantIds([]);
      setOptionByItem({});
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
    // La selección inicial se decide solo al abrir el diálogo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialType, initialProductId, initialComboId]);

  useEffect(() => {
    if (!selectedProduct) return;
    const allowed = new Set(selectedProduct.variants.map((variant) => variant.id));

    setVariantIds((current) =>
      current
        .filter((id) => allowed.has(id))
        .slice(0, Math.max(1, selectedProduct.maxFlavorsPerUnit)),
    );
  }, [selectedProduct]);

  useEffect(() => {
    if (!selectedCombo) return;

    setOptionByItem(
      Object.fromEntries(
        selectedCombo.items
          .filter((item) => item.options.length > 0)
          .map((item) => [item.id, item.options[0].id]),
      ),
    );
  }, [selectedCombo]);

  const toggleVariant = (id: number): void => {
    setVariantIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      const max = selectedProduct?.maxFlavorsPerUnit ?? 1;
      if (max < 2 || current.length >= max) return current;
      return [...current, id];
    });
  };

  const flavorsMissing =
    selectedProduct !== null && selectedProduct.maxFlavorsPerUnit > 1 && variantIds.length === 0;
  const optionsMissing =
    selectedCombo !== null &&
    selectedCombo.items.some((item) => optionByItem[item.id] === undefined);

  const canSubmit =
    type === 'producto'
      ? selectedProduct !== null && !flavorsMissing
      : selectedCombo !== null && !optionsMissing;

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (type === 'producto' && selectedProduct) {
      onAdd({
        type: 'producto',
        productId: selectedProduct.id,
        variantIds,
        quantity,
        name: selectedProduct.name,
        unitPriceBs: selectedProduct.priceBs,
      });
    } else if (type === 'combo' && selectedCombo) {
      const optionIds = selectedCombo.items
        .map((item) => optionByItem[item.id])
        .filter((id): id is number => id !== undefined);

      onAdd({
        type: 'combo',
        comboId: selectedCombo.id,
        optionIds,
        quantity,
        name: selectedCombo.name,
        unitPriceBs: selectedCombo.priceBs,
      });
    }

    dialogRef.current?.close();
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className="wide">
      <form className="dialog-form p-5 sm:p-6" onSubmit={handleSubmit}>
        <h2 id={titleId} className="text-lg font-bold text-[#4D4D4D]">
          Agregar a la venta
        </h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">
          Sabores y opciones se envían a Toborochi para calcular consumo y puntos.
        </p>

        <div className="dialog-scroll mt-5 grid gap-4 pr-1 sm:grid-cols-2">
          <div className="flex flex-wrap gap-2 sm:col-span-2" role="group" aria-label="Tipo de ítem">
            <button
              type="button"
              className={`filter-toggle ${type === 'producto' ? 'filter-toggle-active' : ''}`}
              aria-pressed={type === 'producto'}
              onClick={() => setType('producto')}
            >
              Producto
            </button>
            <button
              type="button"
              className={`filter-toggle ${type === 'combo' ? 'filter-toggle-active' : ''}`}
              aria-pressed={type === 'combo'}
              onClick={() => setType('combo')}
            >
              Combo
            </button>
          </div>

          {type === 'producto' ? (
            <>
                            <Field label="Producto" htmlFor="pos-item-product" required>
                <div className="space-y-2">
                  <select
                    id="pos-item-product"
                    className="field-control"
                    value={productId}
                    onChange={(event) => setProductId(Number(event.target.value))}
                    required
                  >
                    {activeProducts.length === 0 && <option value={0}>Sin productos activos</option>}
                    {activeProducts.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} — {formatBs(product.priceBs)}
                      </option>
                    ))}
                  </select>
                  {selectedProduct?.flavorColor && (
                    <p className="flex items-center gap-2 text-xs text-[#7a7a7a]">
                      <span className="inline-block h-3.5 w-3.5 rounded-full border border-[#DDDDDD]" style={{ backgroundColor: selectedProduct.flavorColor }} aria-hidden="true" />
                      Color de sabor: {selectedProduct.flavorColor}
                    </p>
                  )}
                </div>
              </Field>
<Field label="Cantidad" htmlFor="pos-item-quantity" required>
                <input
                  id="pos-item-quantity"
                  className="field-control"
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(event) => setQuantity(Math.min(100, Math.max(1, Number(event.target.value))))}
                  required
                />
              </Field>

              <fieldset className="sm:col-span-2 rounded-xl border border-[#DDDDDD] p-4">
                <legend className="px-1 text-sm font-semibold text-[#4D4D4D]">Sabores</legend>
                {selectedProduct === null && (
                  <p className="text-xs text-[#7a7a7a]">Selecciona un producto.</p>
                )}
                {selectedProduct !== null && selectedProduct.maxFlavorsPerUnit < 2 && (
                  <p className="flex items-center gap-2 text-xs text-[#7a7a7a]">
                    {selectedProduct.flavorColor && (
                      <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-[#DDDDDD]" style={{ backgroundColor: selectedProduct.flavorColor }} aria-hidden="true" />
                    )}
                    {selectedProduct.flavorColor
                      ? 'Producto de sabor único: el stock se descontará de su insumo propio.'
                      : 'Este producto no permite combinar sabores.'}
                  </p>
                )}
                {selectedProduct !== null && selectedProduct.maxFlavorsPerUnit > 1 && (
                  <>
                    <p className="mb-3 text-xs text-[#7a7a7a]">
                      Elegí hasta {selectedProduct.maxFlavorsPerUnit} sabores.
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {selectedProduct.variants.map((variant) => {
                        const checked = variantIds.includes(variant.id);
                        return (
                          <label key={variant.id} className="flex min-h-11 items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={
                                !variant.active ||
                                (!checked && variantIds.length >= selectedProduct.maxFlavorsPerUnit)
                              }
                              onChange={() => toggleVariant(variant.id)}
                            />
                            {variant.name}
                          </label>
                        );
                      })}
                    </div>
                    {flavorsMissing && (
                      <p className="field-error mt-3" role="alert">
                        Selecciona al menos un sabor.
                      </p>
                    )}
                  </>
                )}
              </fieldset>
            </>
          ) : (
            <>
              <Field label="Combo" htmlFor="pos-item-combo" required>
                <select
                  id="pos-item-combo"
                  className="field-control"
                  value={comboId}
                  onChange={(event) => setComboId(Number(event.target.value))}
                  required
                >
                  {activeCombos.length === 0 && <option value={0}>Sin combos activos</option>}
                  {activeCombos.map((combo) => (
                    <option key={combo.id} value={combo.id}>
                      {combo.name} · {formatBs(combo.priceBs)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Cantidad" htmlFor="pos-combo-quantity" required>
                <input
                  id="pos-combo-quantity"
                  className="field-control"
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(event) => setQuantity(Math.min(100, Math.max(1, Number(event.target.value))))}
                  required
                />
              </Field>

              {selectedCombo?.items.map((item) => (
                <fieldset key={item.id} className="sm:col-span-2 rounded-xl border border-[#DDDDDD] p-4">
                  <legend className="px-1 text-sm font-semibold text-[#4D4D4D]">{item.label}</legend>
                  {item.options.length === 0 && (
                    <p className="text-xs text-[#7a7a7a]">Este ítem no tiene opciones configuradas.</p>
                  )}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {item.options.map((option) => (
                      <label key={option.id} className="flex min-h-11 items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name={`pos-combo-option-${item.id}`}
                          checked={optionByItem[item.id] === option.id}
                          onChange={() =>
                            setOptionByItem((current) => ({ ...current, [item.id]: option.id }))
                          }
                          required
                        />
                        {option.productName ?? 'Producto'}
                        {option.variantName ? ` · ${option.variantName}` : ''}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
              {optionsMissing && (
                <p className="field-error sm:col-span-2" role="alert">
                  Elegí una opción para cada parte del combo.
                </p>
              )}
            </>
          )}
        </div>

        <div className="mt-6 flex shrink-0 flex-wrap justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => dialogRef.current?.close()}
          >
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={!canSubmit}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Agregar
          </button>
        </div>
      </form>
    </dialog>
  );
}

