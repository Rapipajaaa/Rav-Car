import { Form, Link, router, usePage } from '@inertiajs/react';
import { type ReactNode, useEffect, useMemo, useState } from 'react';

import {
    IconCalendarRange,
    IconCar,
    IconChevronDown,
    IconChevronUp,
    IconClipboardList,
    IconHome,
    IconLogOut,
    IconMenu,
    IconSearch,
    IconSearchCheck,
    IconSliders,
    IconUsers,
    IconX,
} from '@/components/Icons';
import type { SharedProps } from '@/types/app';

interface NavItem {
    href: string;
    label: string;
    group: string;
    match: (path: string) => boolean;
    icon: (props: { className?: string }) => ReactNode;
    badge?: number | null;
    superAdminOnly?: boolean;
}

interface NavGroup {
    id: string;
    label: string;
    superAdminOnly?: boolean;
    items: NavItem[];
}

interface AppLayoutProps {
    children: ReactNode;
}

function getInitials(name: string): string {
    const parts = name
        .trim()
        .split(/\s+/)
        .filter((part) => part.length > 0);
    if (parts.length === 0) {
        return 'RA';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function AppLayout({ children }: AppLayoutProps) {
    const page = usePage<SharedProps>();
    const { auth, sidebar_counts, status } = page.props;
    const user = auth.user;
    const isSuperAdmin = user?.role === 'super_admin';
    const currentPath = page.url.split('?')[0] ?? '/';

    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

    const topItem: NavItem = useMemo(
        () => ({
            href: '/',
            label: 'Dasbor',
            group: 'Utama',
            match: (path) => path === '/',
            icon: IconHome,
        }),
        [],
    );

    const groups: NavGroup[] = useMemo(() => {
        const list: NavGroup[] = [
            {
                id: 'operasional',
                label: 'Operasional',
                items: [
                    {
                        href: '/timeline',
                        label: 'Timeline',
                        group: 'Operasional',
                        match: (path) => path === '/timeline' || path.startsWith('/timeline/'),
                        icon: IconCalendarRange,
                    },
                    {
                        href: '/availability',
                        label: 'Cari Kosong',
                        group: 'Operasional',
                        match: (path) => path === '/availability' || path.startsWith('/availability/'),
                        icon: IconSearchCheck,
                    },
                    {
                        href: '/today',
                        label: 'Hari Ini',
                        group: 'Operasional',
                        match: (path) => path === '/today' || path.startsWith('/today/'),
                        icon: IconClipboardList,
                        badge: sidebar_counts?.due_returns_today ?? 0,
                    },
                ],
            },
            {
                id: 'armada',
                label: 'Armada',
                items: [
                    {
                        href: '/vehicles',
                        label: 'Daftar Armada',
                        group: 'Armada',
                        match: (path) => path === '/vehicles' || path.startsWith('/vehicles/'),
                        icon: IconCar,
                        badge: sidebar_counts?.total_vehicles ?? 0,
                    },
                ],
            },
        ];

        if (isSuperAdmin) {
            list.push(
                {
                    id: 'penyewa',
                    label: 'Penyewa',
                    superAdminOnly: true,
                    items: [
                        {
                            href: '/customers',
                            label: 'Penyewa & RTR',
                            group: 'Penyewa',
                            match: (path) => path === '/customers' || path.startsWith('/customers/'),
                            icon: IconUsers,
                            badge: sidebar_counts?.total_customers ?? 0,
                            superAdminOnly: true,
                        },
                    ],
                },
                {
                    id: 'sistem',
                    label: 'Sistem',
                    superAdminOnly: true,
                    items: [
                        {
                            href: '/settings',
                            label: 'Pengaturan',
                            group: 'Sistem',
                            match: (path) => path === '/settings' || path.startsWith('/settings/'),
                            icon: IconSliders,
                            superAdminOnly: true,
                        },
                    ],
                },
            );
        }

        return list;
    }, [isSuperAdmin, sidebar_counts]);

    const searchableItems = useMemo(() => {
        const all = [topItem, ...groups.flatMap((group) => group.items)];
        const needle = searchQuery.trim().toLowerCase();
        if (!needle) {
            return all;
        }
        return all.filter(
            (item) => item.label.toLowerCase().includes(needle) || item.group.toLowerCase().includes(needle),
        );
    }, [groups, searchQuery, topItem]);

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setSearchOpen((prev) => !prev);
            } else if (event.key === 'Escape') {
                setSearchOpen(false);
                setProfileOpen(false);
                setMobileOpen(false);
            }
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    function toggleGroup(id: string) {
        setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
    }

    function jumpTo(href: string) {
        setSearchOpen(false);
        setSearchQuery('');
        setMobileOpen(false);
        router.visit(href);
    }

    function renderNavLink(item: NavItem) {
        const active = item.match(currentPath);
        const Icon = item.icon;
        const showBadge = typeof item.badge === 'number';

        return (
            <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`group flex h-9 items-center justify-between gap-2 rounded-full px-3 text-[13px] transition-colors duration-150 ${
                    active
                        ? 'bg-[#EBF1EC] font-medium text-[#224736]'
                        : 'text-[#57544D] hover:bg-[#F2F1EB]/80 hover:text-[#1C1B18]'
                }`}
            >
                <span className="flex min-w-0 items-center gap-2.5">
                    <Icon
                        className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[#224736]' : 'text-[#78756C] group-hover:text-[#1C1B18]'
                        }`}
                    />
                    <span className="truncate">{item.label}</span>
                </span>
                {showBadge && (
                    <span
                        className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-medium tabular-nums ${
                            active ? 'bg-[#DCE7DF] text-[#224736]' : 'bg-[#F2F1EB] text-[#57544D]'
                        }`}
                    >
                        {item.badge}
                    </span>
                )}
            </Link>
        );
    }

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between bg-[#FBFBF8] px-4 py-5">
            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="flex items-center justify-between px-2">
                    <Link
                        href="/"
                        onClick={() => setMobileOpen(false)}
                        className="font-serif text-[20px] leading-none font-semibold tracking-[-0.015em] text-[#1C1B18]"
                    >
                        RAV Car Rental
                    </Link>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#57544D] hover:bg-[#F2F1EB] lg:hidden"
                        aria-label="Tutup menu"
                    >
                        <IconX />
                    </button>
                </div>

                <div className="mt-4">
                    <button
                        type="button"
                        onClick={() => {
                            setSearchOpen(true);
                            setMobileOpen(false);
                        }}
                        className="flex h-9 w-full items-center justify-between rounded-xl bg-[#F2F1EB] px-3 text-[13px] text-[#78756C] transition-colors duration-150 hover:bg-[#EAE8E0]"
                    >
                        <span className="flex items-center gap-2">
                            <IconSearch className="h-4 w-4 shrink-0 text-[#78756C]" />
                            <span>Cari...</span>
                        </span>
                        <kbd className="font-mono text-[11px] font-medium text-[#78756C]">⌘+K</kbd>
                    </button>
                </div>

                <div className="my-4 border-t border-[#E8E6DF]" />

                <nav aria-label="Navigasi utama" className="space-y-4">
                    <div className="space-y-1">{renderNavLink(topItem)}</div>

                    {groups.map((group) => {
                        const isCollapsed = Boolean(collapsedGroups[group.id]);
                        return (
                            <div key={group.id} className="space-y-1">
                                <button
                                    type="button"
                                    onClick={() => toggleGroup(group.id)}
                                    aria-expanded={!isCollapsed}
                                    className="flex w-full items-center justify-between px-3 py-1 text-[12px] font-semibold text-[#1C1B18] transition-colors hover:text-[#2F5E48]"
                                >
                                    <span>{group.label}</span>
                                    {isCollapsed ? (
                                        <IconChevronDown className="h-3.5 w-3.5 text-[#78756C]" />
                                    ) : (
                                        <IconChevronUp className="h-3.5 w-3.5 text-[#78756C]" />
                                    )}
                                </button>
                                {!isCollapsed && (
                                    <div className="space-y-0.5">{group.items.map((item) => renderNavLink(item))}</div>
                                )}
                            </div>
                        );
                    })}
                </nav>
            </div>

            {user && (
                <div className="relative mt-4 border-t border-[#E8E6DF] pt-3">
                    {profileOpen && (
                        <div className="absolute right-0 bottom-full left-0 mb-2 rounded-2xl border border-[#E8E6DF] bg-white p-2 shadow-[0_8px_24px_rgba(24,24,20,0.08)]">
                            <div className="border-b border-[#E8E6DF] px-2.5 py-2">
                                <p className="truncate text-[13px] font-medium text-[#1C1B18]">{user.name}</p>
                                <p className="truncate font-mono text-[11px] text-[#78756C]">{user.email}</p>
                            </div>
                            <Form action="/logout" method="post" className="pt-1.5">
                                {({ processing }) => (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex h-9 w-full items-center gap-2 rounded-xl px-2.5 text-[13px] font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-60"
                                    >
                                        <IconLogOut className="h-4 w-4 shrink-0" />
                                        <span>{processing ? 'Keluar...' : 'Keluar'}</span>
                                    </button>
                                )}
                            </Form>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => setProfileOpen((prev) => !prev)}
                        aria-expanded={profileOpen}
                        className="flex w-full items-center justify-between gap-2.5 rounded-xl px-2 py-2 text-left transition-colors duration-150 hover:bg-[#F2F1EB]/80"
                    >
                        <span className="flex min-w-0 items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1C1B18] text-[11px] font-semibold text-[#FBFBF8]">
                                {getInitials(user.name)}
                            </span>
                            <span className="min-w-0">
                                <span className="block truncate text-[13px] font-medium text-[#1C1B18]">
                                    {user.name}
                                </span>
                                <span className="block truncate text-[11px] text-[#78756C]">
                                    {isSuperAdmin ? 'Super Admin' : 'Admin · Pantau'}
                                </span>
                            </span>
                        </span>
                        <IconChevronUp
                            className={`h-4 w-4 shrink-0 text-[#78756C] transition-transform duration-150 ${
                                profileOpen ? 'rotate-180' : ''
                            }`}
                        />
                    </button>
                </div>
            )}
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[#FBFBF8] text-[#1C1B18]">
            <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#EFECE6] lg:block">
                {sidebarContent}
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <button
                        type="button"
                        className="fixed inset-0 bg-[#1C1B18]/30"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Tutup latar menu"
                    />
                    <aside className="relative z-10 h-full w-64 max-w-[85vw] border-r border-[#E8E6DF] bg-[#FBFBF8] shadow-[0_8px_30px_rgba(24,24,20,0.12)]">
                        {sidebarContent}
                    </aside>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center justify-between border-b border-[#E8E6DF] bg-[#FBFBF8] px-4 py-3 lg:hidden">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        className="inline-flex h-9 items-center gap-2 rounded-full border border-[#E8E6DF] bg-white px-3 text-[13px] font-medium text-[#1C1B18]"
                        aria-label="Buka navigasi"
                    >
                        <IconMenu />
                        <span>Menu</span>
                    </button>
                    <Link href="/" className="font-serif text-[18px] font-semibold text-[#1C1B18]">
                        RAV Car Rental
                    </Link>
                    <button
                        type="button"
                        onClick={() => setSearchOpen(true)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E6DF] bg-white text-[#57544D]"
                        aria-label="Pencarian cepat"
                    >
                        <IconSearch />
                    </button>
                </div>

                <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-8">
                    {typeof status === 'string' && status.length > 0 && (
                        <div
                            role="status"
                            className="mb-5 rounded-2xl border border-[#DCE7DF] bg-[#EBF1EC] px-4 py-3 text-[13px] font-medium text-[#224736]"
                        >
                            {status}
                        </div>
                    )}

                    {children}
                </main>
            </div>

            {searchOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-start justify-center bg-[#1C1B18]/30 px-4 pt-20"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Navigasi cepat"
                >
                    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E8E6DF] bg-white shadow-[0_12px_36px_rgba(24,24,20,0.12)]">
                        <div className="flex items-center gap-2.5 border-b border-[#E8E6DF] px-4 py-3">
                            <IconSearch className="h-4 w-4 shrink-0 text-[#78756C]" />
                            <input
                                type="search"
                                autoFocus
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Lompat ke halaman..."
                                className="flex-1 bg-transparent text-[14px] text-[#1C1B18] placeholder:text-[#78756C] focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => setSearchOpen(false)}
                                className="rounded-md bg-[#F2F1EB] px-1.5 py-0.5 font-mono text-[11px] text-[#78756C]"
                            >
                                Esc
                            </button>
                        </div>

                        <div className="max-h-72 overflow-y-auto p-2">
                            {searchableItems.length === 0 ? (
                                <p className="px-3 py-6 text-center text-[13px] text-[#78756C]">
                                    Halaman tidak ditemukan
                                </p>
                            ) : (
                                searchableItems.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={item.href}
                                            type="button"
                                            onClick={() => jumpTo(item.href)}
                                            className="flex h-10 w-full items-center justify-between rounded-xl px-3 text-left text-[13px] text-[#1C1B18] transition-colors hover:bg-[#EBF1EC] hover:text-[#224736]"
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <Icon className="h-4 w-4 text-[#78756C]" />
                                                <span className="font-medium">{item.label}</span>
                                            </span>
                                            <span className="text-[12px] text-[#78756C]">{item.group}</span>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
