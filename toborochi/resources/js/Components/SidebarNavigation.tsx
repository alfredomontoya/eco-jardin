import ApplicationLogo from '@/Components/ApplicationLogo';
import {
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ClientsIcon,
    CloseIcon,
    CombosIcon,
    DashboardIcon,
    KardexIcon,
    ProductsIcon,
    PurchasesIcon,
    RecipesIcon,
    SuppliesIcon,
    UserIcon,
} from '@/Components/AppIcons';
import Dropdown from '@/Components/Dropdown';
import SidebarLink from '@/Components/SidebarLink';
import ThemeToggle from '@/Components/ThemeToggle';
import type { User } from '@/types';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import { Link } from '@inertiajs/react';
import { Fragment, ReactNode } from 'react';

type NavigationItem = {
    key: string;
    label: string;
    href: string;
    active: boolean;
    icon: ReactNode;
};

export function buildNavigationItems(user: User): NavigationItem[] {
    const items: NavigationItem[] = [
        {
            key: 'dashboard',
            label: 'Dashboard',
            href: route('dashboard'),
            active: route().current('dashboard'),
            icon: <DashboardIcon />,
        },
        {
            key: 'clients',
            label: 'Clientes',
            href: route('clients.index'),
            active: route().current('clients.*'),
            icon: <ClientsIcon />,
        },
        {
            key: 'products',
            label: 'Productos',
            href: route('products.index'),
            active: route().current('products.*'),
            icon: <ProductsIcon />,
        },
        {
            key: 'combos',
            label: 'Combos',
            href: route('combos.index'),
            active: route().current('combos.*'),
            icon: <CombosIcon />,
        },
        {
            key: 'supplies',
            label: 'Insumos',
            href: route('supplies.index'),
            active: route().current('supplies.*'),
            icon: <SuppliesIcon />,
        },
    ];

    if (user.can_view_inventory_costs) {
        items.push(
            {
                key: 'purchases',
                label: 'Compras',
                href: route('purchases.index'),
                active: route().current('purchases.*'),
                icon: <PurchasesIcon />,
            },
            {
                key: 'kardex',
                label: 'Kardex',
                href: route('kardex.index'),
                active: route().current('kardex.*'),
                icon: <KardexIcon />,
            },
        );
    }

    if (user.can_manage_inventory) {
        items.push({
            key: 'recipes',
            label: 'Recetas',
            href: route('recipes.index'),
            active: route().current('recipes.index'),
            icon: <RecipesIcon />,
        });
    }

    return items;
}

function NavigationList({
    items,
    collapsed,
    onNavigate,
}: {
    items: NavigationItem[];
    collapsed: boolean;
    onNavigate?: () => void;
}) {
    return (
        <nav
            aria-label="Navegación principal"
            className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-4"
        >
            <ul className="space-y-1">
                {items.map((item) => (
                    <li key={item.key}>
                        <SidebarLink
                            href={item.href}
                            label={item.label}
                            icon={item.icon}
                            active={item.active}
                            collapsed={collapsed}
                            onNavigate={onNavigate}
                        />
                    </li>
                ))}
            </ul>
        </nav>
    );
}

function initials(name: string): string {
    return (
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join('') || 'J'
    );
}

function UserMenu({
    user,
    collapsed,
}: {
    user: User;
    collapsed: boolean;
}) {
    const initialsLabel = initials(user.name);
    const tooltip = `Usuario: ${user.name}`;

    return (
        <Dropdown>
            <Dropdown.Trigger>
                <button
                    type="button"
                    className={
                        'sidebar-link' +
                        (collapsed ? ' sidebar-link-collapsed' : '')
                    }
                    aria-label={
                        collapsed
                            ? `${tooltip} · ${initialsLabel}`
                            : undefined
                    }
                    title={collapsed ? tooltip : undefined}
                >
                    <span
                        aria-hidden="true"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-on-secondary"
                    >
                        <UserIcon className="h-5 w-5" />
                    </span>
                    <span className="sr-only">{initialsLabel}</span>
                    {!collapsed && (
                        <>
                            <span className="min-w-0 flex-1 text-start">
                                <span className="block truncate text-sm font-medium text-foreground">
                                    {user.name}
                                </span>
                                <span className="block truncate text-xs text-muted">
                                    {user.role_label}
                                </span>
                            </span>
                            <ChevronDownIcon className="h-4 w-4 text-muted" />
                        </>
                    )}
                </button>
            </Dropdown.Trigger>

            <Dropdown.Content align="right" width="48">
                {!collapsed && (
                    <div className="truncate border-b border-border px-4 py-2 text-xs text-muted">
                        {user.email}
                    </div>
                )}
                <Dropdown.Link href={route('profile.edit')}>Perfil</Dropdown.Link>
                <Dropdown.Link
                    href={route('logout')}
                    method="post"
                    as="button"
                >
                    Cerrar sesión
                </Dropdown.Link>
            </Dropdown.Content>
        </Dropdown>
    );
}

export function AppSidebar({
    user,
    collapsed,
    onToggleCollapse,
}: {
    user: User;
    collapsed: boolean;
    onToggleCollapse: () => void;
}) {
    const items = buildNavigationItems(user);

    return (
        <aside
            id="app-sidebar"
            className={`sidebar-jardin sticky top-0 hidden h-screen shrink-0 flex-col lg:flex ${
                collapsed ? 'w-[76px]' : 'w-[272px]'
            }`}
        >
            <div
                className={`flex h-16 shrink-0 items-center border-b border-border px-3 ${
                    collapsed ? 'justify-center' : 'justify-between'
                }`}
            >
                <Link
                    href="/"
                    aria-label="Ir al inicio"
                    className="inline-flex items-center gap-2 rounded-md focus:outline-none"
                >
                    <ApplicationLogo className="h-9 w-auto" />
                    {!collapsed && (
                        <span className="text-sm font-semibold tracking-wide text-foreground">
                            Jardín <span className="text-muted">· Toborochi</span>
                        </span>
                    )}
                </Link>

                {!collapsed && (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        aria-expanded="true"
                        aria-controls="app-sidebar"
                        aria-label="Colapsar sidebar"
                        title="Colapsar sidebar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition duration-150 ease-in-out hover:bg-surface-elevated hover:text-foreground"
                    >
                        <ChevronLeftIcon className="h-4 w-4" />
                    </button>
                )}
            </div>

            {collapsed && (
                <div className="flex shrink-0 justify-center border-b border-border py-2">
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        aria-expanded="false"
                        aria-controls="app-sidebar"
                        aria-label="Expandir sidebar"
                        title="Expandir sidebar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition duration-150 ease-in-out hover:bg-surface-elevated hover:text-foreground"
                    >
                        <ChevronRightIcon className="h-4 w-4" />
                    </button>
                </div>
            )}

            <NavigationList items={items} collapsed={collapsed} />

            <div className="space-y-3 border-t border-border p-3">
                <ThemeToggle compact={collapsed} />
                <UserMenu user={user} collapsed={collapsed} />
            </div>
        </aside>
    );
}

export function MobileNavigationDrawer({
    open,
    onClose,
    user,
}: {
    open: boolean;
    onClose: () => void;
    user: User;
}) {
    const items = buildNavigationItems(user);

    return (
        <Transition show={open} as={Fragment}>
            <Dialog onClose={onClose} className="relative z-50 lg:hidden">
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="bg-jardin-overlay fixed inset-0" aria-hidden="true" />
                </TransitionChild>

                <div className="fixed inset-0 overflow-hidden">
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="pointer-events-none fixed inset-y-0 start-0 flex max-w-full">
                            <TransitionChild
                                as={Fragment}
                                enter="transform transition ease-in-out duration-300"
                                enterFrom="-translate-x-full"
                                enterTo="translate-x-0"
                                leave="transform transition ease-in-out duration-200"
                                leaveFrom="translate-x-0"
                                leaveTo="-translate-x-full"
                            >
                                <DialogPanel
                                    id="mobile-navigation"
                                    className="sidebar-jardin pointer-events-auto flex w-[min(88vw,320px)] flex-col shadow-xl"
                                >
                                    <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
                                        <div className="flex items-center gap-2">
                                            <ApplicationLogo className="h-9 w-auto" />
                                            <span className="text-sm font-semibold text-foreground">
                                                Jardín{' '}
                                                <span className="text-muted">· Toborochi</span>
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            aria-label="Cerrar navegación"
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition duration-150 ease-in-out hover:bg-surface-elevated hover:text-foreground"
                                        >
                                            <CloseIcon className="h-5 w-5" />
                                        </button>
                                    </div>

                                    <DialogTitle className="sr-only">
                                        Navegación principal
                                    </DialogTitle>

                                    <NavigationList
                                        items={items}
                                        collapsed={false}
                                        onNavigate={onClose}
                                    />

                                    <div className="space-y-3 border-t border-border p-4">
                                        <ThemeToggle />
                                        <UserMenu user={user} collapsed={false} />
                                    </div>
                                </DialogPanel>
                            </TransitionChild>
                        </div>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
