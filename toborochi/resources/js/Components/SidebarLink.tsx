import { InertiaLinkProps, Link } from '@inertiajs/react';
import { ReactNode } from 'react';

type SidebarLinkProps = InertiaLinkProps & {
    label: string;
    icon: ReactNode;
    active?: boolean;
    collapsed?: boolean;
    onNavigate?: () => void;
};

export default function SidebarLink({
    label,
    icon,
    active = false,
    collapsed = false,
    onNavigate,
    className = '',
    ...props
}: SidebarLinkProps) {
    return (
        <Link
            {...props}
            aria-current={active ? 'page' : undefined}
            aria-label={collapsed ? label : undefined}
            onClick={() => onNavigate?.()}
            title={collapsed ? label : undefined}
            className={
                'sidebar-link' +
                (active ? ' sidebar-link-active' : '') +
                (collapsed ? ' sidebar-link-collapsed' : '') +
                className
            }
        >
            <span aria-hidden="true" className="inline-flex shrink-0">
                {icon}
            </span>
            {!collapsed && <span className="truncate">{label}</span>}
        </Link>
    );
}
