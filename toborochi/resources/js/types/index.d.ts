export type UserRole = 'administrador' | 'propietario' | 'asistente';

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    role: UserRole;
    role_label: string;
    can_delete_records: boolean;
    can_manage_inventory: boolean;
    can_view_inventory_costs: boolean;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
};

export type IndexFilters = {
    q: string;
    estado: string;
    visible_en_web: string;
    is_promo: string;
    is_featured: string;
    from: string;
    to: string;
    role: string;
};

export type PaginationMeta = {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export type ResourceFilterKey = keyof IndexFilters;
