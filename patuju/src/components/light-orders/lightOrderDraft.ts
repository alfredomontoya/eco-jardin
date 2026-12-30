import { clientFromSale } from '@/lib/salesApi';
import type { Combo, Product, Sale, SaleDraft, SaleDraftItem } from '@/types';

export function draftFromSale(
  sale: Sale,
  products: Product[],
  combos: Combo[],
  createKey: () => string,
): SaleDraft | null {
  const items: SaleDraftItem[] = [];
  for (const item of sale.items) {
    if (item.itemType === 'producto') {
      if (item.productId === null) return null;
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) return null;
      items.push({
        key: createKey(),
        type: 'producto',
        productId: product.id,
        variantIds: item.flavors
          .map((flavor) => flavor.productVariantId)
          .filter((id) => product.variants.some((variant) => variant.id === id))
          .slice(0, product.maxFlavorsPerUnit),
        quantity: item.quantity,
        name: product.name,
        unitPriceBs: item.unitPriceBs,
      });
      continue;
    }

    if (item.comboId === null) return null;
    const combo = combos.find((candidate) => candidate.id === item.comboId);
    if (!combo) return null;
    items.push({
      key: createKey(),
      type: 'combo',
      comboId: combo.id,
      optionIds: item.options.map((option) => option.comboItemOptionId),
      quantity: item.quantity,
      name: combo.name,
      unitPriceBs: item.unitPriceBs,
    });
  }

  return {
    client: clientFromSale(sale),
    isTakeaway: sale.isTakeaway,
    items,
  };
}

export function itemDetail(item: SaleDraftItem, products: Product[], combos: Combo[]): string {
  if (item.type === 'producto') {
    const product = products.find((candidate) => candidate.id === item.productId);
    return (
      item.variantIds
        .map((id) => product?.variants.find((variant) => variant.id === id)?.name)
        .filter((name): name is string => Boolean(name))
        .join(' + ') || 'Sin sabor'
    );
  }

  const combo = combos.find((candidate) => candidate.id === item.comboId);
  if (!combo) return 'Opciones del combo';
  return combo.items
    .map((comboItem) => {
      const option = comboItem.options.find((candidate) => item.optionIds.includes(candidate.id));
      return option
        ? [option.productName, option.variantName].filter(Boolean).join(' · ')
        : comboItem.label;
    })
    .join(' · ');
}
