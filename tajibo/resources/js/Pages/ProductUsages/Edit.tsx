import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

type SupplyOption = { id: number; name: string };
type ProductRef = { id: number; name: string };
type UsageRecord = {
    id: number;
    supply_id: number;
    quantity_portions: string;
    is_active: boolean;
};

type UsageForm = {
    supply_id: string;
    quantity_portions: string;
    is_active: boolean;
};

export default function Edit({
    product,
    usage,
    supplies,
}: PageProps<{ product: ProductRef; usage: UsageRecord; supplies: SupplyOption[] }>) {
    const { data, setData, put, processing, errors } = useForm<UsageForm>({
        supply_id: String(usage.supply_id),
        quantity_portions: usage.quantity_portions,
        is_active: usage.is_active,
    });

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        put(route('products.usages.update', [product.id, usage.id]));
    };

    const selectableSupplies = supplies.some((supply) => supply.id === usage.supply_id)
        ? supplies
        : [...supplies, { id: usage.supply_id, name: 'Insumo inactivo' }];

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-foreground">Editar receta de {product.name}</h2>}>
            <Head title="Editar receta" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <div className="card-jardin p-6">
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
                                    {selectableSupplies.map((supply) => (
                                        <option key={supply.id} value={supply.id}>
                                            {supply.name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.supply_id} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="quantity_portions" value="Porciones por unidad *" />
                                <TextInput
                                    id="quantity_portions"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    className="mt-1 block w-full"
                                    value={data.quantity_portions}
                                    onChange={(event) => setData('quantity_portions', event.target.value)}
                                    required
                                />
                                <InputError message={errors.quantity_portions} className="mt-2" />
                            </div>

                            <fieldset className="flex items-center gap-2">
                                <legend className="sr-only">Estado de la receta</legend>
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    className="rounded border-border text-secondary-text focus:ring-brand-text"
                                    checked={data.is_active}
                                    onChange={(event) => setData('is_active', event.target.checked)}
                                />
                                <InputLabel htmlFor="is_active" value="Receta activa" />
                            </fieldset>

                            <div className="flex items-center gap-4">
                                <PrimaryButton disabled={processing}>Actualizar</PrimaryButton>
                                <Link
                                    href={route('products.usages.index', product.id)}
                                    className="text-sm text-muted hover:underline"
                                >
                                    Cancelar
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
