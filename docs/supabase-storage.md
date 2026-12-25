# Konfigurasi Supabase Storage (Private Buckets) — RAV Car Rental

Seluruh berkas operasional RAV Car Rental disimpan pada **3 Private Bucket** Supabase Storage (`public = false`). Tidak ada berkas yang boleh diakses langsung oleh browser melalui URL publik maupun key `anon`.

## 1. Daftar Private Bucket

| Nama Bucket | Fungsi | Format MIME yang Diizinkan | Batas Ukuran | Hak Akses RBAC | Durasi Signed URL |
| --- | --- | --- | --- | --- | --- |
| `vehicle-barcodes` | Gambar **Barcode Pertalite** per armada | `image/png`, `image/jpeg`, `image/webp` | Maks. `2 MB` | Lihat/unduh: `admin` & `super_admin`. Unggah/ganti/hapus: `super_admin` | `300` detik (5 menit) |
| `handover-photos` | Foto kondisi kendaraan saat **Serah** & **Terima** (hasil kompresi klien ≤ 1600px, kualitas 75–80%) | `image/jpeg`, `image/webp`, `image/png` | Maks. `800 KB` per foto | Lihat: `admin` & `super_admin`. Unggah/ganti/hapus: `super_admin` | `300` detik (5 menit) |
| `customer-identities` | Dokumen identitas penyewa (`ktp`, `sim_a`, `work_id`) | `image/jpeg`, `image/png`, `image/webp`, `application/pdf` | Maks. `3 MB` | **Strictly `super_admin` only** (`admin` wajib `403 Forbidden`) | **60 detik** (*short-lived*) |

> **Aturan Audit Wajib (`customer-identities`):** Sebelum backend Laravel Rust mengembalikan *Signed URL* berdurasi 60 detik untuk berkas di bucket `customer-identities`, handler wajib mencatat entri baru ke tabel `identity_access_logs` (`accessed_by`, `customer_id`, `doc_type`, `accessed_at`).

## 2. Pembuatan Bucket (SQL Editor Supabase atau Dashboard)

Jalankan SQL berikut di **Supabase Dashboard → SQL Editor** untuk membuat ketiga bucket secara idempoten dalam mode **private**:

```sql
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
    (
        'vehicle-barcodes',
        'vehicle-barcodes',
        FALSE,
        2097152,
        ARRAY['image/png', 'image/jpeg', 'image/webp']
    ),
    (
        'handover-photos',
        'handover-photos',
        FALSE,
        819200,
        ARRAY['image/jpeg', 'image/webp', 'image/png']
    ),
    (
        'customer-identities',
        'customer-identities',
        FALSE,
        3145728,
        ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    )
ON CONFLICT (id) DO NOTHING;
```

## 3. Kebijakan Keamanan (Storage RLS)

- **Biarkan `public = false`** pada ketiga bucket.
- **Jangan buat policy `SELECT` / `INSERT` / `UPDATE` / `DELETE` untuk role `anon` atau `authenticated`** pada `storage.objects` untuk ketiga bucket tersebut.
- Dengan demikian seluruh akses langsung dari klien/browser ke Supabase Storage ditolak secara default (*deny-by-default*).
- Seluruh unggahan, penghapusan, dan pembuatan *Signed URL* hanya dilakukan oleh backend **Laravel Rust** menggunakan `SUPABASE_SERVICE_ROLE_KEY` setelah lulus verifikasi sesi, RBAC (`Middleware`/`Policy`), dan pencatatan audit log.

## 4. Konvensi Path Objek

- `vehicle-barcodes`: `vehicles/{vehicle_id}/barcode.{ext}`
- `handover-photos`: `bookings/{booking_id}/{serah|terima}/{uuid}.{ext}`
- `customer-identities`: `customers/{customer_id}/{ktp|sim_a|work_id}/{uuid}.{ext}`

## 5. Variabel Lingkungan (`.env`)

Isi variabel berikut dari **Supabase Dashboard → Project Settings → API**:

```ini
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-secret-key>
SUPABASE_BUCKET_VEHICLE_BARCODES=vehicle-barcodes
SUPABASE_BUCKET_HANDOVER_PHOTOS=handover-photos
SUPABASE_BUCKET_CUSTOMER_IDENTITIES=customer-identities
```

> **Peringatan:** Jangan pernah menaruh `SUPABASE_SERVICE_ROLE_KEY` di kode frontend (`VITE_*`) atau melakukan commit file `.env` ke repositori.
