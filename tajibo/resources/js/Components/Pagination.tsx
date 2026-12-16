import type { PaginationMeta } from '@/types';
import { ChevronLeftIcon, ChevronRightIcon } from '@/Components/AppIcons';

type Props = {
    meta: PaginationMeta;
    onChange: (page: number) => void;
    busy?: boolean;
};

export default function Pagination({ meta, onChange, busy = false }: Props) {
    if (meta.last_page <= 1) {
        return (
            <div className="flex justify-end text-xs text-muted" aria-live="polite">
                {meta.total} registro{meta.total === 1 ? '' : 's'}
            </div>
        );
    }

    const width = 2;
    const start = Math.max(1, meta.current_page - width);
    const end = Math.min(meta.last_page, start + width * 2);
    const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index);

    const buttonClasses =
        'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-text disabled:cursor-not-allowed disabled:opacity-40';

    return (
        <nav
            aria-label="Paginación de resultados"
            className="flex flex-wrap items-center justify-between gap-3"
            aria-busy={busy}
        >
            <p className="text-xs text-muted">
                {meta.from ?? 0}–{meta.to ?? 0} de {meta.total}
            </p>

            <div className="flex items-center gap-1">
                <button
                    type="button"
                    className={`${buttonClasses} text-muted hover:bg-surface-elevated hover:text-foreground`}
                    disabled={meta.current_page === 1 || busy}
                    aria-label="Página anterior"
                    onClick={() => onChange(meta.current_page - 1)}
                >
                    <ChevronLeftIcon className="h-4 w-4" />
                </button>

                {pages.map((page) => (
                    <button
                        key={page}
                        type="button"
                        aria-current={page === meta.current_page ? 'page' : undefined}
                        aria-label={`Página ${page}`}
                        disabled={busy}
                        onClick={() => onChange(page)}
                        className={`${buttonClasses} ${
                            page === meta.current_page
                                ? 'bg-brand text-on-brand'
                                : 'text-muted hover:bg-surface-elevated hover:text-foreground'
                        }`}
                    >
                        {page}
                    </button>
                ))}

                <button
                    type="button"
                    className={`${buttonClasses} text-muted hover:bg-surface-elevated hover:text-foreground`}
                    disabled={meta.current_page === meta.last_page || busy}
                    aria-label="Página siguiente"
                    onClick={() => onChange(meta.current_page + 1)}
                >
                    <ChevronRightIcon className="h-4 w-4" />
                </button>
            </div>
        </nav>
    );
}
