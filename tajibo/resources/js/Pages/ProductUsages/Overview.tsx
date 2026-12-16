import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Usage = {
    id: number;
    supply_name: string | null;
    quantity_portions: string;
    is_active: boolean;
};

type ProductWithUsages = {
    id: number;
    name: string;
    usages: Usage[];
};

export default function Overview({ products }: PageProps<{ products: ProductWithUsages[] }>) {
    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-foreground">Recetas por producto</h2>}>
            <Head title="Recetas" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="card-jardin overflow-hidden">
                        <div className="p-6 text-foreground">
                            <p className="mb-4 text-sm text-muted">
                                Cada receta define cuántas porciones de un insumo consume una unidad del producto.
                                Los combos resuelven su consumo a partir de los productos de sus opciones.
                            </p>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border text-sm">
                                    <caption className="sr-only">Recetas configuradas por producto</caption>
                                    <thead className="bg-surface-elevated text-left text-xs uppercase tracking-wide text-muted">
                                        <tr>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Producto</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Insumos</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {products.map((product) => (
                                            <tr key={product.id}>
                                                <th scope="row" className="px-3 py-2 text-left font-medium">
                                                    {product.name}
                                                </th>
                                                <td className="px-3 py-2">
                                                    {product.usages.length === 0 ? (
                                                        <span className="text-muted">Sin receta</span>
                                                    ) : (
                                                        <ul className="space-y-1">
                                                            {product.usages.map((usage) => (
                                                                <li key={usage.id}>
                                                                    {usage.supply_name ?? 'Insumo eliminado'}:{' '}
                                                                    {usage.quantity_portions} porciones
                                                                    {!usage.is_active && (
                                                                        <span className="ms-2 text-xs text-muted">(inactiva)</span>
                                                                    )}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <Link
                                                        href={route('products.usages.index', product.id)}
                                                        className="text-secondary-text hover:underline"
                                                    >
                                                        Administrar receta
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                        {products.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="px-3 py-6 text-center text-muted">
                                                    No hay productos registrados.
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
