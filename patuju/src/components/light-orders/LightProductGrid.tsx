import LightSearchToggle from '@/components/light-orders/LightSearchToggle';
import type { NewSaleItem } from '@/components/sales/SaleItemDialog';
import PatujuImage from '@/components/ui/PatujuImage';
import { formatBs } from '@/lib/utils';
import type { Combo, Product } from '@/types';
import { Layers, Plus, Sparkles } from 'lucide-react';
import { useId, useMemo, useState } from 'react';

type Props = {
  products: Product[];
  combos: Combo[];
  selectedCounts: Record<string, number>;
  onAdd: (item: NewSaleItem) => void;
};

type CatalogEntry = {
  key: string;
  type: 'producto' | 'combo';
  name: string;
  priceBs: number;
  subtitle: string;
  isPromo: boolean;
  image: string | null;
  searchText: string;
  product?: Product;
  combo?: Combo;
};

type Configuring =
  | { type: 'producto'; product: Product }
  | { type: 'combo'; combo: Combo };

function normalize(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

function entryKey(type: 'producto' | 'combo', id: number): string {
  return `${type}-${id}`;
}

export default function LightProductGrid({ products, combos, selectedCounts, onAdd }: Props) {
  const [filter, setFilter] = useState('');
  const [configuring, setConfiguring] = useState<Configuring | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [variantIds, setVariantIds] = useState<number[]>([]);
  const [optionIdsByItem, setOptionIdsByItem] = useState<Record<number, number[]>>({});
  const configId = useId();

  const entries = useMemo<CatalogEntry[]>(() => {
    const productEntries: CatalogEntry[] = products.map((product) => ({
      key: entryKey('producto', product.id),
      type: 'producto',
      name: product.name,
      priceBs: product.priceBs,
      subtitle: product.categoryLabel,
      isPromo: product.isPromo,
      image: product.image,
      searchText: normalize([
        product.name,
        product.categoryLabel,
        product.description ?? '',
        ...product.variants.map((variant) => variant.name),
      ].join(' ')),
      product,
    }));

    const comboEntries: CatalogEntry[] = combos.map((combo) => ({
      key: entryKey('combo', combo.id),
      type: 'combo',
      name: combo.name,
      priceBs: combo.priceBs,
      subtitle: combo.components || 'Combo',
      isPromo: combo.isPromo,
      image: null,
      searchText: normalize([
        combo.name,
        combo.components,
        combo.description ?? '',
        ...combo.items.flatMap((item) => [
          item.label,
          ...item.options.map((option) => `${option.productName ?? ''} ${option.variantName ?? ''}`),
        ]),
      ].join(' ')),
      combo,
    }));

    return [...productEntries, ...comboEntries];
  }, [products, combos]);

  const visibleEntries = useMemo(() => {
    const tokens = normalize(filter).split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return entries;
    return entries.filter((entry) => tokens.every((token) => entry.searchText.includes(token)));
  }, [entries, filter]);

  const activeVariants = useMemo(
    () => (configuring?.type === 'producto'
      ? configuring.product.variants.filter((variant) => variant.active)
      : []),
    [configuring],
  );

  const flavorMissing = configuring?.type === 'producto'
    && activeVariants.length > 0
    && variantIds.length === 0;

  const optionsMissing = configuring?.type === 'combo'
    && configuring.combo.items.some((item) => (optionIdsByItem[item.id]?.length ?? 0) < item.quantity);

  const choose = (entry: CatalogEntry): void => {
    if (entry.product) {
      const variants = entry.product.variants.filter((variant) => variant.active);
      if (variants.length === 0) {
        onAdd({
          type: 'producto',
          productId: entry.product.id,
          variantIds: [],
          quantity: 1,
          name: entry.product.name,
          unitPriceBs: entry.product.priceBs,
        });
        return;
      }
      setConfiguring({ type: 'producto', product: entry.product });
      setVariantIds(entry.product.maxFlavorsPerUnit === 1 ? [variants[0].id] : []);
      setQuantity(1);
      return;
    }

    if (entry.combo) {
      setConfiguring({ type: 'combo', combo: entry.combo });
      setOptionIdsByItem(
        Object.fromEntries(
          entry.combo.items.map((item) => [item.id, item.options.slice(0, item.quantity).map((option) => option.id)]),
        ),
      );
      setQuantity(1);
    }
  };

  const toggleVariant = (id: number): void => {
    if (configuring?.type !== 'producto') return;
    const max = Math.max(1, configuring.product.maxFlavorsPerUnit);
    setVariantIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (max === 1) return [id];
      if (current.length >= max) return current;
      return [...current, id];
    });
  };

  const toggleOption = (itemId: number, optionId: number, needed: number): void => {
    setOptionIdsByItem((current) => {
      const selected = current[itemId] ?? [];
      if (needed <= 1) return { ...current, [itemId]: [optionId] };
      if (selected.includes(optionId)) return { ...current, [itemId]: selected.filter((id) => id !== optionId) };
      if (selected.length >= needed) return current;
      return { ...current, [itemId]: [...selected, optionId] };
    });
  };

  const confirmConfig = (): void => {
    if (!configuring || flavorMissing || optionsMissing) return;

    if (configuring.type === 'producto') {
      onAdd({
        type: 'producto',
        productId: configuring.product.id,
        variantIds,
        quantity,
        name: configuring.product.name,
        unitPriceBs: configuring.product.priceBs,
      });
    } else {
      onAdd({
        type: 'combo',
        comboId: configuring.combo.id,
        optionIds: configuring.combo.items.flatMap((item) => optionIdsByItem[item.id] ?? []),
        quantity,
        name: configuring.combo.name,
        unitPriceBs: configuring.combo.priceBs,
      });
    }
    setConfiguring(null);
    setVariantIds([]);
    setOptionIdsByItem({});
    setQuantity(1);
  };

  return (
    <section className="light-product-section" aria-label="Productos y combos">
      <div className="light-product-head">
        <h3 className="text-sm font-bold text-[#4D4D4D]">Productos</h3>
        <LightSearchToggle
          value={filter}
          onChange={setFilter}
          label="Filtrar productos"
          placeholder="Producto, sabor o categoría"
        />
      </div>

      {configuring && (
        <div className="light-product-config" aria-labelledby={`${configId}-title`}>
          <div className="light-product-config-head">
            <div>
              <h4 id={`${configId}-title`} className="text-sm font-bold text-[#4D4D4D]">
                {configuring.type === 'producto' ? configuring.product.name : configuring.combo.name}
              </h4>
              <p className="text-xs text-[#7a7a7a]">
                {configuring.type === 'producto'
                  ? `Elegí hasta ${Math.max(1, configuring.product.maxFlavorsPerUnit)} sabor(es)`
                  : 'Elegí las opciones del combo'}
              </p>
            </div>
            <span className="light-product-price">{formatBs(configuring.type === 'producto' ? configuring.product.priceBs : configuring.combo.priceBs)}</span>
          </div>

          {configuring.type === 'producto' && activeVariants.length > 0 && (
            <fieldset className="light-product-config-group">
              <legend className="light-product-config-legend">Sabores</legend>
              <div className="light-product-options">
                {activeVariants.map((variant) => {
                  const checked = variantIds.includes(variant.id);
                  const disabled = !checked
                    && configuring.product.maxFlavorsPerUnit > 1
                    && variantIds.length >= configuring.product.maxFlavorsPerUnit;
                  return (
                    <label key={variant.id} className={`light-product-option ${checked ? 'light-product-option-active' : ''}`}>
                      <input
                        type={configuring.product.maxFlavorsPerUnit === 1 ? 'radio' : 'checkbox'}
                        name={`${configId}-flavors`}
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleVariant(variant.id)}
                      />
                      {variant.name}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {configuring.type === 'combo' && configuring.combo.items.map((item) => {
            const selected = optionIdsByItem[item.id] ?? [];
            return (
              <fieldset key={item.id} className="light-product-config-group">
                <legend className="light-product-config-legend">{item.label}</legend>
                <div className="light-product-options">
                  {item.options.map((option) => {
                    const checked = selected.includes(option.id);
                    return (
                      <label key={option.id} className={`light-product-option ${checked ? 'light-product-option-active' : ''}`}>
                        <input
                          type={item.quantity > 1 ? 'checkbox' : 'radio'}
                          name={`${configId}-combo-${item.id}`}
                          checked={checked}
                          disabled={item.quantity > 1 && !checked && selected.length >= item.quantity}
                          onChange={() => toggleOption(item.id, option.id, item.quantity)}
                        />
                        {[option.productName, option.variantName].filter(Boolean).join(' · ') || 'Opción'}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          <div className="light-product-config-actions">
            <label className="light-quantity-field">
              <span>Cantidad</span>
              <input
                type="number"
                className="field-control"
                min={1}
                max={100}
                value={quantity}
                onChange={(event) => setQuantity(Math.min(100, Math.max(1, Number(event.target.value))))}
              />
            </label>
            <button type="button" className="btn-secondary" onClick={() => setConfiguring(null)}>Cancelar</button>
            <button
              type="button"
              className="btn-primary"
              disabled={flavorMissing || optionsMissing}
              onClick={confirmConfig}
            >
              <Plus className="h-4 w-4" aria-hidden="true" /> Agregar
            </button>
          </div>
          {flavorMissing && <p className="field-error mt-2" role="alert">Seleccioná al menos un sabor.</p>}
          {optionsMissing && <p className="field-error mt-2" role="alert">Elegí las opciones requeridas del combo.</p>}
        </div>
      )}

      {visibleEntries.length === 0 ? (
        <p className="light-product-empty">No hay productos ni combos que coincidan con «{filter}».</p>
      ) : (
        <div className="light-product-grid">
          {visibleEntries.map((entry) => {
            const count = selectedCounts[entry.key] ?? 0;
            return (
              <button
                key={entry.key}
                type="button"
                className={`light-product-card ${count > 0 ? 'light-product-card-selected' : ''}`}
                onClick={() => choose(entry)}
                aria-label={`Agregar ${entry.name}, ${formatBs(entry.priceBs)}${count > 0 ? `, ${count} en el pedido` : ''}`}
              >
                <span className="light-product-card-media">
                  {entry.image ? (
                    <PatujuImage src={entry.image} alt="" decorative fit="cover" className="h-full w-full" />
                  ) : (
                    <Layers className="h-5 w-5 text-[#67bc2a]" aria-hidden="true" />
                  )}
                </span>
                <span className="light-product-card-body">
                  <span className="light-product-card-name">{entry.name}</span>
                  <span className="light-product-card-sub">{entry.subtitle}</span>
                  <span className="light-product-card-price">
                    {formatBs(entry.priceBs)}
                    {entry.isPromo && <Sparkles className="h-3 w-3 text-[#67bc2a]" aria-label="Promoción" />}
                  </span>
                </span>
                {count > 0 && <span className="light-product-card-count" aria-hidden="true">{count}</span>}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
