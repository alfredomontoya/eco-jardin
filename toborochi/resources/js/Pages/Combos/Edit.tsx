import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import Checkbox from '@/Components/Checkbox';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

type PM = { value: string; label: string };
type VariantOpt = { id: number; name: string; is_active: boolean };
type ProductOpt = { id: number; name: string; price_bs: string; is_active: boolean; variants: VariantOpt[] };
type OptionForm = { product_id: string; product_variant_id: string };
type ItemForm = { label: string; quantity: number; options: OptionForm[] };
type ComboOption = { id: number; product_id: number; product_variant_id: number | null };
type ComboItem = { id: number; label: string; quantity: number; options: ComboOption[] };
type Combo = { id: number; name: string; description: string | null; price_bs: string; visible_en_web: boolean; is_promo: boolean; is_featured: boolean; points_multiplier: string; is_active: boolean; items: ComboItem[] };
type FormData = { name: string; description: string; price_bs: string; visible_en_web: boolean; is_promo: boolean; is_featured: boolean; points_multiplier: string; is_active: boolean; items: ItemForm[] };

const emptyOption = (productId = ''): OptionForm => ({ product_id: productId, product_variant_id: '' });
const emptyItem = (productId = ''): ItemForm => ({ label: '', quantity: 1, options: [emptyOption(productId)] });
const toForm = (combo: Combo): FormData => ({
    name: combo.name ?? '', description: combo.description ?? '', price_bs: String(combo.price_bs ?? ''),
    visible_en_web: !!combo.visible_en_web, is_promo: !!combo.is_promo, is_featured: !!combo.is_featured,
    points_multiplier: String(combo.points_multiplier ?? '1.00'), is_active: !!combo.is_active,
    items: (combo.items ?? []).map((i) => ({
        label: i.label, quantity: i.quantity,
        options: (i.options ?? []).map((o) => ({ product_id: String(o.product_id), product_variant_id: o.product_variant_id ? String(o.product_variant_id) : '' })),
    })),
});

export default function Edit({ combo, points_multipliers, products }: PageProps<{ combo: Combo; points_multipliers: PM[]; products: ProductOpt[] }>) {
    const defaultProduct = products[0]?.id ? String(products[0].id) : '';
    const { data, setData, patch, processing, errors } = useForm<FormData>(toForm(combo));

    const setItem = (index: number, patchData: Partial<ItemForm>) => {
        const items = [...data.items];
        items[index] = { ...items[index], ...patchData };
        setData('items', items);
    };
    const setOption = (itemIndex: number, optionIndex: number, patchData: Partial<OptionForm>) => {
        const items = [...data.items];
        const options = [...items[itemIndex].options];
        options[optionIndex] = { ...options[optionIndex], ...patchData };
        if (patchData.product_id !== undefined) options[optionIndex].product_variant_id = '';
        items[itemIndex] = { ...items[itemIndex], options };
        setData('items', items);
    };
    const addItem = () => setData('items', [...data.items, emptyItem(defaultProduct)]);
    const removeItem = (index: number) => setData('items', data.items.filter((_, i) => i !== index));
    const addOption = (itemIndex: number) => {
        const items = [...data.items];
        items[itemIndex] = { ...items[itemIndex], options: [...items[itemIndex].options, emptyOption(defaultProduct)] };
        setData('items', items);
    };
    const removeOption = (itemIndex: number, optionIndex: number) => {
        const items = [...data.items];
        items[itemIndex] = { ...items[itemIndex], options: items[itemIndex].options.filter((_, i) => i !== optionIndex) };
        setData('items', items);
    };

    const submit: FormEventHandler = (e) => { e.preventDefault(); patch(route('combos.update', combo.id)); };
    const err = (key: string) => (errors as Record<string, string>)[key];

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-foreground">Editar combo</h2>}>
            <Head title="Editar combo" />
            <div className="py-12"><div className="mx-auto max-w-5xl sm:px-6 lg:px-8"><div className="card-jardin p-6">
                <form onSubmit={submit} className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div><InputLabel htmlFor="name" value="Nombre *" /><TextInput id="name" className="mt-1 block w-full" value={data.name} onChange={(e) => setData('name', e.target.value)} required /><InputError message={errors.name} className="mt-2" /></div>
                        <div><InputLabel htmlFor="price_bs" value="Precio (Bs) *" /><TextInput id="price_bs" type="number" step="0.01" min="0" className="mt-1 block w-full" value={data.price_bs} onChange={(e) => setData('price_bs', e.target.value)} required /><InputError message={errors.price_bs} className="mt-2" /></div>
                    </div>
                    <div><InputLabel htmlFor="description" value="Descripci?n" /><textarea id="description" className="mt-1 block w-full rounded-md border-border shadow-sm focus:border-secondary-text focus:ring-brand-text" value={data.description} onChange={(e) => setData('description', e.target.value)} /><InputError message={errors.description} className="mt-2" /></div>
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

                    <div className="border-t pt-4">
                        <div className="flex items-center justify-between"><h3 className="text-lg font-medium text-foreground">Componentes del combo</h3><button type="button" className="rounded-md border border-border px-3 py-2 text-sm hover:bg-surface-elevated" onClick={addItem}>Agregar componente</button></div>
                        <p className="mt-1 text-sm text-muted">Cada componente define qu? producto (y opcionalmente sabor/variante) puede elegir el cliente. Ej: 1 Batido (Vainilla/Chocolate/etc.)</p>
                        <div className="mt-4 space-y-4">
                            {data.items.map((item, itemIndex) => (
                                <div key={itemIndex} className="rounded-md border border-border p-4">
                                    <div className="flex flex-wrap items-end gap-3">
                                        <div className="min-w-[220px] flex-1"><InputLabel value={`Etiqueta componente #${itemIndex + 1} *`} /><TextInput className="mt-1 block w-full" value={item.label} onChange={(e) => setItem(itemIndex, { label: e.target.value })} placeholder="Ej. Batido, T?, Wafle" required /><InputError message={err(`items.${itemIndex}.label`)} className="mt-2" /></div>
                                        <div className="w-28"><InputLabel value="Cantidad *" /><TextInput type="number" min={1} className="mt-1 block w-full" value={item.quantity} onChange={(e) => setItem(itemIndex, { quantity: Number(e.target.value) })} required /><InputError message={err(`items.${itemIndex}.quantity`)} className="mt-2" /></div>
                                        {data.items.length > 1 && <button type="button" className="pb-2 text-sm text-bark hover:underline" onClick={() => removeItem(itemIndex)}>Quitar componente</button>}
                                    </div>
                                    <div className="mt-3 space-y-2">
                                        <div className="flex items-center justify-between"><p className="text-sm font-medium text-foreground">Opciones permitidas</p><button type="button" className="text-sm text-secondary-text hover:underline" onClick={() => addOption(itemIndex)}>+ Opci?n</button></div>
                                        {item.options.map((opt, optionIndex) => {
                                            const selectedProduct = products.find((p) => String(p.id) === opt.product_id);
                                            const variants = selectedProduct?.variants ?? [];
                                            return (
                                                <div key={optionIndex} className="grid gap-2 rounded border border-border bg-surface-elevated p-3 sm:grid-cols-2">
                                                    <div>
                                                        <InputLabel value="Producto *" />
                                                        <select className="mt-1 block w-full rounded-md border-border shadow-sm focus:border-secondary-text focus:ring-brand-text" value={opt.product_id} onChange={(e) => setOption(itemIndex, optionIndex, { product_id: e.target.value })} required>
                                                            <option value="">Seleccione...</option>
                                                            {products.map((p) => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                                                        </select>
                                                        <InputError message={err(`items.${itemIndex}.options.${optionIndex}.product_id`)} className="mt-2" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center justify-between"><InputLabel value="Variante/sabor (opcional)" />{item.options.length > 1 && <button type="button" className="text-xs text-bark hover:underline" onClick={() => removeOption(itemIndex, optionIndex)}>Quitar</button>}</div>
                                                        <select className="mt-1 block w-full rounded-md border-border shadow-sm focus:border-secondary-text focus:ring-brand-text" value={opt.product_variant_id} onChange={(e) => setOption(itemIndex, optionIndex, { product_variant_id: e.target.value })} disabled={!opt.product_id}>
                                                            <option value="">Cualquier variante / sin variante</option>
                                                            {variants.map((v) => <option key={v.id} value={String(v.id)}>{v.name}</option>)}
                                                        </select>
                                                        <InputError message={err(`items.${itemIndex}.options.${optionIndex}.product_variant_id`)} className="mt-2" />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <InputError message={err(`items.${itemIndex}.options`)} className="mt-2" />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <InputError message={errors.items} className="mt-2" />
                    </div>

                    <div className="flex items-center gap-4"><PrimaryButton disabled={processing}>Actualizar combo</PrimaryButton><Link href={route('combos.index')} className="text-sm text-muted hover:underline">Volver</Link></div>
                </form>
            </div></div></div>
        </AuthenticatedLayout>
    );
}
