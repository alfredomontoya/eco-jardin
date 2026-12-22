import Badge, { type Variant } from '@/components/ui/Badge';
import { saleClientLabel } from '@/lib/salesApi';
import { formatBs } from '@/lib/utils';
import type { Sale, SaleStatus } from '@/types';
import { Ban, Check, Clock3, Pencil, ReceiptText, RotateCcw, ShoppingBag, UserRound } from 'lucide-react';

type Props = {
  sales: Sale[];
  canEdit: boolean;
  canConfirm: boolean;
  canDiscard: (sale: Sale) => boolean;
  canCancel: boolean;
  onEdit: (sale: Sale) => void;
  onConfirm: (sale: Sale) => void;
  onDiscard: (sale: Sale) => void;
  onCancel: (sale: Sale) => void;
  onReceipt: (sale: Sale) => void;
};

const statusVariant: Record<SaleStatus, Variant> = {
  confirmada: 'green',
  pendiente: 'neutral',
  descartada: 'alert',
  anulada: 'alert',
};

function formatDate(value: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' });
}

function itemsSummary(sale: Sale): string {
  if (sale.items.length === 0) return 'Sin detalle cargado';
  return sale.items
    .slice(0, 3)
    .map((item) => `${item.quantity}x ${item.nameSnapshot}`)
    .join(' · ');
}

export default function SalesOrderGrid({ sales, canEdit, canConfirm, canDiscard, canCancel, onEdit, onConfirm, onDiscard, onCancel, onReceipt }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Pedidos">
      {sales.map((sale) => {
        const nick = sale.client?.nick ?? null;
        const clientName = saleClientLabel(sale);
        const pending = sale.status === 'pendiente';
        const moreItems = Math.max(0, sale.items.length - 3);

        return (
          <article key={sale.id} className={`patuju-card flex h-full flex-col p-4 ${pending ? 'ring-1 ring-[#7AC143]/25' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7a7a7a]">Nro. de orden</p>
                <p className="mt-1 text-lg font-black text-[#4D4D4D]">{sale.code}</p>
              </div>
              <Badge variant={statusVariant[sale.status]}>{sale.statusLabel}</Badge>
            </div>

            <div className="mt-4 rounded-xl bg-[#f7f8f6] p-3">
              <div className="flex items-start gap-2">
                <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-[#67BC2A]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs text-[#7a7a7a]">Cliente / nick</p>
                  <p className="truncate text-base font-bold text-[#4D4D4D]">{nick ? `@${nick}` : clientName}</p>
                  {nick && <p className="truncate text-xs text-[#7a7a7a]">{clientName}</p>}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-[#7a7a7a]">Total</p>
                <p className="mt-1 text-xl font-black text-[#4D4D4D]">{formatBs(sale.totalBs)}</p>
              </div>
              <div>
                <p className="text-xs text-[#7a7a7a]">Fecha</p>
                <p className="mt-1 flex items-center gap-1 font-medium text-[#4D4D4D]">
                  <Clock3 className="h-3.5 w-3.5 text-[#8a8a8a]" aria-hidden="true" />
                  <span className="truncate">{formatDate(sale.createdAt)}</span>
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#7a7a7a]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#f3f3f3] px-2 py-1">
                <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                {sale.items.length} ítem(s)
              </span>
              {sale.isTakeaway && <span className="rounded-full bg-[#fff7e8] px-2 py-1 text-[#a16207]">Para llevar</span>}
              {sale.sellerName && <span className="rounded-full bg-[#f3f3f3] px-2 py-1">Vendedor: {sale.sellerName}</span>}
            </div>

            <p className="mt-3 min-h-[2.5rem] text-sm text-[#6f6f6f]">
              {itemsSummary(sale)}
              {moreItems > 0 ? ` · +${moreItems} más` : ''}
            </p>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#ececec] pt-3">
              {pending && canEdit && (
                <button type="button" className="btn-secondary !min-h-9 !px-3 !text-xs" onClick={() => onEdit(sale)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Editar
                </button>
              )}
              {pending && canConfirm && (
                <button type="button" className="btn-primary !min-h-9 !px-3 !text-xs" onClick={() => onConfirm(sale)}>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Cobrar
                </button>
              )}
              {pending && canDiscard(sale) && (
                <button type="button" className="btn-icon btn-icon-danger" aria-label={`Descartar venta ${sale.code}`} title="Descartar borrador" onClick={() => onDiscard(sale)}>
                  <Ban className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              {sale.status === 'confirmada' && (
                <button type="button" className="btn-secondary !min-h-9 !px-3 !text-xs" onClick={() => onReceipt(sale)}>
                  <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
                  Comprobante
                </button>
              )}
              {sale.status === 'confirmada' && canCancel && (
                <button type="button" className="btn-icon btn-icon-danger" aria-label={`Anular venta ${sale.code}`} title="Anular venta" onClick={() => onCancel(sale)}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
