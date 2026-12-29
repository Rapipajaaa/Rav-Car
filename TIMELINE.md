# TIMELINE — RAV Car Rental

Single source of truth untuk progres pengerjaan, hasil verifikasi build/test, keputusan arsitektur, dan daftar file yang disentuh pada setiap fase proyek **RAV Car Rental** (Laravel for Rust + Inertia v3 React/TypeScript/Tailwind + Supabase PostgreSQL & Private Storage) mengacu pada `PRD.md` (v1.1) dan `docs/ui-reference.jpg`.

---

## 1. Roadmap & Status Fase

| Fase | Nama Fase | Status | Tanggal Selesai | Commit Git | Catatan Ringkas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Fase 1** | Migrasi Database Supabase & Seeder | **Selesai** | 2026-12-26 | `a9134dd` | 11 tabel PRD v1.1 + `sessions` UUID, seeder awal (2 akun, 2 cabang, `min_buffer_hours = 0`), panduan 3 private bucket |
| **Fase 2** | Autentikasi Penuh & RBAC | **Selesai** | 2026-12-26 | `9aed9dd`, `3d6eddb` | Login/logout email+password, blokir `is_active = false`, RBAC `admin` read-only 403 vs `super_admin` full access |
| **Fase 3** | Modul Pengaturan & Master Armada + Barcode Pertalite | **Selesai** | 2026-12-28 | `c57105a` *(gabung 3.5)* | Pengaturan (`min_buffer_hours`, Libur, Cabang, Sales, Staf, Audit Log UI), CRUD Armada, MiTag `*`, unggah & Signed URL Barcode Pertalite |
| **Fase 3.5** | Migrasi UI Shell & Design System Warm Editorial + Dasbor | **Selesai** | 2026-12-28 | `c57105a` *(gabung 3)* | Palet `#FBFBF8`/`#2F5E48`, font Serif+Sans, Sidebar penuh tanpa topbar + `⌘+K`, halaman Dasbor (`/`), penyelarasan Armada/Pengaturan/Login |
| **Fase 4** | Modul Penyewa, Dokumen Identitas & Audit Log | **Belum Dimulai** | — | — | CRUD Penyewa (Reguler/RTR), unggah foto identitas ke `customer-identities`, Signed URL + pencatatan otomatis `identity_access_logs` |
| **Fase 5** | Engine Booking, Catatan Merah (Servis) & Validasi Anti-Bentrok | **Belum Dimulai** | — | — | CRUD Booking & Servis, validasi overlap + `min_buffer_hours`, kunci pasca-`Serah` (tidak bisa batal/hapus), generator teks WhatsApp |
| **Fase 6** | Modul Timeline (Gantt 24 Jam) & Cari Kosong | **Belum Dimulai** | — | — | Timeline proporsional 24 jam (WIB `00:00`), warna status PRD, filter cabang/pencarian, dan pencarian unit kosong rentang tanggal/jam |
| **Fase 7** | Modul Hari Ini (Kanban) & Serah-Terima + Kompresi Foto | **Belum Dimulai** | — | — | Kanban `Wajib Keluar` / `Sedang Jalan` / `Wajib Kembali`, form `Serah`, form `Terima` (hanya catatan + multi-foto), kompresi foto ke `handover-photos` |
| **Fase 8** | Final QA, Keamanan & Edge Cases | **Belum Dimulai** | — | — | Audit RBAC menyeluruh, edge cases timezone WIB/buffer/concurrent booking, verifikasi produksi & dokumen serah terima |

---

## 2. Catatan Teknis & Guardrails Penting (Untuk Fase 4–8)

- **Eksekusi Test terhadap Supabase Pooler:** Selalu jalankan `cargo test -- --test-threads=1` untuk menghindari error transien `timed out waiting for a database connection` akibat limit koneksi paralel Supabase PostgreSQL pooler.
- **Lingkungan Build Windows:** `cargo test` membutuhkan linker MSVC (`link.exe`) sehingga pada agen mungkin perlu izin eksekusi di luar sandbox saat linking; cek static (`cargo fmt`, `cargo clippy`, `npm run ...`) tetap jalan normal.
- **Scope Guardrails v1.1 (JANGAN dilanggar):**
  - Tanda bintang merah (`*`) di samping plat nomor **wajib** dipetakan ke `vehicles.has_mitag` (MiTag iPhone tracker). **JANGAN** tampilkan badge `Doc` / `No Doc` pada mobil.
  - **Kunci pasca-`Serah`:** Booking dengan status `ongoing` atau `completed` **tidak boleh** dibatalkan atau dihapus (wajib ditegakkan di Policy/Validasi backend dan disembunyikan/dinonaktifkan di UI).
  - **Form `Terima` (Pengembalian):** **HANYA** boleh berisi catatan kondisi mobil dan unggah multi-foto (tanpa input KM/odometer, level BBM, atau checkbox verifikasi pembayaran; kolom DB sengaja dibuat `nullable`).
  - **Tanpa fitur out-of-scope:** Tidak ada kalkulasi harga/invoice otomatis, payment gateway, klausul denda pembatalan WhatsApp, registrasi publik, maupun tombol simulasi/demo (`Uji 3 Skenario`, `Ganti Role`, `Reset Data Demo`).
- **Timezone:** Semua timestamp disimpan dalam UTC (`TIMESTAMPTZ`) di PostgreSQL; seluruh tampilan, filter tanggal, dan batas hari `00:00` dihitung dalam `Asia/Jakarta` (WIB).
- **Supabase Private Storage:** 3 bucket wajib private (`vehicle-barcodes`, `handover-photos`, `customer-identities`) dengan konfigurasi `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` di `.env` (`src/services/supabase_storage.rs`).
- **Design System (`docs/ui-reference.jpg` + skill `unslop`):** Pertahankan gaya *Warm Editorial Admin* — kanvas `#FBFBF8`, kartu putih `#FFFFFF` border `#E8E6DF` `rounded-2xl`, aksen forest green `#2F5E48`, heading Serif (`Newsreader`), body Sans (`Plus Jakarta Sans`) + `tabular-nums`, tanpa dark-mode gimmick atau neon glow.

---

## 3. Log Pengerjaan per Fase (Backfill Fase 1–3.5)

### Fase 1 — Migrasi Database Supabase & Seeder
- **Tanggal:** 2026-12-26 (Commit: `a9134dd` — `feat: selesai fase 1 migrasi database dan seeder`)
- **Hasil Build & Test:**
  - `cargo clippy --all-targets`: Lulus (0 warning)
  - `cargo test --test database_schema -- --test-threads=1`: Lulus (4/4 test lulus setelah konfigurasi `.env` Supabase PostgreSQL oleh user)
  - `npm run types:check` / `npm run check` / `npm run build`: *Tidak berlaku pada Fase 1 (backend & database saja; perlu cek manual bila ingin diverifikasi ulang di commit awal)*
- **Ringkasan Perubahan:**
  - Konfigurasi koneksi PostgreSQL Supabase (pooler & direct URL) serta konfigurasi layanan Supabase Storage di `.env.example`, `src/config/database.rs`, dan `src/config/services.rs`.
  - Pembuatan seluruh migrasi SQL PostgreSQL sesuai PRD v1.1: `users`, `sessions` (UUID), `cache`, `jobs`, `branches`, `sales_reps`, `vehicles` (dengan `has_mitag`, tanpa kolom `Doc`/`No Doc`), `customers`, `customer_documents`, `bookings` (dengan composite index `(vehicle_id, status, start_at, end_at)`), `vehicle_handovers` (dengan unique constraint `(booking_id, handover_type)` serta `odometer_km`, `fuel_level`, `payment_verified` nullable), `holidays`, `app_settings`, dan `identity_access_logs`.
  - Pembuatan model awal (`User`, `Branch`, `AppSetting`) dan seeder idempoten awal (1 Super Admin `superadmin@ravcarrental.id`, 1 Admin `admin@ravcarrental.id`, cabang `Utama` & `Duren Sawit`, `min_buffer_hours = 0`).
  - Dokumentasi konfigurasi 3 private bucket Supabase Storage di `docs/supabase-storage.md` dan feature test skema di `tests/database_schema.rs`.
- **Daftar File Utama (`a9134dd`):**
  - `[BARU]` `.env.example`, `src/config/database.rs`, `src/config/services.rs`, `src/config/mod.rs`
  - `[BARU]` `database/migrations/0001_01_01_000000_create_users_table.rs`, `database/migrations/0001_01_01_000001_create_sessions_table.rs`, `database/migrations/0001_01_01_000002_create_cache_table.rs`, `database/migrations/0001_01_01_000003_create_jobs_table.rs`
  - `[BARU]` `database/migrations/2026_12_25_000001_create_branches_table.rs` s.d. `database/migrations/2026_12_25_000010_create_identity_access_logs_table.rs`
  - `[BARU]` `database/seeders/mod.rs`
  - `[BARU]` `src/models/user.rs`, `src/models/branch.rs`, `src/models/app_setting.rs`, `src/models/mod.rs`
  - `[BARU]` `docs/supabase-storage.md`, `tests/database_schema.rs`
- **Catatan / Keputusan Arsitektur:**
  - Kolom `sessions.user_id` menggunakan tipe UUID agar selaras dengan PK `users.id`.
  - Tidak ada fitur `Reset Data Demo`.

---

### Fase 2 — Autentikasi Penuh & RBAC
- **Tanggal:** 2026-12-26 (Commit: `9aed9dd`, `3d6eddb` — `feat : Fase 2 Autentikasi RBAC`)
- **Hasil Build & Test:**
  - `cargo clippy --all-targets`: Lulus (0 warning)
  - `cargo test --test auth_and_rbac -- --test-threads=1`: Lulus (6/6 test lulus)
  - `npm run types:check` / `npm run check` / `npm run build`: Lulus *(rincian durasi build tidak terekam di commit Git — perlu cek manual jika dibutuhkan)*
- **Ringkasan Perubahan:**
  - Sistem login penuh (email + password) & logout menggunakan tabel `users` dengan rate-limit 5 percobaan/menit, pemblokiran akun `is_active = false`, tanpa registrasi publik, dan proteksi riwayat halaman (`encrypt_history`).
  - Implementasi middleware RBAC (`ensure_active_user`, `require_super_admin`, `enforce_read_only_for_admin`) dan `AccessPolicy`: role `admin` hanya diizinkan GET pada modul operasional, Barcode Pertalite, dan teks WhatsApp, serta wajib menerima HTTP 403 untuk semua mutasi maupun akses ke modul `Penyewa` & `Pengaturan`.
  - Pembuatan action KPI live WIB (`src/actions/dashboard.rs`), shared props Inertia (`HandleInertiaRequests`), sub-resource handler (`vehicle_barcodes.rs`, `booking_whatsapp.rs`, `audit_logs.rs`), layout global awal (`AppLayout.tsx`), halaman `Login`, dan halaman placeholder modul.
  - Penghapusan halaman starter `Welcome`.
- **Daftar File (`9aed9dd`, `3d6eddb`):**
  - `[BARU]` `src/actions/mod.rs`, `src/actions/dashboard.rs`
  - `[BARU]` `src/http/middleware/rbac.rs`
  - `[BARU]` `src/http/handlers/auth.rs`, `src/http/handlers/timeline.rs`, `src/http/handlers/availability.rs`, `src/http/handlers/today.rs`, `src/http/handlers/vehicles.rs`, `src/http/handlers/vehicle_barcodes.rs`, `src/http/handlers/customers.rs`, `src/http/handlers/bookings.rs`, `src/http/handlers/booking_whatsapp.rs`, `src/http/handlers/settings.rs`, `src/http/handlers/audit_logs.rs`
  - `[BARU]` `resources/js/layouts/AppLayout.tsx`, `resources/js/components/Icons.tsx`, `resources/js/types/app.ts`
  - `[BARU]` `resources/js/pages/Auth/Login.tsx`, `resources/js/pages/Timeline/Index.tsx`, `resources/js/pages/Availability/Index.tsx`, `resources/js/pages/Today/Index.tsx`, `resources/js/pages/Vehicles/Index.tsx`, `resources/js/pages/Customers/Index.tsx`, `resources/js/pages/Settings/Index.tsx`
  - `[BARU]` `tests/auth_and_rbac.rs`
  - `[UBAH]` `src/app.rs`, `src/lib.rs`, `src/models/mod.rs`, `src/models/user.rs`, `src/http/handlers/mod.rs`, `src/http/middleware/mod.rs`, `src/http/middleware/handle_inertia_requests.rs`, `src/routes/web.rs`, `resources/css/app.css`, `resources/js/app.tsx`, `resources/js/pages/Error.tsx`, `resources/views/app.html`, `.gitignore`
  - `[HAPUS]` `src/http/handlers/welcome.rs`, `tests/welcome.rs`, `resources/js/pages/Welcome.tsx`, `resources/js/welcome/artwork.tsx`
- **Catatan / Keputusan Arsitektur:**
  - Duplikasi route `/` dan `/timeline` yang sempat memicu error pada `Redirect::intended` diselesaikan (awalnya via redirect, lalu dipisahkan bersih pada Fase 3.5).

---

### Fase 3 — Modul Pengaturan & Master Armada + Barcode Pertalite
- **Tanggal:** 2026-12-27 s.d. 2026-12-28 (Commit: `c57105a` — *tergabung dengan Fase 3.5 dalam satu commit `feat : Fase 3.5 Redesign`; pemisahan file Fase 3 vs 3.5 di bawah ini direkonstruksi dari struktur fitur — perlu cek manual bila butuh diff terpisah*)
- **Hasil Build & Test:**
  - `cargo clippy --all-targets`: Lulus (0 warning)
  - `cargo test --test settings -- --test-threads=1`: Lulus (5/5 test lulus)
  - `cargo test --test vehicles -- --test-threads=1`: Lulus (2/2 test lulus)
  - `npm run types:check` / `npm run check` / `npm run build`: Lulus
- **Ringkasan Perubahan:**
  - Integrasi Supabase Storage client (`src/services/supabase_storage.rs`) untuk unggah objek ke Private Bucket dan pembuatan Signed URL (termasuk kompatibilitas deserialisasi key `"signedURL"`).
  - Model baru: `Holiday`, `SalesRep`, dan `Vehicle`.
  - Modul Pengaturan (khusus `super_admin`): pengaturan `min_buffer_hours`, teks `Info Pembayaran & Teks WhatsApp`, CRUD `Hari Libur Nasional`, CRUD `Cabang`, CRUD `Sales`, pengelolaan `Akun Staf` (tambah akun `admin`/`super_admin` + toggle aktif/nonaktif), serta tabel read-only `Log Akses Foto Identitas`.
  - Modul Armada: pengelompokan unit per cabang, pencarian (plat, merek, tipe, transmisi), indikator `*` merah untuk `has_mitag = true` (tanpa badge `Doc`/`No Doc`), CRUD mobil (khusus `super_admin`) termasuk unggah `Barcode Pertalite` ke bucket `vehicle-barcodes`, dan modal lihat/unduh `Barcode Pertalite` via Signed URL untuk `admin` dan `super_admin`.
- **Daftar File (bagian Fase 3 dalam commit `c57105a`):**
  - `[BARU]` `src/services/mod.rs`, `src/services/supabase_storage.rs`
  - `[BARU]` `src/models/holiday.rs`, `src/models/sales_rep.rs`, `src/models/vehicle.rs`
  - `[BARU]` `src/http/handlers/holidays.rs`, `src/http/handlers/branches.rs`, `src/http/handlers/sales_reps.rs`, `src/http/handlers/staff_users.rs`
  - `[BARU]` `resources/js/components/VehicleFormModal.tsx`, `resources/js/components/BarcodeModal.tsx`
  - `[BARU]` `tests/settings.rs`, `tests/vehicles.rs`
  - `[UBAH]` `src/lib.rs`, `src/models/mod.rs`, `src/http/handlers/mod.rs`, `src/http/handlers/settings.rs`, `src/http/handlers/vehicles.rs`, `src/http/handlers/vehicle_barcodes.rs`, `src/routes/web.rs`, `resources/js/pages/Settings/Index.tsx`, `resources/js/pages/Vehicles/Index.tsx`
- **Catatan / Keputusan Arsitektur:**
  - `SignedUrlResponse` menggunakan `#[serde(rename = "signedURL", alias = "signedUrl", alias = "signed_url")]` sesuai format respons Supabase Storage API.
  - Verifikasi unggah & Signed URL riil ke bucket `vehicle-barcodes` memerlukan `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` aktif di `.env` (perlu cek manual jika env belum diisi).

---

### Fase 3.5 — Migrasi UI Shell & Design System Warm Editorial + Dasbor
- **Tanggal:** 2026-12-28 (Commit: `c57105a` — `feat : Fase 3.5 Redesign`)
- **Hasil Build & Test:**
  - `cargo fmt` & `cargo clippy --all-targets`: Lulus (0 warning)
  - `npm run types:check`: Lulus (0 error)
  - `npm run check`: Lulus (0 error, 0 warning)
  - `npm run build`: Lulus (3.53s)
  - `cargo test --test api -- --test-threads=1`: Lulus (1/1)
  - `cargo test --test auth_and_rbac -- --test-threads=1`: Lulus (6/6)
  - *Catatan:* `tests/database_schema.rs`, `tests/settings.rs`, dan `tests/vehicles.rs` tidak dijalankan ulang pada putaran akhir Fase 3.5 karena skema & RBAC tidak diubah — **perlu cek manual** menjalankan full suite `cargo test -- --test-threads=1` sebelum/saat masuk Fase 4.
- **Ringkasan Perubahan:**
  - Penerapan Design System *Warm Editorial Admin* mengacu pada `docs/ui-reference.jpg`: kanvas `#FBFBF8`, kartu putih border `#E8E6DF`, aksen forest green `#2F5E48`, serta pairing font `Newsreader` (Serif heading/brand) + `Plus Jakarta Sans` (`tabular-nums`) + `JetBrains Mono`.
  - Refactor `AppLayout.tsx` menjadi *Full-Height Seamless Left Sidebar* tanpa topbar global, dilengkapi kotak `Cari... (⌘+K)` (quick jump), navigasi terkelompok (`Dasbor`, `Operasional`, `Armada`, serta khusus `super_admin`: `Penyewa` & `Sistem`), badge angka lembut (`sidebar_counts`), dan footer profil + menu `Keluar`.
  - Pembuatan halaman `Dasbor` (`/`) sebagai beranda utama pasca-login (`src/http/handlers/dashboard.rs`, `resources/js/pages/Dashboard/Index.tsx`), dengan 5 KPI Stat Cards ber-sparkline halus (`KpiCard.tsx`) dan ringkasan status armada hari ini; pemisahan `/timeline` sebagai route tersendiri.
  - Penyelarasan halaman `Armada` (*Floating Pill Filter Bar* per cabang + *Data Table Card* dengan `Group by` & inline search), `Pengaturan`, `Login`, `Error`, serta halaman placeholder ke komponen bersama (`PageHeader.tsx`, `StatusPill.tsx`).
- **Daftar File (bagian Fase 3.5 dalam commit `c57105a`):**
  - `[BARU]` `docs/ui-reference.jpg`, `src/http/handlers/dashboard.rs`, `resources/js/pages/Dashboard/Index.tsx`, `resources/js/components/KpiCard.tsx`, `resources/js/components/PageHeader.tsx`, `resources/js/components/StatusPill.tsx`
  - `[UBAH]` `AGENTS.md`, `resources/views/app.html`, `resources/css/app.css`, `resources/js/app.tsx`, `resources/js/components/Icons.tsx`, `resources/js/layouts/AppLayout.tsx`, `resources/js/types/app.ts`, `resources/js/pages/Auth/Login.tsx`, `resources/js/pages/Error.tsx`, `resources/js/pages/Vehicles/Index.tsx`, `resources/js/pages/Settings/Index.tsx`, `resources/js/pages/Timeline/Index.tsx`, `resources/js/pages/Availability/Index.tsx`, `resources/js/pages/Today/Index.tsx`, `resources/js/pages/Customers/Index.tsx`, `src/actions/dashboard.rs`, `src/http/handlers/auth.rs`, `src/http/handlers/mod.rs`, `src/http/handlers/timeline.rs`, `src/http/middleware/handle_inertia_requests.rs`, `src/routes/web.rs`, `tests/auth_and_rbac.rs`
- **Catatan / Keputusan Arsitektur:**
  - `sidebar_counts` dikirim melalui `HandleInertiaRequests` dengan penyaringan RBAC (jumlah `customers` tidak diekspos untuk role `admin`).
  - Catatan working tree saat pembuatan `TIMELINE.md`: terdapat perubahan lokal belum di-commit pada `AGENTS.md` dan `resources/js/pages/Dashboard/Index.tsx`.

---

## 4. Template Log Fase Berikutnya (Fase 4–8)

### Fase 4 — Modul Penyewa, Dokumen Identitas & Audit Log
- **Status:** Belum Dimulai
- **Tanggal:** —
- **Commit Git:** —
- **Hasil Build & Test:**
  - `cargo clippy --all-targets`: —
  - `cargo test -- --test-threads=1`: —
  - `npm run types:check`: —
  - `npm run check`: —
  - `npm run build`: —
- **Ringkasan Perubahan:**
  - *(Diisi setelah Fase 4 selesai)*
- **Daftar File:**
  - `[BARU]` —
  - `[UBAH]` —
  - `[HAPUS]` —
- **Catatan / Keputusan Arsitektur & Cek Manual:**
  - —

---

### Fase 5 — Engine Booking, Catatan Merah (Servis) & Validasi Anti-Bentrok
- **Status:** Belum Dimulai
- **Tanggal:** —
- **Commit Git:** —
- **Hasil Build & Test:**
  - `cargo clippy --all-targets`: —
  - `cargo test -- --test-threads=1`: —
  - `npm run types:check`: —
  - `npm run check`: —
  - `npm run build`: —
- **Ringkasan Perubahan:**
  - *(Diisi setelah Fase 5 selesai)*
- **Daftar File:**
  - `[BARU]` —
  - `[UBAH]` —
  - `[HAPUS]` —
- **Catatan / Keputusan Arsitektur & Cek Manual:**
  - —

---

### Fase 6 — Modul Timeline (Gantt 24 Jam) & Cari Kosong
- **Status:** Belum Dimulai
- **Tanggal:** —
- **Commit Git:** —
- **Hasil Build & Test:**
  - `cargo clippy --all-targets`: —
  - `cargo test -- --test-threads=1`: —
  - `npm run types:check`: —
  - `npm run check`: —
  - `npm run build`: —
- **Ringkasan Perubahan:**
  - *(Diisi setelah Fase 6 selesai)*
- **Daftar File:**
  - `[BARU]` —
  - `[UBAH]` —
  - `[HAPUS]` —
- **Catatan / Keputusan Arsitektur & Cek Manual:**
  - —

---

### Fase 7 — Modul Hari Ini (Kanban) & Serah-Terima + Kompresi Foto
- **Status:** Belum Dimulai
- **Tanggal:** —
- **Commit Git:** —
- **Hasil Build & Test:**
  - `cargo clippy --all-targets`: —
  - `cargo test -- --test-threads=1`: —
  - `npm run types:check`: —
  - `npm run check`: —
  - `npm run build`: —
- **Ringkasan Perubahan:**
  - *(Diisi setelah Fase 7 selesai)*
- **Daftar File:**
  - `[BARU]` —
  - `[UBAH]` —
  - `[HAPUS]` —
- **Catatan / Keputusan Arsitektur & Cek Manual:**
  - —

---

### Fase 8 — Final QA, Keamanan & Edge Cases
- **Status:** Belum Dimulai
- **Tanggal:** —
- **Commit Git:** —
- **Hasil Build & Test:**
  - `cargo clippy --all-targets`: —
  - `cargo test -- --test-threads=1`: —
  - `npm run types:check`: —
  - `npm run check`: —
  - `npm run build`: —
- **Ringkasan Perubahan:**
  - *(Diisi setelah Fase 8 selesai)*
- **Daftar File:**
  - `[BARU]` —
  - `[UBAH]` —
  - `[HAPUS]` —
- **Catatan / Keputusan Arsitektur & Cek Manual:**
  - —
