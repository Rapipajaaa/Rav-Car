import { Form, Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { IconPencil, IconPlus, IconTrash, IconX } from '@/components/Icons';
import PageHeader from '@/components/PageHeader';
import StatusPill from '@/components/StatusPill';
import AppLayout from '@/layouts/AppLayout';
import type { SharedProps, UserRole } from '@/types/app';

interface HolidayItem {
    id: string;
    holiday_date: string;
    formatted_date: string;
    name: string;
}

interface BranchItem {
    id: string;
    name: string;
    is_active: boolean;
    vehicles_count: number;
}

interface SalesRepItem {
    id: string;
    name: string;
    is_active: boolean;
}

interface StaffUserItem {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    is_active: boolean;
    created_at_wib: string;
}

interface AuditLogItem {
    id: string;
    accessed_at_wib: string;
    accessed_by_name: string;
    customer_name: string;
    doc_type: string;
    doc_type_label: string;
}

interface SettingsPageProps {
    min_buffer_hours: number;
    whatsapp_payment_info: string;
    holidays: HolidayItem[];
    branches: BranchItem[];
    sales_reps: SalesRepItem[];
    staff_users: StaffUserItem[];
    identity_access_logs: AuditLogItem[];
}

const BUFFER_OPTIONS = [0, 1, 2, 3, 4, 6];

export default function SettingsIndex({
    min_buffer_hours,
    whatsapp_payment_info,
    holidays,
    branches,
    sales_reps,
    staff_users,
    identity_access_logs,
}: SettingsPageProps) {
    const { auth } = usePage<SharedProps>().props;
    const currentUserId = auth.user?.id;

    const [bufferHours, setBufferHours] = useState(String(min_buffer_hours));
    const [paymentInfo, setPaymentInfo] = useState(whatsapp_payment_info);
    const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
    const [editingBranchName, setEditingBranchName] = useState('');
    const [editingSalesId, setEditingSalesId] = useState<string | null>(null);
    const [editingSalesName, setEditingSalesName] = useState('');

    const inputClass =
        'h-9 rounded-xl border border-[#E8E6DF] bg-[#FBFBF8] px-3 text-[13px] text-[#1C1B18] placeholder:text-[#78756C] transition-[border-color,box-shadow] duration-150 focus:border-[#2F5E48] focus:bg-white focus:ring-2 focus:ring-[#2F5E48]/15 focus:outline-none';
    const primaryBtnClass =
        'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#2F5E48] px-4 text-[13px] font-medium text-white transition-[background-color,transform,opacity] duration-150 hover:bg-[#254C3A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60';
    const secondaryBtnClass =
        'inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#E8E6DF] bg-white px-3 text-[12px] font-medium text-[#57544D] transition-colors duration-150 hover:bg-[#F2F1EB] hover:text-[#1C1B18] disabled:cursor-not-allowed disabled:opacity-50';
    const cardClass = 'rounded-2xl border border-[#E8E6DF] bg-white p-5 shadow-[0_1px_2px_rgba(24,24,20,0.04)] sm:p-6';

    function startEditBranch(branch: BranchItem) {
        setEditingBranchId(branch.id);
        setEditingBranchName(branch.name);
    }

    function submitEditBranch(branchId: string) {
        const trimmed = editingBranchName.trim();
        if (!trimmed) {
            return;
        }
        router.patch(
            `/settings/branches/${branchId}`,
            { name: trimmed },
            {
                preserveScroll: true,
                onSuccess: () => setEditingBranchId(null),
            },
        );
    }

    function toggleBranchActive(branch: BranchItem) {
        router.patch(`/settings/branches/${branch.id}`, { is_active: !branch.is_active }, { preserveScroll: true });
    }

    function deleteBranch(branch: BranchItem) {
        if (!window.confirm(`Hapus cabang "${branch.name}"?`)) {
            return;
        }
        router.delete(`/settings/branches/${branch.id}`, { preserveScroll: true });
    }

    function startEditSales(sales: SalesRepItem) {
        setEditingSalesId(sales.id);
        setEditingSalesName(sales.name);
    }

    function submitEditSales(salesId: string) {
        const trimmed = editingSalesName.trim();
        if (!trimmed) {
            return;
        }
        router.patch(
            `/settings/sales-reps/${salesId}`,
            { name: trimmed },
            {
                preserveScroll: true,
                onSuccess: () => setEditingSalesId(null),
            },
        );
    }

    function toggleSalesActive(sales: SalesRepItem) {
        router.patch(`/settings/sales-reps/${sales.id}`, { is_active: !sales.is_active }, { preserveScroll: true });
    }

    function deleteSales(sales: SalesRepItem) {
        if (!window.confirm(`Hapus data sales "${sales.name}"?`)) {
            return;
        }
        router.delete(`/settings/sales-reps/${sales.id}`, { preserveScroll: true });
    }

    function deleteHoliday(holiday: HolidayItem) {
        if (!window.confirm(`Hapus hari libur "${holiday.name}" (${holiday.formatted_date})?`)) {
            return;
        }
        router.delete(`/settings/holidays/${holiday.id}`, { preserveScroll: true });
    }

    function toggleStaffActive(staff: StaffUserItem) {
        const nextLabel = staff.is_active ? 'Nonaktifkan' : 'Aktifkan';
        if (!window.confirm(`${nextLabel} akun staf "${staff.name}" (${staff.email})?`)) {
            return;
        }
        router.patch(`/settings/users/${staff.id}`, { is_active: !staff.is_active }, { preserveScroll: true });
    }

    return (
        <AppLayout>
            <Head title="Pengaturan — RAV Car Rental" />

            <div className="space-y-6">
                <PageHeader
                    breadcrumbs={['Sistem', 'Pengaturan']}
                    title="Pengaturan"
                    subtitle="Konfigurasi operasional, master cabang dan sales, akun staf internal, serta audit log dokumen identitas."
                />

                <div className="grid gap-5 lg:grid-cols-2">
                    <section className={cardClass}>
                        <div className="space-y-1">
                            <h2 className="text-[15px] font-semibold text-[#1C1B18]">
                                Aturan Jadwal & Jeda Antar Sewa
                            </h2>
                            <p className="text-[13px] text-[#78756C]">
                                Jeda minimal otomatis diterapkan pada Timeline, Cari Kosong, dan deteksi bentrok.
                            </p>
                        </div>

                        <Form
                            action="/settings"
                            method="patch"
                            options={{ preserveScroll: true }}
                            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="flex-1 space-y-1.5">
                                        <label
                                            htmlFor="min_buffer_hours"
                                            className="block text-[12px] font-medium text-[#57544D]"
                                        >
                                            Jeda minimal antar sewa
                                        </label>
                                        <select
                                            id="min_buffer_hours"
                                            name="min_buffer_hours"
                                            value={bufferHours}
                                            onChange={(e) => setBufferHours(e.target.value)}
                                            className={`${inputClass} w-full tabular-nums`}
                                        >
                                            {BUFFER_OPTIONS.map((hour) => (
                                                <option key={hour} value={String(hour)}>
                                                    {hour} jam
                                                </option>
                                            ))}
                                        </select>
                                        {errors.min_buffer_hours && (
                                            <p className="text-[12px] text-rose-700">{errors.min_buffer_hours}</p>
                                        )}
                                    </div>
                                    <button type="submit" disabled={processing} className={primaryBtnClass}>
                                        {processing ? 'Menyimpan...' : 'Simpan Jeda'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </section>

                    <section className={cardClass}>
                        <div className="space-y-1">
                            <h2 className="text-[15px] font-semibold text-[#1C1B18]">
                                Info Pembayaran & Teks WhatsApp
                            </h2>
                            <p className="text-[13px] text-[#78756C]">
                                Otomatis disertakan saat staf menyalin ringkasan booking untuk WhatsApp.
                            </p>
                        </div>

                        <Form
                            action="/settings"
                            method="patch"
                            options={{ preserveScroll: true }}
                            className="mt-4 space-y-3"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="whatsapp_payment_info"
                                            className="block text-[12px] font-medium text-[#57544D]"
                                        >
                                            Teks rekening atau instruksi pembayaran
                                        </label>
                                        <textarea
                                            id="whatsapp_payment_info"
                                            name="whatsapp_payment_info"
                                            rows={3}
                                            value={paymentInfo}
                                            onChange={(e) => setPaymentInfo(e.target.value)}
                                            placeholder="Transfer ke BCA 2198857888 a/n Raya Asta Vahana PT"
                                            className="w-full rounded-xl border border-[#E8E6DF] bg-[#FBFBF8] px-3 py-2 text-[13px] leading-[1.5] text-[#1C1B18] placeholder:text-[#78756C] transition-[border-color,box-shadow] duration-150 focus:border-[#2F5E48] focus:bg-white focus:ring-2 focus:ring-[#2F5E48]/15 focus:outline-none"
                                        />
                                        {errors.whatsapp_payment_info && (
                                            <p className="text-[12px] text-rose-700">{errors.whatsapp_payment_info}</p>
                                        )}
                                    </div>
                                    <div className="flex justify-end">
                                        <button type="submit" disabled={processing} className={primaryBtnClass}>
                                            {processing ? 'Menyimpan...' : 'Simpan Info Pembayaran'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </section>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                    <section className={cardClass}>
                        <div className="space-y-1">
                            <h2 className="text-[15px] font-semibold text-[#1C1B18]">Master Cabang</h2>
                            <p className="text-[13px] text-[#78756C]">
                                Daftar lokasi cabang operasional untuk filter, armada, dan jadwal.
                            </p>
                        </div>

                        <Form
                            action="/settings/branches"
                            method="post"
                            resetOnSuccess
                            options={{ preserveScroll: true }}
                            className="mt-4 flex flex-col gap-2 sm:flex-row"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="flex-1 space-y-1">
                                        <input
                                            name="name"
                                            type="text"
                                            required
                                            placeholder="Nama cabang baru"
                                            className={`${inputClass} w-full`}
                                        />
                                        {errors.name && <p className="text-[12px] text-rose-700">{errors.name}</p>}
                                    </div>
                                    <button type="submit" disabled={processing} className={primaryBtnClass}>
                                        <IconPlus />
                                        <span>Tambah</span>
                                    </button>
                                </>
                            )}
                        </Form>

                        <div className="mt-4 divide-y divide-[#EFECE6] border-t border-[#E8E6DF]">
                            {branches.length === 0 ? (
                                <p className="py-6 text-center text-[13px] text-[#78756C]">
                                    Belum ada cabang terdaftar
                                </p>
                            ) : (
                                branches.map((branch) => (
                                    <div
                                        key={branch.id}
                                        className="flex min-h-13 items-center justify-between gap-3 py-2.5"
                                    >
                                        {editingBranchId === branch.id ? (
                                            <div className="flex flex-1 items-center gap-2">
                                                <input
                                                    value={editingBranchName}
                                                    onChange={(e) => setEditingBranchName(e.target.value)}
                                                    className={`${inputClass} flex-1`}
                                                    aria-label="Ubah nama cabang"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => submitEditBranch(branch.id)}
                                                    className={primaryBtnClass}
                                                >
                                                    Simpan
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingBranchId(null)}
                                                    className={secondaryBtnClass}
                                                    aria-label="Batal ubah cabang"
                                                >
                                                    <IconX />
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="truncate text-[13px] font-medium text-[#1C1B18]">
                                                            {branch.name}
                                                        </span>
                                                        <StatusPill
                                                            variant={branch.is_active ? 'active' : 'inactive'}
                                                            label={branch.is_active ? 'Aktif' : 'Nonaktif'}
                                                            hideIcon
                                                        />
                                                    </div>
                                                    <p className="mt-0.5 text-[12px] tabular-nums text-[#78756C]">
                                                        {branch.vehicles_count} armada
                                                    </p>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleBranchActive(branch)}
                                                        className={secondaryBtnClass}
                                                    >
                                                        {branch.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => startEditBranch(branch)}
                                                        className={secondaryBtnClass}
                                                        aria-label={`Ubah ${branch.name}`}
                                                    >
                                                        <IconPencil className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => deleteBranch(branch)}
                                                        disabled={branch.vehicles_count > 0}
                                                        title={
                                                            branch.vehicles_count > 0
                                                                ? 'Cabang masih memiliki armada aktif'
                                                                : 'Hapus cabang'
                                                        }
                                                        className={secondaryBtnClass}
                                                        aria-label={`Hapus ${branch.name}`}
                                                    >
                                                        <IconTrash className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    <section className={cardClass}>
                        <div className="space-y-1">
                            <h2 className="text-[15px] font-semibold text-[#1C1B18]">Master Sales</h2>
                            <p className="text-[13px] text-[#78756C]">
                                Daftar staf sales yang muncul sebagai pilihan pada formulir booking.
                            </p>
                        </div>

                        <Form
                            action="/settings/sales-reps"
                            method="post"
                            resetOnSuccess
                            options={{ preserveScroll: true }}
                            className="mt-4 flex flex-col gap-2 sm:flex-row"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="flex-1 space-y-1">
                                        <input
                                            name="name"
                                            type="text"
                                            required
                                            placeholder="Contoh: Rina (Sales)"
                                            className={`${inputClass} w-full`}
                                        />
                                        {errors.name && <p className="text-[12px] text-rose-700">{errors.name}</p>}
                                    </div>
                                    <button type="submit" disabled={processing} className={primaryBtnClass}>
                                        <IconPlus />
                                        <span>Tambah</span>
                                    </button>
                                </>
                            )}
                        </Form>

                        <div className="mt-4 divide-y divide-[#EFECE6] border-t border-[#E8E6DF]">
                            {sales_reps.length === 0 ? (
                                <p className="py-6 text-center text-[13px] text-[#78756C]">Belum ada sales terdaftar</p>
                            ) : (
                                sales_reps.map((sales) => (
                                    <div
                                        key={sales.id}
                                        className="flex min-h-13 items-center justify-between gap-3 py-2.5"
                                    >
                                        {editingSalesId === sales.id ? (
                                            <div className="flex flex-1 items-center gap-2">
                                                <input
                                                    value={editingSalesName}
                                                    onChange={(e) => setEditingSalesName(e.target.value)}
                                                    className={`${inputClass} flex-1`}
                                                    aria-label="Ubah nama sales"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => submitEditSales(sales.id)}
                                                    className={primaryBtnClass}
                                                >
                                                    Simpan
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingSalesId(null)}
                                                    className={secondaryBtnClass}
                                                    aria-label="Batal ubah sales"
                                                >
                                                    <IconX />
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex min-w-0 items-center gap-2">
                                                    <span className="truncate text-[13px] font-medium text-[#1C1B18]">
                                                        {sales.name}
                                                    </span>
                                                    <StatusPill
                                                        variant={sales.is_active ? 'active' : 'inactive'}
                                                        label={sales.is_active ? 'Aktif' : 'Nonaktif'}
                                                        hideIcon
                                                    />
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleSalesActive(sales)}
                                                        className={secondaryBtnClass}
                                                    >
                                                        {sales.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => startEditSales(sales)}
                                                        className={secondaryBtnClass}
                                                        aria-label={`Ubah ${sales.name}`}
                                                    >
                                                        <IconPencil className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => deleteSales(sales)}
                                                        className={secondaryBtnClass}
                                                        aria-label={`Hapus ${sales.name}`}
                                                    >
                                                        <IconTrash className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </div>

                <section className={cardClass}>
                    <div className="space-y-1">
                        <h2 className="text-[15px] font-semibold text-[#1C1B18]">Hari Libur Nasional</h2>
                        <p className="text-[13px] text-[#78756C]">
                            Tanggal pada daftar ini akan ditandai merah pada header kalender Timeline di luar akhir
                            pekan.
                        </p>
                    </div>

                    <Form
                        action="/settings/holidays"
                        method="post"
                        resetOnSuccess
                        options={{ preserveScroll: true }}
                        className="mt-4 grid gap-2 sm:grid-cols-12"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="space-y-1 sm:col-span-3">
                                    <input
                                        name="holiday_date"
                                        type="date"
                                        required
                                        className={`${inputClass} w-full font-mono tabular-nums`}
                                        aria-label="Tanggal libur nasional"
                                    />
                                    {errors.holiday_date && (
                                        <p className="text-[12px] text-rose-700">{errors.holiday_date}</p>
                                    )}
                                </div>
                                <div className="space-y-1 sm:col-span-7">
                                    <input
                                        name="name"
                                        type="text"
                                        required
                                        placeholder="Nama hari libur nasional"
                                        className={`${inputClass} w-full`}
                                    />
                                    {errors.name && <p className="text-[12px] text-rose-700">{errors.name}</p>}
                                </div>
                                <div className="sm:col-span-2">
                                    <button type="submit" disabled={processing} className={`${primaryBtnClass} w-full`}>
                                        <IconPlus />
                                        <span>Tambah</span>
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>

                    <div className="mt-4 divide-y divide-[#EFECE6] border-t border-[#E8E6DF]">
                        {holidays.length === 0 ? (
                            <p className="py-6 text-center text-[13px] text-[#78756C]">
                                Belum ada hari libur nasional terdaftar
                            </p>
                        ) : (
                            holidays.map((holiday) => (
                                <div key={holiday.id} className="flex min-h-12 items-center justify-between gap-3 py-2">
                                    <div className="flex min-w-0 items-center gap-4">
                                        <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-0.5 font-mono text-[12px] font-medium tabular-nums text-rose-800">
                                            {holiday.formatted_date}
                                        </span>
                                        <span className="truncate text-[13px] font-medium text-[#1C1B18]">
                                            {holiday.name}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => deleteHoliday(holiday)}
                                        className={secondaryBtnClass}
                                        aria-label={`Hapus ${holiday.name}`}
                                    >
                                        <IconTrash className="h-3.5 w-3.5" />
                                        <span>Hapus</span>
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                <section className={cardClass}>
                    <div className="space-y-1">
                        <h2 className="text-[15px] font-semibold text-[#1C1B18]">Kelola Akun Staf</h2>
                        <p className="text-[13px] text-[#78756C]">
                            Pendaftaran publik dinonaktifkan. Akun staf yang dinonaktifkan otomatis tidak dapat masuk.
                        </p>
                    </div>

                    <Form
                        action="/settings/users"
                        method="post"
                        resetOnSuccess
                        options={{ preserveScroll: true }}
                        className="mt-4 grid gap-3 rounded-xl border border-[#E8E6DF] bg-[#F8F7F4] p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="space-y-1">
                                    <label
                                        htmlFor="staff_name"
                                        className="block text-[12px] font-medium text-[#57544D]"
                                    >
                                        Nama lengkap
                                    </label>
                                    <input
                                        id="staff_name"
                                        name="name"
                                        type="text"
                                        required
                                        placeholder="Nama staf"
                                        className={`${inputClass} w-full`}
                                    />
                                    {errors.name && <p className="text-[12px] text-rose-700">{errors.name}</p>}
                                </div>
                                <div className="space-y-1">
                                    <label
                                        htmlFor="staff_email"
                                        className="block text-[12px] font-medium text-[#57544D]"
                                    >
                                        Email
                                    </label>
                                    <input
                                        id="staff_email"
                                        name="email"
                                        type="email"
                                        required
                                        placeholder="staf@ravcarrental.id"
                                        className={`${inputClass} w-full`}
                                    />
                                    {errors.email && <p className="text-[12px] text-rose-700">{errors.email}</p>}
                                </div>
                                <div className="space-y-1">
                                    <label
                                        htmlFor="staff_password"
                                        className="block text-[12px] font-medium text-[#57544D]"
                                    >
                                        Kata sandi awal
                                    </label>
                                    <input
                                        id="staff_password"
                                        name="password"
                                        type="password"
                                        required
                                        placeholder="Min. 8 karakter"
                                        className={`${inputClass} w-full`}
                                    />
                                    {errors.password && <p className="text-[12px] text-rose-700">{errors.password}</p>}
                                </div>
                                <div className="space-y-1">
                                    <label
                                        htmlFor="staff_role"
                                        className="block text-[12px] font-medium text-[#57544D]"
                                    >
                                        Peran
                                    </label>
                                    <select
                                        id="staff_role"
                                        name="role"
                                        defaultValue="admin"
                                        className={`${inputClass} w-full`}
                                    >
                                        <option value="admin">Admin (Pantau)</option>
                                        <option value="super_admin">Super Admin</option>
                                    </select>
                                    {errors.role && <p className="text-[12px] text-rose-700">{errors.role}</p>}
                                </div>
                                <button type="submit" disabled={processing} className={`${primaryBtnClass} w-full`}>
                                    <IconPlus />
                                    <span>Buat Akun</span>
                                </button>
                            </>
                        )}
                    </Form>

                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full border-collapse text-left text-[13px]">
                            <thead>
                                <tr className="border-b border-[#E8E6DF] text-[12px] font-medium text-[#78756C]">
                                    <th className="py-2.5 pr-4 font-medium">Nama</th>
                                    <th className="py-2.5 pr-4 font-medium">Email</th>
                                    <th className="py-2.5 pr-4 font-medium">Peran</th>
                                    <th className="py-2.5 pr-4 font-medium">Status</th>
                                    <th className="py-2.5 pr-4 font-medium">Dibuat</th>
                                    <th className="py-2.5 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EFECE6]">
                                {staff_users.map((staff) => {
                                    const isSelf = staff.id === currentUserId;
                                    return (
                                        <tr key={staff.id} className="h-13">
                                            <td className="py-2 pr-4 font-medium text-[#1C1B18]">
                                                {staff.name}
                                                {isSelf && (
                                                    <span className="ml-2 text-[12px] font-normal text-[#78756C]">
                                                        (Anda)
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-2 pr-4 font-mono text-[12px] text-[#57544D]">
                                                {staff.email}
                                            </td>
                                            <td className="py-2 pr-4">
                                                <StatusPill
                                                    variant="role"
                                                    label={
                                                        staff.role === 'super_admin' ? 'Super Admin' : 'Admin · Pantau'
                                                    }
                                                    hideIcon
                                                />
                                            </td>
                                            <td className="py-2 pr-4">
                                                <StatusPill
                                                    variant={staff.is_active ? 'active' : 'inactive'}
                                                    label={staff.is_active ? 'Aktif' : 'Nonaktif'}
                                                    hideIcon
                                                />
                                            </td>
                                            <td className="py-2 pr-4 font-mono text-[12px] tabular-nums text-[#78756C]">
                                                {staff.created_at_wib}
                                            </td>
                                            <td className="py-2 text-right">
                                                <button
                                                    type="button"
                                                    disabled={isSelf}
                                                    onClick={() => toggleStaffActive(staff)}
                                                    title={
                                                        isSelf ? 'Tidak dapat menonaktifkan akun sendiri' : undefined
                                                    }
                                                    className={secondaryBtnClass}
                                                >
                                                    {staff.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className={cardClass}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="space-y-1">
                            <h2 className="text-[15px] font-semibold text-[#1C1B18]">Log Akses Foto Identitas</h2>
                            <p className="text-[13px] text-[#78756C]">
                                Catatan baca-saja setiap pembukaan foto KTP, SIM A, atau ID Kerja penyewa.
                            </p>
                        </div>
                        <span className="rounded-full bg-[#F2F1EB] px-2.5 py-0.5 text-[12px] font-medium tabular-nums text-[#57544D]">
                            Read-only · {identity_access_logs.length} entri
                        </span>
                    </div>

                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full border-collapse text-left text-[13px]">
                            <thead>
                                <tr className="border-b border-[#E8E6DF] text-[12px] font-medium text-[#78756C]">
                                    <th className="py-2.5 pr-4 font-medium">Waktu</th>
                                    <th className="py-2.5 pr-4 font-medium">Pengguna</th>
                                    <th className="py-2.5 pr-4 font-medium">Penyewa</th>
                                    <th className="py-2.5 font-medium">Dokumen</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EFECE6]">
                                {identity_access_logs.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center text-[13px] text-[#78756C]">
                                            Belum ada riwayat akses foto identitas
                                        </td>
                                    </tr>
                                ) : (
                                    identity_access_logs.map((log) => (
                                        <tr key={log.id} className="h-12">
                                            <td className="py-2 pr-4 font-mono text-[12px] tabular-nums text-[#57544D]">
                                                {log.accessed_at_wib}
                                            </td>
                                            <td className="py-2 pr-4 font-medium text-[#1C1B18]">
                                                {log.accessed_by_name}
                                            </td>
                                            <td className="py-2 pr-4 text-[#57544D]">{log.customer_name}</td>
                                            <td className="py-2">
                                                <StatusPill variant="role" label={log.doc_type_label} hideIcon />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
