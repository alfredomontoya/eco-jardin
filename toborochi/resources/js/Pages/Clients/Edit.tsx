import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import PrimaryButton from "@/Components/PrimaryButton";
import TextInput from "@/Components/TextInput";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { PageProps } from "@/types";
import { Head, Link, useForm } from "@inertiajs/react";
import { FormEventHandler } from "react";

type Client = {
    id: number;
    nombre_completo: string;
    nick: string;
    ci: string | null;
    email: string | null;
    telefono: string | null;
    direccion: string | null;
};

type ClientForm = {
    nombre_completo: string;
    nick: string;
    ci: string;
    email: string;
    telefono: string;
    direccion: string;
};

export default function Edit({ client }: PageProps<{ client: Client }>) {
    const { data, setData, patch, processing, errors } = useForm<ClientForm>({
        nombre_completo: client.nombre_completo ?? "",
        nick: client.nick ?? "",
        ci: client.ci ?? "",
        email: client.email ?? "",
        telefono: client.telefono ?? "",
        direccion: client.direccion ?? "",
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route("clients.update", client.id));
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-foreground">Editar cliente</h2>}>
            <Head title="Editar cliente" />
            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <div className="card-jardin p-6">
                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <InputLabel htmlFor="nombre_completo" value="Nombre completo *" />
                                <TextInput id="nombre_completo" className="mt-1 block w-full" value={data.nombre_completo} onChange={(e) => setData("nombre_completo", e.target.value)} required />
                                <InputError message={errors.nombre_completo} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel htmlFor="nick" value="Nick * (�nico)" />
                                <TextInput id="nick" className="mt-1 block w-full" value={data.nick} onChange={(e) => setData("nick", e.target.value)} required />
                                <InputError message={errors.nick} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel htmlFor="ci" value="CI (opcional, �nico)" />
                                <TextInput id="ci" className="mt-1 block w-full" value={data.ci} onChange={(e) => setData("ci", e.target.value)} />
                                <InputError message={errors.ci} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel htmlFor="email" value="Correo" />
                                <TextInput id="email" type="email" className="mt-1 block w-full" value={data.email} onChange={(e) => setData("email", e.target.value)} />
                                <InputError message={errors.email} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel htmlFor="telefono" value="Tel�fono" />
                                <TextInput id="telefono" className="mt-1 block w-full" value={data.telefono} onChange={(e) => setData("telefono", e.target.value)} />
                                <InputError message={errors.telefono} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel htmlFor="direccion" value="Direcci�n" />
                                <TextInput id="direccion" className="mt-1 block w-full" value={data.direccion} onChange={(e) => setData("direccion", e.target.value)} />
                                <InputError message={errors.direccion} className="mt-2" />
                            </div>
                            <div className="flex items-center gap-4">
                                <PrimaryButton disabled={processing}>Actualizar</PrimaryButton>
                                <Link href={route("clients.index")} className="text-sm text-muted hover:underline">Cancelar</Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
