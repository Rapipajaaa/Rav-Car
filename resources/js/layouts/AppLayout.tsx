import { Form, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import {
    BrandMark,
    IconAlertCircle,
    IconCalendarRange,
    IconCar,
    IconCheckCircle,
    IconClipboardList,
    IconLogOut,
    IconSearchCheck,
    IconSliders,
    IconUsers,
} from '@/components/Icons';
import type { SharedProps } from '@/types/app';

interface NavTab {
    href: string;
    label: string;
    match: (path: string) => boolean;
    icon: (props: { className?: string }) => ReactNode;
    superAdminOnly?: boolean;
}

const NAV_TABS: NavTab[] = [
    {
        href: '/',
        label: 'Timeline',
        match: (path) => path === '/' || path === '/timeline' || path.startsWith('/timeline/'),
        icon: IconCalendarRange,
    },
    {
        href: '/availability',
        label: 'Cari Kosong',
        match: (path) => path === '/availability' || path.startsWith('/availability/'),
        icon: IconSearchCheck,
    },
    {
        href: '/today',
        label: 'Hari Ini',
        match: (path) => path === '/today' || path.startsWith('/today/'),
        icon: IconClipboardList,
    },
    {
        href: '/vehicles',
        label: 'Armada',
        match: (path) => path === '/vehicles' || path.startsWith('/vehicles/'),
        icon: IconCar,
    },
    {
        href: '/customers',
        label: 'Penyewa',
        match: (path) => path === '/customers' || path.startsWith('/customers/'),
        icon: IconUsers,
        superAdminOnly: true,
    },
    {
        href: '/settings',
        label: 'Pengaturan',
        match: (path) => path === '/settings' || path.startsWith('/settings/'),
        icon: IconSliders,
        superAdminOnly: true,
    },
];

interface AppLayoutProps {
    children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
    const page = usePage<SharedProps>();
    const { auth, kpis, status } = page.props;
    const user = auth.user;
    const isSuperAdmin = user?.role === 'super_admin';
    const currentPath = page.url.split('?')[0] ?? '/';

    const visibleTabs = NAV_TABS.filter((tab) => !tab.superAdminOnly || isSuperAdmin);
    const conflictCount = kpis?.schedule_conflicts ?? 0;
    const hasConflicts = conflictCount > 0;

    return (
        <div className="min-h-screen bg-[#f6f7f8] text-[#171717]">
            <header className="sticky top-0 z-20 border-b border-neutral-900/8 bg-white">
                <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
                    <Link
                        href="/"
                        className="flex shrink-0 items-center gap-2.5 text-[#171717] transition-opacity duration-150 hover:opacity-80"
                    >
                        <BrandMark />
                        <span className="text-[16px] leading-none font-semibold tracking-[-0.01em]">
                            RAV Car Rental
                        </span>
                    </Link>

                    <div className="flex items-center gap-3">
                        {kpis && (
                            <span className="hidden items-center gap-1.5 font-mono text-[12px] text-[#525252] md:inline-flex">
                                <span>{kpis.today_label}</span>
                                <span className="text-[#737373]">· {kpis.timezone_label}</span>
                            </span>
                        )}

                        {kpis && <span className="hidden h-4 w-px bg-neutral-900/10 md:block" aria-hidden="true" />}

                        {user && (
                            <div className="flex items-center gap-2">
                                <span className="hidden max-w-[180px] truncate text-[13px] font-medium text-[#171717] sm:inline">
                                    {user.name}
                                </span>
                                <span className="rounded-md bg-[#f1f3f5] px-2 py-1 text-[12px] leading-none font-medium text-[#525252]">
                                    {isSuperAdmin ? 'Super Admin' : 'Admin · Pantau'}
                                </span>
                            </div>
                        )}

                        <Form action="/logout" method="post">
                            {({ processing }) => (
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-900/10 bg-white px-3 text-[12px] font-medium text-[#525252] transition-[background-color,color,border-color,transform] duration-150 hover:border-neutral-900/16 hover:bg-[#f1f3f5] hover:text-[#171717] active:scale-[0.98] disabled:opacity-60"
                                >
                                    <IconLogOut className="text-[#737373]" />
                                    <span>Keluar</span>
                                </button>
                            )}
                        </Form>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 sm:px-6">
                {kpis && (
                    <section
                        aria-label="Ringkasan operasional"
                        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
                    >
                        <div className="flex h-full flex-col justify-between rounded-xl border border-neutral-900/8 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                            <span className="text-[12px] font-medium text-[#525252]">Total armada</span>
                            <div className="mt-3 flex flex-col gap-1.5">
                                <span className="text-[28px] leading-none font-medium tabular-nums text-[#171717]">
                                    {kpis.total_vehicles}
                                </span>
                                <span className="font-mono text-[12px] text-[#737373]">
                                    {kpis.active_branches} cabang aktif
                                </span>
                            </div>
                        </div>

                        <div className="flex h-full flex-col justify-between rounded-xl border border-neutral-900/8 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                            <span className="flex items-center gap-2 text-[12px] font-medium text-[#525252]">
                                <span className="h-2 w-2 rounded-full bg-[#2563eb]" aria-hidden="true" />
                                <span>Sedang sewa</span>
                            </span>
                            <div className="mt-3 flex flex-col gap-1.5">
                                <span className="text-[28px] leading-none font-medium tabular-nums text-[#171717]">
                                    {kpis.active_regular}
                                </span>
                                <span className="font-mono text-[12px] text-[#737373]">
                                    Reguler · {kpis.today_short}
                                </span>
                            </div>
                        </div>

                        <div className="flex h-full flex-col justify-between rounded-xl border border-neutral-900/8 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                            <span className="flex items-center gap-2 text-[12px] font-medium text-[#525252]">
                                <span className="h-2 w-2 rounded-full bg-[#15803d]" aria-hidden="true" />
                                <span>Rent to Rent</span>
                            </span>
                            <div className="mt-3 flex flex-col gap-1.5">
                                <span className="text-[28px] leading-none font-medium tabular-nums text-[#171717]">
                                    {kpis.active_rtr}
                                </span>
                                <span className="font-mono text-[12px] text-[#737373]">RTR · {kpis.today_short}</span>
                            </div>
                        </div>

                        <div className="flex h-full flex-col justify-between rounded-xl border border-neutral-900/8 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                            <span className="text-[12px] font-medium text-[#525252]">Kosong hari ini</span>
                            <div className="mt-3 flex flex-col gap-1.5">
                                <span className="text-[28px] leading-none font-medium tabular-nums text-[#171717]">
                                    {kpis.available_today}
                                </span>
                                <span className="font-mono text-[12px] text-[#737373]">Siap disewakan</span>
                            </div>
                        </div>

                        <div
                            className={`col-span-2 flex h-full flex-col justify-between rounded-xl border bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:col-span-1 ${
                                hasConflicts ? 'border-red-600/25' : 'border-neutral-900/8'
                            }`}
                        >
                            <span className="text-[12px] font-medium text-[#525252]">Bentrok jadwal</span>
                            <div className="mt-3 flex flex-col gap-1.5">
                                <span
                                    className={`text-[28px] leading-none font-medium tabular-nums ${
                                        hasConflicts ? 'text-[#dc2626]' : 'text-[#16a34a]'
                                    }`}
                                >
                                    {conflictCount}
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1.5 font-mono text-[12px] ${
                                        hasConflicts ? 'text-[#dc2626]' : 'text-[#16a34a]'
                                    }`}
                                >
                                    {hasConflicts ? (
                                        <IconAlertCircle className="h-3.5 w-3.5 shrink-0" />
                                    ) : (
                                        <IconCheckCircle className="h-3.5 w-3.5 shrink-0" />
                                    )}
                                    <span>
                                        {hasConflicts ? `${conflictCount} Bentrok · Perlu tinjau` : '0 Bentrok · Aman'}
                                    </span>
                                </span>
                            </div>
                        </div>
                    </section>
                )}

                <nav
                    aria-label="Navigasi modul"
                    className="flex items-center gap-1 overflow-x-auto border-b border-neutral-900/8 pb-3"
                >
                    {visibleTabs.map((tab) => {
                        const active = tab.match(currentPath);
                        const Icon = tab.icon;

                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                aria-current={active ? 'page' : undefined}
                                className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium transition-[background-color,color,border-color] duration-150 ${
                                    active
                                        ? 'border-neutral-900/10 bg-white text-[#171717] shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
                                        : 'border-transparent text-[#525252] hover:bg-neutral-900/4 hover:text-[#171717]'
                                }`}
                            >
                                <Icon className={active ? 'text-[#171717]' : 'text-[#737373]'} />
                                <span>{tab.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {typeof status === 'string' && status.length > 0 && (
                    <div
                        role="status"
                        className="rounded-lg border border-neutral-900/10 bg-white px-4 py-3 text-[13px] text-[#171717] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                    >
                        {status}
                    </div>
                )}

                <main className="pb-10">{children}</main>
            </div>
        </div>
    );
}
