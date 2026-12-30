import PosBuilder from '@/components/sales/PosBuilder';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useCombos, useProducts } from '@/hooks/useCatalog';
import { useAppSettings, useCurrentCashRegister, useSale, useSalesActions } from '@/hooks/useSales';
import { asApiError } from '@/lib/api';
import type { Sale } from '@/types';
import { AlertCircle, ArrowLeft, Wallet } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';

type Notice = { kind: 'success' | 'error'; message: string };

export default function OrderEditorPage() {
  const { saleId: saleIdParam } = useParams<{ saleId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, permissions } = useAuth();
  const saleId = saleIdParam ? Number(saleIdParam) : null;
  const validSaleId = saleId !== null && Number.isFinite(saleId) && saleId > 0 ? saleId : null;
  const wantsConfirm = searchParams.get('cobrar') === '1';

  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [confirmCloseCash, setConfirmCloseCash] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const catalogParams = useMemo(() => ({ q: '', status: 'active' as const, page: 1, perPage: 50 }), []);
  const settingsQuery = useAppSettings();
  const cashRegisterQuery = useCurrentCashRegister(true);
  const productsQuery = useProducts(catalogParams, permissions.viewCatalog);
  const combosQuery = useCombos(catalogParams, permissions.viewCatalog);
  const saleQuery = useSale(validSaleId);
  const actions = useSalesActions();

  const canManageCash = user?.role === 'admin' || user?.role === 'owner';
  const loadedSale = saleQuery.data ?? null;
  const saleForBuilder = editingSale ?? loadedSale;
  const isEditing = validSaleId !== null;

  const handleCloseCash = async (): Promise<void> => {
    setNotice(null);
    try {
      await actions.closeRegister.mutateAsync({ countedCashBs: null, notes: null });
      setNotice({ kind: 'success', message: 'Caja cerrada correctamente.' });
      setConfirmCloseCash(false);
    } catch (error) {
      const apiError = asApiError(error);
      setNotice({ kind: 'error', message: apiError?.message ?? 'No se pudo cerrar la caja.' });
      setConfirmCloseCash(false);
    }
  };

  if (isEditing && saleIdParam && validSaleId === null) {
    return (
      <div className="space-y-6">
        <PageHeader title="Pedido" description="El identificador del pedido no es válido." actions={<Link to="/pedidos" className="btn-secondary"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Volver a pedidos</Link>} />
        <EmptyState icon={AlertCircle} title="Pedido inválido" description="Volvé al tablero de pedidos y seleccioná un pedido válido." />
      </div>
    );
  }

  if (isEditing && saleQuery.isPending) {
    return (
      <div className="space-y-6">
        <PageHeader title="Cargando pedido" description="Estamos obteniendo el pedido desde el servidor." actions={<Link to="/pedidos" className="btn-secondary"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Volver a pedidos</Link>} />
        <div className="patuju-card overflow-hidden"><LoadingSkeleton rows={6} /></div>
      </div>
    );
  }

  if (isEditing && saleQuery.isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Pedido" description="No pudimos cargar el pedido." actions={<Link to="/pedidos" className="btn-secondary"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Volver a pedidos</Link>} />
        <div className="patuju-card p-5 sm:p-6" role="alert">
          <EmptyState icon={AlertCircle} title="No pudimos cargar el pedido" description={asApiError(saleQuery.error)?.message ?? 'Verificá la conexión con el servidor.'} />
        </div>
      </div>
    );
  }

  if (isEditing && loadedSale && loadedSale.status !== 'pendiente') {
    return (
      <div className="space-y-6">
        <PageHeader title={`Pedido ${loadedSale.code}`} description="Este pedido ya no está pendiente." actions={<Link to="/pedidos" className="btn-secondary"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Volver a pedidos</Link>} />
        <div className="patuju-card p-5 sm:p-6">
          <EmptyState icon={AlertCircle} title="El pedido ya no se puede editar" description={`El pedido ${loadedSale.code} está ${loadedSale.statusLabel.toLowerCase()}. Los pedidos pagados o cancelados no se muestran en el tablero.`} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEditing ? `Editar pedido ${loadedSale?.code ?? ''}` : 'Nuevo pedido'}
        description={isEditing ? 'Agregá productos o cobrá este pedido pendiente.' : 'Armá el pedido y guardalo como pendiente o cobralo.'}
        actions={<Link to="/pedidos" className="btn-secondary"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Volver a pedidos</Link>}
      />

      {notice && (
        <p className={`patuju-card p-4 text-sm ${notice.kind === 'success' ? 'text-[#4f8f1f]' : 'text-[#8c3535]'}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
          {notice.message}
        </p>
      )}

      {(productsQuery.list.isError || combosQuery.list.isError) && (
        <p className="patuju-card flex items-start gap-2 p-4 text-sm text-[#8c3535]" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          No pudimos cargar el catálogo activo. Las operaciones del POS estarán limitadas hasta que el servidor responda.
        </p>
      )}

      <section className="patuju-card p-4 sm:p-5" aria-labelledby="cash-register-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="cash-register-title" className="text-base font-bold text-[#4D4D4D]">Caja diaria compartida</h2>
              <p className="mt-1 text-sm text-[#7a7a7a]">
                {cashRegisterQuery.data
                  ? `Abierta (${cashRegisterQuery.data.businessDate ?? 'hoy'}). Se cerrará automáticamente a las 23:59:59 si queda abierta.`
                  : 'No hay caja abierta. Se abrirá automáticamente al confirmar la primera venta del día.'}
              </p>
            </div>
          </div>
          {canManageCash && (
            <div className="flex flex-wrap gap-2">
              {!cashRegisterQuery.data && (
                <button type="button" className="btn-secondary" onClick={() => void actions.openRegister.mutateAsync().then(() => setNotice({ kind: 'success', message: 'Caja abierta.' })).catch((e) => setNotice({ kind: 'error', message: asApiError(e)?.message ?? 'No se pudo abrir la caja.' }))} disabled={actions.openRegister.isPending}>
                  Abrir caja
                </button>
              )}
              {cashRegisterQuery.data && (
                <button type="button" className="btn-secondary" onClick={() => setConfirmCloseCash(true)} disabled={actions.closeRegister.isPending}>
                  Cerrar caja
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      <PosBuilder
        products={productsQuery.list.data?.data ?? []}
        combos={combosQuery.list.data?.data ?? []}
        takeawayFeeBs={settingsQuery.settings.data?.takeawayFeeBs ?? '0.00'}
        editingSale={saleForBuilder}
        onEditingChange={setEditingSale}
        autoOpenConfirmForSaleId={wantsConfirm && loadedSale?.status === 'pendiente' ? loadedSale.id : null}
        onAutoOpenConfirmHandled={() => undefined}
        onExit={() => navigate('/pedidos')}
        onCompleted={() => navigate('/pedidos')}
      />

      <ConfirmDialog
        open={confirmCloseCash}
        title="Cerrar caja del día"
        description="Se cerrará la caja diaria compartida. Puedes volver a abrirla si se necesita continuar vendiendo."
        confirmLabel="Cerrar caja"
        onConfirm={() => void handleCloseCash()}
        onCancel={() => setConfirmCloseCash(false)}
      />
    </div>
  );
}
