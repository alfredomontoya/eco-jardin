import Badge, { type Variant } from '@/components/ui/Badge';
import DataTable, { type DataTableColumn } from '@/components/ui/DataTable';
import PageHeader from '@/components/ui/PageHeader';
import { demoOrders } from '@/data/demo';
import { formatBs } from '@/lib/utils';
import type { Order } from '@/types';
import { ShoppingBag } from 'lucide-react';

const statusVariant: Record<Order['status'], Variant> = {
  Completado: 'green',
  Pendiente: 'neutral',
  Anulado: 'alert',
};

export default function OrdersPage() {
  const columns: DataTableColumn<Order>[] = [
    {
      key: 'code',
      header: 'Pedido',
      cell: (order) => <span className="font-semibold">{order.code}</span>,
    },
    { key: 'client', header: 'Cliente', cell: (order) => order.client },
    { key: 'date', header: 'Fecha', cell: (order) => order.date },
    { key: 'seller', header: 'Vendedor', cell: (order) => order.seller },
    {
      key: 'total',
      header: 'Total',
      cell: (order) => <span className="font-semibold">{formatBs(order.totalBs)}</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      cell: (order) => <Badge variant={statusVariant[order.status]}>{order.status}</Badge>,
    },
  ];

  const totalSales = demoOrders
    .filter((order) => order.status === 'Completado')
    .reduce((sum, order) => sum + order.totalBs, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pedidos"
        description="Ventas de mostrador y pedidos registrados"
        actions={<span className="pill pill-green">{demoOrders.length} pedidos demo</span>}
      />

      <section aria-label="Resumen de pedidos" className="grid gap-4 sm:grid-cols-3">
        <div className="patuju-card flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[#4D4D4D]">{demoOrders.length}</p>
            <p className="text-xs text-[#7a7a7a]">Pedidos registrados</p>
          </div>
        </div>
        <div className="patuju-card p-4">
          <p className="text-2xl font-bold text-[#4D4D4D]">{formatBs(totalSales)}</p>
          <p className="text-xs text-[#7a7a7a]">Total completado</p>
        </div>
        <div className="patuju-card p-4">
          <p className="text-2xl font-bold text-[#4D4D4D]">
            {demoOrders.filter((order) => order.status === 'Pendiente').length}
          </p>
          <p className="text-xs text-[#7a7a7a]">Pendientes de confirmación</p>
        </div>
      </section>

      <section className="patuju-card overflow-hidden" aria-label="Listado de pedidos">
        <DataTable
          caption="Listado de pedidos"
          columns={columns}
          rows={demoOrders}
          rowKey={(row) => row.id}
        />
      </section>
    </div>
  );
}
