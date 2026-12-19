import ApplicationLogo from '@/Components/ApplicationLogo';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';

export default function Welcome({ auth }: PageProps) {
    return (
        <>
            <Head title="Jardín · Toborochi" />

            <div className="bg-jardin-glow min-h-screen text-foreground">
                <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-8">
                    <Link href="/" className="flex items-center gap-3" aria-label="Jardín, inicio">
                        <ApplicationLogo className="h-10 w-auto" />
                        <span className="text-lg font-semibold tracking-wide">
                            Jardín <span className="text-muted">· Toborochi</span>
                        </span>
                    </Link>

                    <nav aria-label="Navegación principal">
                        {auth.user ? (
                            <Link href={route('dashboard')} className="btn-jardin-secundario rounded-md px-4 py-2 text-sm normal-case tracking-normal">
                                Ir al panel
                            </Link>
                        ) : (
                            <Link href={route('login')} className="btn-jardin rounded-md px-4 py-2 text-sm normal-case tracking-normal">
                                Iniciar sesión
                            </Link>
                        )}
                    </nav>
                </header>

                <main className="mx-auto max-w-7xl px-6 pb-16 pt-10 lg:px-8 lg:pt-16">
                    <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_.85fr]">
                        <div>
                            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-success-text">
                                Club de Nutrición Herbalife
                            </p>
                            <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                                Tu jardín de nutrición,{' '}
                                <span className="text-secondary-text">cada día.</span>
                            </h1>
                            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                                Batidos, tés, wafles y combos preparados con dedicación.
                                Consulta sabores, controla porciones y acompaña cada
                                pedido con points y promociones del club.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-4">
                                {auth.user ? (
                                    <Link href={route('dashboard')} className="btn-jardin rounded-md px-5 py-3 text-sm normal-case tracking-normal">
                                        Abrir dashboard
                                    </Link>
                                ) : (
                                    <Link href={route('login')} className="btn-jardin rounded-md px-5 py-3 text-sm normal-case tracking-normal">
                                        Entrar a Toborochi
                                    </Link>
                                )}
                                <span className="badge-promo inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
                                    <span aria-hidden="true">✿</span>
                                    Promociones activas
                                </span>
                            </div>
                        </div>

                        <div className="card-jardin mx-auto w-full max-w-sm p-6 shadow-sm">
                            <ApplicationLogo className="mx-auto h-40 w-40" />
                            <p className="mt-4 text-center text-sm text-muted">
                                El toborochi nos inspira: raíz firme, hojas verdes y
                                flores rosadas.
                            </p>
                        </div>
                    </section>

                    <section className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Servicios del club">
                        <article className="card-jardin p-6">
                            <p className="text-xs font-semibold uppercase tracking-widest text-secondary-text">
                                Catálogo
                            </p>
                            <h2 className="mt-2 text-lg font-semibold">Sabores y combos</h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                Batidos, tés y wafles con variantes configurables y
                                publicación selectiva.
                            </p>
                        </article>

                        <article className="card-jardin p-6">
                            <p className="text-xs font-semibold uppercase tracking-widest text-bark">
                                Operación
                            </p>
                            <h2 className="mt-2 text-lg font-semibold">Pedidos y stock</h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                Cada venta descuenta porciones de los insumos y mantiene
                                el kardex al día.
                            </p>
                        </article>

                        <article className="card-jardin p-6">
                            <p className="text-xs font-semibold uppercase tracking-widest text-brand-text">
                                Club
                            </p>
                            <h2 className="mt-2 text-lg font-semibold">Puntos y campañas</h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                1 Bs equivale a 1 punto. Pronto sorteos, rifas y canjes
                                parametrizables.
                            </p>
                        </article>
                    </section>
                </main>

                <footer className="border-t border-border px-6 py-8 text-center text-sm text-muted">
                    Jardín · Toborochi — Sistema de gestión del club
                </footer>
            </div>
        </>
    );
}
