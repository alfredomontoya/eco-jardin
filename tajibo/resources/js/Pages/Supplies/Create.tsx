import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

type SupplyForm = {
    name: string;
    slug: string;
    description: string;
    yield_per_container: string;
    min_stock_portions: string;
    is_active: boolean;
};

export default function Create() {
    const { data, setData, post, processing, errors } = useForm<SupplyForm>({
        name: '',
        slug: '',
        description: '',
        yield_per_container: '20.00',
        min_stock_portions: '5.00',
        is_active: true,
    });

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        post(route('supplies.store'));
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-foreground">Nuevo insumo</h2>}>
            <Head title="Nuevo insumo" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <div className="card-jardin p-6">
                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <InputLabel htmlFor="name" value="Nombre *" />
                                <TextInput
                                    id="name"
                                    className="mt-1 block w-full"
                                    value={data.name}
                                    onChange={(event) => setData('name', event.target.value)}
                                    required
                                    aria-invalid={errors.name ? 'true' : 'false'}
                                    aria-describedby={errors.name ? 'name-error' : undefined}
                                />
                                <InputError id="name-error" message={errors.name} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="slug" value="Slug (opcional)" />
                                <TextInput
                                    id="slug"
                                    className="mt-1 block w-full"
                                    value={data.slug}
                                    onChange={(event) => setData('slug', event.target.value)}
                                    aria-invalid={errors.slug ? 'true' : 'false'}
                                    aria-describedby={errors.slug ? 'slug-error' : undefined}
                                />
                                <InputError id="slug-error" message={errors.slug} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="description" value="Descripción" />
                                <textarea
                                    id="description"
                                    className="mt-1 block w-full rounded-md border-border shadow-sm focus:border-secondary-text focus:ring-brand-text"
                                    rows={3}
                                    value={data.description}
                                    onChange={(event) => setData('description', event.target.value)}
                                />
                                <InputError message={errors.description} className="mt-2" />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <InputLabel htmlFor="yield_per_container" value="Porciones por envase *" />
                                    <TextInput
                                        id="yield_per_container"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        className="mt-1 block w-full"
                                        value={data.yield_per_container}
                                        onChange={(event) => setData('yield_per_container', event.target.value)}
                                        required
                                        aria-invalid={errors.yield_per_container ? 'true' : 'false'}
                                        aria-describedby={errors.yield_per_container ? 'yield-error' : undefined}
                                    />
                                    <InputError id="yield-error" message={errors.yield_per_container} className="mt-2" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="min_stock_portions" value="Umbral mínimo (porciones) *" />
                                    <TextInput
                                        id="min_stock_portions"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        className="mt-1 block w-full"
                                        value={data.min_stock_portions}
                                        onChange={(event) => setData('min_stock_portions', event.target.value)}
                                        required
                                        aria-invalid={errors.min_stock_portions ? 'true' : 'false'}
                                        aria-describedby={errors.min_stock_portions ? 'min-error' : undefined}
                                    />
                                    <InputError id="min-error" message={errors.min_stock_portions} className="mt-2" />
                                </div>
                            </div>

                            <fieldset className="flex items-center gap-2">
                                <legend className="sr-only">Estado del insumo</legend>
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    className="rounded border-border text-secondary-text focus:ring-brand-text"
                                    checked={data.is_active}
                                    onChange={(event) => setData('is_active', event.target.checked)}
                                />
                                <InputLabel htmlFor="is_active" value="Insumo activo" />
                            </fieldset>

                            <div className="flex items-center gap-4">
                                <PrimaryButton disabled={processing}>Guardar</PrimaryButton>
                                <Link href={route('supplies.index')} className="text-sm text-muted hover:underline">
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
