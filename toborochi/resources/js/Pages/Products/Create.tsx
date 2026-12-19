import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import Checkbox from '@/Components/Checkbox';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

type PM = { value: string; label: string };
type FormData = { name: string; description: string; price_bs: string; visible_en_web: boolean; is_promo: boolean; is_featured: boolean; points_multiplier: string; is_active: boolean; };

export default function Create({ points_multipliers }: { points_multipliers: PM[] }) {
    const { data, setData, post, processing, errors } = useForm<FormData>({
        name: '', description: '', price_bs: '', visible_en_web: false, is_promo: false, is_featured: false, points_multiplier: '1.00', is_active: true,
    });
    const submit: FormEventHandler = (e) => { e.preventDefault(); post(route('products.store')); };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-foreground">Nuevo producto</h2>}>
            <Head title="Nuevo producto" />
            <div className="py-12"><div className="mx-auto max-w-3xl sm:px-6 lg:px-8"><div className="card-jardin p-6">
                <form onSubmit={submit} className="space-y-4">
                    <div><InputLabel htmlFor="name" value="Nombre *" /><TextInput id="name" className="mt-1 block w-full" value={data.name} onChange={(e) => setData('name', e.target.value)} required /><InputError message={errors.name} className="mt-2" /></div>
                    <div><InputLabel htmlFor="description" value="Descripci?n" /><textarea id="description" className="mt-1 block w-full rounded-md border-border shadow-sm focus:border-secondary-text focus:ring-brand-text" value={data.description} onChange={(e) => setData('description', e.target.value)} /><InputError message={errors.description} className="mt-2" /></div>
                    <div><InputLabel htmlFor="price_bs" value="Precio (Bs) *" /><TextInput id="price_bs" type="number" step="0.01" min="0" className="mt-1 block w-full" value={data.price_bs} onChange={(e) => setData('price_bs', e.target.value)} required /><InputError message={errors.price_bs} className="mt-2" /></div>
                    <div><InputLabel htmlFor="points_multiplier" value="Puntos por Bs (promo/descuento) *" />
                        <select id="points_multiplier" className="mt-1 block w-full rounded-md border-border shadow-sm focus:border-secondary-text focus:ring-brand-text" value={data.points_multiplier} onChange={(e) => setData('points_multiplier', e.target.value)}>
                            {points_multipliers.map((pm) => <option key={pm.value} value={pm.value}>{pm.label}</option>)}
                        </select><InputError message={errors.points_multiplier} className="mt-2" /></div>
                    <div className="flex flex-wrap gap-6">
                        <label className="flex items-center gap-2"><Checkbox checked={data.visible_en_web} onChange={(e) => setData('visible_en_web', e.target.checked)} /><span className="text-sm text-foreground">Visible en web</span></label>
                        <label className="flex items-center gap-2"><Checkbox checked={data.is_promo} onChange={(e) => setData('is_promo', e.target.checked)} /><span className="text-sm text-foreground">Promoci?n</span></label>
                        <label className="flex items-center gap-2"><Checkbox checked={data.is_featured} onChange={(e) => setData('is_featured', e.target.checked)} /><span className="text-sm text-foreground">Destacado</span></label>
                        <label className="flex items-center gap-2"><Checkbox checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} /><span className="text-sm text-foreground">Activo</span></label>
                    </div>
                    <div className="flex items-center gap-4"><PrimaryButton disabled={processing}>Guardar</PrimaryButton><Link href={route('products.index')} className="text-sm text-muted hover:underline">Cancelar</Link></div>
                </form>
            </div></div></div>
        </AuthenticatedLayout>
    );
}
