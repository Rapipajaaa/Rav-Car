import { Form, Head, usePage } from '@inertiajs/react';

import { IconAlertCircle, IconClock, IconShield } from '@/components/Icons';
import type { SharedProps } from '@/types/app';

export default function Login() {
    const { status } = usePage<SharedProps>().props;

    return (
        <>
            <Head title="Masuk — RAV Car Rental" />

            <div className="grid min-h-screen bg-[#FBFBF8] text-[#1C1B18] lg:grid-cols-12">
                <aside className="hidden flex-col justify-between border-r border-[#EFECE6] bg-[#F8F7F4] p-10 lg:col-span-5 lg:flex xl:p-12">
                    <div>
                        <p className="font-serif text-[22px] leading-none font-semibold tracking-[-0.015em] text-[#1C1B18]">
                            RAV Car Rental
                        </p>
                    </div>

                    <div className="max-w-sm space-y-6">
                        <div className="space-y-3">
                            <h1 className="font-serif text-[36px] leading-[1.12] font-semibold tracking-[-0.02em] text-[#1C1B18]">
                                Penjadwalan armada berbasis presisi 24 jam
                            </h1>
                            <p className="text-[14px] leading-[1.6] text-[#57544D]">
                                Pantau ketersediaan unit lintas jam, kelola jadwal sewa reguler dan RTR, serta catat
                                serah-terima kendaraan secara terpusat di seluruh cabang.
                            </p>
                        </div>

                        <div className="space-y-3 border-t border-[#E8E6DF] pt-6">
                            <div className="flex items-center gap-3 text-[13px] text-[#57544D]">
                                <IconClock className="shrink-0 text-[#2F5E48]" />
                                <span className="font-mono text-[12px]">
                                    Zona waktu operasional: Asia/Jakarta (WIB)
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-[13px] text-[#57544D]">
                                <IconShield className="shrink-0 text-[#2F5E48]" />
                                <span>Akses internal berbasis peran Admin dan Super Admin</span>
                            </div>
                        </div>
                    </div>

                    <p className="text-[12px] text-[#78756C]">RAV Car Rental · Internal Operations</p>
                </aside>

                <main className="flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:col-span-7 lg:px-12">
                    <div className="mb-8 lg:hidden">
                        <p className="font-serif text-[24px] font-semibold tracking-[-0.015em] text-[#1C1B18]">
                            RAV Car Rental
                        </p>
                    </div>

                    <div className="w-full max-w-[420px] rounded-2xl border border-[#E8E6DF] bg-white p-6 shadow-[0_1px_2px_rgba(24,24,20,0.04)] sm:p-8">
                        <div className="mb-6 space-y-1">
                            <h2 className="font-serif text-[26px] leading-[1.2] font-semibold tracking-[-0.015em] text-[#1C1B18]">
                                Masuk Staf
                            </h2>
                            <p className="text-[14px] text-[#78756C]">Gunakan akun internal RAV Car Rental</p>
                        </div>

                        {typeof status === 'string' && status.length > 0 && (
                            <div
                                role="status"
                                className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] text-rose-800"
                            >
                                <IconAlertCircle className="mt-0.5 shrink-0 text-rose-600" />
                                <span>{status}</span>
                            </div>
                        )}

                        <Form action="/login" method="post" className="space-y-4">
                            {({ errors, processing }) => (
                                <>
                                    <div className="space-y-1.5">
                                        <label htmlFor="email" className="block text-[13px] font-medium text-[#1C1B18]">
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
                                            className="h-10 w-full rounded-xl border border-[#E8E6DF] bg-[#FBFBF8] px-3.5 text-[14px] text-[#1C1B18] placeholder:text-[#78756C] transition-[border-color,box-shadow] duration-150 focus:border-[#2F5E48] focus:bg-white focus:ring-2 focus:ring-[#2F5E48]/15 focus:outline-none"
                                        />
                                        {errors.email && <p className="text-[12px] text-rose-700">{errors.email}</p>}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="password"
                                            className="block text-[13px] font-medium text-[#1C1B18]"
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
                                            className="h-10 w-full rounded-xl border border-[#E8E6DF] bg-[#FBFBF8] px-3.5 text-[14px] text-[#1C1B18] placeholder:text-[#78756C] transition-[border-color,box-shadow] duration-150 focus:border-[#2F5E48] focus:bg-white focus:ring-2 focus:ring-[#2F5E48]/15 focus:outline-none"
                                        />
                                        {errors.password && (
                                            <p className="text-[12px] text-rose-700">{errors.password}</p>
                                        )}
                                    </div>

                                    <label className="flex items-center gap-2 pt-1 text-[13px] text-[#57544D]">
                                        <input
                                            name="remember"
                                            type="checkbox"
                                            value="1"
                                            className="h-4 w-4 rounded accent-[#2F5E48]"
                                        />
                                        <span>Ingat sesi ini</span>
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-2 h-10 w-full rounded-full bg-[#2F5E48] px-5 text-[14px] font-medium text-white transition-[background-color,transform,opacity] duration-150 hover:bg-[#254C3A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Memproses...' : 'Masuk'}
                                    </button>
                                </>
                            )}
                        </Form>

                        <p className="mt-6 border-t border-[#E8E6DF] pt-4 text-[12px] leading-[1.5] text-[#78756C]">
                            Akses hanya untuk staf terdaftar. Pembuatan dan penonaktifan akun dikelola oleh Super Admin
                            melalui menu Pengaturan.
                        </p>
                    </div>
                </main>
            </div>
        </>
    );
}
