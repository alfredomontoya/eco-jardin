import { cn } from '@/lib/utils';
import {
  BadgeDollarSign,
  PackageCheck,
  ShoppingBag,
  Users,
  type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  sales: BadgeDollarSign,
  clients: Users,
  orders: ShoppingBag,
  income: PackageCheck,
};

type Props = {
  title: string;
  value: string;
  change: string;
  icon: string;
  hint?: string;
};

export default function StatCard({ title, value, change, icon, hint }: Props) {
  const Icon = icons[icon] ?? BadgeDollarSign;
  const positive = change.trim().startsWith('+');

  return (
    <article className="patuju-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a7a7a]">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#4D4D4D] sm:text-3xl">{value}</p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A] ring-1 ring-[#7AC143]/20">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span
          className={cn(
            'pill',
            positive ? 'pill-green' : 'pill-neutral',
          )}
        >
          {change}
        </span>
        <span className="text-xs text-[#7a7a7a]">{hint ?? 'vs. mes anterior'}</span>
      </div>
    </article>
  );
}
