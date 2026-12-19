import { ChartIcon } from '@/Components/AppIcons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';

type LowStockSupply = {
    id: number;
    name: string;
    stock_portions: string;
    min_stock_portions: string;
    is_low_stock: boolean;
};

type SalesSummary = {
    available: boolean;
    total_bs: string;
    transactions: number;
    message: string;
};

type DashboardProps = {
    low_stock_supplies: LowStockSupply[];
    sales_summary: SalesSummary;
    charts: Record<string, unknown[]>;
};

const CHART_SLOTS = [
    {
        title: 'Por franja horaria',
        description: 'Se habilita al registrar el POS.',
    },
    {
        title: 'Por vendedor',
        description: 'Se habilita al registrar el POS.',
    },
    {
        title: 'Por producto/categoría',
        description: 'Se habilita al registrar el POS.',
    },
] as const;

export default function Dashboard({
    low_stock_supplies,
    sales_summary,
}: PageProps<DashboardProps>) {
    const alertCount = low_stock_supplies.length;
    const hasSales = sales_summary.available;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-semibold leading-tight text-foreground">
                            Dashboard operativo
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            Resumen de operación de Toborochi.
                        </p>
                    </div>
                    <span className="badge-bloom-suave">Panel interno</span>
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <section
                        aria-label="Resumen operativo"
                        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                    >
                        <article className="card-jardin p-5">
                            <div className="flex items-start justify-between gap-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                                    Ventas del día
                                </p>
                                <span className={hasSales ? 'badge-leaf' : 'badge-bark'}>
                                    {hasSales ? 'En vivo' : 'Fase 5 pendiente'}
                                </span>
                            </div>
                            <p className="mt-3 text-3xl font-semibold text-foreground">
                                {hasSales ? sales_summary.total_bs : '—'}
                                {hasSales && (
                                    <span className="ms-1 text-sm font-medium text-muted">
                                        Bs
                                    </span>
                                )}
                            </p>
                            <p className="mt-1 text-xs text-muted" role="status">
                                {sales_summary.message}
                            </p>
                        </article>

                        <article className="card-jardin p-5">
                            <div className="flex items-start justify-between gap-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                                    Transacciones
                                </p>
                                <span className="badge-fruit">Hoy</span>
                            </div>
                            <p className="mt-3 text-3xl font-semibold text-foreground">
                                {hasSales ? sales_summary.transactions : '—'}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                                Operaciones confirmadas en el día.
                            </p>
                        </article>

                        <article className="card-jardin p-5">
                            <div className="flex items-start justify-between gap-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                                    Alertas de stock
                                </p>
                                <span className="badge-bloom-suave">{alertCount}</span>
                            </div>
                            <p className="mt-3 text-3xl font-semibold text-foreground">
                                {alertCount}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                                Insumos en o por debajo del umbral.
                            </p>
                        </article>
                    </section>

                    <section
                        aria-labelledby="sales-summary-heading"
                        className="card-jardin p-6"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3
                                    id="sales-summary-heading"
                                    className="text-lg font-semibold text-foreground"
                                >
                                    Consolidado de ventas
                                </h3>
                                <p className="mt-1 text-sm text-muted">
                                    Totales, gráficos y desgloses se activan con el POS.
                                </p>
                            </div>
                            <span className="badge-bark">Fase 5 pendiente</span>
                        </div>
                        <p
                            className="mt-4 rounded-lg border border-dashed border-border bg-surface-elevated p-4 text-sm text-muted"
                            role="status"
                        >
                            {sales_summary.message}
                        </p>
                    </section>

                    <section
                        aria-labelledby="low-stock-heading"
                        className="card-jardin p-6"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h3
                                    id="low-stock-heading"
                                    className="text-lg font-semibold text-foreground"
                                >
                                    Alertas de stock bajo
                                </h3>
                                <p className="mt-1 text-sm text-muted">
                                    Prioriza la compra de envases para reponer porciones.
                                </p>
                            </div>
                            <Link
                                href={route('supplies.index')}
                                className="text-sm font-medium text-secondary-text hover:underline"
                            >
                                Ver insumos
                            </Link>
                        </div>

                        {low_stock_supplies.length === 0 ? (
                            <div className="mt-5 rounded-lg border border-dashed border-border bg-surface-elevated p-6 text-center">
                                <p className="text-sm font-medium text-foreground">
                                    Sin alertas por ahora
                                </p>
                                <p className="mt-1 text-xs text-muted" role="status">
                                    Todos los insumos están sobre su umbral mínimo.
                                </p>
                            </div>
                        ) : (
                            <ul className="mt-5 divide-y divide-border">
                                {low_stock_supplies.map((supply) => {
                                    const isOut =
                                        Number.parseFloat(supply.stock_portions) <= 0;

                                    return (
                                        <li
                                            key={supply.id}
                                            className="flex flex-wrap items-center justify-between gap-3 py-3"
                                        >
                                            <span className="flex items-center gap-3">
                                                <span
                                                    aria-hidden="true"
                                                    className={`h-2.5 w-2.5 rounded-full ${
                                                        isOut
                                                            ? 'bg-brand-text'
                                                            : 'bg-success-text'
                                                    }`}
                                                />
                                                <span>
                                                    <span className="block font-medium text-foreground">
                                                        {supply.name}
                                                    </span>
                                                    <span className="block text-xs text-muted">
                                                        {isOut
                                                            ? 'Agotado'
                                                            : 'Bajo umbral'}
                                                    </span>
                                                </span>
                                            </span>
                                            <span
                                                className={
                                                    isOut
                                                        ? 'badge-bloom-suave'
                                                        : 'badge-fruit'
                                                }
                                            >
                                                {supply.stock_portions} / mín.{' '}
                                                {supply.min_stock_portions} porciones
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>

                    <section
                        aria-labelledby="charts-heading"
                        className="card-jardin p-6"
                    >
                        <div>
                            <h3
                                id="charts-heading"
                                className="text-lg font-semibold text-foreground"
                            >
                                Indicadores visuales
                            </h3>
                            <p className="mt-1 text-sm text-muted">
                                Los gráficos se muestran aquí sin datos simulados.
                            </p>
                        </div>
                        <div className="mt-5 grid gap-4 md:grid-cols-3">
                            {CHART_SLOTS.map((slot) => (
                                <article
                                    key={slot.title}
                                    className="flex min-h-40 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-elevated p-5 text-center"
                                >
                                    <ChartIcon className="h-7 w-7 text-secondary-text" />
                                    <h4 className="mt-3 text-sm font-semibold text-foreground">
                                        {slot.title}
                                    </h4>
                                    <p className="mt-1 text-xs text-muted">
                                        {slot.description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
