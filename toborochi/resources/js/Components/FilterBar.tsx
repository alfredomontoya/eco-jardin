import type {
    IndexFilters,
    ResourceFilterKey,
} from '@/types';
import { SearchIcon } from '@/Components/AppIcons';
import { useEffect, useRef, useState } from 'react';

export type FilterConfig = {
    search?: boolean;
    estado?: boolean;
    visible?: boolean;
    promo?: boolean;
    destacado?: boolean;
    fechas?: boolean;
    role?: boolean;
    roleOptions?: { value: string; label: string }[];
};

type Props = {
    filters: IndexFilters;
    config: FilterConfig;
    busy?: boolean;
    onChange: (key: ResourceFilterKey, value: string) => void;
    onReset: () => void;
};

const selectClasses =
    'h-10 rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-brand-text';

export default function FilterBar({
    filters,
    config,
    busy = false,
    onChange,
    onReset,
}: Props) {
    const [search, setSearch] = useState(filters.q);
    const lastSent = useRef(filters.q);

    useEffect(() => {
        setSearch(filters.q);
        lastSent.current = filters.q;
    }, [filters.q]);

    useEffect(() => {
        if (!config.search || search === lastSent.current) {
            return;
        }

        const timer = window.setTimeout(() => {
            lastSent.current = search;
            onChange('q', search);
        }, 300);

        return () => window.clearTimeout(timer);
    }, [config.search, onChange, search]);

    const hasFilters =
        filters.q !== '' ||
        filters.estado !== '' ||
        filters.visible_en_web !== '' ||
        filters.is_promo !== '' ||
        filters.is_featured !== '' ||
        filters.from !== '' ||
        filters.to !== '' ||
        filters.role !== '';

    return (
        <div className="flex flex-wrap items-end gap-3 rounded-2xl bg-surface-elevated p-4">
            {config.search && (
                <div className="min-w-[240px] flex-1">
                    <label htmlFor="filtro-busqueda" className="sr-only">
                        Buscar
                    </label>
                    <div className="relative">
                        <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                        <input
                            id="filtro-busqueda"
                            type="search"
                            value={search}
                            autoComplete="off"
                            placeholder="Buscar mientras escribes…"
                            onChange={(event) => setSearch(event.target.value)}
                            className={`${selectClasses} ps-9`}
                        />
                    </div>
                </div>
            )}

            {config.estado && (
                <div>
                    <label htmlFor="filtro-estado" className="mb-1 block text-xs font-medium text-muted">
                        Estado
                    </label>
                    <select
                        id="filtro-estado"
                        value={filters.estado}
                        onChange={(event) => onChange('estado', event.target.value)}
                        className={selectClasses}
                    >
                        <option value="">Todos</option>
                        <option value="activo">Activos</option>
                        <option value="inactivo">Inactivos</option>
                    </select>
                </div>
            )}

            {config.visible && (
                <div>
                    <label htmlFor="filtro-web" className="mb-1 block text-xs font-medium text-muted">
                        Visible en web
                    </label>
                    <select
                        id="filtro-web"
                        value={filters.visible_en_web}
                        onChange={(event) => onChange('visible_en_web', event.target.value)}
                        className={selectClasses}
                    >
                        <option value="">Todos</option>
                        <option value="1">Sí</option>
                        <option value="0">No</option>
                    </select>
                </div>
            )}

            {config.promo && (
                <div>
                    <label htmlFor="filtro-promo" className="mb-1 block text-xs font-medium text-muted">
                        Promoción
                    </label>
                    <select
                        id="filtro-promo"
                        value={filters.is_promo}
                        onChange={(event) => onChange('is_promo', event.target.value)}
                        className={selectClasses}
                    >
                        <option value="">Todas</option>
                        <option value="1">Sí</option>
                        <option value="0">No</option>
                    </select>
                </div>
            )}

            {config.destacado && (
                <div>
                    <label htmlFor="filtro-destacado" className="mb-1 block text-xs font-medium text-muted">
                        Destacado
                    </label>
                    <select
                        id="filtro-destacado"
                        value={filters.is_featured}
                        onChange={(event) => onChange('is_featured', event.target.value)}
                        className={selectClasses}
                    >
                        <option value="">Todos</option>
                        <option value="1">Sí</option>
                        <option value="0">No</option>
                    </select>
                </div>
            )}

            {config.role && (
                <div>
                    <label htmlFor="filtro-rol" className="mb-1 block text-xs font-medium text-muted">
                        Rol
                    </label>
                    <select
                        id="filtro-rol"
                        value={filters.role}
                        onChange={(event) => onChange('role', event.target.value)}
                        className={selectClasses}
                    >
                        <option value="">Todos</option>
                        {(config.roleOptions ?? []).map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {config.fechas && (
                <>
                    <div>
                        <label htmlFor="filtro-desde" className="mb-1 block text-xs font-medium text-muted">
                            Desde
                        </label>
                        <input
                            id="filtro-desde"
                            type="date"
                            value={filters.from}
                            onChange={(event) => onChange('from', event.target.value)}
                            className={selectClasses}
                        />
                    </div>
                    <div>
                        <label htmlFor="filtro-hasta" className="mb-1 block text-xs font-medium text-muted">
                            Hasta
                        </label>
                        <input
                            id="filtro-hasta"
                            type="date"
                            value={filters.to}
                            onChange={(event) => onChange('to', event.target.value)}
                            className={selectClasses}
                        />
                    </div>
                </>
            )}

            {hasFilters && (
                <button
                    type="button"
                    onClick={onReset}
                    className="h-10 rounded-xl px-3 text-sm font-medium text-muted transition hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-text"
                >
                    Limpiar
                </button>
            )}

            <span className="ms-auto text-xs text-muted" aria-live="polite">
                {busy ? 'Actualizando…' : ''}
            </span>
        </div>
    );
}
