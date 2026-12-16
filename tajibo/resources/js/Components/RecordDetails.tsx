import { ReactNode } from 'react';

export type DetailItem = {
    label: string;
    value: ReactNode;
    wide?: boolean;
};

export default function RecordDetails({ items }: { items: DetailItem[] }) {
    return (
        <dl className="grid gap-4 sm:grid-cols-2">
            {items.map((item) => (
                <div
                    key={item.label}
                    className={`rounded-xl bg-surface-elevated p-4 ${item.wide ? 'sm:col-span-2' : ''}`}
                >
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {item.label}
                    </dt>
                    <dd className="mt-1 break-words text-sm text-foreground">
                        {item.value === null || item.value === '' || item.value === undefined
                            ? '—'
                            : item.value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
