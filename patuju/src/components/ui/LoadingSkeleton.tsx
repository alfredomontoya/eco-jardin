import { cn } from '@/lib/utils';

export default function LoadingSkeleton({
  rows = 4,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className={cn('space-y-3 p-5', className)} aria-busy="true" aria-label="Cargando datos">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex animate-pulse gap-4">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-[#eeeeee]" />
          <div className="flex-1 space-y-2 py-1">
            <div className="h-3 w-1/3 rounded bg-[#eeeeee]" />
            <div className="h-3 w-2/3 rounded bg-[#f4f4f4]" />
          </div>
        </div>
      ))}
    </div>
  );
}
