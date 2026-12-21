import { formatBs, formatNumber } from '@/lib/utils';
import type { Sale } from '@/types';
import { Printer } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

type Props = {
  sale: Sale | null;
  onClose: () => void;
};

function formatDateTime(value: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-BO', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

function clientLabel(sale: Sale): string {
  if (sale.client) return sale.client.fullName;
  if (sale.customerName && sale.customerName.trim() !== '') return sale.customerName;
  return 'Sin cliente';
}

export default function SaleReceiptDialog({ sale, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const open = sale !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose}>
      <div className="dialog-form p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#67BC2A]">Venta confirmada</p>
            <h2 id={titleId} className="mt-1 text-lg font-bold text-[#4D4D4D]">
              Comprobante {sale?.code ?? ''}
            </h2>
            <p className="mt-1 text-sm text-[#7a7a7a]">{formatDateTime(sale?.confirmedAt ?? sale?.createdAt ?? null)}</p>
          </div>
        </div>

        {sale && (
          <div className="dialog-scroll mt-5 space-y-4 pr-1">
            <div className="rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#7a7a7a]">Cliente</span>
                <span className="font-medium text-[#4D4D4D]">{clientLabel(sale)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-[#7a7a7a]">Vendedor</span>
                <span className="font-medium text-[#4D4D4D]">{sale.sellerName ?? '-'}</span>
              </div>
              {sale.isTakeaway && (
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-[#7a7a7a]">Modalidad</span>
                  <span className="font-medium text-[#4D4D4D]">Para llevar</span>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#4D4D4D]">Detalle</h3>
              <ul className="mt-2 divide-y divide-[#EEEEEE] rounded-xl border border-[#DDDDDD]">
                {sale.items.map((item) => {
                  const flavors = item.flavors.map((f) => f.variantName).filter(Boolean).join(' + ');
                  const options = item.options
                    .map((o) => [o.productName, o.variantName].filter(Boolean).join(' · '))
                    .filter(Boolean)
                    .join(' / ');
                  const detail = flavors || options;
                  return (
                    <li key={item.id} className="flex items-start justify-between gap-3 px-3 py-3 text-sm">
                      <div className="min-w-0">
                        <p className="font-medium text-[#4D4D4D]">{item.quantity} x {item.nameSnapshot}</p>
                        {detail && <p className="mt-0.5 text-xs text-[#7a7a7a]">{detail}</p>}
                      </div>
                      <span className="shrink-0 font-semibold text-[#4D4D4D]">{formatBs(item.lineTotalBs)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <dl className="grid gap-2 rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-4 text-sm">
              <div className="flex items-center justify-between gap-3"><dt className="text-[#7a7a7a]">Subtotal</dt><dd className="font-semibold">{formatBs(sale.subtotalBs)}</dd></div>
              {sale.takeawayFeeBs > 0 && <div className="flex items-center justify-between gap-3"><dt className="text-[#7a7a7a]">Tarifa de llevado</dt><dd className="font-semibold">{formatBs(sale.takeawayFeeBs)}</dd></div>}
              <div className="flex items-center justify-between gap-3 border-t border-[#DDDDDD] pt-2"><dt className="font-semibold text-[#4D4D4D]">Total</dt><dd className="text-lg font-bold text-[#4D4D4D]">{formatBs(sale.totalBs)}</dd></div>
              {sale.payments.map((payment) => (
                <div key={payment.method} className="flex items-center justify-between gap-3">
                  <dt className="text-[#7a7a7a]">{payment.methodLabel}</dt>
                  <dd className="font-semibold">{formatBs(payment.amountBs)}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3"><dt className="text-[#7a7a7a]">Cambio</dt><dd className="font-semibold">{formatBs(sale.changeBs)}</dd></div>
              <div className="flex items-center justify-between gap-3"><dt className="text-[#7a7a7a]">Puntos acumulados</dt><dd className="font-semibold text-[#4f8f1f]">{formatNumber(sale.pointsEarned)} pts</dd></div>
            </dl>
          </div>
        )}

        <div className="mt-6 flex shrink-0 flex-wrap justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Imprimir
          </button>
          <button type="button" className="btn-primary" onClick={() => dialogRef.current?.close()}>
            Cerrar
          </button>
        </div>
      </div>
    </dialog>
  );
}
