import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import Checkbox from '@/Components/Checkbox';
import DangerButton from '@/Components/DangerButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { FormEventHandler } from 'react';

type PM = { value: string; label: string };
type Variant = { id: number; name: string; visible_en_web: boolean; is_active: boolean };
type Product = { id: number; name: string; description: string|null; price_bs: string; visible_en_web: boolean; is_promo: boolean; is_featured: boolean; points_multiplier: string; is_active: boolean; variants: Variant[] };
type FormData = { name: string; description: string; price_bs: string; visible_en_web: boolean; is_promo: boolean; is_featured: boolean; points_multiplier: string; is_active: boolean; };

export default function Edit({ product, points_multipliers }: PageProps<{ product: Product; points_multipliers: PM[] }>) {
    const user = usePage<PageProps>().props.auth.user;
    const { data, setData, patch, processing, errors } = useForm<FormData>({
        name: product.name ?? '', description: product.description ?? '', price_bs: String(product.price_bs ?? ''), visible_en_web: !!product.visible_en_web, is_promo: !!product.is_promo, is_featured: !!product.is_featured, points_multiplier: String(product.points_multiplier ?? '1.00'), is_active: !!product.is_active,
    });
    const variantForm = useForm({ name: '', visible_en_web: true, is_active: true });

    const submit: FormEventHandler = (e) => { e.preventDefault(); patch(route('products.update', product.id)); };
    const submitVariant: FormEventHandler = (e) => { e.preventDefault(); variantForm.post(route('products.variants.store', product.id), { preserveScroll: true, onSuccess: () => variantForm.reset() }); };
    const deleteVariant = (id: number) => { if (confirm('?Eliminar sabor/variante?')) router.delete(route('products.variants.destroy', { product: product.id, variant: id }), { preserveScroll: true }); };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-foreground">Editar producto</h2>}>
            <Head title="Editar producto" />
            <div className="py-12"><div className="mx-auto max-w-4xl space-y-6 sm:px-6 lg:px-8">
                <div className="card-jardin p-6">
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
                        <div className="flex items-center gap-4"><PrimaryButton disabled={processing}>Actualizar</PrimaryButton><Link href={route('products.index')} className="text-sm text-muted hover:underline">Volver</Link></div>
                    </form>
                </div>

                <div className="card-jardin p-6">
                    <h3 className="text-lg font-medium text-foreground">Sabores / Variantes</h3>
                    <p className="mt-1 text-sm text-muted">Configura los sabores disponibles (ej. Vainilla, Chocolate). Asistente/Admin/Propietario pueden agregar.</p>
                    <ul className="mt-4 divide-y divide-border">
                        {(product.variants || []).map((v) => (
                            <li key={v.id} className="flex items-center justify-between py-2 text-sm">
                                <span>{v.name} <span className="text-muted">({v.visible_en_web ? 'web' : 'no web'}{v.is_active ? '' : ', inactivo'})</span></span>
                                {user.can_delete_records && <button type="button" className="text-bark hover:underline" onClick={() => deleteVariant(v.id)}>Eliminar</button>}
                            </li>
                        ))}
                        {(!product.variants || product.variants.length === 0) && <li className="py-2 text-sm text-muted">Sin variantes/sabores.</li>}
                    </ul>
                    <form onSubmit={submitVariant} className="mt-4 flex flex-wrap items-end gap-3">
                        <div className="min-w-[220px] flex-1"><InputLabel htmlFor="variant_name" value="Nuevo sabor/variante" /><TextInput id="variant_name" className="mt-1 block w-full" value={variantForm.data.name} onChange={(e) => variantForm.setData('name', e.target.value)} required /><InputError message={variantForm.errors.name} className="mt-2" /></div>
                        <label className="flex items-center gap-2 pb-2"><Checkbox checked={variantForm.data.visible_en_web} onChange={(e) => variantForm.setData('visible_en_web', e.target.checked)} /><span className="text-sm text-foreground">Web</span></label>
                        <PrimaryButton disabled={variantForm.processing}>Agregar</PrimaryButton>
                    </form>
                </div>
            </div></div>
        </AuthenticatedLayout>
    );
}
