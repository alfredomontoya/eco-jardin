import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

type SupplyRow = {
    id: number;
    name: string;
    yield_per_container: string;
    stock_portions: string;
    min_stock_portions: string;
    is_low_stock: boolean;
    is_active: boolean;
};

export default function Index({ supplies }: PageProps<{ supplies: SupplyRow[] }>) {
    const user = usePage<PageProps>().props.auth.user;
    const { delete: destroy, processing } = useForm();

    const onDelete = (supply: SupplyRow) => {
        if (window.confirm(`¿Eliminar el insumo "${supply.name}"? (soft delete)`)) {
            destroy(route('supplies.destroy', supply.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-foreground">
                        Insumos y envases
                    </h2>
                    {user.can_manage_inventory && (
                        <Link
                            href={route('supplies.create')}
                            className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-hover"
                        >
                            Nuevo insumo
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Insumos" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="card-jardin overflow-hidden">
                        <div className="p-6 text-foreground">
                            <p className="mb-4 text-sm text-muted">
                                Cada envase suma sus porciones al stock al registrar una compra.
                            </p>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border text-sm">
                                    <caption className="sr-only">
                                        Listado de insumos, rendimiento por envase y saldo de porciones
                                    </caption>
                                    <thead className="bg-surface-elevated text-left text-xs uppercase tracking-wide text-muted">
                                        <tr>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Insumo</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Porciones/envase</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Stock</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Umbral</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Estado</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {supplies.map((supply) => (
                                            <tr key={supply.id}>
                                                <th scope="row" className="px-3 py-2 text-left font-medium">
                                                    {supply.name}
                                                </th>
                                                <td className="px-3 py-2">{supply.yield_per_container}</td>
                                                <td className="px-3 py-2">
                                                    {supply.stock_portions}
                                                    {supply.is_low_stock && (
                                                        <span className="ms-2 badge-bark rounded px-2 py-0.5 text-xs font-semibold">
                                                            Bajo
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-3 py-2">{supply.min_stock_portions}</td>
                                                <td className="px-3 py-2">
                                                    {supply.is_active ? 'Activo' : 'Inactivo'}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="flex flex-wrap gap-3">
                                                        {user.can_manage_inventory && (
                                                            <Link
                                                                href={route('supplies.edit', supply.id)}
                                                                className="text-secondary-text hover:underline"
                                                            >
                                                                Editar
                                                            </Link>
                                                        )}
                                                        {user.can_delete_records && (
                                                            <button
                                                                type="button"
                                                                className="text-bark hover:underline disabled:opacity-50"
                                                                disabled={processing}
                                                                onClick={() => onDelete(supply)}
                                                            >
                                                                Eliminar
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {supplies.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="px-3 py-6 text-center text-muted">
                                                    No hay insumos registrados.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
