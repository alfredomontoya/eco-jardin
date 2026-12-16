import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';

type PurchaseRow = {
    id: number;
    supply_name: string | null;
    quantity_containers: number;
    unit_cost_bs: string;
    total_cost_bs: string;
    purchased_at: string | null;
    reference: string | null;
    user_name: string | null;
};

export default function Index({ purchases }: PageProps<{ purchases: PurchaseRow[] }>) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-foreground">Compras de envases</h2>
                    <Link
                        href={route('purchases.create')}
                        className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-hover"
                    >
                        Registrar compra
                    </Link>
                </div>
            }
        >
            <Head title="Compras" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="card-jardin overflow-hidden">
                        <div className="p-6 text-foreground">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border text-sm">
                                    <caption className="sr-only">Historial de compras de envases</caption>
                                    <thead className="bg-surface-elevated text-left text-xs uppercase tracking-wide text-muted">
                                        <tr>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Fecha</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Insumo</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Envases</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Costo/envase (Bs)</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Total (Bs)</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Referencia</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Registrado por</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {purchases.map((purchase) => (
                                            <tr key={purchase.id}>
                                                <td className="px-3 py-2">{purchase.purchased_at ?? '-'}</td>
                                                <th scope="row" className="px-3 py-2 text-left font-medium">
                                                    {purchase.supply_name ?? 'Insumo eliminado'}
                                                </th>
                                                <td className="px-3 py-2">{purchase.quantity_containers}</td>
                                                <td className="px-3 py-2">{purchase.unit_cost_bs}</td>
                                                <td className="px-3 py-2 font-medium">{purchase.total_cost_bs}</td>
                                                <td className="px-3 py-2">{purchase.reference ?? '-'}</td>
                                                <td className="px-3 py-2">{purchase.user_name ?? '-'}</td>
                                            </tr>
                                        ))}
                                        {purchases.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="px-3 py-6 text-center text-muted">
                                                    No hay compras registradas.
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
