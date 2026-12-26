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
        <div className="flex min-h-screen items-center justify-center bg-[#f6f7f8] px-6 text-[#171717]">
            <main className="w-full max-w-md rounded-2xl border border-neutral-900/8 bg-white p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <p className="font-mono text-[13px] font-medium tabular-nums text-[#737373]">HTTP {error.status}</p>
                <h1 className="mt-2 text-[22px] leading-[1.2] font-medium tracking-[-0.01em] text-[#171717]">
                    {error.status === 403
                        ? 'Akses ditolak'
                        : error.status === 404
                          ? 'Halaman tidak ditemukan'
                          : 'Terjadi kesalahan'}
                </h1>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#525252]">{subtitle}</p>
                <Link
                    href={isAuthenticated ? '/' : '/login'}
                    className="mt-6 inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-900/12 bg-white px-3.5 text-[13px] font-medium text-[#171717] transition-colors duration-150 hover:bg-[#f1f3f5]"
                >
                    <IconArrowLeft className="text-[#525252]" />
                    <span>{isAuthenticated ? 'Kembali ke Timeline' : 'Ke halaman masuk'}</span>
                </Link>
            </main>
        </div>
    );
}
