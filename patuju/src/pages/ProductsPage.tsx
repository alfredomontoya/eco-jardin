import ComboFormDialog from '@/components/catalog/ComboFormDialog';
import ProductFormDialog from '@/components/catalog/ProductFormDialog';
import SupplyFormDialog from '@/components/catalog/SupplyFormDialog';
import Badge from '@/components/ui/Badge';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import DataTable, { type DataTableColumn } from '@/components/ui/DataTable';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import PatujuImage from '@/components/ui/PatujuImage';
import { useAuth } from '@/context/AuthContext';
import {
  useCombos,
  useProductOptions,
  useProducts,
  useSupplies,
  type CatalogResource,
} from '@/hooks/useCatalog';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { asApiError, type ValidationErrors } from '@/lib/api';
import type { CatalogStatus } from '@/lib/catalogApi';
import { formatBs } from '@/lib/utils';
import type { Combo, ComboInput, Product, ProductInput, Supply, SupplyInput } from '@/types';
import { AlertCircle, Filter, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type EditorState =
  | { resource: 'products'; item: Product | null }
  | { resource: 'supplies'; item: Supply | null }
  | { resource: 'combos'; item: Combo | null };

type Confirmation = {
  resource: CatalogResource;
  kind: 'archive' | 'restore';
  id: number;
  label: string;
};

type Notice = { kind: 'success' | 'error'; message: string };

const tabs: Array<{ key: CatalogResource; label: string; action: string }> = [
  { key: 'products', label: 'Productos y sabores', action: 'Nuevo producto' },
  { key: 'supplies', label: 'Insumos', action: 'Nuevo insumo' },
  { key: 'combos', label: 'Combos', action: 'Nuevo combo' },
];

function stateLabel(deletedAt: string | null, active: boolean): string {
  if (deletedAt) return 'Dado de baja';
  return active ? 'Activo' : 'Inactivo';
}

export default function ProductsPage() {
  const { permissions } = useAuth();
  const [tab, setTab] = useState<CatalogResource>('products');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CatalogStatus>('active');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [formErrors, setFormErrors] = useState<ValidationErrors>({});
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const debouncedSearch = useDebouncedValue(search);
  const params = useMemo(
    () => ({ q: debouncedSearch.trim(), status, page, perPage }),
    [debouncedSearch, status, page, perPage],
  );

  const productsCatalog = useProducts(params, tab === 'products');
  const suppliesCatalog = useSupplies(params, tab === 'supplies');
  const combosCatalog = useCombos(params, tab === 'combos');
  const productOptions = useProductOptions(tab === 'combos' || editor?.resource === 'combos');

  const canManage: Record<CatalogResource, boolean> = {
    products: permissions.manageProducts,
    supplies: permissions.manageSupplies,
    combos: permissions.manageCombos,
  };
  const canDelete = permissions.deleteCatalog;
  const canRestore = permissions.restoreCatalog;

  const changePerPage = (next: number): void => {
    setPerPage(next);
    setPage(1);
  };

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, tab]);

  const openEditor = (next: EditorState): void => {
    setFormErrors({});
    setNotice(null);
    setEditor(next);
  };

  const closeEditor = (): void => {
    setEditor(null);
    setFormErrors({});
  };

  const reportError = (error: unknown, fallback: string): void => {
    const apiError = asApiError(error);
    setFormErrors(apiError?.errors ?? {});
    setNotice({
      kind: 'error',
      message: apiError?.message ?? fallback,
    });
  };

  const handleSaveProduct = async (input: ProductInput): Promise<void> => {
    if (editor?.resource !== 'products') return;

    setNotice(null);
    setFormErrors({});
    try {
      if (editor.item) {
        await productsCatalog.update.mutateAsync({ id: editor.item.id, input });
        setNotice({ kind: 'success', message: 'Producto actualizado en Club Ojitos.' });

        if (canDelete) {
          const keptIds = new Set(
            input.variants.map((variant) => variant.id).filter((id): id is number => id !== undefined),
          );
          const removedIds = editor.item.variants
            .map((variant) => variant.id)
            .filter((id) => !keptIds.has(id));

          for (const id of removedIds) {
            await productsCatalog.removeVariant.mutateAsync(id);
          }
        }
      } else {
        await productsCatalog.create.mutateAsync(input);
        setNotice({ kind: 'success', message: 'Producto registrado en Club Ojitos.' });
      }
      closeEditor();
    } catch (error) {
      reportError(error, 'No pudimos guardar el producto. Intentá nuevamente.');
    }
  };

  const handleSaveSupply = async (input: SupplyInput): Promise<void> => {
    if (editor?.resource !== 'supplies') return;

    setNotice(null);
    setFormErrors({});
    try {
      if (editor.item) {
        await suppliesCatalog.update.mutateAsync({ id: editor.item.id, input });
        setNotice({ kind: 'success', message: 'Insumo actualizado en Club Ojitos.' });
      } else {
        await suppliesCatalog.create.mutateAsync(input);
        setNotice({ kind: 'success', message: 'Insumo registrado en Club Ojitos.' });
      }
      closeEditor();
    } catch (error) {
      reportError(error, 'No pudimos guardar el insumo. Intentá nuevamente.');
    }
  };

  const handleSaveCombo = async (input: ComboInput): Promise<void> => {
    if (editor?.resource !== 'combos') return;

    setNotice(null);
    setFormErrors({});
    try {
      if (editor.item) {
        await combosCatalog.update.mutateAsync({ id: editor.item.id, input });
        setNotice({ kind: 'success', message: 'Combo actualizado en Club Ojitos.' });
      } else {
        await combosCatalog.create.mutateAsync(input);
        setNotice({ kind: 'success', message: 'Combo registrado en Club Ojitos.' });
      }
      closeEditor();
    } catch (error) {
      reportError(error, 'No pudimos guardar el combo. Intentá nuevamente.');
    }
  };

  const handleConfirmation = async (): Promise<void> => {
    if (!confirmation) return;

    const catalog =
      confirmation.resource === 'products'
        ? productsCatalog
        : confirmation.resource === 'supplies'
          ? suppliesCatalog
          : combosCatalog;

    setNotice(null);
    try {
      if (confirmation.kind === 'archive') {
        await catalog.archive.mutateAsync(confirmation.id);
        setNotice({ kind: 'success', message: 'Registro dado de baja.' });
      } else {
        await catalog.restore.mutateAsync(confirmation.id);
        setNotice({ kind: 'success', message: 'Registro restaurado.' });
      }
      setConfirmation(null);
    } catch (error) {
      reportError(error, 'No pudimos completar la operación. Intentá nuevamente.');
    }
  };

  const productColumns = useMemo<DataTableColumn<Product>[]>(
    () => [
      {
        key: 'name',
        header: 'Producto',
        cell: (product) => (
          <div className="flex min-w-0 items-center gap-3">
            <PatujuImage
              src={product.image}
              alt={product.name}
              className="h-10 w-10 shrink-0 rounded-lg"
              fallbackLabel="Producto"
            />
            <div className="min-w-0">
              <p className="flex items-center gap-2 truncate font-semibold text-[#4D4D4D]">
                {product.flavorColor && (
                  <span
                    className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-[#DDDDDD]"
                    style={{ backgroundColor: product.flavorColor }}
                    aria-hidden="true"
                    title={`Color ${product.flavorColor}`}
                  />
                )}
                <span className="truncate">{product.name}</span>
              </p>
              <p className="truncate text-xs text-[#7a7a7a]">
                {product.categoryLabel} · {product.variants.length} sabor{product.variants.length === 1 ? '' : 'es'} configurado
                {product.variants.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'price',
        header: 'Precio',
        cell: (product) => <span className="font-semibold">{formatBs(product.priceBs)}</span>,
      },
      {
        key: 'points',
        header: 'Puntos',
        cell: (product) => <Badge variant="neutral">{product.pointsMultiplier} x Bs</Badge>,
      },
      {
        key: 'visibility',
        header: 'Publicación',
        cell: (product) => (
          <Badge variant={product.visibleOnWeb ? 'green' : 'neutral'}>
            {product.visibleOnWeb ? 'Visible en web' : 'Interno'}
          </Badge>
        ),
      },
      {
        key: 'state',
        header: 'Estado',
        cell: (product) => (
          <Badge variant={product.deletedAt ? 'neutral' : product.active ? 'green' : 'alert'}>
            {stateLabel(product.deletedAt, product.active)}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Acciones',
        cell: (product) => (
          <div className="table-actions">
            {status === 'active' && canManage.products && (
              <button
                type="button"
                className="btn-icon"
                aria-label={`Editar ${product.name}`}
                title="Editar producto"
                onClick={() => openEditor({ resource: 'products', item: product })}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {status === 'active' && canDelete && (
              <button
                type="button"
                className="btn-icon btn-icon-danger"
                aria-label={`Dar de baja ${product.name}`}
                title="Dar de baja"
                onClick={() =>
                  setConfirmation({
                    resource: 'products',
                    kind: 'archive',
                    id: product.id,
                    label: product.name,
                  })
                }
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {status === 'trashed' && canRestore && (
              <button
                type="button"
                className="btn-icon"
                aria-label={`Restaurar ${product.name}`}
                title="Restaurar"
                onClick={() =>
                  setConfirmation({
                    resource: 'products',
                    kind: 'restore',
                    id: product.id,
                    label: product.name,
                  })
                }
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ),
      },
    ],
    [canDelete, canManage.products, canRestore, status],
  );

  const supplyColumns = useMemo<DataTableColumn<Supply>[]>(
    () => [
      { key: 'name', header: 'Insumo', cell: (supply) => <span className="font-semibold">{supply.name}</span> },
      {
        key: 'yield',
        header: 'Rendimiento',
        cell: (supply) => `${supply.yieldPerContainer} porciones / envase`,
      },
      {
        key: 'stock',
        header: 'Stock disponible',
        cell: (supply) => (
          <Badge variant={supply.isLowStock ? 'alert' : 'green'}>
            {supply.stockPortions} porciones{supply.isLowStock ? ' · bajo' : ''}
          </Badge>
        ),
      },
      {
        key: 'min',
        header: 'Mínimo',
        cell: (supply) => `${supply.minStockPortions} porciones`,
      },
      {
        key: 'state',
        header: 'Estado',
        cell: (supply) => (
          <Badge variant={supply.deletedAt ? 'neutral' : supply.active ? 'green' : 'alert'}>
            {stateLabel(supply.deletedAt, supply.active)}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Acciones',
        cell: (supply) => (
          <div className="table-actions">
            {status === 'active' && canManage.supplies && (
              <button
                type="button"
                className="btn-icon"
                aria-label={`Editar ${supply.name}`}
                title="Editar insumo"
                onClick={() => openEditor({ resource: 'supplies', item: supply })}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {status === 'active' && canDelete && (
              <button
                type="button"
                className="btn-icon btn-icon-danger"
                aria-label={`Dar de baja ${supply.name}`}
                title="Dar de baja"
                onClick={() =>
                  setConfirmation({
                    resource: 'supplies',
                    kind: 'archive',
                    id: supply.id,
                    label: supply.name,
                  })
                }
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {status === 'trashed' && canRestore && (
              <button
                type="button"
                className="btn-icon"
                aria-label={`Restaurar ${supply.name}`}
                title="Restaurar"
                onClick={() =>
                  setConfirmation({
                    resource: 'supplies',
                    kind: 'restore',
                    id: supply.id,
                    label: supply.name,
                  })
                }
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ),
      },
    ],
    [canDelete, canManage.supplies, canRestore, status],
  );

  const comboColumns = useMemo<DataTableColumn<Combo>[]>(
    () => [
      { key: 'name', header: 'Combo', cell: (combo) => <span className="font-semibold">{combo.name}</span> },
      { key: 'components', header: 'Componentes', cell: (combo) => combo.components || '—' },
      { key: 'price', header: 'Precio', cell: (combo) => formatBs(combo.priceBs) },
      {
        key: 'points',
        header: 'Puntos',
        cell: (combo) => <Badge variant="neutral">{combo.pointsMultiplier} x Bs</Badge>,
      },
      {
        key: 'visibility',
        header: 'Publicación',
        cell: (combo) => (
          <Badge variant={combo.visibleOnWeb ? 'green' : 'neutral'}>
            {combo.visibleOnWeb ? 'Visible en web' : 'Interno'}
          </Badge>
        ),
      },
      {
        key: 'state',
        header: 'Estado',
        cell: (combo) => (
          <Badge variant={combo.deletedAt ? 'neutral' : combo.active ? 'green' : 'alert'}>
            {stateLabel(combo.deletedAt, combo.active)}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Acciones',
        cell: (combo) => (
          <div className="table-actions">
            {status === 'active' && canManage.combos && (
              <button
                type="button"
                className="btn-icon"
                aria-label={`Editar ${combo.name}`}
                title="Editar combo"
                onClick={() => openEditor({ resource: 'combos', item: combo })}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {status === 'active' && canDelete && (
              <button
                type="button"
                className="btn-icon btn-icon-danger"
                aria-label={`Dar de baja ${combo.name}`}
                title="Dar de baja"
                onClick={() =>
                  setConfirmation({
                    resource: 'combos',
                    kind: 'archive',
                    id: combo.id,
                    label: combo.name,
                  })
                }
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {status === 'trashed' && canRestore && (
              <button
                type="button"
                className="btn-icon"
                aria-label={`Restaurar ${combo.name}`}
                title="Restaurar"
                onClick={() =>
                  setConfirmation({
                    resource: 'combos',
                    kind: 'restore',
                    id: combo.id,
                    label: combo.name,
                  })
                }
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ),
      },
    ],
    [canDelete, canManage.combos, canRestore, status],
  );

  const activeQuery =
    tab === 'products'
      ? productsCatalog.list
      : tab === 'supplies'
        ? suppliesCatalog.list
        : combosCatalog.list;

  const meta = activeQuery.data?.meta;
  const pending =
    (tab === 'products' &&
      (productsCatalog.create.isPending ||
        productsCatalog.update.isPending ||
        productsCatalog.archive.isPending ||
        productsCatalog.restore.isPending ||
        productsCatalog.removeVariant.isPending)) ||
    (tab === 'supplies' &&
      (suppliesCatalog.create.isPending ||
        suppliesCatalog.update.isPending ||
        suppliesCatalog.archive.isPending ||
        suppliesCatalog.restore.isPending)) ||
    (tab === 'combos' &&
      (combosCatalog.create.isPending ||
        combosCatalog.update.isPending ||
        combosCatalog.archive.isPending ||
        combosCatalog.restore.isPending));

  const currentTab = tabs.find((item) => item.key === tab) ?? tabs[0];

  const openCreate = (): void => {
    if (tab === 'products') openEditor({ resource: 'products', item: null });
    else if (tab === 'supplies') openEditor({ resource: 'supplies', item: null });
    else openEditor({ resource: 'combos', item: null });
  };

  const emptyState = (
    <EmptyState
      title="Sin resultados"
      description="Ajustá la búsqueda o registrá un nuevo registro del catálogo."
    />
  );

  const catalogError = asApiError(activeQuery.error);
  const errorState = (
    <EmptyState
      icon={AlertCircle}
      title="No pudimos cargar el catálogo"
      description={
        catalogError
          ? `${catalogError.message} (código ${catalogError.status}). Revisá la conexión con Club Ojitos y volvé a intentar.`
          : 'Revisá la conexión con Club Ojitos y volvé a intentar.'
      }
      action={
        <button type="button" className="btn-secondary" onClick={() => void activeQuery.refetch()}>
          Reintentar
        </button>
      }
    />
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Productos"
        description="Catálogo base, sabores, insumos y combos de Club Ojitos"
        actions={
          canManage[tab] && status === 'active' ? (
            <button type="button" className="btn-primary" onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {currentTab.action}
            </button>
          ) : null
        }
      />

      {notice && (
        <div
          className={
            notice.kind === 'error'
              ? 'flex items-center gap-2 rounded-xl border border-[#C7C7C7] bg-[#f7f8f6] p-3 text-sm text-[#4D4D4D]'
              : 'flex items-center gap-2 rounded-xl border border-[#7AC143]/30 bg-[#7AC143]/10 p-3 text-sm text-[#3f6b1c]'
          }
          role={notice.kind === 'error' ? 'alert' : 'status'}
        >
          {notice.kind === 'error' && <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
          <span>{notice.message}</span>
        </div>
      )}

      <section className="patuju-card p-4 sm:p-5" aria-label="Filtros de catálogo">
        <div className="flex flex-col gap-4">
          <div
            className="inline-flex w-fit max-w-full flex-nowrap gap-1 self-start overflow-x-auto rounded-xl bg-[#f3f3f3] p-1"
            role="tablist"
            aria-label="Secciones del catálogo"
          >
            {tabs.map((item) => (
              <button
                key={item.key}
                type="button"
                id={`catalog-tab-${item.key}`}
                role="tab"
                aria-selected={tab === item.key}
                aria-controls={`catalog-panel-${item.key}`}
                onClick={() => setTab(item.key)}
                className={`min-h-9 shrink-0 rounded-lg px-3 text-sm font-semibold transition ${
                  tab === item.key
                    ? 'bg-white text-[#4D4D4D] shadow-sm'
                    : 'text-[#7a7a7a] hover:text-[#4D4D4D]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {(canDelete || canRestore) && (
              <div className="flex gap-2" role="group" aria-label="Estado del catálogo">
                <button
                  type="button"
                  className={status === 'active' ? 'filter-toggle filter-toggle-active' : 'filter-toggle'}
                  aria-pressed={status === 'active'}
                  onClick={() => setStatus('active')}
                >
                  Activos
                </button>
                <button
                  type="button"
                  className={status === 'trashed' ? 'filter-toggle filter-toggle-active' : 'filter-toggle'}
                  aria-pressed={status === 'trashed'}
                  onClick={() => setStatus('trashed')}
                >
                  Dados de baja
                </button>
              </div>
            )}

            <div className="relative w-full lg:max-w-xs">
              <Filter
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8a8a]"
                aria-hidden="true"
              />
              <label className="visually-hidden" htmlFor="products-search">
                Buscar en catálogo
              </label>
              <input
                id="products-search"
                type="search"
                className="field-control pl-10"
                placeholder="Buscar producto, insumo o combo..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="patuju-card overflow-hidden" aria-label="Listado de catálogo">
        {activeQuery.isPending ? (
          <LoadingSkeleton rows={5} />
        ) : activeQuery.isError ? (
          errorState
        ) : tab === 'products' ? (
          <div id="catalog-panel-products" role="tabpanel" aria-labelledby="catalog-tab-products">
            <DataTable
              caption="Listado de productos y sabores"
              columns={productColumns}
              rows={productsCatalog.list.data?.data ?? []}
              rowKey={(row) => row.id}
              empty={emptyState}
            />
          </div>
        ) : tab === 'supplies' ? (
          <div id="catalog-panel-supplies" role="tabpanel" aria-labelledby="catalog-tab-supplies">
            <DataTable
              caption="Listado de insumos"
              columns={supplyColumns}
              rows={suppliesCatalog.list.data?.data ?? []}
              rowKey={(row) => row.id}
              empty={emptyState}
            />
          </div>
        ) : (
          <div id="catalog-panel-combos" role="tabpanel" aria-labelledby="catalog-tab-combos">
            <DataTable
              caption="Listado de combos"
              columns={comboColumns}
              rows={combosCatalog.list.data?.data ?? []}
              rowKey={(row) => row.id}
              empty={emptyState}
            />
          </div>
        )}
        {!activeQuery.isPending && !activeQuery.isError && meta && (
          <Pagination
            meta={meta}
            perPage={perPage}
            onPageChange={setPage}
            onPerPageChange={changePerPage}
          />
        )}
      </section>

      <p className="text-xs text-[#8a8a8a]">
        Cambios sincronizados con Club Ojitos. Solo un administrador puede dar de baja y restaurar
        registros del catálogo.
      </p>

      {editor?.resource === 'products' && (
        <ProductFormDialog
          open
          product={editor.item}
          errors={formErrors}
          submitting={pending}
          canDeleteVariants={canDelete}
          onClose={closeEditor}
          onSave={(input) => void handleSaveProduct(input)}
        />
      )}

      {editor?.resource === 'supplies' && (
        <SupplyFormDialog
          open
          supply={editor.item}
          errors={formErrors}
          submitting={pending}
          onClose={closeEditor}
          onSave={(input) => void handleSaveSupply(input)}
        />
      )}

      {editor?.resource === 'combos' && (
        <ComboFormDialog
          open
          combo={editor.item}
          products={productOptions.data?.data ?? []}
          errors={formErrors}
          submitting={pending}
          onClose={closeEditor}
          onSave={(input) => void handleSaveCombo(input)}
        />
      )}

      <ConfirmDialog
        open={confirmation !== null}
        title={
          confirmation?.kind === 'restore'
            ? `Restaurar ${confirmation.label}`
            : `Dar de baja ${confirmation?.label ?? ''}`
        }
        description={
          confirmation?.kind === 'restore'
            ? 'El registro volverá a figurar entre los activos del catálogo.'
            : 'El registro quedará dado de baja. Solo un administrador podrá restaurarlo.'
        }
        confirmLabel={confirmation?.kind === 'restore' ? 'Restaurar' : 'Dar de baja'}
        danger={confirmation?.kind === 'archive'}
        onConfirm={() => void handleConfirmation()}
        onCancel={() => setConfirmation(null)}
      />
    </div>
  );
}
