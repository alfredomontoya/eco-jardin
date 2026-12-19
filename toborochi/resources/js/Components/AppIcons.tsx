import type { SVGProps, ReactElement } from 'react';

type IconProps = {
    className?: string;
};

const DEFAULT_CLASS = 'h-5 w-5 shrink-0';

type IconComponent = ((props: IconProps) => ReactElement) & {
    displayName?: string;
};

const makeIcon = (
    displayName: string,
    paths: ReactElement,
): IconComponent => {
    const Icon: IconComponent = ({ className = DEFAULT_CLASS }) => (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
        >
            {paths}
        </svg>
    );

    Icon.displayName = displayName;

    return Icon;
};export const DashboardIcon = makeIcon(
    'DashboardIcon',
    <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>,
);

export const ClientsIcon = makeIcon(
    'ClientsIcon',
    <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>,
);

export const ProductsIcon = makeIcon(
    'ProductsIcon',
    <>
        <path d="m12 2 9 5v10l-9 5-9-5V7l9-5Z" />
        <path d="m3 7 9 5 9-5" />
        <path d="M12 12v10" />
    </>,
);

export const CombosIcon = makeIcon(
    'CombosIcon',
    <>
        <path d="m12 2 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5" />
        <path d="m3 17 9 5 9-5" />
    </>,
);

export const SuppliesIcon = makeIcon(
    'SuppliesIcon',
    <>
        <path d="M9 3h6" />
        <path d="M10 3v6.5L4.2 18A2 2 0 0 0 5.9 21h12.2a2 2 0 0 0 1.7-3L14 9.5V3" />
        <path d="M7.5 15h9" />
    </>,
);

export const PurchasesIcon = makeIcon(
    'PurchasesIcon',
    <>
        <circle cx="9" cy="20" r="1" />
        <circle cx="18" cy="20" r="1" />
        <path d="M2 3h2.5l2.2 11h11.1l2.2-7H6" />
    </>,
);

export const KardexIcon = makeIcon(
    'KardexIcon',
    <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" />
        <path d="M9 10h6M9 14h6M9 18h4" />
    </>,
);

export const RecipesIcon = makeIcon(
    'RecipesIcon',
    <>
        <path d="M12 7a5 5 0 0 0-4 2H3v11h5a4 4 0 0 1 4 1 4 4 0 0 1 4-1h5V9h-5a5 5 0 0 0-4-2Z" />
        <path d="M12 7v14" />
    </>,
);

export const ChartIcon = makeIcon(
    'ChartIcon',
    <>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </>,
);

export const ChevronLeftIcon = makeIcon('ChevronLeftIcon', <path d="m15 18-6-6 6-6" />);
export const ChevronRightIcon = makeIcon('ChevronRightIcon', <path d="m9 18 6-6-6-6" />);
export const ChevronDownIcon = makeIcon('ChevronDownIcon', <path d="m6 9 6 6 6-6" />);
export const MenuIcon = makeIcon('MenuIcon', <path d="M4 7h16M4 12h16M4 17h16" />);
export const CloseIcon = makeIcon('CloseIcon', <path d="M18 6 6 18M6 6l12 12" />);
export const CheckIcon = makeIcon('CheckIcon', <path d="m5 12 4 4L19 6" />);

export const UserIcon = makeIcon(
    'UserIcon',
    <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
    </>,
);

export const SearchIcon = makeIcon(
    'SearchIcon',
    <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
    </>,
);

export const PencilIcon = makeIcon(
    'PencilIcon',
    <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </>,
);

export const TrashIcon = makeIcon(
    'TrashIcon',
    <>
        <path d="M4 7h16" />
        <path d="M10 11v6M14 11v6" />
        <path d="M6 7l1 13h10l1-13" />
        <path d="M9 7V4h6v3" />
    </>,
);

export const SunIcon = makeIcon(
    'SunIcon',
    <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
    </>,
);

export const MoonIcon = makeIcon(
    'MoonIcon',
    <path d="M21 12.79A8.5 8.5 0 1 1 11.21 3a6.5 6.5 0 0 0 9.79 9.79Z" />,
);

export const AutoIcon = makeIcon(
    'AutoIcon',
    <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none" />
    </>,
);
