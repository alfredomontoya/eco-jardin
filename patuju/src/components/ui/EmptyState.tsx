import { Inbox, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type Props = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
};

export default function EmptyState({ title, description, icon: Icon = Inbox, action }: Props) {
  return (
    <div className="rounded-2xl border border-dashed border-[#DDDDDD] bg-[#fafaf8] px-6 py-12 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7AC143]/10 text-[#67BC2A] ring-1 ring-[#7AC143]/20">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold text-[#4D4D4D]">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-md text-sm text-[#7a7a7a]">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
