import { DesktopSidebar, MobileSidebarDrawer } from '@/components/layout/AppSidebar';
import AppHeader from '@/components/layout/AppHeader';
import MobileNavigation from '@/components/layout/MobileNavigation';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function AppLayout({ children, title }: { children: ReactNode; title: string }) {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = `${title} | Patujú · Eco-Jardín`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [title, pathname]);

  return (
    <div className="min-h-dvh bg-[#f7f8f6] text-[#4D4D4D] lg:flex">
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>
      <DesktopSidebar />
      <MobileSidebarDrawer />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main id="contenido-principal" className="flex-1 pb-20 lg:pb-0" tabIndex={-1}>
          <div key={pathname} className="animate-in mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
        <MobileNavigation />
      </div>
    </div>
  );
}
