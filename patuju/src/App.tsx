import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/context/AuthContext';
import AboutPage from '@/pages/AboutPage';
import ClientsPage from '@/pages/ClientsPage';
import DashboardPage from '@/pages/DashboardPage';
import HelpPage from '@/pages/HelpPage';
import InventoryPage from '@/pages/InventoryPage';
import LightOrdersPage from '@/pages/LightOrdersPage';
import LoginPage from '@/pages/LoginPage';
import OrderEditorPage from '@/pages/OrderEditorPage';
import OrdersPage from '@/pages/OrdersPage';
import ProductsPage from '@/pages/ProductsPage';
import PromotionsPage from '@/pages/PromotionsPage';
import ReportsPage from '@/pages/ReportsPage';
import SettingsPage from '@/pages/SettingsPage';
import { Link, Route, Routes } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="patuju-card mx-auto max-w-lg p-8 text-center">
      <p className="text-5xl font-black text-[#7AC143]">404</p>
      <h1 className="mt-3 text-xl font-bold text-[#4D4D4D]">Página no encontrada</h1>
      <p className="mt-2 text-sm text-[#7a7a7a]">
        El módulo que buscas no existe en Club Ojitos.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Volver a Principal
      </Link>
    </div>
  );
}

export default function App() {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f7f8f6]" aria-busy="true">
        <p className="text-sm font-medium text-[#7a7a7a]">Verificando sesión de Club Ojitos...</p>
      </main>
    );
  }

  if (status === 'unauthenticated') return <LoginPage />;

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="/productos" element={<ProductsPage />} />
        <Route path="/inventario" element={<InventoryPage />} />
        <Route path="/clientes" element={<ClientsPage />} />
        <Route path="/pedidos" element={<OrdersPage />} />
        <Route path="/pedidos/nuevo" element={<OrderEditorPage />} />
        <Route path="/pedidos/:saleId/editar" element={<OrderEditorPage />} />
        <Route path="/pedidos-light" element={<LightOrdersPage />} />
        <Route path="/reportes" element={<ReportsPage />} />
        <Route path="/promociones" element={<PromotionsPage />} />
        <Route path="/configuracion" element={<SettingsPage />} />
        <Route path="/ayuda" element={<HelpPage />} />
        <Route path="/acerca-de" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
