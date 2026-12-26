import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/AppLayout';

export default function SettingsIndex() {
    return (
        <AppLayout>
            <Head title="Pengaturan — RAV Car Rental" />

            <section className="rounded-2xl border border-neutral-900/8 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <div className="space-y-1">
                    <h1 className="text-[20px] leading-[1.25] font-medium tracking-[-0.01em] text-[#171717]">
                        Pengaturan
                    </h1>
                    <p className="text-[14px] text-[#525252]">
                        Jeda minimal sewa, hari libur nasional, cabang, sales, info pembayaran WhatsApp, akun staf, dan
                        audit log.
                    </p>
                </div>

                <div className="mt-6 flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-neutral-900/12 bg-[#fafafa] px-6 py-12 text-center">
                    <p className="text-[14px] font-medium text-[#171717]">Modul pengaturan siap dikembangkan</p>
                    <p className="mt-1 max-w-md text-[13px] text-[#737373]">
                        Halaman ini disembunyikan dan diblokir dengan HTTP 403 untuk akun berstatus Admin.
                    </p>
                </div>
            </section>
        </AppLayout>
    );
}
