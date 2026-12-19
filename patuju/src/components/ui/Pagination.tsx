import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationMeta } from '@/types';

type Props = {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
};

export default function Pagination({ meta, onPageChange }: Props) {
  if (meta.lastPage <= 1) return null;

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DDDDDD] p-4"
      aria-label="Paginación de resultados"
    >
      <p className="text-xs text-[#7a7a7a]">
        Página {meta.currentPage} de {meta.lastPage} · {meta.total} registros
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn-secondary"
          disabled={meta.currentPage <= 1}
          onClick={() => onPageChange(meta.currentPage - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Anterior
        </button>
        <button
          type="button"
          className="btn-secondary"
          disabled={meta.currentPage >= meta.lastPage}
          onClick={() => onPageChange(meta.currentPage + 1)}
        >
          Siguiente
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
