import PatujuImage from '@/components/ui/PatujuImage';
import { useAuth } from '@/context/AuthContext';
import { useUi } from '@/context/UiContext';
import { navItems } from '@/data/demo';
import { PatujuAssets } from '@/lib/assets';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types';
import {
  BadgePercent,
  Boxes,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Info,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Users,
  X,
  ChartNoAxesCombined,
  type LucideIcon,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';

const iconMap: Record<NavItem['icon'], LucideIcon> = {
  dashboard: LayoutDashboard,
  products: Package,
  inventory: Boxes,
  clients: Users,
  orders: ShoppingBag,
  lightOrders: ClipboardList,
  reports: ChartNoAxesCombined,
  promotions: BadgePercent,
  settings: Settings,
  help: CircleHelp,
  about: Info,
};

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <div className={cn('flex items-center gap-3 px-4', collapsed && 'justify-center px-2')}>
      <img
        src={PatujuAssets.logoTransparent}
        alt="Club Ojitos"
        width={40}
        height={40}
        decoding="async"
        fetchPriority="high"
        className="h-10 w-10 shrink-0 object-contain"
      />
      {!collapsed && (
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-[0.14em] text-white">CLUB OJITOS</p>
          <p className="truncate text-[11px] text-white/70">Suplementos nutricionales Herbalife</p>
        </div>
      )}
    </div>
  );
}

function NavLinks({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = useLocation().pathname;
  const { permissions } = useAuth();
  const visibleItems = navItems.filter((item) => {
    if (item.key === 'inventory') return permissions.manageSupplies;
    if (item.key === 'reports') return permissions.viewGlobalReports;
    return true;
  });

  return (
    <nav className="mt-6 flex-1 space-y-1 overflow-y-auto px-3" aria-label="Navegación principal">
      <ul className="space-y-1">
        {visibleItems.map((item) => {
          const Icon = iconMap[item.icon];
          const active = item.href === '/'
            ? pathname === '/'
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.key}>
              <Link
                to={item.href}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200',
                  active
                    ? 'bg-[#7AC143] text-white shadow-sm'
                    : 'text-white/85 hover:bg-[#67BC2A]/20 hover:text-white',
                  collapsed && 'justify-center px-2',
                )}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function SidebarFooter({ collapsed }: { collapsed: boolean }) {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="relative mt-auto border-t border-white/10 px-3 pb-4 pt-4">
      {!collapsed && (
        <div className="pointer-events-none absolute inset-x-0 bottom-14 flex justify-end opacity-90">
          <PatujuImage
            src={PatujuAssets.sidebarLeaves}
            alt=""
            decorative
            className="h-28 w-32 bg-transparent"
            imageClassName="object-contain object-right-bottom"
            fit="contain"
          />
        </div>
      )}
      <div className={cn('relative flex items-center gap-3 rounded-xl px-2 py-2', collapsed && 'justify-center px-0')}>
        <PatujuImage
          src={PatujuAssets.avatar}
          alt={`Foto de perfil de ${user.name}`}
          className="h-10 w-10 shrink-0 rounded-full border-2 border-white/20"
          fallbackLabel="Perfil"
        />
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-white/65">{user.roleLabel}</p>
          </div>
        )}
        {!collapsed && (
          <Link
            to="/configuracion"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white"
            aria-label="Configuración de cuenta"
            title="Configuración de cuenta"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}

function SidebarContent({
  collapsed,
  onNavigate,
  onToggle,
  showToggle,
  onClose,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  onToggle?: () => void;
  showToggle: boolean;
  onClose?: () => void;
}) {
  return (
    <>
      <div className="flex h-16 items-center justify-between border-b border-white/10 pr-2">
        <Brand collapsed={collapsed} />
        {showToggle && onToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="hidden h-9 w-9 items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white lg:inline-flex"
            aria-label={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <NavLinks collapsed={collapsed} onNavigate={onNavigate} />
        <SidebarFooter collapsed={collapsed} />
      </div>
    </>
  );
}

export function DesktopSidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUi();

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-[#3f3f3f] bg-[#4D4D4D] text-white transition-[width] duration-300 lg:flex',
        sidebarCollapsed ? 'w-[88px]' : 'w-[280px]',
      )}
    >
      <SidebarContent collapsed={sidebarCollapsed} onToggle={toggleSidebar} showToggle />
    </aside>
  );
}

export function MobileSidebarDrawer() {
  const { mobileNavOpen, closeMobileNav } = useUi();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mobileNavOpen && !dialog.open) dialog.showModal();
    if (!mobileNavOpen && dialog.open) dialog.close();
  }, [mobileNavOpen]);

  return (
    <dialog
      ref={dialogRef}
      className="drawer"
      aria-label="Menú de navegación"
      onClose={closeMobileNav}
      onClick={(event) => {
        if (event.target === dialogRef.current) closeMobileNav();
      }}
    >
      <div className="flex h-full flex-col">
        <SidebarContent
          collapsed={false}
          onNavigate={closeMobileNav}
          onClose={closeMobileNav}
          showToggle={false}
        />
      </div>
    </dialog>
  );
}

export function UserAvatar() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <PatujuImage
      src={PatujuAssets.avatar}
      alt={`Foto de perfil de ${user.name}`}
      className="h-9 w-9 rounded-full border border-[#DDDDDD]"
      fallbackLabel="Perfil"
    />
  );
}
