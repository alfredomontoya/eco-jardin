import { demoCombos } from '@/data/demo';
import { usePointsCampaign } from '@/hooks/usePoints';
import { getClient } from '@/lib/clientsApi';
import { formatBs, formatNumber } from '@/lib/utils';
import {
  buildPromotionsTextFromCatalog,
  buildReceiptText,
  CLUB_NAME,
  normalizeBolivianPhone,
  openWhatsApp,
} from '@/lib/whatsapp';
import type { Sale } from '@/types';
import { useQuery } from '@tanstack/react-query';
import { MessageCircle, Printer } from 'lucide-react';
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
  const campaign = usePointsCampaign();
  const clientDetails = useQuery({
    queryKey: ['client', sale?.clientId ?? null],
    queryFn: () => getClient(sale?.clientId as number),
    enabled: open && sale?.clientId !== null && sale?.clientId !== undefined,
  });
  const promotionsText = buildPromotionsTextFromCatalog(campaign.campaign.data, demoCombos);
  const message = sale ? buildReceiptText(sale, promotionsText) : '';
  const phone = clientDetails.data?.phone ?? null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className="receipt-dialog">
      <div className="dialog-form p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 print:hidden">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#67BC2A]">Venta confirmada</p>
            <h2 id={titleId} className="mt-1 text-lg font-bold text-[#4D4D4D]">
              Comprobante {sale?.code ?? ''}
            </h2>
            <p className="mt-1 text-sm text-[#7a7a7a]">{formatDateTime(sale?.confirmedAt ?? sale?.createdAt ?? null)}</p>
          </div>
        </div>

        {sale && (
          <div className="dialog-scroll mt-5 pr-1">
            <div className="receipt-print mx-auto rounded-xl border border-[#DDDDDD] bg-white p-4 text-sm text-[#4D4D4D]">
              <div className="receipt-ticket-header border-b border-dashed border-[#CCCCCC] pb-3 text-center">
                <p className="text-base font-bold tracking-wide">{CLUB_NAME}</p>
                <p className="text-[11px] text-[#6f6f6f]">Suplementos nutricionales Herbalife</p>
                <p className="mt-2 text-xs font-semibold">COMPROBANTE DE VENTA</p>
                <p className="text-sm font-bold">{sale.code}</p>
                <p className="mt-1 text-[11px] text-[#6f6f6f]">{formatDateTime(sale.confirmedAt ?? sale.createdAt)}</p>
              </div>

              <div className="mt-3 space-y-1 text-xs">
                <div className="flex justify-between gap-3"><span className="text-[#6f6f6f]">Cliente</span><span className="text-right font-medium">{clientLabel(sale)}</span></div>
                <div className="flex justify-between gap-3"><span className="text-[#6f6f6f]">Vendedor</span><span className="text-right font-medium">{sale.sellerName ?? '-'}</span></div>
                <div className="flex justify-between gap-3"><span className="text-[#6f6f6f]">Modalidad</span><span className="text-right font-medium">{sale.isTakeaway ? 'Para llevar' : 'En local'}</span></div>
              </div>

              <div className="mt-3 border-t border-dashed border-[#CCCCCC] pt-3">
                <div className="mb-2 flex justify-between gap-3 text-[11px] font-semibold uppercase tracking-wide text-[#6f6f6f]">
                  <span>Detalle</span><span>Total</span>
                </div>
                <ul className="space-y-2">
                  {sale.items.map((item) => {
                    const flavors = item.flavors.map((f) => f.variantName).filter(Boolean).join(' + ');
                    const options = item.options
                      .map((o) => [o.productName, o.variantName].filter(Boolean).join(' · '))
                      .filter(Boolean)
                      .join(' / ');
                    const detail = flavors || options;
                    return (
                      <li key={item.id} className="flex items-start justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-medium">{item.quantity} x {item.nameSnapshot}</p>
                          {detail && <p className="mt-0.5 text-[11px] text-[#6f6f6f]">{detail}</p>}
                          <p className="mt-0.5 text-[11px] text-[#6f6f6f]">{formatBs(item.unitPriceBs)} c/u</p>
                        </div>
                        <span className="shrink-0 font-semibold">{formatBs(item.lineTotalBs)}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <dl className="mt-3 space-y-1 border-t border-dashed border-[#CCCCCC] pt-3 text-xs">
                <div className="flex items-center justify-between gap-3"><dt className="text-[#6f6f6f]">Subtotal</dt><dd className="font-medium">{formatBs(sale.subtotalBs)}</dd></div>
                {sale.takeawayFeeBs > 0 && <div className="flex items-center justify-between gap-3"><dt className="text-[#6f6f6f]">Tarifa de llevado</dt><dd className="font-medium">{formatBs(sale.takeawayFeeBs)}</dd></div>}
                <div className="flex items-center justify-between gap-3 border-t border-dashed border-[#CCCCCC] pt-2 text-sm"><dt className="font-bold">TOTAL</dt><dd className="font-bold">{formatBs(sale.totalBs)}</dd></div>
                {sale.payments.map((payment) => (
                  <div key={payment.method} className="flex items-center justify-between gap-3">
                    <dt className="text-[#6f6f6f]">{payment.methodLabel}</dt>
                    <dd className="font-medium">{formatBs(payment.amountBs)}</dd>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3"><dt className="text-[#6f6f6f]">Cambio</dt><dd className="font-medium">{formatBs(sale.changeBs)}</dd></div>
                <div className="flex items-center justify-between gap-3 border-t border-dashed border-[#CCCCCC] pt-2">
                  <dt className="font-semibold text-[#4D4D4D]">Puntos generados en esta venta</dt>
                  <dd className="font-bold text-[#4f8f1f]">{formatNumber(sale.pointsEarned)} pts</dd>
                </div>
                {sale.client ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#6f6f6f]">Saldo acumulado del cliente</dt>
                    <dd className="font-semibold">{formatNumber(sale.clientPointsBalance ?? sale.client.pointsBalance)} pts</dd>
                  </div>
                ) : (
                  <p className="pt-1 text-[11px] text-[#6f6f6f]">Venta sin cliente registrado: no acumula puntos.</p>
                )}
              </dl>

              <p className="mt-4 border-t border-dashed border-[#CCCCCC] pt-3 text-center text-[11px] text-[#6f6f6f]">
                Gracias por tu compra
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 flex shrink-0 flex-wrap items-center justify-end gap-2 print:hidden">
          {sale?.client && phone && normalizeBolivianPhone(phone) === null && (
            <span className="mr-auto text-xs text-[#8c3535]">Teléfono del socio no válido: se abrirá WhatsApp sin número.</span>
          )}
          <button type="button" className="btn-secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Imprimir ticket
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={!sale}
            onClick={() => openWhatsApp(phone, message)}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Enviar por WhatsApp
          </button>
          <button type="button" className="btn-primary" onClick={() => dialogRef.current?.close()}>
            Cerrar
          </button>
        </div>
      </div>
    </dialog>
  );
}
