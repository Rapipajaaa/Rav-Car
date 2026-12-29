import { Head, Link, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import BarcodeModal from '@/components/BarcodeModal';
import { IconPlus, IconQrCode, IconSearch } from '@/components/Icons';
import KpiCard, { WAVE_PATHS } from '@/components/KpiCard';
import PageHeader from '@/components/PageHeader';
import StatusPill, { type StatusPillVariant } from '@/components/StatusPill';
import AppLayout from '@/layouts/AppLayout';
import type { SharedProps } from '@/types/app';

interface BranchSummary {
    branch_id: string;
    branch_name: string;
    total_vehicles: number;
    ready_count: number;
    regular_count: number;
    rtr_count: number;
    maintenance_count: number;
}

interface FleetTodayItem {
    id: string;
    plate_number: string;
    brand_model: string;
    transmission: string;
    color_name: string;
    color_hex: string;
    has_mitag: boolean;
    has_barcode: boolean;
    branch_name: string;
    today_status: 'ready' | 'regular' | 'rtr' | 'maintenance';
    today_status_label: string;
}

interface DashboardProps {
    branch_summaries: BranchSummary[];
    fleet_today: FleetTodayItem[];
    today_short: string;
}

function statusToVariant(status: FleetTodayItem['today_status']): StatusPillVariant {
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

export default function DashboardIndex({ branch_summaries, fleet_today, today_short }: DashboardProps) {
    const { auth, kpis } = usePage<SharedProps>().props;
    const isSuperAdmin = auth.user?.role === 'super_admin';

    const [search, setSearch] = useState('');
    const [barcodeVehicleId, setBarcodeVehicleId] = useState<string | null>(null);

    const filteredFleet = useMemo(() => {
        const needle = search.trim().toLowerCase();
        if (!needle) {
            return fleet_today;
        }
        return fleet_today.filter(
            (item) =>
                item.plate_number.toLowerCase().includes(needle) ||
                item.brand_model.toLowerCase().includes(needle) ||
                item.transmission.toLowerCase().includes(needle) ||
                item.branch_name.toLowerCase().includes(needle),
        );
    }, [fleet_today, search]);

    const conflicts = kpis?.schedule_conflicts ?? 0;
    const hasConflicts = conflicts > 0;

    return (
        <AppLayout>
            <Head title="Dasbor — RAV Car Rental" />

            <div className="space-y-6">
                <PageHeader
                    breadcrumbs={['RAV Car Rental', 'Dasboard']}
                    title="Dasbor"
                    subtitle={kpis ? `${kpis.today_label} · ${kpis.timezone_label}` : undefined}
                    action={
                        isSuperAdmin ? (
                            <Link
                                href="/timeline"
                                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#2F5E48] px-5 text-[13px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#254C3A] active:scale-[0.98]"
                            >
                                <IconPlus />
                                <span>Tambah Jadwal</span>
                            </Link>
                        ) : undefined
                    }
                />

                {kpis && (
                    <section
                        aria-label="Ringkasan KPI operasional"
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
                    >
                        <KpiCard
                            label="Total Armada"
                            value={kpis.total_vehicles}
                            meta={`${kpis.active_branches} cabang aktif`}
                            tone="stone"
                            wavePath={WAVE_PATHS[0]}
                        />
                        <KpiCard
                            label="Sedang Sewa"
                            value={kpis.active_regular}
                            meta={`Reguler · ${kpis.today_short}`}
                            tone="sky"
                            wavePath={WAVE_PATHS[1]}
                        />
                        <KpiCard
                            label="RTR"
                            value={kpis.active_rtr}
                            meta={`Rent to Rent · ${kpis.today_short}`}
                            tone="emerald"
                            wavePath={WAVE_PATHS[2]}
                        />
                        <KpiCard
                            label="Kosong Hari Ini"
                            value={kpis.available_today}
                            meta="Siap disewakan"
                            tone="emerald"
                            wavePath={WAVE_PATHS[0]}
                        />
                        <KpiCard
                            label="Bentrok Jadwal"
                            value={conflicts}
                            meta={hasConflicts ? `${conflicts} Bentrok · Perlu tinjau` : '0 Bentrok • Aman'}
                            tone={hasConflicts ? 'rose' : 'emerald'}
                            wavePath={WAVE_PATHS[1]}
                            valueClassName={hasConflicts ? 'text-rose-700' : 'text-[#224736]'}
                            metaClassName={hasConflicts ? 'text-rose-700' : 'text-emerald-700'}
                            alertBorder={hasConflicts}
                        />
                    </section>
                )}

                {branch_summaries.length > 0 && (
                    <section aria-label="Ringkasan per cabang" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {branch_summaries.map((branch) => (
                            <div
                                key={branch.branch_id}
                                className="rounded-2xl border border-[#E8E6DF] bg-white p-5 shadow-[0_1px_2px_rgba(24,24,20,0.04)]"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-[15px] font-semibold text-[#1C1B18]">{branch.branch_name}</h2>
                                    <span className="rounded-full bg-[#F2F1EB] px-2.5 py-0.5 text-[12px] font-medium tabular-nums text-[#57544D]">
                                        {branch.total_vehicles} unit
                                    </span>
                                </div>
                                <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                                    <div className="rounded-xl bg-emerald-50/70 px-2 py-2.5">
                                        <p className="text-[18px] leading-none font-semibold tabular-nums text-emerald-800">
                                            {branch.ready_count}
                                        </p>
                                        <p className="mt-1 text-[11px] font-medium text-emerald-700">Ready</p>
                                    </div>
                                    <div className="rounded-xl bg-sky-50/70 px-2 py-2.5">
                                        <p className="text-[18px] leading-none font-semibold tabular-nums text-sky-800">
                                            {branch.regular_count}
                                        </p>
                                        <p className="mt-1 text-[11px] font-medium text-sky-700">Reguler</p>
                                    </div>
                                    <div className="rounded-xl bg-emerald-50/60 px-2 py-2.5">
                                        <p className="text-[18px] leading-none font-semibold tabular-nums text-emerald-800">
                                            {branch.rtr_count}
                                        </p>
                                        <p className="mt-1 text-[11px] font-medium text-emerald-700">RTR</p>
                                    </div>
                                    <div className="rounded-xl bg-rose-50/70 px-2 py-2.5">
                                        <p className="text-[18px] leading-none font-semibold tabular-nums text-rose-800">
                                            {branch.maintenance_count}
                                        </p>
                                        <p className="mt-1 text-[11px] font-medium text-rose-700">Servis</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </section>
                )}

                <section className="overflow-hidden rounded-2xl border border-[#E8E6DF] bg-white shadow-[0_1px_2px_rgba(24,24,20,0.04)]">
                    <div className="flex flex-col gap-3 border-b border-[#E8E6DF] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-[15px] font-semibold text-[#1C1B18]">
                                Status Armada Hari Ini ({today_short})
                            </h2>
                            <p className="text-[13px] text-[#78756C]">
                                Tanda <span className="font-semibold text-rose-600">*</span> menandakan unit dilengkapi
                                MiTag (Tracking iPhone).
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="relative w-full sm:w-64">
                                <IconSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#78756C]" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari plat atau unit..."
                                    className="h-9 w-full rounded-xl bg-[#F2F1EB] pr-3 pl-9 text-[13px] text-[#1C1B18] placeholder:text-[#78756C] focus:ring-2 focus:ring-[#2F5E48]/20 focus:outline-none"
                                />
                            </div>
                            <Link
                                href="/vehicles"
                                className="inline-flex h-9 shrink-0 items-center rounded-xl border border-[#E8E6DF] bg-white px-3 text-[13px] font-medium text-[#57544D] transition-colors hover:bg-[#F2F1EB] hover:text-[#1C1B18]"
                            >
                                Lihat semua
                            </Link>
                        </div>
                    </div>

                    {filteredFleet.length === 0 ? (
                        <div className="px-6 py-12 text-center">
                            <p className="text-[14px] font-medium text-[#1C1B18]">Belum ada data armada</p>
                            <p className="mt-1 text-[13px] text-[#78756C]">
                                {search
                                    ? 'Tidak ada unit yang sesuai dengan pencarian.'
                                    : 'Tambahkan unit di halaman Daftar Armada.'}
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
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-5 py-3 text-right font-medium">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EFECE6]">
                                    {filteredFleet.map((vehicle) => (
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
                                                <button
                                                    type="button"
                                                    onClick={() => setBarcodeVehicleId(vehicle.id)}
                                                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E8E6DF] bg-white px-3 text-[12px] font-medium text-[#57544D] transition-colors hover:bg-[#F2F1EB] hover:text-[#1C1B18]"
                                                >
                                                    <IconQrCode className="h-3.5 w-3.5 text-[#78756C]" />
                                                    <span>Barcode</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>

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
