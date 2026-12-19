import ApplicationLogo from '@/Components/ApplicationLogo';
import {
    AppSidebar,
    MobileNavigationDrawer,
} from '@/Components/SidebarNavigation';
import { MenuIcon } from '@/Components/AppIcons';
import { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useEffect, useState } from 'react';

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const page = usePage<PageProps>();
    const user = page.props.auth.user;

    const [mobileOpen, setMobileOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(() => {
        try {
            return localStorage.getItem('jardin-sidebar') === 'collapsed';
        } catch (_) {
            return false;
        }
    });

    useEffect(() => {
        setMobileOpen(false);
    }, [page.url]);

    useEffect(() => {
        try {
            localStorage.setItem(
                'jardin-sidebar',
                collapsed ? 'collapsed' : 'expanded',
            );
        } catch (_) {
            // La preferencia no se persiste si el navegador lo impide.
        }
    }, [collapsed]);

    return (
        <div className="bg-background text-foreground min-h-screen lg:flex">
            <AppSidebar
                user={user}
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((previous) => !previous)}
            />

            <MobileNavigationDrawer
                open={mobileOpen}
                onClose={() => setMobileOpen(false)}
                user={user}
            />

            <div className="min-w-0 flex-1">
                <div className="bg-surface sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border px-4 lg:hidden">
                    <Link
                        href="/"
                        aria-label="Ir al inicio"
                        className="inline-flex items-center gap-2 rounded-md focus:outline-none"
                    >
                        <ApplicationLogo className="h-9 w-auto" />
                        <span className="text-sm font-semibold text-foreground">
                            Jardín <span className="text-muted">· Toborochi</span>
                        </span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-controls="mobile-navigation"
                        aria-expanded={mobileOpen}
                        aria-label="Abrir navegación"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition duration-150 ease-in-out hover:bg-surface-elevated hover:text-foreground"
                    >
                        <MenuIcon className="h-5 w-5" />
                    </button>
                </div>

                {header && (
                    <header className="bg-surface border-b border-border">
                        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </header>
                )}

                <main className="text-foreground">{children}</main>
            </div>
        </div>
    );
}
