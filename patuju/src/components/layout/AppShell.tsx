import AppLayout from '@/components/layout/AppLayout';
import { useLocation } from 'react-router-dom';
import { Outlet } from 'react-router-dom';

const titles: Array<{ prefix: string; title: string }> = [
  { prefix: '/productos', title: 'Productos' },
  { prefix: '/clientes', title: 'Clientes' },
  { prefix: '/pedidos', title: 'Pedidos' },
  { prefix: '/reportes', title: 'Reportes' },
  { prefix: '/promociones', title: 'Promociones' },
  { prefix: '/configuracion', title: 'Configuración' },
  { prefix: '/ayuda', title: 'Ayuda' },
];

export default function AppShell() {
  const { pathname } = useLocation();
  const title = titles.find((item) => pathname.startsWith(item.prefix))?.title ?? 'Dashboard';

  return (
    <AppLayout title={title}>
      <Outlet />
    </AppLayout>
  );
}
