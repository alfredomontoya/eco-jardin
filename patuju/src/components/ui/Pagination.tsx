import { useId } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationMeta } from '@/types';

export const PAGE_SIZE_OPTIONS = [10, 15, 25, 50] as const;

type Props = {
  meta: PaginationMeta;
  perPage: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
};

export default function Pagination({ meta, perPage, onPageChange, onPerPageChange }: Props) {
  const selectId = useId();

  const from = meta.total === 0 ? 0 : (meta.currentPage - 1) * perPage + 1;
  const to = Math.min(meta.currentPage * perPage, meta.total);
  const showNavigation = meta.lastPage > 1;

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DDDDDD] p-4"
      aria-label="Paginación de resultados"
    >
      <p className="text-xs text-[#7a7a7a]">
        {meta.total > 0
          ? `Mostrando ${from}–${to} de ${meta.total} registros`
          : 'Sin registros'}
        {' · '}Página {meta.currentPage} de {meta.lastPage}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-xs text-[#7a7a7a]" htmlFor={selectId}>
            Filas por página
          </label>
          <select
            id={selectId}
            className="field-control w-auto min-w-16 py-1 text-xs"
            value={perPage}
            onChange={(event) => onPerPageChange(Number(event.target.value))}
          >
            {PAGE_SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        {showNavigation && (
          <div className="flex gap-2">
            <button
              type="button"
              className="btn-icon"
              aria-label="Página anterior"
              title="Página anterior"
              disabled={meta.currentPage <= 1}
              onClick={() => onPageChange(meta.currentPage - 1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn-icon"
              aria-label="Página siguiente"
              title="Página siguiente"
              disabled={meta.currentPage >= meta.lastPage}
              onClick={() => onPageChange(meta.currentPage + 1)}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
