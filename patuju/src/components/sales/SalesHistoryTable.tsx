import Badge, { type Variant } from '@/components/ui/Badge';
import DataTable, { type DataTableColumn } from '@/components/ui/DataTable';
import { saleClientLabel } from '@/lib/salesApi';
import { formatBs, formatNumber } from '@/lib/utils';
import type { Sale, SaleStatus } from '@/types';
import { Ban, Check, Pencil, ReceiptText, RotateCcw } from 'lucide-react';
import { useMemo } from 'react';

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

export default function SalesHistoryTable({ sales, canEdit, canConfirm, canDiscard, canCancel, onEdit, onConfirm, onDiscard, onCancel, onReceipt }: Props) {
  const columns = useMemo<DataTableColumn<Sale>[]>(
    () => [
      { key: 'code', header: 'Venta', cell: (sale) => <span className="font-semibold">{sale.code}</span> },
      {
        key: 'client',
        header: 'Cliente',
        cell: (sale) => (
          <span>
            <span className="block truncate font-medium">{saleClientLabel(sale)}</span>
            <span className="block truncate text-xs text-[#7a7a7a]">{sale.client ? `@${sale.client.nick}` : sale.customerName ? 'Nombre sin registro' : 'Anónima'}</span>
          </span>
        ),
      },
      { key: 'date', header: 'Fecha', cell: (sale) => formatDate(sale.createdAt) },
      { key: 'seller', header: 'Vendedor', cell: (sale) => sale.sellerName ?? '-' },
      { key: 'total', header: 'Total', cell: (sale) => <span className="font-semibold">{formatBs(sale.totalBs)}</span> },
      { key: 'points', header: 'Puntos', cell: (sale) => `${formatNumber(sale.pointsEarned)} pts` },
      { key: 'status', header: 'Estado', cell: (sale) => <Badge variant={statusVariant[sale.status]}>{sale.statusLabel}</Badge> },
      {
        key: 'actions',
        header: 'Acciones',
        cell: (sale) => (
          <div className="table-actions">
            {sale.status === 'pendiente' && canEdit && (
              <button type="button" className="btn-icon" aria-label={`Editar venta ${sale.code}`} title="Editar borrador" onClick={() => onEdit(sale)}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {sale.status === 'pendiente' && canConfirm && (
              <button type="button" className="btn-icon" aria-label={`Confirmar venta ${sale.code}`} title="Cobrar y confirmar" onClick={() => onConfirm(sale)}>
                <Check className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {sale.status === 'pendiente' && canDiscard(sale) && (
              <button type="button" className="btn-icon btn-icon-danger" aria-label={`Descartar venta ${sale.code}`} title="Descartar borrador" onClick={() => onDiscard(sale)}>
                <Ban className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {sale.status === 'confirmada' && (
              <button type="button" className="btn-icon" aria-label={`Ver comprobante ${sale.code}`} title="Ver comprobante" onClick={() => onReceipt(sale)}>
                <ReceiptText className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {sale.status === 'confirmada' && canCancel && (
              <button type="button" className="btn-icon btn-icon-danger" aria-label={`Anular venta ${sale.code}`} title="Anular venta" onClick={() => onCancel(sale)}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ),
      },
    ],
    [canCancel, canConfirm, canDiscard, canEdit, onCancel, onConfirm, onDiscard, onEdit, onReceipt],
  );

  return <DataTable caption="Historial de ventas registradas en Club Ojitos" columns={columns} rows={sales} rowKey={(sale) => sale.id} />;
}
