import { cn } from '@/lib/utils';
import {
  ChartNoAxesCombined,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const items: Array<{ label: string; to: string; icon: LucideIcon }> = [
  { label: 'Inicio', to: '/', icon: LayoutDashboard },
  { label: 'Productos', to: '/productos', icon: Package },
  { label: 'Clientes', to: '/clientes', icon: Users },
  { label: 'Pedidos', to: '/pedidos', icon: ShoppingBag },
  { label: 'Reportes', to: '/reportes', icon: ChartNoAxesCombined },
];

export default function MobileNavigation() {
  const pathname = useLocation().pathname;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DDDDDD] bg-white/95 px-2 py-2 backdrop-blur lg:hidden"
      aria-label="Navegación móvil principal"
    >
      <ul className="grid grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
          return (
            <li key={item.label}>
              <Link
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-12 flex-col items-center justify-center rounded-xl px-1 text-[11px] font-medium transition-colors',
                  active ? 'bg-[#7AC143]/12 text-[#4f8f1f]' : 'text-[#6f6f6f] hover:bg-[#f3f3f3]',
                )}
              >
                <Icon className="mb-0.5 h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
