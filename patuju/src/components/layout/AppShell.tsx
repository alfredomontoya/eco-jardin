import AppLayout from '@/components/layout/AppLayout';
import { useLocation } from 'react-router-dom';
import { Outlet } from 'react-router-dom';

const titles: Array<{ prefix: string; title: string }> = [
  { prefix: '/productos', title: 'Productos' },
  { prefix: '/inventario', title: 'Inventario' },
  { prefix: '/clientes', title: 'Clientes' },
  { prefix: '/pedidos-light', title: 'Pedidos Light' },
  { prefix: '/pedidos', title: 'Pedidos' },
  { prefix: '/reportes', title: 'Reportes' },
  { prefix: '/promociones', title: 'Promociones' },
  { prefix: '/configuracion', title: 'Configuración' },
  { prefix: '/ayuda', title: 'Ayuda' },
  { prefix: '/acerca-de', title: 'Acerca de' },
];

export default function AppShell() {
  const { pathname } = useLocation();
  const title = titles.find((item) => pathname.startsWith(item.prefix))?.title ?? 'Principal';

  return (
    <AppLayout title={title}>
      <Outlet />
    </AppLayout>
  );
}
