import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head } from '@inertiajs/react';

type MovementRow = {
    id: number;
    supply_name: string | null;
    movement_type_label: string;
    quantity_portions: string;
    balance_after_portions: string;
    reference: string | null;
    happened_at: string | null;
    user_name: string | null;
};

export default function Index({ movements }: PageProps<{ movements: MovementRow[] }>) {
    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-foreground">Kardex de inventario</h2>}>
            <Head title="Kardex" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="card-jardin overflow-hidden">
                        <div className="p-6 text-foreground">
                            <p className="mb-4 text-sm text-muted">
                                Historial inmutable de entradas y salidas de porciones.
                            </p>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border text-sm">
                                    <caption className="sr-only">Movimientos de inventario por insumo</caption>
                                    <thead className="bg-surface-elevated text-left text-xs uppercase tracking-wide text-muted">
                                        <tr>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Fecha</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Insumo</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Tipo</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Porciones</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Saldo posterior</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Referencia</th>
                                            <th scope="col" className="sticky top-0 bg-surface-elevated px-3 py-2">Usuario</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {movements.map((movement) => (
                                            <tr key={movement.id}>
                                                <td className="px-3 py-2">
                                                    {movement.happened_at
                                                        ? new Date(movement.happened_at).toLocaleString('es-BO')
                                                        : '-'}
                                                </td>
                                                <th scope="row" className="px-3 py-2 text-left font-medium">
                                                    {movement.supply_name ?? 'Insumo eliminado'}
                                                </th>
                                                <td className="px-3 py-2">{movement.movement_type_label}</td>
                                                <td className="px-3 py-2">{movement.quantity_portions}</td>
                                                <td className="px-3 py-2">{movement.balance_after_portions}</td>
                                                <td className="px-3 py-2">{movement.reference ?? '-'}</td>
                                                <td className="px-3 py-2">{movement.user_name ?? '-'}</td>
                                            </tr>
                                        ))}
                                        {movements.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="px-3 py-6 text-center text-muted">
                                                    No hay movimientos registrados.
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
