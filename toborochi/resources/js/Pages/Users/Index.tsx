import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { PageProps } from '@/types';

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: string | null;
    role_label: string | null;
    created_at: string | null;
};

export default function Index({ users }: PageProps<{ users: UserRow[] }>) {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-foreground">
                    Usuarios
                </h2>
            }
        >
            <Head title="Usuarios" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="card-jardin overflow-hidden">
                        <div className="p-6 text-foreground">
                            <p className="mb-4 text-sm text-muted">
                                Gesti�n de usuarios (solo roles autorizados). La eliminaci�n est� reservada al Administrador.
                            </p>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border text-sm">
                                    <thead>
                                        <tr className="text-left text-muted">
                                            <th className="px-3 py-2">Nombre</th>
                                            <th className="px-3 py-2">Email</th>
                                            <th className="px-3 py-2">Rol</th>
                                            <th className="px-3 py-2">Creado</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {users.map((u) => (
                                            <tr key={u.id}>
                                                <td className="px-3 py-2">{u.name}</td>
                                                <td className="px-3 py-2">{u.email}</td>
                                                <td className="px-3 py-2">{u.role_label ?? u.role}</td>
                                                <td className="px-3 py-2">{u.created_at ?? '-'}</td>
                                            </tr>
                                        ))}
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
