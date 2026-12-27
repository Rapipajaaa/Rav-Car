import { Head, router, usePage } from '@inertiajs/react';
import { type FormEvent, useMemo, useState } from 'react';

import BarcodeModal from '@/components/BarcodeModal';
import { IconPencil, IconPlus, IconQrCode, IconSearch, IconTrash } from '@/components/Icons';
import PageHeader from '@/components/PageHeader';
import StatusPill, { type StatusPillVariant } from '@/components/StatusPill';
import VehicleFormModal, { type BranchOption, type VehicleRecord } from '@/components/VehicleFormModal';
import AppLayout from '@/layouts/AppLayout';
import type { SharedProps } from '@/types/app';

interface VehicleItem extends VehicleRecord {
    today_status: 'ready' | 'regular' | 'rtr' | 'maintenance';
    today_status_label: string;
}

interface BranchFilterOption extends BranchOption {
    vehicles_count: number;
}

interface BranchVehicleGroup {
    branch_id: string;
    branch_name: string;
    is_active: boolean;
    vehicles: VehicleItem[];
}

interface VehiclesPageProps {
    groups: BranchVehicleGroup[];
    branches: BranchOption[];
    all_branches: BranchFilterOption[];
    filters: {
        search: string;
        branch_id: string | null;
    };
    total_matching: number;
    total_all_vehicles: number;
    today_short: string;
    storage_configured: boolean;
}

type GroupByMode = 'branch' | 'status' | 'none';

function statusToVariant(status: VehicleItem['today_status']): StatusPillVariant {
    switch (status) {
        case 'regular':
            return 'regular';
        case 'rtr':
            return 'rtr';
        case 'maintenance':
            return 'maintenance';
        default:
            return 'ready';
    }
}

export default function VehiclesIndex({
    groups,
    branches,
    all_branches,
    filters,
    total_matching,
    total_all_vehicles,
    today_short,
}: VehiclesPageProps) {
    const { auth } = usePage<SharedProps>().props;
    const isSuperAdmin = auth.user?.role === 'super_admin';

    const [search, setSearch] = useState(filters.search);
    const [groupBy, setGroupBy] = useState<GroupByMode>('branch');
    const [formOpen, setFormOpen] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState<VehicleRecord | null>(null);
    const [barcodeVehicleId, setBarcodeVehicleId] = useState<string | null>(null);

    const activeBranchId = filters.branch_id ?? '';

    function applyFilter(nextSearch: string, nextBranchId: string) {
        router.get(
            '/vehicles',
            {
                ...(nextSearch.trim() ? { search: nextSearch.trim() } : {}),
                ...(nextBranchId ? { branch_id: nextBranchId } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function handleSearchSubmit(event: FormEvent) {
        event.preventDefault();
        applyFilter(search, activeBranchId);
    }

    function openCreate() {
        setEditingVehicle(null);
        setFormOpen(true);
    }

    function openEdit(vehicle: VehicleItem) {
        setEditingVehicle(vehicle);
        setFormOpen(true);
    }

    function handleDelete(vehicle: VehicleItem) {
        if (
            !window.confirm(
                `Hapus armada ${vehicle.brand_model} (${vehicle.plate_number})? Riwayat booking tetap tersimpan.`,
            )
        ) {
            return;
        }
        router.delete(`/vehicles/${vehicle.id}`, { preserveScroll: true });
    }

    const flatVehicles = useMemo(() => groups.flatMap((group) => group.vehicles), [groups]);

    const groupedRows = useMemo(() => {
        if (groupBy === 'branch') {
            return groups.map((group) => ({
                key: group.branch_id,
                title: group.branch_name,
                inactive: !group.is_active,
                vehicles: group.vehicles,
            }));
        }
        if (groupBy === 'status') {
            const order: Array<{ key: VehicleItem['today_status']; title: string }> = [
                { key: 'ready', title: 'Ready' },
                { key: 'regular', title: 'Disewa (Reguler)' },
                { key: 'rtr', title: 'RTR' },
                { key: 'maintenance', title: 'Servis' },
            ];
            return order
                .map((entry) => ({
                    key: entry.key,
                    title: entry.title,
                    inactive: false,
                    vehicles: flatVehicles.filter((v) => v.today_status === entry.key),
                }))
                .filter((bucket) => bucket.vehicles.length > 0);
        }
        return flatVehicles.length > 0 ? [{ key: 'all', title: '', inactive: false, vehicles: flatVehicles }] : [];
    }, [flatVehicles, groupBy, groups]);

    const editBranches = editingVehicle
        ? all_branches.filter((branch) => branch.is_active || branch.id === editingVehicle.branch_id)
        : branches;

    return (
        <AppLayout>
            <Head title="Daftar Armada — RAV Car Rental" />

            <div className="space-y-6">
                <PageHeader
                    breadcrumbs={['Armada', 'Daftar Armada']}
                    title="Daftar Armada"
                    subtitle="Tanda bintang merah (*) di samping plat menandakan unit dilengkapi MiTag (Tracking iPhone)."
                    action={
                        isSuperAdmin ? (
                            <button
                                type="button"
                                onClick={openCreate}
                                disabled={branches.length === 0}
                                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#2F5E48] px-5 text-[13px] font-medium text-white transition-[background-color,transform,opacity] duration-150 hover:bg-[#254C3A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <IconPlus />
                                <span>Tambah Mobil</span>
                            </button>
                        ) : undefined
                    }
                />

                <div className="flex justify-center">
                    <div
                        role="tablist"
                        aria-label="Filter cabang armada"
                        className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-[#E8E6DF] bg-white p-1.5 shadow-[0_2px_8px_rgba(24,24,20,0.05)]"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeBranchId === ''}
                            onClick={() => applyFilter(search, '')}
                            className={`inline-flex h-8 items-center gap-2 rounded-full px-3 text-[13px] font-medium transition-colors duration-150 ${
                                activeBranchId === ''
                                    ? 'bg-[#EBF1EC] text-[#224736]'
                                    : 'text-[#57544D] hover:bg-[#F2F1EB]/70 hover:text-[#1C1B18]'
                            }`}
                        >
                            <span>Semua Cabang</span>
                            <span
                                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-medium tabular-nums ${
                                    activeBranchId === ''
                                        ? 'bg-[#DCE7DF] text-[#224736]'
                                        : 'bg-[#F2F1EB] text-[#57544D]'
                                }`}
                            >
                                {total_all_vehicles}
                            </span>
                        </button>

                        {all_branches.map((branch, index) => {
                            const selected = activeBranchId === branch.id;
                            const badgeTone =
                                index % 2 === 0 ? 'bg-sky-50 text-sky-800' : 'bg-emerald-50 text-emerald-800';
                            return (
                                <button
                                    key={branch.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => applyFilter(search, branch.id)}
                                    className={`inline-flex h-8 items-center gap-2 rounded-full px-3 text-[13px] font-medium transition-colors duration-150 ${
                                        selected
                                            ? 'bg-[#EBF1EC] text-[#224736]'
                                            : 'text-[#57544D] hover:bg-[#F2F1EB]/70 hover:text-[#1C1B18]'
                                    }`}
                                >
                                    <span>{branch.name}</span>
                                    <span
                                        className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-medium tabular-nums ${
                                            selected ? 'bg-[#DCE7DF] text-[#224736]' : badgeTone
                                        }`}
                                    >
                                        {branch.vehicles_count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <section className="overflow-hidden rounded-2xl border border-[#E8E6DF] bg-white shadow-[0_1px_2px_rgba(24,24,20,0.04)]">
                    <form
                        onSubmit={handleSearchSubmit}
                        className="flex flex-col gap-3 border-b border-[#E8E6DF] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div className="flex items-center gap-2">
                            <span className="text-[12px] font-medium text-[#78756C]">Group by</span>
                            <select
                                value={groupBy}
                                onChange={(e) => setGroupBy(e.target.value as GroupByMode)}
                                aria-label="Kelompokkan armada"
                                className="h-8 rounded-lg bg-[#F2F1EB] px-2.5 text-[13px] font-medium text-[#1C1B18] focus:ring-2 focus:ring-[#2F5E48]/20 focus:outline-none"
                            >
                                <option value="branch">Cabang</option>
                                <option value="status">Status Hari Ini</option>
                                <option value="none">Tanpa Grup</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="relative flex-1 sm:w-72">
                                <IconSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#78756C]" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari plat, merek, tipe, transmisi"
                                    className="h-9 w-full rounded-xl bg-[#F2F1EB] pr-3 pl-9 text-[13px] text-[#1C1B18] placeholder:text-[#78756C] focus:ring-2 focus:ring-[#2F5E48]/20 focus:outline-none"
                                />
                            </div>
                            <button
                                type="submit"
                                className="inline-flex h-9 shrink-0 items-center rounded-xl border border-[#E8E6DF] bg-white px-3.5 text-[13px] font-medium text-[#1C1B18] transition-colors hover:bg-[#F2F1EB]"
                            >
                                Cari
                            </button>
                            <span className="hidden shrink-0 rounded-full bg-[#F2F1EB] px-2.5 py-1 text-[12px] font-medium tabular-nums text-[#57544D] sm:inline-flex">
                                {total_matching} unit
                            </span>
                        </div>
                    </form>

                    {groupedRows.length === 0 ? (
                        <div className="flex min-h-[220px] flex-col items-center justify-center px-6 py-12 text-center">
                            <p className="text-[14px] font-medium text-[#1C1B18]">Belum ada armada yang cocok</p>
                            <p className="mt-1 max-w-md text-[13px] text-[#78756C]">
                                {filters.search || filters.branch_id
                                    ? 'Ubah kata kunci pencarian atau pilih filter cabang lain.'
                                    : isSuperAdmin
                                      ? 'Tambahkan kendaraan pertama menggunakan tombol Tambah Mobil.'
                                      : 'Belum ada data kendaraan yang terdaftar.'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-[13px]">
                                <thead>
                                    <tr className="border-b border-[#E8E6DF] text-[12px] font-medium text-[#78756C]">
                                        <th className="px-5 py-3 font-medium">Plat</th>
                                        <th className="px-4 py-3 font-medium">Merek & Tipe</th>
                                        <th className="px-4 py-3 font-medium">Transmisi</th>
                                        <th className="px-4 py-3 font-medium">Warna</th>
                                        <th className="px-4 py-3 font-medium">Cabang</th>
                                        <th className="px-4 py-3 font-medium">Status {today_short}</th>
                                        <th className="px-5 py-3 text-right font-medium">Aksi</th>
                                    </tr>
                                </thead>
                                {groupedRows.map((section) => (
                                    <tbody key={section.key} className="divide-y divide-[#EFECE6]">
                                        {section.title && (
                                            <tr className="bg-[#F8F7F4]">
                                                <td colSpan={7} className="px-5 py-2">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="flex items-center gap-2 text-[12px] font-semibold text-[#1C1B18]">
                                                            <span>{section.title}</span>
                                                            {section.inactive && (
                                                                <span className="rounded-full bg-stone-200/80 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                                                                    Nonaktif
                                                                </span>
                                                            )}
                                                        </span>
                                                        <span className="text-[12px] font-medium tabular-nums text-[#78756C]">
                                                            {section.vehicles.length} armada
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {section.vehicles.map((vehicle) => (
                                            <tr key={vehicle.id} className="h-13 transition-colors hover:bg-[#FBFBF8]">
                                                <td className="whitespace-nowrap px-5 py-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setBarcodeVehicleId(vehicle.id)}
                                                        className="font-mono text-[13px] font-medium tabular-nums text-[#1C1B18] underline-offset-4 hover:underline"
                                                    >
                                                        {vehicle.plate_number}
                                                        {vehicle.has_mitag && (
                                                            <span
                                                                className="ml-0.5 font-semibold text-rose-600"
                                                                title="Dilengkapi MiTag (Tracking iPhone)"
                                                            >
                                                                *
                                                            </span>
                                                        )}
                                                    </button>
                                                </td>
                                                <td className="px-4 py-2.5 font-medium text-[#1C1B18]">
                                                    {vehicle.brand_model}
                                                </td>
                                                <td className="px-4 py-2.5 tabular-nums text-[#57544D]">
                                                    {vehicle.transmission}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-2.5">
                                                    <span className="inline-flex items-center gap-2 text-[#57544D]">
                                                        <span
                                                            className="h-3 w-3 shrink-0 rounded-full border border-[#1C1B18]/15"
                                                            style={{ backgroundColor: vehicle.color_hex }}
                                                            aria-hidden="true"
                                                        />
                                                        <span>{vehicle.color_name}</span>
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2.5 text-[#57544D]">{vehicle.branch_name}</td>
                                                <td className="whitespace-nowrap px-4 py-2.5">
                                                    <StatusPill
                                                        variant={statusToVariant(vehicle.today_status)}
                                                        label={vehicle.today_status_label}
                                                    />
                                                </td>
                                                <td className="whitespace-nowrap px-5 py-2.5 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setBarcodeVehicleId(vehicle.id)}
                                                            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E8E6DF] bg-white px-3 text-[12px] font-medium text-[#57544D] transition-colors hover:bg-[#F2F1EB] hover:text-[#1C1B18]"
                                                        >
                                                            <IconQrCode className="h-3.5 w-3.5 text-[#78756C]" />
                                                            <span>Barcode</span>
                                                        </button>
                                                        {isSuperAdmin && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEdit(vehicle)}
                                                                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E8E6DF] bg-white px-3 text-[12px] font-medium text-[#57544D] transition-colors hover:bg-[#F2F1EB] hover:text-[#1C1B18]"
                                                                    aria-label={`Edit ${vehicle.plate_number}`}
                                                                >
                                                                    <IconPencil className="h-3.5 w-3.5 text-[#78756C]" />
                                                                    <span>Edit</span>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDelete(vehicle)}
                                                                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E8E6DF] bg-white px-3 text-[12px] font-medium text-rose-700 transition-colors hover:border-rose-200 hover:bg-rose-50"
                                                                    aria-label={`Hapus ${vehicle.plate_number}`}
                                                                >
                                                                    <IconTrash className="h-3.5 w-3.5" />
                                                                    <span>Hapus</span>
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                ))}
                            </table>
                        </div>
                    )}
                </section>
            </div>

            {formOpen && (
                <VehicleFormModal vehicle={editingVehicle} branches={editBranches} onClose={() => setFormOpen(false)} />
            )}

            {barcodeVehicleId && (
                <BarcodeModal
                    vehicleId={barcodeVehicleId}
                    isSuperAdmin={isSuperAdmin}
                    onClose={() => setBarcodeVehicleId(null)}
                />
            )}
        </AppLayout>
    );
}
