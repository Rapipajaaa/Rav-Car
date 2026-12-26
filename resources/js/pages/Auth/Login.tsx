import { Form, Head, usePage } from '@inertiajs/react';

import { BrandMark, IconAlertCircle, IconClock, IconShield } from '@/components/Icons';
import type { SharedProps } from '@/types/app';

export default function Login() {
    const { status } = usePage<SharedProps>().props;

    return (
        <>
            <Head title="Masuk — RAV Car Rental" />

            <div className="grid min-h-screen bg-[#f6f7f8] text-[#171717] lg:grid-cols-12">
                <aside className="hidden flex-col justify-between border-r border-neutral-900/8 bg-white p-10 lg:col-span-5 lg:flex xl:p-12">
                    <div className="flex items-center gap-3">
                        <BrandMark className="h-7 w-7" />
                        <span className="text-[17px] font-semibold tracking-[-0.01em] text-[#171717]">
                            RAV Car Rental
                        </span>
                    </div>

                    <div className="max-w-sm space-y-6">
                        <div className="space-y-3">
                            <h1 className="text-[32px] leading-[1.15] font-medium tracking-[-0.02em] text-[#171717]">
                                Penjadwalan armada berbasis presisi 24 jam
                            </h1>
                            <p className="text-[14px] leading-[1.6] text-[#525252]">
                                Pantau ketersediaan unit lintas jam, kelola jadwal sewa reguler dan RTR, serta catat
                                serah-terima kendaraan secara terpusat di seluruh cabang.
                            </p>
                        </div>

                        <div className="space-y-3 border-t border-neutral-900/8 pt-6">
                            <div className="flex items-center gap-3 text-[13px] text-[#525252]">
                                <IconClock className="shrink-0 text-[#737373]" />
                                <span className="font-mono text-[12px] text-[#525252]">
                                    Zona waktu operasional: Asia/Jakarta (WIB)
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-[13px] text-[#525252]">
                                <IconShield className="shrink-0 text-[#737373]" />
                                <span>Akses internal berbasis peran Admin dan Super Admin</span>
                            </div>
                        </div>
                    </div>

                    <p className="font-mono text-[12px] text-[#737373]">RAV Car Rental · Internal Operations</p>
                </aside>

                <main className="flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:col-span-7 lg:px-12">
                    <div className="mb-8 flex items-center gap-3 lg:hidden">
                        <BrandMark className="h-7 w-7" />
                        <span className="text-[17px] font-semibold tracking-[-0.01em] text-[#171717]">
                            RAV Car Rental
                        </span>
                    </div>

                    <div className="w-full max-w-[420px] rounded-2xl border border-neutral-900/8 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-8">
                        <div className="mb-6 space-y-1">
                            <h2 className="text-[22px] leading-[1.2] font-medium tracking-[-0.01em] text-[#171717]">
                                Masuk staf
                            </h2>
                            <p className="text-[14px] text-[#525252]">Gunakan akun internal RAV Car Rental</p>
                        </div>

                        {typeof status === 'string' && status.length > 0 && (
                            <div
                                role="status"
                                className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-600/20 bg-red-50/70 px-3 py-2.5 text-[13px] text-[#b91c1c]"
                            >
                                <IconAlertCircle className="mt-0.5 shrink-0 text-[#dc2626]" />
                                <span>{status}</span>
                            </div>
                        )}

                        <Form action="/login" method="post" className="space-y-4">
                            {({ errors, processing }) => (
                                <>
                                    <div className="space-y-1.5">
                                        <label htmlFor="email" className="block text-[13px] font-medium text-[#171717]">
                                            Email
                                        </label>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            autoFocus
                                            required
                                            placeholder="nama@ravcarrental.id"
                                            className="h-10 w-full rounded-lg border border-neutral-900/12 bg-white px-3 text-[14px] text-[#171717] placeholder:text-[#737373] transition-[border-color,box-shadow] duration-150 focus:border-[#171717] focus:ring-2 focus:ring-[#171717]/10 focus:outline-none"
                                        />
                                        {errors.email && <p className="text-[12px] text-[#dc2626]">{errors.email}</p>}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="password"
                                            className="block text-[13px] font-medium text-[#171717]"
                                        >
                                            Kata sandi
                                        </label>
                                        <input
                                            id="password"
                                            name="password"
                                            type="password"
                                            autoComplete="current-password"
                                            required
                                            placeholder="Masukkan kata sandi"
                                            className="h-10 w-full rounded-lg border border-neutral-900/12 bg-white px-3 text-[14px] text-[#171717] placeholder:text-[#737373] transition-[border-color,box-shadow] duration-150 focus:border-[#171717] focus:ring-2 focus:ring-[#171717]/10 focus:outline-none"
                                        />
                                        {errors.password && (
                                            <p className="text-[12px] text-[#dc2626]">{errors.password}</p>
                                        )}
                                    </div>

                                    <label className="flex items-center gap-2 pt-1 text-[13px] text-[#525252]">
                                        <input
                                            name="remember"
                                            type="checkbox"
                                            value="1"
                                            className="h-4 w-4 rounded border-neutral-900/20 text-[#171717] accent-[#171717]"
                                        />
                                        <span>Ingat sesi ini</span>
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-2 h-10 w-full rounded-lg bg-[#171717] px-4 text-[14px] font-medium text-white transition-[background-color,transform,opacity] duration-150 hover:bg-[#2a2a2a] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Memproses...' : 'Masuk'}
                                    </button>
                                </>
                            )}
                        </Form>

                        <p className="mt-6 border-t border-neutral-900/8 pt-4 text-[12px] leading-[1.5] text-[#737373]">
                            Akses hanya untuk staf terdaftar. Pembuatan dan penonaktifan akun dikelola oleh Super Admin
                            melalui menu Pengaturan.
                        </p>
                    </div>
                </main>
            </div>
        </>
    );
}
