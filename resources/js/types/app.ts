export type UserRole = 'admin' | 'super_admin';

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
}

export interface KpiSummary {
    total_vehicles: number;
    active_branches: number;
    active_regular: number;
    active_rtr: number;
    available_today: number;
    schedule_conflicts: number;
    due_returns_today: number;
    today_label: string;
    today_short: string;
    timezone_label: string;
}

export interface SidebarCounts {
    due_returns_today: number;
    total_vehicles: number;
    total_customers: number | null;
}

export interface SharedProps {
    name: string;
    status?: string | null;
    auth: {
        user: AuthUser | null;
    };
    kpis: KpiSummary | null;
    sidebar_counts: SidebarCounts | null;
    [key: string]: unknown;
}
