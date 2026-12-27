import { Link, usePage } from '@inertiajs/react';

import { IconArrowLeft } from '@/components/Icons';
import type { SharedProps } from '@/types/app';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    const { auth } = usePage<SharedProps>().props;
    const isAuthenticated = Boolean(auth?.user);

    const subtitle =
        error.status === 403
            ? 'Anda tidak memiliki izin untuk mengakses halaman atau tindakan ini.'
            : error.status === 404
              ? 'Halaman yang Anda cari tidak ditemukan atau telah dipindahkan.'
              : error.message;

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#FBFBF8] px-6 text-[#1C1B18]">
            <main className="w-full max-w-md rounded-2xl border border-[#E8E6DF] bg-white p-8 shadow-[0_1px_2px_rgba(24,24,20,0.04)]">
                <p className="font-mono text-[12px] font-medium tabular-nums text-[#78756C]">HTTP {error.status}</p>
                <h1 className="mt-2 font-serif text-[28px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#1C1B18]">
                    {error.status === 403
                        ? 'Akses Ditolak'
                        : error.status === 404
                          ? 'Halaman Tidak Ditemukan'
                          : 'Terjadi Kesalahan'}
                </h1>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#57544D]">{subtitle}</p>
                <Link
                    href={isAuthenticated ? '/' : '/login'}
                    className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#2F5E48] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#254C3A]"
                >
                    <IconArrowLeft />
                    <span>{isAuthenticated ? 'Kembali ke Dasbor' : 'Ke halaman masuk'}</span>
                </Link>
            </main>
        </div>
    );
}
