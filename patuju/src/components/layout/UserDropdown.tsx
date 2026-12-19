import { UserAvatar } from '@/components/layout/AppSidebar';
import { useAuth } from '@/context/AuthContext';
import { ChevronDown, LogOut, Settings, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function UserDropdown() {
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  if (!user) return null;

  return (
    <details className="dropdown relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-[#DDDDDD] bg-white px-2 py-1.5 transition hover:bg-[#f8f8f8]">
        <UserAvatar />
        <div className="hidden text-left sm:block">
          <p className="max-w-[140px] truncate text-sm font-semibold text-[#4D4D4D]">{user.name}</p>
          <p className="text-[11px] text-[#7a7a7a]">{user.roleLabel}</p>
        </div>
        <ChevronDown className="h-4 w-4 text-[#7a7a7a]" aria-hidden="true" />
      </summary>
      <div className="dropdown-panel absolute right-0 top-14 z-40 w-52 rounded-xl border border-[#DDDDDD] bg-white p-1.5 shadow-lg">
        <Link
          to="/configuracion"
          className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#4D4D4D] hover:bg-[#f3f3f3]"
        >
          <UserRound className="h-4 w-4" aria-hidden="true" />
          Mi perfil
        </Link>
        <Link
          to="/configuracion"
          className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#4D4D4D] hover:bg-[#f3f3f3]"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          Preferencias
        </Link>
        <button
          type="button"
          className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[#4D4D4D] hover:bg-[#f3f3f3]"
          disabled={signingOut}
          onClick={() => {
            setSigningOut(true);
            void logout().finally(() => setSigningOut(false));
          }}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
        </button>
      </div>
    </details>
  );
}
