import type { PointsMultiplierValue, ProductCategory } from '@/types';

export const pointsMultiplierOptions: Array<{
  value: PointsMultiplierValue;
  label: string;
}> = [
  { value: '0.00', label: '0 puntos por Bs' },
  { value: '0.50', label: '0,5 puntos por Bs' },
  { value: '1.00', label: '1 punto por Bs' },
];

export const productCategoryOptions: Array<{ value: ProductCategory; label: string }> = [
  { value: 'batido', label: 'Batidos' },
  { value: 'te', label: 'Tés' },
  { value: 'wafle', label: 'Wafles' },
  { value: 'otro', label: 'Otros' },
];

export function productCategoryLabel(category: ProductCategory): string {
  return productCategoryOptions.find((option) => option.value === category)?.label ?? 'Otros';
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-BO')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
