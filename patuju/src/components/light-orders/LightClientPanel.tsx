import { formatDayLabel, formatOrderTime, OrderChips, orderItemsSummary, TotalText } from '@/components/light-orders/LightOrderBits';
import { formatBs } from '@/lib/utils';
import { buildConsumptionNoteText, normalizeBolivianPhone, openWhatsApp } from '@/lib/whatsapp';
import type { LightOrderGroup, Sale } from '@/types';
import { Ban, CheckCircle2, MessageCircle, Pencil, Plus, ReceiptText, Trash2, X } from 'lucide-react';

type Props = {
  group: LightOrderGroup;
  selectedDay: string | null;
  canCreate: boolean;
  canEdit: boolean;
  canConfirm: boolean;
  canDiscard: (sale: Sale) => boolean;
  canCancel: boolean;
  onNewOrder: () => void;
  onEdit: (sale: Sale) => void;
  onPay: (sale: Sale) => void;
  onDiscard: (sale: Sale) => void;
  onCancel: (sale: Sale) => void;
  onReceipt: (sale: Sale) => void;
  onClose: () => void;
  clientPhone: string | null;
  promotionsText: string;
  rangeFrom: string;
  rangeTo: string;
};

export default function LightClientPanel({
  group,
  selectedDay,
  canCreate,
  canEdit,
  canConfirm,
  canDiscard,
  canCancel,
  onNewOrder,
  onEdit,
  onPay,
  onDiscard,
  onCancel,
  onReceipt,
  onClose,
  clientPhone,
  promotionsText,
  rangeFrom,
  rangeTo,
}: Props) {
  const visibleOrders = selectedDay
    ? group.orders.filter((order) => order.day === selectedDay)
    : group.orders;
  const ordered = [...visibleOrders].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'pendiente' ? -1 : 1;
    return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
  });

  return (
    <aside className="light-panel patuju-card" aria-label={`Pedidos de ${group.label}`}>
      <div className="light-panel-head">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#7a7a7a]">
            {group.kind === 'client' ? 'Cliente del club' : 'Pedidos a nombre'}
          </p>
          <h2 className="mt-1 truncate text-lg font-bold text-[#4D4D4D]">{group.label}</h2>
          <p className="truncate text-xs text-[#7a7a7a]">{group.displayName}</p>
        </div>
        <button type="button" className="btn-icon" onClick={onClose} aria-label="Cerrar panel del cliente">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="light-panel-summary">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#7a7a7a]">Consumo del rango</span>
          <TotalText value={group.totals.totalBs} />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#7a7a7a]">
            Pendiente <strong className="text-[#4D4D4D]">{formatBs(group.totals.pendingBs)}</strong>
            {' · '}Pagado <strong className="text-[#4D4D4D]">{formatBs(group.totals.paidBs)}</strong>
          </span>
          <OrderChips totals={group.totals} />
        </div>
      </div>

      <div className="border-b border-[#eeeeee] px-4 py-3">
        <button
          type="button"
          className="btn-secondary w-full"
          disabled={ordered.length === 0}
          onClick={() => openWhatsApp(
            clientPhone,
            buildConsumptionNoteText({
              clientName: group.label,
              dateFrom: selectedDay ?? rangeFrom,
              dateTo: selectedDay ?? rangeTo,
              orders: ordered,
              promotionsText,
            }),
          )}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Enviar nota de consumo por WhatsApp
        </button>
        {clientPhone && normalizeBolivianPhone(clientPhone) === null && (
          <p className="mt-1.5 text-[11px] text-[#8c3535]">
            Teléfono del socio no válido: se abrirá WhatsApp sin número asignado.
          </p>
        )}
      </div>

      <div className="light-panel-bar">
        <h3 className="text-sm font-bold text-[#4D4D4D]">
          {selectedDay ? `Pedidos del ${formatDayLabel(selectedDay)}` : 'Pedidos del rango'}
          <span className="ml-2 text-xs font-normal text-[#7a7a7a]">({ordered.length})</span>
        </h3>
        {canCreate && (
          <button type="button" className="btn-primary light-new-button" onClick={onNewOrder}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Pedido
          </button>
        )}
      </div>

      <div className="light-panel-scroll">
        {ordered.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#7a7a7a]">
            No hay pedidos en esta selección.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {ordered.map((order) => {
              const pending = order.status === 'pendiente';
              return (
                <li key={order.id} className="light-order-card">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#4D4D4D]">{order.code}</span>
                      <span className="text-xs text-[#7a7a7a]">{formatOrderTime(order.createdAt)}</span>
                      <span className={`pill ${pending ? 'pill-neutral' : 'pill-green'}`}>{order.statusLabel}</span>
                    </div>
                    <TotalText value={order.totalBs} />
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[#6f6f6f]">{orderItemsSummary(order)}</p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-end gap-1.5">
                    {pending && canEdit && (
                      <button type="button" className="btn-secondary light-mini-button" onClick={() => onEdit(order)}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Editar
                      </button>
                    )}
                    {pending && canConfirm && (
                      <button type="button" className="btn-primary light-mini-button" onClick={() => onPay(order)}>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Cobrar
                      </button>
                    )}
                    {pending && canDiscard(order) && (
                      <button type="button" className="btn-secondary btn-secondary-danger light-mini-button" onClick={() => onDiscard(order)}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Descartar
                      </button>
                    )}
                    {!pending && (
                      <button type="button" className="btn-secondary light-mini-button" onClick={() => onReceipt(order)}>
                        <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" /> Comprobante
                      </button>
                    )}
                    {order.status === 'confirmada' && canCancel && (
                      <button type="button" className="btn-secondary btn-secondary-danger light-mini-button" onClick={() => onCancel(order)}>
                        <Ban className="h-3.5 w-3.5" aria-hidden="true" /> Anular
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
