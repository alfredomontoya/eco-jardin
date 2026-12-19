import ConfirmDialog from '@/Components/ConfirmDialog';
import { PencilIcon, TrashIcon } from '@/Components/AppIcons';
import { ModalLink } from '@inertiaui/modal-react';
import { router } from '@inertiajs/react';
import { ReactNode, useState } from 'react';

export type ResourceColumn<T> = {
    key: string;
    label: string;
    render: (row: T) => ReactNode;
    className?: string;
};

export type ResourceRow = {
    id: number;
    is_active?: boolean;
};

type Props<T extends ResourceRow> = {
    rows: T[];
    columns: ResourceColumn<T>[];
    primaryLabel: (row: T) => string;
    hrefs?: {
        show?: (row: T) => string;
        edit?: (row: T) => string;
        toggle?: (row: T) => string;
        destroy?: (row: T) => string;
    };
    canEdit?: boolean;
    canToggle?: boolean;
    canDelete?: boolean;
    busy?: boolean;
    emptyMessage?: string;
    caption: string;
};

const actionClasses =
    'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-text';

export default function ResourceTable<T extends ResourceRow>({
    rows,
    columns,
    primaryLabel,
    hrefs,
    canEdit = false,
    canToggle = false,
    canDelete = false,
    busy = false,
    emptyMessage = 'No hay registros.',
    caption,
}: Props<T>) {
    const [pendingDelete, setPendingDelete] = useState<T | null>(null);
    const [processing, setProcessing] = useState(false);

    const hasActions = canEdit || canToggle || canDelete;

    const toggle = (row: T) => {
        if (!hrefs?.toggle || processing) {
            return;
        }

        setProcessing(true);
        router.patch(
            hrefs.toggle(row),
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setProcessing(false),
            },
        );
    };

    const confirmDelete = () => {
        if (!pendingDelete || !hrefs?.destroy || processing) {
            return;
        }

        const url = hrefs.destroy(pendingDelete);
        setProcessing(true);
        router.delete(url, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setPendingDelete(null),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <>
            <div className="overflow-x-auto" aria-busy={busy}>
                <table className="tabla-jardin w-full text-sm">
                    <caption className="sr-only">{caption}</caption>
                    <thead>
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    scope="col"
                                    className={`px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted ${column.className ?? ''}`}
                                >
                                    {column.label}
                                </th>
                            ))}
                            {hasActions && (
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-end text-xs font-semibold uppercase tracking-wide text-muted"
                                >
                                    Acciones
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.id} className="table-row-jardin">
                                {columns.map((column, index) => (
                                    <td key={column.key} className={`px-4 py-3 ${column.className ?? ''}`}>
                                        {index === 0 && hrefs?.show ? (
                                            <ModalLink
                                                navigate
                                                href={hrefs.show(row)}
                                                className="font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-text"
                                                aria-label={`Ver detalle de ${primaryLabel(row)}`}
                                            >
                                                {column.render(row)}
                                            </ModalLink>
                                        ) : (
                                            column.render(row)
                                        )}
                                    </td>
                                ))}

                                {hasActions && (
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                                            {canEdit && hrefs?.edit && (
                                                <ModalLink
                                                    navigate
                                                    href={hrefs.edit(row)}
                                                    className={`${actionClasses} bg-secondary-soft text-secondary-text hover:bg-secondary hover:text-on-secondary`}
                                                >
                                                    <PencilIcon className="h-3.5 w-3.5" />
                                                    Editar
                                                </ModalLink>
                                            )}

                                            {canToggle && hrefs?.toggle && (
                                                <button
                                                    type="button"
                                                    disabled={processing}
                                                    onClick={() => toggle(row)}
                                                    className={`${actionClasses} bg-surface-elevated text-muted hover:text-foreground disabled:opacity-50`}
                                                >
                                                    {row.is_active === false ? 'Dar de alta' : 'Dar de baja'}
                                                </button>
                                            )}

                                            {canDelete && hrefs?.destroy && (
                                                <button
                                                    type="button"
                                                    disabled={processing}
                                                    onClick={() => setPendingDelete(row)}
                                                    className={`${actionClasses} text-danger-text hover:bg-danger-soft`}
                                                >
                                                    <TrashIcon className="h-3.5 w-3.5" />
                                                    Eliminar
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}

                        {rows.length === 0 && (
                            <tr>
                                <td
                                    colSpan={columns.length + (hasActions ? 1 : 0)}
                                    className="px-4 py-12 text-center text-sm text-muted"
                                >
                                    {emptyMessage}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <ConfirmDialog
                open={pendingDelete !== null}
                title="Confirmar eliminación"
                message={`¿Eliminar “${pendingDelete ? primaryLabel(pendingDelete) : ''}”? El registro quedará dado de baja y solo podrá restaurarlo un Administrador.`}
                confirmLabel="Eliminar"
                busy={processing}
                onConfirm={confirmDelete}
                onCancel={() => setPendingDelete(null)}
            />
        </>
    );
}
