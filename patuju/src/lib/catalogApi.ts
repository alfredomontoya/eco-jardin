import { catalogImageFor } from '@/lib/assets';
import { apiRequest } from '@/lib/api';
import type {
  Combo,
  ComboInput,
  PaginationMeta,
  Product,
  ProductCategory,
  ProductInput,
  ProductVariant,
  Supply,
  SupplyInput,
} from '@/types';

type ApiProductVariant = {
  id: number;
  product_id: number;
  name: string;
  visible_en_web: boolean;
  is_active: boolean;
};

type ApiProduct = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  flavor_color?: string | null;
  category?: ProductCategory | null;
  category_label?: string | null;
  price_bs: string;
  points_multiplier: string;
  max_flavors_per_unit?: number;
  visible_en_web: boolean;
  is_promo: boolean;
  is_featured: boolean;
  is_active: boolean;
  deleted_at: string | null;
  variants?: ApiProductVariant[];
};

type ApiSupply = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  yield_per_container: string;
  stock_portions: string;
  min_stock_portions: string;
  is_low_stock: boolean;
  is_active: boolean;
  deleted_at: string | null;
};

type ApiComboOption = {
  id: number;
  product_id: number;
  product_variant_id: number | null;
  product_name?: string | null;
  variant_name?: string | null;
};

type ApiComboItem = {
  id: number;
  label: string;
  quantity: number;
  sort_order: number;
  options?: ApiComboOption[];
};

type ApiCombo = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price_bs: string;
  points_multiplier: string;
  visible_en_web: boolean;
  is_promo: boolean;
  is_featured: boolean;
  is_active: boolean;
  deleted_at: string | null;
  items?: ApiComboItem[];
};

type ApiPagination = {
  current_page?: number;
  per_page?: number;
  total?: number;
  last_page?: number;
};

export type CatalogStatus = 'active' | 'trashed';

export type CatalogListParams = {
  q: string;
  status: CatalogStatus;
  page: number;
  perPage?: number;
};

export type CatalogListResult<T> = {
  data: T[];
  meta: PaginationMeta;
};

function optionalText(value: string): string | null {
  const normalized = value.trim();
  return normalized === '' ? null : normalized;
}

function mapVariant(resource: ApiProductVariant): ProductVariant {
  return {
    id: resource.id,
    name: resource.name,
    visibleOnWeb: resource.visible_en_web,
    active: resource.is_active,
  };
}

function mapProduct(resource: ApiProduct): Product {
  const name = resource.name;
  const category = resource.category ?? 'otro';

  return {
    id: resource.id,
    name,
    slug: resource.slug,
    description: resource.description,
    flavorColor: resource.flavor_color ?? null,
    category,
    categoryLabel: resource.category_label ?? (category === 'batido' ? 'Batidos' : category === 'te' ? 'Tés' : category === 'wafle' ? 'Wafles' : 'Otros'),
    priceBs: Number(resource.price_bs),
    pointsMultiplier: Number(resource.points_multiplier),
    maxFlavorsPerUnit: resource.max_flavors_per_unit ?? 1,
    visibleOnWeb: resource.visible_en_web,
    isPromo: resource.is_promo,
    isFeatured: resource.is_featured,
    active: resource.is_active,
    deletedAt: resource.deleted_at,
    variants: (resource.variants ?? []).map(mapVariant),
    image: catalogImageFor(name),
  };
}

function mapSupply(resource: ApiSupply): Supply {
  return {
    id: resource.id,
    name: resource.name,
    slug: resource.slug,
    description: resource.description,
    yieldPerContainer: Number(resource.yield_per_container),
    stockPortions: Number(resource.stock_portions),
    minStockPortions: Number(resource.min_stock_portions),
    isLowStock: resource.is_low_stock,
    active: resource.is_active,
    deletedAt: resource.deleted_at,
  };
}

function mapCombo(resource: ApiCombo): Combo {
  const items = resource.items ?? [];

  return {
    id: resource.id,
    name: resource.name,
    slug: resource.slug,
    description: resource.description,
    priceBs: Number(resource.price_bs),
    pointsMultiplier: Number(resource.points_multiplier),
    visibleOnWeb: resource.visible_en_web,
    isPromo: resource.is_promo,
    isFeatured: resource.is_featured,
    active: resource.is_active,
    deletedAt: resource.deleted_at,
    items: items.map((item) => ({
      id: item.id,
      label: item.label,
      quantity: item.quantity,
      sortOrder: item.sort_order,
      options: (item.options ?? []).map((option) => ({
        id: option.id,
        productId: option.product_id,
        productVariantId: option.product_variant_id,
        productName: option.product_name ?? null,
        variantName: option.variant_name ?? null,
      })),
    })),
    components: items.map((item) => `${item.quantity} ${item.label}`).join(' · '),
  };
}

async function listCatalog<TResource, TModel>(
  resource: 'products' | 'supplies' | 'combos',
  params: CatalogListParams,
  mapper: (item: TResource) => TModel,
): Promise<CatalogListResult<TModel>> {
  const query = new URLSearchParams({
    q: params.q,
    status: params.status,
    page: String(params.page),
    per_page: String(params.perPage ?? 10),
  });

  const { data, meta } = await apiRequest<TResource[]>(`/v1/${resource}?${query.toString()}`);
  const pagination = (meta?.pagination ?? {}) as ApiPagination;

  return {
    data: data.map(mapper),
    meta: {
      currentPage: pagination.current_page ?? params.page,
      perPage: pagination.per_page ?? params.perPage ?? 10,
      total: pagination.total ?? data.length,
      lastPage: pagination.last_page ?? 1,
    },
  };
}

function toProductRequest(input: ProductInput): Record<string, unknown> {
  return {
    name: input.name.trim(),
    slug: input.slug.trim(),
    description: optionalText(input.description),
    flavor_color: optionalText(input.flavorColor),
    category: input.category,
    price_bs: input.priceBs,
    points_multiplier: input.pointsMultiplier,
    max_flavors_per_unit: input.maxFlavorsPerUnit,
    visible_en_web: input.visibleOnWeb,
    is_promo: input.isPromo,
    is_featured: input.isFeatured,
    is_active: input.active,
    variants: input.variants.map((variant) => ({
      ...(variant.id === undefined ? {} : { id: variant.id }),
      name: variant.name.trim(),
      visible_en_web: variant.visibleOnWeb,
      is_active: variant.active,
    })),
  };
}

function toSupplyRequest(input: SupplyInput): Record<string, unknown> {
  return {
    name: input.name.trim(),
    slug: input.slug.trim(),
    description: optionalText(input.description),
    yield_per_container: input.yieldPerContainer,
    min_stock_portions: input.minStockPortions,
    is_active: input.active,
  };
}

function toComboRequest(input: ComboInput): Record<string, unknown> {
  return {
    name: input.name.trim(),
    slug: input.slug.trim(),
    description: optionalText(input.description),
    price_bs: input.priceBs,
    points_multiplier: input.pointsMultiplier,
    visible_en_web: input.visibleOnWeb,
    is_promo: input.isPromo,
    is_featured: input.isFeatured,
    is_active: input.active,
    items: input.items.map((item, index) => ({
      label: item.label.trim(),
      quantity: item.quantity,
      sort_order: item.sortOrder === 0 ? index : item.sortOrder,
      options: item.options.map((option) => ({
        product_id: option.productId,
        product_variant_id: option.productVariantId,
      })),
    })),
  };
}

export const listProducts = (params: CatalogListParams): Promise<CatalogListResult<Product>> =>
  listCatalog<ApiProduct, Product>('products', params, mapProduct);

export const listSupplies = (params: CatalogListParams): Promise<CatalogListResult<Supply>> =>
  listCatalog<ApiSupply, Supply>('supplies', params, mapSupply);

export const listCombos = (params: CatalogListParams): Promise<CatalogListResult<Combo>> =>
  listCatalog<ApiCombo, Combo>('combos', params, mapCombo);

export async function createProduct(input: ProductInput): Promise<Product> {
  const { data } = await apiRequest<ApiProduct>('/v1/products', {
    method: 'POST',
    body: JSON.stringify(toProductRequest(input)),
  });

  return mapProduct(data);
}

export async function updateProduct(id: number, input: ProductInput): Promise<Product> {
  const { data } = await apiRequest<ApiProduct>(`/v1/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(toProductRequest(input)),
  });

  return mapProduct(data);
}

export async function createSupply(input: SupplyInput): Promise<Supply> {
  const { data } = await apiRequest<ApiSupply>('/v1/supplies', {
    method: 'POST',
    body: JSON.stringify(toSupplyRequest(input)),
  });

  return mapSupply(data);
}

export async function updateSupply(id: number, input: SupplyInput): Promise<Supply> {
  const { data } = await apiRequest<ApiSupply>(`/v1/supplies/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(toSupplyRequest(input)),
  });

  return mapSupply(data);
}

export async function createCombo(input: ComboInput): Promise<Combo> {
  const { data } = await apiRequest<ApiCombo>('/v1/combos', {
    method: 'POST',
    body: JSON.stringify(toComboRequest(input)),
  });

  return mapCombo(data);
}

export async function updateCombo(id: number, input: ComboInput): Promise<Combo> {
  const { data } = await apiRequest<ApiCombo>(`/v1/combos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(toComboRequest(input)),
  });

  return mapCombo(data);
}

export async function archiveCatalogRecord(
  resource: 'products' | 'supplies' | 'combos',
  id: number,
): Promise<void> {
  await apiRequest<null>(`/v1/${resource}/${id}`, { method: 'DELETE' });
}

export async function restoreCatalogRecord(
  resource: 'products' | 'supplies' | 'combos',
  id: number,
): Promise<void> {
  await apiRequest<unknown>(`/v1/${resource}/${id}/restore`, { method: 'POST' });
}

export async function archiveVariant(id: number): Promise<void> {
  await apiRequest<null>(`/v1/variants/${id}`, { method: 'DELETE' });
}
