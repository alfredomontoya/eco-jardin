import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export type Variant = 'green' | 'neutral' | 'alert';

export default function Badge({
  children,
  variant = 'neutral',
  className,
}: {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  const styles: Record<Variant, string> = {
    green: 'pill-green',
    neutral: 'pill-neutral',
    alert: 'pill-alert',
  };

  return <span className={cn('pill', styles[variant], className)}>{children}</span>;
}
