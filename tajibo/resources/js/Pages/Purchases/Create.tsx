import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

type SupplyOption = {
    id: number;
    name: string;
    yield_per_container: string;
};

type PurchaseForm = {
    supply_id: string;
    quantity_containers: string;
    unit_cost_bs: string;
    purchased_at: string;
    reference: string;
};

export default function Create({
    supplies,
    today,
}: PageProps<{ supplies: SupplyOption[]; today: string }>) {
    const { data, setData, post, processing, errors } = useForm<PurchaseForm>({
        supply_id: supplies[0]?.id ? String(supplies[0].id) : '',
        quantity_containers: '1',
        unit_cost_bs: '',
        purchased_at: today,
        reference: '',
    });

    const selectedSupply = supplies.find((supply) => String(supply.id) === data.supply_id);

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        post(route('purchases.store'));
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-foreground">Registrar compra</h2>}>
            <Head title="Registrar compra" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <div className="card-jardin p-6">
                        {supplies.length === 0 ? (
                            <p className="text-sm text-muted" role="status">
                                Primero registre un insumo activo.
                            </p>
                        ) : (
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <InputLabel htmlFor="supply_id" value="Insumo *" />
                                    <select
                                        id="supply_id"
                                        className="mt-1 block w-full rounded-md border-border shadow-sm focus:border-secondary-text focus:ring-brand-text"
                                        value={data.supply_id}
                                        onChange={(event) => setData('supply_id', event.target.value)}
                                        required
                                        aria-invalid={errors.supply_id ? 'true' : 'false'}
                                    >
                                        <option value="">Seleccione un insumo</option>
                                        {supplies.map((supply) => (
                                            <option key={supply.id} value={supply.id}>
                                                {supply.name} ({supply.yield_per_container} porciones/envase)
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.supply_id} className="mt-2" />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <InputLabel htmlFor="quantity_containers" value="Cantidad de envases *" />
                                        <TextInput
                                            id="quantity_containers"
                                            type="number"
                                            min="1"
                                            step="1"
                                            className="mt-1 block w-full"
                                            value={data.quantity_containers}
                                            onChange={(event) => setData('quantity_containers', event.target.value)}
                                            required
                                        />
                                        <InputError message={errors.quantity_containers} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="unit_cost_bs" value="Costo por envase (Bs) *" />
                                        <TextInput
                                            id="unit_cost_bs"
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            className="mt-1 block w-full"
                                            value={data.unit_cost_bs}
                                            onChange={(event) => setData('unit_cost_bs', event.target.value)}
                                            required
                                        />
                                        <InputError message={errors.unit_cost_bs} className="mt-2" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <InputLabel htmlFor="purchased_at" value="Fecha de compra *" />
                                        <TextInput
                                            id="purchased_at"
                                            type="date"
                                            className="mt-1 block w-full"
                                            value={data.purchased_at}
                                            onChange={(event) => setData('purchased_at', event.target.value)}
                                            required
                                        />
                                        <InputError message={errors.purchased_at} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="reference" value="Referencia (factura)" />
                                        <TextInput
                                            id="reference"
                                            className="mt-1 block w-full"
                                            value={data.reference}
                                            onChange={(event) => setData('reference', event.target.value)}
                                        />
                                        <InputError message={errors.reference} className="mt-2" />
                                    </div>
                                </div>

                                {selectedSupply && (
                                    <p className="rounded-md bg-surface-elevated p-3 text-sm text-foreground">
                                        Se sumarán {selectedSupply.yield_per_container} porciones por envase al stock.
                                    </p>
                                )}

                                <div className="flex items-center gap-4">
                                    <PrimaryButton disabled={processing}>Guardar compra</PrimaryButton>
                                    <Link href={route('purchases.index')} className="text-sm text-muted hover:underline">
                                        Cancelar
                                    </Link>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
