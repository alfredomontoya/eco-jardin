import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { PageProps } from "@/types";
import { Head, Link, useForm, usePage } from "@inertiajs/react";

type ClientRow = {
    id: number;
    nombre_completo: string;
    nick: string;
    ci: string | null;
    email: string | null;
    telefono: string | null;
    direccion: string | null;
    created_at?: string | null;
};

export default function Index({ clients }: PageProps<{ clients: ClientRow[] }>) {
    const user = usePage<PageProps>().props.auth.user;
    const { delete: destroy, processing } = useForm();

    const onDelete = (id: number) => {
        if (!confirm("�Eliminar este cliente? (soft delete)")) return;
        destroy(route("clients.destroy", id));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-foreground">Clientes</h2>
                    <Link
                        href={route("clients.create")}
                        className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-hover"
                    >
                        Nuevo cliente
                    </Link>
                </div>
            }
        >
            <Head title="Clientes" />
            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="card-jardin overflow-hidden">
                        <div className="p-6 text-foreground">
                            <p className="mb-4 text-sm text-muted">
                                Registro de clientes/socios. La eliminaci�n est� reservada al Administrador.
                            </p>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border text-sm">
                                    <thead>
                                        <tr className="text-left text-muted">
                                            <th className="px-3 py-2">Nombre</th>
                                            <th className="px-3 py-2">Nick</th>
                                            <th className="px-3 py-2">CI</th>
                                            <th className="px-3 py-2">Tel�fono</th>
                                            <th className="px-3 py-2">Correo</th>
                                            <th className="px-3 py-2">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {clients.map((c) => (
                                            <tr key={c.id}>
                                                <td className="px-3 py-2">{c.nombre_completo}</td>
                                                <td className="px-3 py-2">{c.nick}</td>
                                                <td className="px-3 py-2">{c.ci ?? "-"}</td>
                                                <td className="px-3 py-2">{c.telefono ?? "-"}</td>
                                                <td className="px-3 py-2">{c.email ?? "-"}</td>
                                                <td className="px-3 py-2">
                                                    <div className="flex gap-3">
                                                        <Link className="text-secondary-text hover:underline" href={route("clients.edit", c.id)}>
                                                            Editar
                                                        </Link>
                                                        {user.can_delete_records && (
                                                            <button
                                                                type="button"
                                                                className="text-bark hover:underline disabled:opacity-50"
                                                                disabled={processing}
                                                                onClick={() => onDelete(c.id)}
                                                            >
                                                                Eliminar
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {clients.length === 0 && (
                                            <tr>
                                                <td className="px-3 py-6 text-center text-muted" colSpan={6}>
                                                    No hay clientes registrados.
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
