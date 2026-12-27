import { useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import { IconX } from '@/components/Icons';

export interface BranchOption {
    id: string;
    name: string;
    is_active: boolean;
}

export interface VehicleRecord {
    id: string;
    branch_id: string;
    branch_name: string;
    plate_number: string;
    brand_model: string;
    transmission: string;
    color_name: string;
    color_hex: string;
    has_mitag: boolean;
    has_barcode: boolean;
    notes: string | null;
}

interface VehicleFormModalProps {
    vehicle: VehicleRecord | null;
    branches: BranchOption[];
    onClose: () => void;
}

const TRANSMISSION_OPTIONS = ['CVT', 'IVT', 'AT', 'AT/EV', 'MT'];
const COLOR_SWATCHES = [
    { name: 'Hitam', hex: '#1C1B18' },
    { name: 'Putih', hex: '#F8FAFC' },
    { name: 'Silver', hex: '#CBD5E1' },
    { name: 'Abu', hex: '#64748B' },
    { name: 'Merah', hex: '#E11D48' },
    { name: 'Biru', hex: '#0284C7' },
];

export default function VehicleFormModal({ vehicle, branches, onClose }: VehicleFormModalProps) {
    const isEdit = Boolean(vehicle);
    const defaultBranchId = vehicle?.branch_id ?? branches[0]?.id ?? '';
    const [fileName, setFileName] = useState('');

    const form = useForm<{
        branch_id: string;
        plate_number: string;
        brand_model: string;
        transmission: string;
        color_name: string;
        color_hex: string;
        has_mitag: boolean;
        notes: string;
        barcode: File | null;
        remove_barcode: boolean;
        _method?: string;
    }>({
        branch_id: defaultBranchId,
        plate_number: vehicle?.plate_number ?? '',
        brand_model: vehicle?.brand_model ?? '',
        transmission: vehicle?.transmission ?? 'CVT',
        color_name: vehicle?.color_name ?? 'Hitam',
        color_hex: vehicle?.color_hex ?? '#1C1B18',
        has_mitag: vehicle?.has_mitag ?? false,
        notes: vehicle?.notes ?? '',
        barcode: null,
        remove_barcode: false,
        ...(isEdit ? { _method: 'PATCH' } : {}),
    });

    const inputClass =
        'h-9 w-full rounded-xl border border-[#E8E6DF] bg-[#FBFBF8] px-3 text-[13px] text-[#1C1B18] placeholder:text-[#78756C] transition-[border-color,box-shadow] duration-150 focus:border-[#2F5E48] focus:bg-white focus:ring-2 focus:ring-[#2F5E48]/15 focus:outline-none';

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        const url = vehicle ? `/vehicles/${vehicle.id}` : '/vehicles';

        form.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/35 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vehicle-modal-title"
        >
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E8E6DF] bg-white shadow-[0_12px_36px_rgba(24,24,20,0.14)]">
                <div className="flex items-center justify-between border-b border-[#E8E6DF] px-6 py-4">
                    <div>
                        <h2 id="vehicle-modal-title" className="font-serif text-[20px] font-semibold text-[#1C1B18]">
                            {isEdit ? 'Ubah Data Armada' : 'Tambah Mobil Baru'}
                        </h2>
                        <p className="text-[12px] text-[#78756C]">
                            Simpan identitas unit, tracker MiTag, dan Barcode Pertalite.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#57544D] transition-colors hover:bg-[#F2F1EB] hover:text-[#1C1B18]"
                        aria-label="Tutup modal"
                    >
                        <IconX />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 p-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <label htmlFor="v_branch" className="block text-[12px] font-medium text-[#57544D]">
                                Cabang
                            </label>
                            <select
                                id="v_branch"
                                value={form.data.branch_id}
                                onChange={(e) => form.setData('branch_id', e.target.value)}
                                required
                                className={inputClass}
                            >
                                {branches.map((branch) => (
                                    <option key={branch.id} value={branch.id}>
                                        {branch.name}
                                    </option>
                                ))}
                            </select>
                            {form.errors.branch_id && (
                                <p className="text-[12px] text-rose-700">{form.errors.branch_id}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="v_plate" className="block text-[12px] font-medium text-[#57544D]">
                                Nomor Plat
                            </label>
                            <input
                                id="v_plate"
                                type="text"
                                value={form.data.plate_number}
                                onChange={(e) => form.setData('plate_number', e.target.value)}
                                required
                                placeholder="B 1234 RAV"
                                className={`${inputClass} font-mono uppercase tabular-nums`}
                            />
                            {form.errors.plate_number && (
                                <p className="text-[12px] text-rose-700">{form.errors.plate_number}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="space-y-1.5 sm:col-span-2">
                            <label htmlFor="v_brand" className="block text-[12px] font-medium text-[#57544D]">
                                Merek & Tipe
                            </label>
                            <input
                                id="v_brand"
                                type="text"
                                value={form.data.brand_model}
                                onChange={(e) => form.setData('brand_model', e.target.value)}
                                required
                                placeholder="Toyota Innova Zenix"
                                className={inputClass}
                            />
                            {form.errors.brand_model && (
                                <p className="text-[12px] text-rose-700">{form.errors.brand_model}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="v_transmission" className="block text-[12px] font-medium text-[#57544D]">
                                Transmisi
                            </label>
                            <select
                                id="v_transmission"
                                value={form.data.transmission}
                                onChange={(e) => form.setData('transmission', e.target.value)}
                                required
                                className={inputClass}
                            >
                                {TRANSMISSION_OPTIONS.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                            {form.errors.transmission && (
                                <p className="text-[12px] text-rose-700">{form.errors.transmission}</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label htmlFor="v_color_name" className="block text-[12px] font-medium text-[#57544D]">
                                    Nama Warna
                                </label>
                                <input
                                    id="v_color_name"
                                    type="text"
                                    value={form.data.color_name}
                                    onChange={(e) => form.setData('color_name', e.target.value)}
                                    required
                                    placeholder="Hitam"
                                    className={inputClass}
                                />
                                {form.errors.color_name && (
                                    <p className="text-[12px] text-rose-700">{form.errors.color_name}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="v_color_hex" className="block text-[12px] font-medium text-[#57544D]">
                                    Kode Warna
                                </label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={form.data.color_hex}
                                        onChange={(e) => form.setData('color_hex', e.target.value)}
                                        aria-label="Pilih warna mobil"
                                        className="h-9 w-11 shrink-0 cursor-pointer rounded-xl border border-[#E8E6DF] bg-[#FBFBF8] p-1"
                                    />
                                    <input
                                        id="v_color_hex"
                                        type="text"
                                        value={form.data.color_hex}
                                        onChange={(e) => form.setData('color_hex', e.target.value)}
                                        required
                                        className={`${inputClass} font-mono`}
                                    />
                                </div>
                                {form.errors.color_hex && (
                                    <p className="text-[12px] text-rose-700">{form.errors.color_hex}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            {COLOR_SWATCHES.map((swatch) => (
                                <button
                                    key={swatch.hex}
                                    type="button"
                                    onClick={() => {
                                        form.setData('color_name', swatch.name);
                                        form.setData('color_hex', swatch.hex);
                                    }}
                                    className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[#E8E6DF] bg-white px-2.5 text-[12px] text-[#57544D] transition-colors hover:bg-[#F2F1EB]"
                                >
                                    <span
                                        className="h-2.5 w-2.5 rounded-full border border-[#1C1B18]/15"
                                        style={{ backgroundColor: swatch.hex }}
                                        aria-hidden="true"
                                    />
                                    <span>{swatch.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#E8E6DF] bg-[#F8F7F4] p-3.5">
                        <input
                            type="checkbox"
                            checked={form.data.has_mitag}
                            onChange={(e) => form.setData('has_mitag', e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded accent-[#2F5E48]"
                        />
                        <span className="space-y-0.5">
                            <span className="block text-[13px] font-medium text-[#1C1B18]">
                                Dilengkapi MiTag (Tracking iPhone)
                            </span>
                            <span className="block text-[12px] text-[#78756C]">
                                Menampilkan tanda bintang merah (<span className="font-semibold text-rose-600">*</span>)
                                di samping nomor plat armada.
                            </span>
                        </span>
                    </label>

                    <div className="space-y-1.5">
                        <label htmlFor="v_barcode" className="block text-[12px] font-medium text-[#57544D]">
                            Barcode Pertalite (opsional, PNG/JPG/WebP maks. 2 MB)
                        </label>
                        <input
                            id="v_barcode"
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                form.setData('barcode', file);
                                setFileName(file?.name ?? '');
                                if (file) {
                                    form.setData('remove_barcode', false);
                                }
                            }}
                            className="block w-full text-[13px] text-[#57544D] file:mr-3 file:h-8 file:cursor-pointer file:rounded-full file:border file:border-[#E8E6DF] file:bg-white file:px-3 file:text-[12px] file:font-medium file:text-[#1C1B18] hover:file:bg-[#F2F1EB]"
                        />
                        {fileName && <p className="font-mono text-[12px] text-[#57544D]">Dipilih: {fileName}</p>}
                        {isEdit && vehicle?.has_barcode && !form.data.barcode && (
                            <label className="mt-1 flex items-center gap-2 text-[12px] text-[#57544D]">
                                <input
                                    type="checkbox"
                                    checked={form.data.remove_barcode}
                                    onChange={(e) => form.setData('remove_barcode', e.target.checked)}
                                    className="h-3.5 w-3.5 rounded accent-rose-600"
                                />
                                <span>Hapus barcode Pertalite yang tersimpan saat ini</span>
                            </label>
                        )}
                        {form.errors.barcode && <p className="text-[12px] text-rose-700">{form.errors.barcode}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="v_notes" className="block text-[12px] font-medium text-[#57544D]">
                            Catatan Unit (opsional)
                        </label>
                        <textarea
                            id="v_notes"
                            rows={2}
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            placeholder="Catatan teknis atau perlengkapan unit"
                            className="w-full rounded-xl border border-[#E8E6DF] bg-[#FBFBF8] px-3 py-2 text-[13px] text-[#1C1B18] placeholder:text-[#78756C] transition-[border-color,box-shadow] duration-150 focus:border-[#2F5E48] focus:bg-white focus:ring-2 focus:ring-[#2F5E48]/15 focus:outline-none"
                        />
                        {form.errors.notes && <p className="text-[12px] text-rose-700">{form.errors.notes}</p>}
                    </div>

                    <div className="flex items-center justify-end gap-2 border-t border-[#E8E6DF] pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-9 rounded-full border border-[#E8E6DF] bg-white px-4 text-[13px] font-medium text-[#57544D] transition-colors hover:bg-[#F2F1EB] hover:text-[#1C1B18]"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="h-9 rounded-full bg-[#2F5E48] px-5 text-[13px] font-medium text-white transition-[background-color,transform,opacity] duration-150 hover:bg-[#254C3A] active:scale-[0.98] disabled:opacity-60"
                        >
                            {form.processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Mobil'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
