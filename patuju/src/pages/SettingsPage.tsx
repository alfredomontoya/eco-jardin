import Field from '@/components/ui/Field';
import PageHeader from '@/components/ui/PageHeader';
import PatujuImage from '@/components/ui/PatujuImage';
import { useAuth } from '@/context/AuthContext';
import { useAppSettings } from '@/hooks/useSales';
import { asApiError } from '@/lib/api';
import { PatujuAssets } from '@/lib/assets';
import { formatBs } from '@/lib/utils';
import { LogOut, Save, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

export default function SettingsPage() {
  const { user, permissions: authPermissions, logout } = useAuth();
  const { settings, updateFee } = useAppSettings();
  const [signingOut, setSigningOut] = useState(false);
  const [feeInput, setFeeInput] = useState('0.00');
  const [feeError, setFeeError] = useState('');
  const [feeNotice, setFeeNotice] = useState('');
  const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api';

  useEffect(() => {
    if (settings.data?.takeawayFeeBs !== undefined) {
      setFeeInput(settings.data.takeawayFeeBs);
    }
  }, [settings.data?.takeawayFeeBs]);

  if (!user) return null;

  const permissionRows = [
    { label: 'Gestionar clientes', allowed: authPermissions.createClients },
    { label: 'Alta rápida de clientes en POS', allowed: authPermissions.createPosClients },
    { label: 'Dar de baja clientes', allowed: authPermissions.deleteClients },
    { label: 'Restaurar clientes', allowed: authPermissions.restoreClients },
    { label: 'Ver catálogo', allowed: authPermissions.viewCatalog },
    { label: 'Gestionar productos y sabores', allowed: authPermissions.manageProducts },
    { label: 'Gestionar insumos', allowed: authPermissions.manageSupplies },
    { label: 'Gestionar combos', allowed: authPermissions.manageCombos },
    { label: 'Dar de baja catálogo', allowed: authPermissions.deleteCatalog },
    { label: 'Restaurar catálogo', allowed: authPermissions.restoreCatalog },
    { label: 'Ver ventas', allowed: authPermissions.viewSales },
    { label: 'Registrar ventas', allowed: authPermissions.createSales },
    { label: 'Confirmar ventas', allowed: authPermissions.confirmSales },
    { label: 'Descartar borradores', allowed: authPermissions.discardSales },
    { label: 'Anular ventas', allowed: authPermissions.cancelSales },
    { label: 'Configurar tarifa de llevado', allowed: authPermissions.manageTakeawayFee },
    { label: 'Gestionar promoción de puntos', allowed: authPermissions.managePointsCampaign },
    { label: 'Gestionar inventario', allowed: user.canManageInventory },
    { label: 'Ver costos de compras', allowed: user.canViewInventoryCosts },
  ];

  const saveFee = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setFeeError('');
    setFeeNotice('');

    const value = Number(feeInput);
    if (!Number.isFinite(value) || value < 0 || value > 9999) {
      setFeeError('Ingresá un monto entre 0 y 9999 Bs.');
      return;
    }

    try {
      await updateFee.mutateAsync(feeInput);
      setFeeNotice('Tarifa de llevado actualizada en el servidor.');
    } catch (error) {
      const apiError = asApiError(error);
      setFeeError(
        apiError?.errors?.takeaway_fee_bs?.[0] ??
          apiError?.message ??
          'No pudimos guardar la tarifa. Intentá nuevamente.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configuración"
        description="Perfil de la sesión activa y parámetros del punto de venta"
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
        <section className="patuju-card p-5 sm:p-6" aria-labelledby="profile-title">
          <h2 id="profile-title" className="text-base font-bold text-[#4D4D4D]">
            Perfil del usuario
          </h2>
          <p className="mt-1 text-sm text-[#7a7a7a]">Datos de la sesión autenticada</p>

          <div className="mt-5 flex items-center gap-4">
            <PatujuImage
              src={PatujuAssets.avatar}
              alt={`Foto de perfil de ${user.name}`}
              className="h-16 w-16 rounded-2xl"
              fallbackLabel="Perfil"
            />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-[#4D4D4D]">{user.name}</p>
              <p className="truncate text-sm text-[#7a7a7a]">{user.email}</p>
              <span className="pill pill-green mt-1">{user.roleLabel}</span>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Nombre completo" htmlFor="settings-name">
              <input id="settings-name" className="field-control" value={user.name} readOnly disabled />
            </Field>
            <Field label="Correo electrónico" htmlFor="settings-email">
              <input
                id="settings-email"
                className="field-control"
                type="email"
                value={user.email}
                readOnly
                disabled
              />
            </Field>
          </div>
        </section>

        <section className="patuju-card p-5 sm:p-6" aria-labelledby="permissions-title">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7AC143]/12 text-[#67BC2A]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="permissions-title" className="text-base font-bold text-[#4D4D4D]">
                Permisos reales
              </h2>
              <p className="text-xs text-[#7a7a7a]">Definidos por el servidor según tu rol</p>
            </div>
          </div>

          <ul className="mt-5 space-y-3 text-sm">
            {permissionRows.map((permission) => (
              <li key={permission.label} className="flex items-center justify-between gap-3">
                <span className="text-[#6f6f6f]">{permission.label}</span>
                <span className={permission.allowed ? 'pill pill-green' : 'pill pill-neutral'}>
                  {permission.allowed ? 'Sí' : 'No'}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-5 text-[#8a8a8a]">
            El Propietario nunca puede eliminar registros. Los permisos mostrados provienen del
            backend y no se modifican en el frontend.
          </p>
        </section>
      </div>

      <section className="patuju-card p-5 sm:p-6" aria-labelledby="pos-settings-title">
        <h2 id="pos-settings-title" className="text-base font-bold text-[#4D4D4D]">
          Parámetros del punto de venta
        </h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">
          La tarifa global se aplica solo a ventas marcadas como «para llevar» y no genera puntos.
        </p>

        <form className="mt-5 grid gap-4 sm:grid-cols-[minmax(200px,240px)_auto] sm:items-end" onSubmit={(event) => void saveFee(event)}>
          <Field
            label="Tarifa de llevado (Bs)"
            htmlFor="takeaway-fee"
            hint="Una sola cifra para todas las ventas"
            error={feeError}
          >
            <input
              id="takeaway-fee"
              className="field-control"
              type="number"
              min="0"
              max="9999"
              step="0.01"
              inputMode="decimal"
              value={feeInput}
              onChange={(event) => setFeeInput(event.target.value)}
              disabled={!authPermissions.manageTakeawayFee || settings.isFetching}
              readOnly={!authPermissions.manageTakeawayFee}
            />
          </Field>
          {authPermissions.manageTakeawayFee && (
            <button type="submit" className="btn-primary" disabled={updateFee.isPending}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {updateFee.isPending ? 'Guardando…' : 'Guardar tarifa'}
            </button>
          )}
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#7a7a7a]" aria-live="polite">
          <span className="pill pill-neutral">{formatBs(Number(feeInput))}</span>
          {settings.isError && <span role="alert">No pudimos leer la tarifa desde el servidor.</span>}
          {feeNotice && <span className="text-[#4f8f1f]">{feeNotice}</span>}
        </div>
      </section>

      <section className="patuju-card p-5 sm:p-6" aria-labelledby="api-title">
        <h2 id="api-title" className="text-base font-bold text-[#4D4D4D]">
          Conexión con el servidor
        </h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">Endpoint base configurado para el frontend</p>
        <div className="mt-4">
          <Field label="VITE_API_URL" htmlFor="settings-api" hint="Definido en el archivo .env del panel">
            <input id="settings-api" className="field-control" value={apiUrl} readOnly disabled />
          </Field>
        </div>
        <button
          type="button"
          className="btn-secondary mt-5"
          disabled={signingOut}
          onClick={() => {
            setSigningOut(true);
            void logout().finally(() => setSigningOut(false));
          }}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
        </button>
      </section>
    </div>
  );
}
