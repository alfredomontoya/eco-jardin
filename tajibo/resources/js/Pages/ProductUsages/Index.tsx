import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

type UsageRow = {
    id: number;
    supply_name: string | null;
    quantity_portions: string;
    is_active: boolean;
};

type ProductRef = { id: number; name: string };

export default function Index({
    product,
    usages,
}: PageProps<{ product: ProductRef; usages: UsageRow[] }>) {
    const user = usePage<PageProps>().props.auth.user;
    const { delete: destroy, processing } = useForm();

    const onDelete = (usage: UsageRow) => {
        if (window.confirm(`¿Eliminar la receta de "${usage.supply_name}"?`)) {
            destroy(route('products.usages.destroy', [product.id, usage.id]));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-foreground">
                            Receta de {product.name}
                        </h2>
                        <p className="text-sm text-muted">
                            Porciones consumidas por unidad vendida.
                        </p>
                    </div>
                    {user.can_manage_inventory && (
                        <Link
                            href={route('products.usages.create', product.id)}
                            className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-hover"
                        >
                            Agregar insumo
                        </Link>
                    )}
                </div>
            }
        >
            <Head title={`Receta de ${product.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="card-jardin overflow-hidden">
                        <div className="p-6 text-foreground">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border text-sm">
                                    <caption className="sr-only">Insumos de la receta de {product.name}</caption>
                                    <thead className="bg-surface-elevated text-left text-xs uppercase tracking-wide text-muted">
                                        <tr>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Insumo</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Porciones</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Estado</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {usages.map((usage) => (
                                            <tr key={usage.id}>
                                                <th scope="row" className="px-3 py-2 text-left font-medium">
                                                    {usage.supply_name ?? 'Insumo eliminado'}
                                                </th>
                                                <td className="px-3 py-2">{usage.quantity_portions}</td>
                                                <td className="px-3 py-2">
                                                    {usage.is_active ? 'Activa' : 'Inactiva'}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="flex flex-wrap gap-3">
                                                        {user.can_manage_inventory && (
                                                            <Link
                                                                href={route('products.usages.edit', [product.id, usage.id])}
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
                                                                onClick={() => onDelete(usage)}
                                                            >
                                                                Eliminar
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {usages.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-3 py-6 text-center text-muted">
                                                    Este producto aún no tiene insumos en su receta.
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
