import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

type Option = { id: number; product_name?: string|null; variant_name?: string|null };
type Item = { id: number; label: string; quantity: number; options: Option[] };
type ComboRow = { id: number; name: string; price_bs: string; visible_en_web: boolean; is_promo: boolean; points_multiplier: string; items: Item[] };

export default function Index({ combos }: PageProps<{ combos: ComboRow[] }>) {
    const user = usePage<PageProps>().props.auth.user;
    const { delete: destroy, processing } = useForm();
    const onDelete = (id: number) => { if (confirm('?Eliminar combo? (soft delete)')) destroy(route('combos.destroy', id)); };

    return (
        <AuthenticatedLayout header={<div className="flex items-center justify-between gap-4"><h2 className="text-xl font-semibold leading-tight text-foreground">Combos</h2><Link href={route('combos.create')} className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-hover">Nuevo combo</Link></div>}>
            <Head title="Combos" />
            <div className="py-12"><div className="mx-auto max-w-7xl sm:px-6 lg:px-8"><div className="card-jardin overflow-hidden"><div className="p-6 text-foreground">
                <p className="mb-4 text-sm text-muted">Combos din?micos (componentes configurables). Eliminar: solo Administrador.</p>
                <div className="space-y-4">
                    {combos.map((c) => (
                        <div key={c.id} className="rounded border border-border p-4">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <div className="font-semibold">{c.name} {c.is_promo && <span className="ml-2 badge-promo rounded px-2 py-0.5 text-xs font-semibold">Promo</span>}</div>
                                    <div className="text-sm text-muted">Bs {c.price_bs} ? Puntos/Bs: {c.points_multiplier} ? Web: {c.visible_en_web ? 'S?' : 'No'}</div>
                                    <ul className="mt-2 list-disc pl-5 text-sm text-foreground">
                                        {c.items?.map((it) => (
                                            <li key={it.id}>{it.quantity}x {it.label}: {it.options?.map(o => o.variant_name ? `${o.product_name} (${o.variant_name})` : o.product_name).join(' / ') || '-'}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="flex gap-3 text-sm">
                                    <Link className="text-secondary-text hover:underline" href={route('combos.edit', c.id)}>Editar</Link>
                                    {user.can_delete_records && <button type="button" className="text-bark hover:underline disabled:opacity-50" disabled={processing} onClick={() => onDelete(c.id)}>Eliminar</button>}
                                </div>
                            </div>
                        </div>
                    ))}
                    {combos.length === 0 && <div className="py-6 text-center text-sm text-muted">No hay combos.</div>}
                </div>
            </div></div></div></div>
        </AuthenticatedLayout>
    );
}
