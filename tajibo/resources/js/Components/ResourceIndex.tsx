import FilterBar, { FilterConfig } from '@/Components/FilterBar';
import Pagination from '@/Components/Pagination';
import ResourceTable, { ResourceColumn, ResourceRow } from '@/Components/ResourceTable';
import { ModalLink } from '@inertiaui/modal-react';
import { router } from '@inertiajs/react';
import { ReactNode, useCallback, useState } from 'react';
import type {
    IndexFilters,
    PaginationMeta,
    ResourceFilterKey,
} from '@/types';

type Props<T extends ResourceRow> = {
    title: string;
    description?: string;
    resourceLabel: string;
    rows: T[];
    columns: ResourceColumn<T>[];
    primaryLabel: (row: T) => string;
    hrefs?: {
        show?: (row: T) => string;
        edit?: (row: T) => string;
        toggle?: (row: T) => string;
        destroy?: (row: T) => string;
    };
    createHref?: string;
    canCreate?: boolean;
    canEdit?: boolean;
    canToggle?: boolean;
    canDelete?: boolean;
    filters: IndexFilters;
    pagination: PaginationMeta;
    filterConfig: FilterConfig;
    emptyMessage?: string;
    caption: string;
    actions?: ReactNode;
};

const emptyFilters: IndexFilters = {
    q: '',
    estado: '',
    visible_en_web: '',
    is_promo: '',
    is_featured: '',
    from: '',
    to: '',
    role: '',
};

export default function ResourceIndex<T extends ResourceRow>({
    title,
    description,
    resourceLabel,
    rows,
    columns,
    primaryLabel,
    hrefs,
    createHref,
    canCreate = false,
    canEdit = false,
    canToggle = false,
    canDelete = false,
    filters,
    pagination,
    filterConfig,
    emptyMessage,
    caption,
    actions,
}: Props<T>) {
    const [busy, setBusy] = useState(false);

    const visit = useCallback((nextFilters: IndexFilters, page: number) => {
        const query: Record<string, string | number> = {};

        (Object.keys(nextFilters) as ResourceFilterKey[]).forEach((key) => {
            const value = nextFilters[key].trim();

            if (value !== '') {
                query[key] = value;
            }
        });

        if (page > 1) {
            query.page = page;
        }

        setBusy(true);
        router.get(
            window.location.pathname,
            query,
            {
                only: ['rows', 'pagination', 'filters'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onFinish: () => setBusy(false),
            },
        );
    }, []);

    const onChange = useCallback(
        (key: ResourceFilterKey, value: string) => {
            visit({ ...filters, [key]: value }, 1);
        },
        [filters, visit],
    );

    const onReset = useCallback(() => visit(emptyFilters, 1), [visit]);

    const onPageChange = useCallback(
        (page: number) => visit(filters, page),
        [filters, visit],
    );

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {actions}
                    {canCreate && createHref && (
                        <ModalLink
                            navigate
                            href={createHref}
                            className="btn-jardin inline-flex items-center justify-center"
                        >
                            Nuevo {resourceLabel}
                        </ModalLink>
                    )}
                </div>
            </div>

            <FilterBar
                filters={filters}
                config={filterConfig}
                busy={busy}
                onChange={onChange}
                onReset={onReset}
            />

            <div className="card-jardin overflow-hidden">
                <ResourceTable
                    rows={rows}
                    columns={columns}
                    primaryLabel={primaryLabel}
                    hrefs={hrefs}
                    canEdit={canEdit}
                    canToggle={canToggle}
                    canDelete={canDelete}
                    busy={busy}
                    emptyMessage={emptyMessage}
                    caption={caption}
                />

                <div className="border-t border-hairline px-4 py-3">
                    <Pagination meta={pagination} onChange={onPageChange} busy={busy} />
                </div>
            </div>
        </div>
    );
}
