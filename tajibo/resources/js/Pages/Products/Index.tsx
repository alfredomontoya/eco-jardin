import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

type Variant = { id: number; name: string; visible_en_web: boolean; is_active: boolean };
type ProductRow = {
    id: number;
    name: string;
    price_bs: string;
    visible_en_web: boolean;
    is_promo: boolean;
    points_multiplier: string;
    is_active: boolean;
    variants: Variant[];
};

export default function Index({ products }: PageProps<{ products: ProductRow[] }>) {
    const user = usePage<PageProps>().props.auth.user;
    const { delete: destroy, processing } = useForm();
    const onDelete = (id: number) => {
        if (window.confirm('¿Eliminar producto? (soft delete)')) {
            destroy(route('products.destroy', id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-foreground">Productos</h2>
                    <Link
                        href={route('products.create')}
                        className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-hover"
                    >
                        Nuevo producto
                    </Link>
                </div>
            }
        >
            <Head title="Productos" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="card-jardin overflow-hidden">
                        <div className="p-6 text-foreground">
                            <p className="mb-4 text-sm text-muted">
                                Catálogo base. Puntos por Bs configurables (0 / 0.5 / 1). Eliminar: solo Administrador.
                            </p>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border text-sm">
                                    <caption className="sr-only">Listado de productos del catálogo</caption>
                                    <thead className="bg-surface-elevated text-left text-xs uppercase tracking-wide text-muted">
                                        <tr>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Nombre</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Precio (Bs)</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Puntos/Bs</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Web</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Sabores</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {products.map((product) => (
                                            <tr key={product.id}>
                                                <th scope="row" className="px-3 py-2 text-left font-medium">
                                                    {product.name}
                                                    {product.is_promo && (
                                                        <span className="ms-2 badge-promo rounded px-2 py-0.5 text-xs font-semibold">Promo</span>
                                                    )}
                                                </th>
                                                <td className="px-3 py-2">{product.price_bs}</td>
                                                <td className="px-3 py-2">{product.points_multiplier}</td>
                                                <td className="px-3 py-2">{product.visible_en_web ? 'Sí' : 'No'}</td>
                                                <td className="px-3 py-2">
                                                    {product.variants?.length
                                                        ? product.variants.map((variant) => variant.name).join(', ')
                                                        : '-'}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="flex flex-wrap gap-3">
                                                        <Link className="text-secondary-text hover:underline" href={route('products.edit', product.id)}>
                                                            Editar / Sabores
                                                        </Link>
                                                        {user.can_manage_inventory && (
                                                            <Link
                                                                className="text-secondary-text hover:underline"
                                                                href={route('products.usages.index', product.id)}
                                                            >
                                                                Receta
                                                            </Link>
                                                        )}
                                                        {user.can_delete_records && (
                                                            <button
                                                                type="button"
                                                                className="text-bark hover:underline disabled:opacity-50"
                                                                disabled={processing}
                                                                onClick={() => onDelete(product.id)}
                                                            >
                                                                Eliminar
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {products.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="px-3 py-6 text-center text-muted">
                                                    No hay productos.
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
