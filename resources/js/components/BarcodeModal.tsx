import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useEffect, useState } from 'react';

import { IconDownload, IconTrash, IconUpload, IconX } from '@/components/Icons';

interface BarcodePayload {
    vehicle_id: string;
    plate_number: string;
    brand_model: string;
    has_mitag: boolean;
    barcode_storage_path: string | null;
    signed_url: string | null;
    download_url: string | null;
    storage_configured: boolean;
}

interface BarcodeModalProps {
    vehicleId: string;
    isSuperAdmin: boolean;
    onClose: () => void;
}

export default function BarcodeModal({ vehicleId, isSuperAdmin, onClose }: BarcodeModalProps) {
    const [payload, setPayload] = useState<BarcodePayload | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const uploadForm = useForm<{ barcode: File | null }>({
        barcode: null,
    });

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setLoadError(null);

        fetch(`/vehicles/${vehicleId}/barcode`, {
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
        })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                return (await response.json()) as BarcodePayload;
            })
            .then((data) => {
                if (!cancelled) {
                    setPayload(data);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setLoadError('Gagal memuat Barcode Pertalite. Silakan coba lagi.');
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [vehicleId, refreshKey]);

    function handleUpload(event: FormEvent) {
        event.preventDefault();
        if (!uploadForm.data.barcode) {
            return;
        }

        uploadForm.post(`/vehicles/${vehicleId}/barcode`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                uploadForm.reset();
                setRefreshKey((k) => k + 1);
            },
        });
    }

    function handleDelete() {
        if (!window.confirm('Hapus gambar Barcode Pertalite untuk unit ini?')) {
            return;
        }
        router.delete(`/vehicles/${vehicleId}/barcode`, {
            preserveScroll: true,
            onSuccess: () => setRefreshKey((k) => k + 1),
        });
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/35 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="barcode-modal-title"
        >
            <div className="w-full max-w-md rounded-2xl border border-[#E8E6DF] bg-white shadow-[0_12px_36px_rgba(24,24,20,0.14)]">
                <div className="flex items-start justify-between border-b border-[#E8E6DF] px-6 py-4">
                    <div>
                        <h2 id="barcode-modal-title" className="font-serif text-[20px] font-semibold text-[#1C1B18]">
                            Barcode Pertalite
                        </h2>
                        {payload && (
                            <p className="mt-0.5 text-[13px] text-[#57544D]">
                                <span className="font-mono font-medium tabular-nums text-[#1C1B18]">
                                    {payload.plate_number}
                                </span>
                                {payload.has_mitag && (
                                    <span
                                        className="ml-0.5 font-semibold text-rose-600"
                                        title="Dilengkapi MiTag (Tracking iPhone)"
                                    >
                                        *
                                    </span>
                                )}{' '}
                                · {payload.brand_model}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#57544D] transition-colors hover:bg-[#F2F1EB] hover:text-[#1C1B18]"
                        aria-label="Tutup modal barcode"
                    >
                        <IconX />
                    </button>
                </div>

                <div className="space-y-4 p-6">
                    {loading ? (
                        <div className="flex h-56 items-center justify-center rounded-xl border border-[#E8E6DF] bg-[#FBFBF8] text-[13px] text-[#78756C]">
                            Memuat tautan aman...
                        </div>
                    ) : loadError ? (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-[13px] text-rose-800">
                            {loadError}
                        </div>
                    ) : payload?.signed_url ? (
                        <div className="space-y-3">
                            <div className="flex items-center justify-center overflow-hidden rounded-xl border border-[#E8E6DF] bg-[#FBFBF8] p-4">
                                <img
                                    src={payload.signed_url}
                                    alt={`Barcode Pertalite ${payload.plate_number}`}
                                    className="max-h-72 w-auto rounded-lg object-contain"
                                />
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[12px] text-[#78756C]">Signed URL berlaku 5 menit</span>
                                <a
                                    href={payload.download_url ?? payload.signed_url}
                                    download
                                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2F5E48] px-4 text-[13px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#254C3A] active:scale-[0.98]"
                                >
                                    <IconDownload />
                                    <span>Unduh</span>
                                </a>
                            </div>
                        </div>
                    ) : (
                        <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-[#D8D4C9] bg-[#FBFBF8] px-4 text-center">
                            <p className="text-[13px] font-medium text-[#1C1B18]">
                                {payload?.barcode_storage_path
                                    ? 'Signed URL belum tersedia'
                                    : 'Barcode Pertalite belum diunggah'}
                            </p>
                            <p className="mt-1 text-[12px] text-[#78756C]">
                                {payload?.barcode_storage_path && !payload.storage_configured
                                    ? 'Lengkapi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.'
                                    : isSuperAdmin
                                      ? 'Unggah gambar PNG, JPG, atau WebP melalui formulir di bawah.'
                                      : 'Hubungi Super Admin untuk mengunggah barcode unit ini.'}
                            </p>
                        </div>
                    )}

                    {isSuperAdmin && (
                        <div className="space-y-3 border-t border-[#E8E6DF] pt-4">
                            <form onSubmit={handleUpload} className="space-y-2.5">
                                <label
                                    htmlFor="modal_barcode_file"
                                    className="block text-[12px] font-medium text-[#57544D]"
                                >
                                    {payload?.barcode_storage_path
                                        ? 'Ganti gambar Barcode Pertalite'
                                        : 'Unggah gambar Barcode Pertalite'}
                                </label>
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                    <input
                                        id="modal_barcode_file"
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={(e) => uploadForm.setData('barcode', e.target.files?.[0] ?? null)}
                                        className="block min-w-0 flex-1 text-[12px] text-[#57544D] file:mr-2.5 file:h-8 file:cursor-pointer file:rounded-full file:border file:border-[#E8E6DF] file:bg-white file:px-3 file:text-[12px] file:font-medium file:text-[#1C1B18] hover:file:bg-[#F2F1EB]"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!uploadForm.data.barcode || uploadForm.processing}
                                        className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#2F5E48] px-4 text-[12px] font-medium text-white transition-opacity hover:bg-[#254C3A] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <IconUpload />
                                        <span>{uploadForm.processing ? 'Mengunggah...' : 'Unggah'}</span>
                                    </button>
                                </div>
                                {uploadForm.errors.barcode && (
                                    <p className="text-[12px] text-rose-700">{uploadForm.errors.barcode}</p>
                                )}
                            </form>

                            {payload?.barcode_storage_path && (
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3.5 text-[12px] font-medium text-rose-700 transition-colors hover:bg-rose-50"
                                >
                                    <IconTrash />
                                    <span>Hapus Barcode</span>
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
