import Field from '@/components/ui/Field';
import PageHeader from '@/components/ui/PageHeader';
import PatujuImage from '@/components/ui/PatujuImage';
import { useAuth } from '@/context/AuthContext';
import { PatujuAssets } from '@/lib/assets';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const { user, permissions: authPermissions, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api';

  if (!user) return null;

  const permissionRows = [
    { label: 'Gestionar clientes', allowed: authPermissions.createClients },
    { label: 'Dar de baja clientes', allowed: authPermissions.deleteClients },
    { label: 'Restaurar clientes', allowed: authPermissions.restoreClients },
    { label: 'Ver catálogo', allowed: authPermissions.viewCatalog },
    { label: 'Gestionar productos y sabores', allowed: authPermissions.manageProducts },
    { label: 'Gestionar insumos', allowed: authPermissions.manageSupplies },
    { label: 'Gestionar combos', allowed: authPermissions.manageCombos },
    { label: 'Dar de baja catálogo', allowed: authPermissions.deleteCatalog },
    { label: 'Restaurar catálogo', allowed: authPermissions.restoreCatalog },
    { label: 'Gestionar inventario', allowed: user.canManageInventory },
    { label: 'Ver costos de compras', allowed: user.canViewInventoryCosts },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configuración"
        description="Perfil de la sesión activa y conexión con Toborochi"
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
              <p className="text-xs text-[#7a7a7a]">Definidos por Toborochi según tu rol</p>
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

      <section className="patuju-card p-5 sm:p-6" aria-labelledby="api-title">
        <h2 id="api-title" className="text-base font-bold text-[#4D4D4D]">
          Conexión con Toborochi
        </h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">Endpoint base configurado para el frontend</p>
        <div className="mt-4">
          <Field label="VITE_API_URL" htmlFor="settings-api" hint="Definido en el archivo .env de Patujú">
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
