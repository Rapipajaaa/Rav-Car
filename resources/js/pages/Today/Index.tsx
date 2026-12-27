import { Head } from '@inertiajs/react';

import PageHeader from '@/components/PageHeader';
import AppLayout from '@/layouts/AppLayout';

export default function TodayIndex() {
    return (
        <AppLayout>
            <Head title="Hari Ini — RAV Car Rental" />

            <div className="space-y-6">
                <PageHeader
                    breadcrumbs={['Operasional', 'Hari Ini']}
                    title="Hari Ini"
                    subtitle="Papan operasional 4 kolom untuk serah-terima keluar, sedang disewa, wajib kembali, dan unit ready."
                />

                <section className="rounded-2xl border border-[#E8E6DF] bg-white p-6 shadow-[0_1px_2px_rgba(24,24,20,0.04)]">
                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D8D4C9] bg-[#FBFBF8] px-6 py-12 text-center">
                        <p className="text-[14px] font-medium text-[#1C1B18]">Papan Kanban harian siap dikembangkan</p>
                        <p className="mt-1 max-w-md text-[13px] text-[#78756C]">
                            Menampilkan status kendaraan pada tanggal terpilih dalam zona waktu Asia/Jakarta (WIB).
                        </p>
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
