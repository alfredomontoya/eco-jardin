import { formatDayLabel, OrderChips, TotalText } from '@/components/light-orders/LightOrderBits';
import { formatBs } from '@/lib/utils';
import type { LightOrderGroup } from '@/types';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

type Props = {
  groups: LightOrderGroup[];
  selectedKey: string | null;
  onSelect: (groupKey: string, day?: string) => void;
};

export default function LightConsumptionList({ groups, selectedKey, onSelect }: Props) {
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  const toggle = (key: string): void => {
    setExpandedKeys((current) => ({ ...current, [key]: !current[key] }));
  };

  return (
    <ul className="light-list" aria-label="Resumen compacto de clientes">
      {groups.map((group) => {
        const expanded = Boolean(expandedKeys[group.key]);
        return (
          <li key={group.key} className={`light-list-item ${selectedKey === group.key ? 'light-row-active' : ''}`}>
            <div className="light-list-main">
              <button
                type="button"
                className="btn-icon light-expand"
                aria-expanded={expanded}
                aria-label={`${expanded ? 'Ocultar' : 'Mostrar'} días de ${group.label}`}
                onClick={() => toggle(group.key)}
              >
                {expanded ? <ChevronDown className="h-4 w-4" aria-hidden="true" /> : <ChevronRight className="h-4 w-4" aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="light-client-button"
                onClick={() => onSelect(group.key)}
                aria-label={`Ver pedidos de ${group.label}`}
              >
                <span className="light-client-name">{group.label}</span>
                <span className="light-client-sub">
                  {group.kind === 'client' ? group.displayName : 'Pedido a nombre'}
                </span>
              </button>
              <div className="light-list-numbers">
                <TotalText value={group.totals.totalBs} />
                <OrderChips totals={group.totals} />
              </div>
            </div>
            {expanded && (
              <ul className="light-list-days">
                {group.days.map((bucket) => (
                  <li key={bucket.date}>
                    <button
                      type="button"
                      className="light-day-button"
                      onClick={() => onSelect(group.key, bucket.date)}
                      aria-label={`${formatDayLabel(bucket.date)}: ${formatBs(bucket.totalBs)}, ${bucket.pendingCount} pendientes y ${bucket.paidCount} pagados`}
                    >
                      <span className="font-semibold text-[#4D4D4D]">{formatDayLabel(bucket.date)}</span>
                      <TotalText value={bucket.totalBs} />
                      <OrderChips totals={bucket} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
