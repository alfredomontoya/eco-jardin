import GlobalSearch from '@/components/layout/GlobalSearch';
import NotificationDropdown from '@/components/layout/NotificationDropdown';
import UserDropdown from '@/components/layout/UserDropdown';
import { useUi } from '@/context/UiContext';
import { PatujuAssets } from '@/lib/assets';
import { Menu, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AppHeader() {
  const { openMobileNav } = useUi();

  return (
    <header className="sticky top-0 z-30 border-b border-[#DDDDDD] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={openMobileNav}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DDDDDD] text-[#4D4D4D] transition hover:bg-[#f3f3f3] lg:hidden"
          aria-label="Abrir menú de navegación"
          aria-haspopup="dialog"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <img
          src={PatujuAssets.logoTransparent}
          alt="Club Ojitos"
          width={32}
          height={32}
          decoding="async"
          fetchPriority="high"
          className="h-8 w-8 shrink-0 object-contain lg:hidden"
        />

        <GlobalSearch />

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <NotificationDropdown />
          <Link
            to="/configuracion"
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-[#DDDDDD] bg-white text-[#4D4D4D] transition hover:bg-[#f3f3f3] sm:inline-flex"
            aria-label="Configuración"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </Link>
          <UserDropdown />
        </div>
      </div>
      <div className="border-t border-[#DDDDDD] px-4 py-2 md:hidden">
        <GlobalSearch compact />
      </div>
    </header>
  );
}
