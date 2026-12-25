# Product Requirements Document (PRD): RAV Car Rental

**Nama Proyek:** Sistem Manajemen Armada & Penjadwalan Rental Mobil (RAV Car Rental)  
**Versi Dokumen:** 1.1 (Production-Ready Spec)  
**Tanggal:** 25 Desember 2026  
**Tech Stack:** Laravel Rust (Backend & Frontend) • Supabase (PostgreSQL Database & Private Storage)  
**Target Zona Waktu:** WIB (`Asia/Jakarta`, UTC+7)

---

## 1. Ringkasan Eksekutif & Cakupan Produk

**RAV Car Rental** adalah aplikasi web internal berbasis presisi waktu 24 jam (*Proporsional 24 Jam*) untuk mengelola ketersediaan armada, penjadwalan sewa reguler maupun *Rent To Rent* (RTR), jadwal servis kendaraan, serta proses serah-terima unit secara *real-time* di seluruh cabang. Sistem ini dirancang untuk menghilangkan risiko bentrok jadwal (*double booking*), mempercepat pengecekan unit kosong lintas jam, serta menjaga keamanan dokumen identitas penyewa melalui kontrol akses berbasis peran (RBAC) dan audit log.

### 1.1 Cakupan Pengembangan (In-Scope v1)
* **Autentikasi Penuh:** Login staf berbasis email dan kata sandi (tanpa pendaftaran publik) dengan pemisahan ketat dua peran: **Admin** dan **Super Admin**.
* **Dashboard & Operasional:** 5 KPI Card *real-time*, Kalender Timeline proporsional 24 jam, Pencarian Ketersediaan Presisi (*Cari Kosong*), dan Papan Operasional Harian (*Hari Ini*).
* **Manajemen Jadwal & Anti-Bentrok:** Booking Sewa Reguler & RTR, penjadwalan servis (*Catatan Merah*) yang memblokir ketersediaan unit, serta validasi *hard-block* anti-bentrok dengan dukungan jeda minimal antar sewa (*buffer time*).
* **Alur Serah-Terima Kendaraan:** Pencatatan *Serah* (cek pelunasan, KM, posisi bensin, catatan kondisi, multi-foto) dan *Terima* (catatan kondisi & multi-foto) dengan kompresi otomatis dari kamera HP.
* **Master Data & Pengaturan:** Manajemen Armada (termasuk penanda tracker **MiTag** dan **Barcode Pertalite**), data Penyewa Reguler & Rekanan RTR beserta dokumen identitas (dengan Audit Log akses foto), serta Pengaturan sistem (Cabang, Sales, Hari Libur Nasional, Info Pembayaran WhatsApp, dan Manajemen Akun Staf).

### 1.2 Di Luar Cakupan (Out-of-Scope v1)
* **Kalkulasi Tarif, Invoice, & Payment Gateway:** Aplikasi tidak menghitung harga sewa, denda, DP, atau membuat faktur otomatis. Rincian biaya dicatat secara manual pada kolom *Catatan Tambahan* internal, sedangkan informasi rekening disalin melalui fitur *Salin untuk WhatsApp*.
* **Portal Publik / Pemesanan Mandiri:** Tidak ada halaman registrasi umum maupun pemesanan mandiri oleh pelanggan.
* **Elemen Simulasi & Artefak Prototype:** Seluruh kontrol demo pada prototype (`Uji 3 Skenario`, preset `Uji: 24 Des...`, dropdown `Ganti: Super Admin`, tombol `Reset Data Demo`) serta badge `Doc` / `No Doc` pada daftar armada **dihapus sepenuhnya** pada versi produksi.
* **Redaksi Poin Biaya Batal/Ubah di Template WhatsApp:** Poin khusus biaya pembatalan/perubahan jadwal (`H-6..H-4`, `H-2..H-1`, `"tambahan 100.000/hari"`) di-skip sementara hingga ada ketentuan final dari klien.

---

## 2. Autentikasi, Peran Pengguna & Matriks Hak Akses (RBAC)

Sistem menerapkan autentikasi berbasis sesi/token penuh menggunakan akun yang dibuat dan dikelola langsung oleh **Super Admin** melalui menu *Pengaturan*. Akun yang dinonaktifkan otomatis tidak dapat masuk ke sistem.

| Modul / Fitur | Admin (Pantau / View-Only) | Super Admin (Akses Penuh) |
| :--- | :--- | :--- |
| **Autentikasi (Login & Keluar)** | Login dengan akun staf aktif | Login & kelola (tambah/nonaktifkan) akun staf |
| **5 KPI Cards (Header)** | Lihat | Lihat |
| **Tab Timeline** | Lihat, filter cabang, cari, & cek ketersediaan | Lihat, filter, `+ Tambah Jadwal`, `+ Catatan Merah`, edit/hapus |
| **Tab Cari Kosong** | Cek ketersediaan & `Lihat Kalender` | Cek ketersediaan, `Lihat Kalender`, & `+ Booking Baru` |
| **Tab Hari Ini (Kanban)** | Pantau status 4 kolom & lihat detail jadwal | Pantau status, ubah jadwal, eksekusi `Serah` & `Terima` |
| **Tab Armada** | Lihat daftar mobil, indikator MiTag (`*`), & status | Tambah mobil, edit, hapus, & unggah/ganti Barcode Pertalite |
| **Akses `Barcode Pertalite`** | Lihat / unduh gambar barcode | Lihat, unduh, unggah, ganti, & hapus gambar barcode |
| **Tombol `Salin untuk WhatsApp`** | Diizinkan menyalin ringkasan booking & info bayar | Diizinkan menyalin ringkasan booking & info bayar |
| **Tab Penyewa (Data & Foto KTP/SIM/ID)** | **Disembunyikan & diblokir (`403 Forbidden`)** | Akses penuh CRUD + lihat dokumen (tercatat di Audit Log) |
| **Tab Pengaturan** | **Disembunyikan & diblokir (`403 Forbidden`)** | Akses penuh (Jeda sewa, Libur, Cabang, Sales, WA, Akun, Log) |
| **Foto Kondisi Serah-Terima** | Hanya lihat foto yang sudah diunggah | Unggah, lihat, ganti, & hapus foto kondisi |

> **Aturan Penegakan Keamanan:** Pembatasan peran wajib ditegakkan di dua lapis—menyembunyikan tab dan tombol aksi pada UI sekaligus memblokir seluruh endpoint mutasi (`POST`, `PUT`, `PATCH`, `DELETE`) dan endpoint sensitif (`/customers`, `/settings`, `/audit-logs`) melalui *Middleware* dan *Policy* di backend Laravel Rust.

---

## 3. Spesifikasi Fungsional per Modul

### 3.1 Header Global & 5 KPI Summary Cards
Ditampilkan persisten di bagian atas seluruh halaman aplikasi agar pengguna selalu memantau kondisi operasional hari berjalan:
1. **Total Armada:** Jumlah seluruh unit aktif beserta ringkasan cabang.
2. **Sedang Sewa (Tanggal Hari Ini):** Jumlah unit yang sedang berjalan pada kategori **Sewa Reguler** (indikator biru).
3. **RTR (Tanggal Hari Ini):** Jumlah unit yang sedang berjalan pada kategori **Rent To Rent** (indikator hijau).
4. **Kosong Hari Ini:** Jumlah unit yang tidak memiliki jadwal aktif maupun servis hari ini dan siap disewakan.
5. **Bentrok Jadwal:** Penghitung konflik jadwal aktif secara *real-time* (`0 Bentrok • Aman` berwarna hijau, berubah merah jika terdeteksi tumpang tindih).

### 3.2 Modul Timeline (Gantt Chart Proporsional 24 Jam)
* **Grid Kalender Proporsional:** Setiap kolom hari merepresentasikan 24 jam secara proporsional sehingga satu mobil dapat menampilkan beberapa transaksi berbeda jam dalam hari yang sama (misalnya selesai pukul `08.00` dan mulai sewa berikutnya pukul `14.00`).
* **Penanda Visual & Warna Status:**
  * **Hitam / Abu Gelap (`Lewat`):** Jadwal sebelum tanggal hari ini pukul `00.00`.
  * **Putih (`Kosong`):** Slot waktu tersedia.
  * **Biru (`Sewa Reguler`):** Transaksi penyewa reguler.
  * **Hijau (`Rent To Rent / RTR`):** Transaksi rekanan RTR.
  * **Merah (`Catatan Khusus / Servis`):** Jadwal perawatan/servis yang memblokir ketersediaan mobil, serta badge **Tag Merah Pendek** (contoh: `15rb`, `20rb`, `bubut`) pada timeline.
  * **Penanda Hari:** Kolom hari ini disorot hijau (`HARI INI`), sedangkan akhir pekan (Sabtu/Minggu) dan **Hari Libur Nasional** diberi header tanggal berwarna merah.
* **Kontrol & Filter:** Pencarian berdasarkan plat nomor, merek, tipe, atau nama penyewa; dropdown filter **Cabang**; dropdown **Jeda Minimal**; checkbox `Tampilkan dibatalkan`; tombol cepat `Ke Hari Ini`; filter rentang cepat (`Tgl Mulai`, `Jam Mulai`, `Tgl Selesai`, `Jam Selesai`, tombol `+24 jam`, `Saring Kosong`).
* **Interaksi Baris Armada:** Dikelompokkan berdasarkan cabang (contoh: `Utama (13 Armada)`), menampilkan merek/tipe, nomor plat (dengan tanda bintang merah `*` jika unit dilengkapi tracker **MiTag**, klik untuk membuka modal **Barcode Pertalite**), serta ikon barcode cepat.

### 3.3 Modul Cari Kosong (Ketersediaan Presisi)
* **Form Pencarian:** Filter berdasarkan `Cabang`, `Tgl Mulai`, `Jam Mulai`, `Tgl Selesai`, `Jam Selesai`, pintasan `+24 jam`, dan pencarian teks (`merek / tipe / plat`).
* **Aturan Ketersediaan:** Sistem menghitung ketersediaan secara presisi hingga menit dengan menambahkan **Jeda Minimal Antar Sewa** dari Pengaturan; transaksi berstatus `Dibatalkan` diabaikan dan tidak memblokir unit.
* **Hasil Pencarian (2 Seksi Kartu):**
  * **Mobil Tersedia:** Menampilkan ilustrasi warna mobil, cabang, badge `TERSEDIA`, plat nomor (beserta `*` merah jika memiliki MiTag), spesifikasi (`Merek Tipe • Transmisi • Warna`), konfirmasi rentang kosong, tombol `Lihat Kalender`, `Barcode Pertalite`, serta tombol `+ Booking Baru` (khusus Super Admin, otomatis mengisi data mobil & rentang waktu terpilih).
  * **Sedang Terpakai / Masa Jeda:** Menampilkan badge `DISEWA` (biru), `RTR` (hijau), atau `SERVIS` (merah), nama penyewa/keterangan aktif, rentang waktu pemakaian, serta estimasi presisi **`Siap mulai: [Tanggal Jam]`** (waktu selesai + jeda minimal).

### 3.4 Modul Hari Ini (Papan Operasional Harian)
* **Navigasi:** Pemilih tanggal harian (`←`, label tanggal + badge `HARI INI`, `→`) dan filter `Cabang`.
* **Papan Kanban 4 Kolom:**
  1. **Serah Terima / Keluar:** Jadwal yang memiliki jam mulai pada tanggal terpilih (menampilkan status `Dibooking` atau `Sedang disewa`, nama penyewa, dan jam `Keluar`).
  2. **Sedang Disewa:** Unit yang sedang aktif keluar dan melintasi tanggal terpilih (menampilkan estimasi selesai `s/d ...`).
  3. **Wajib Kembali:** Jadwal yang memiliki jam selesai pada tanggal terpilih (menampilkan jam `Kembali`).
  4. **Kosong / Ready:** Unit yang sepenuhnya tersedia sepanjang hari terpilih (badge `Ready`).
* **Aksi Kartu:** Setiap kartu transaksi memiliki tombol `Buka Detail / Serah-Terima` dan `Barcode Pertalite`; kartu `Kosong / Ready` menampilkan `Barcode Pertalite`.

### 3.5 Manajemen Booking, Validasi Anti-Bentrok & Serah-Terima

#### A. Form Tambah / Ubah Jadwal (Khusus Super Admin)
Modal memiliki dua tab mode utama:
1. **Booking Sewa:**
   * `Pilih Mobil` (dikelompokkan/berlabel cabang).
   * `Jenis Sewa`: **Sewa Reguler (Biru)** atau **Rent To Rent / RTR (Hijau)**.
   * `Penyewa Terdaftar *`: *Autocomplete* berdasarkan nama atau No. HP, dilengkapi tautan cepat `+ Daftarkan Penyewa Baru` dan `+ Rekanan RTR`.
   * `Tanggal & Jam Mulai`, `Tanggal & Jam Selesai`, pintasan `+24 jam`, dan kalkulasi **Durasi otomatis** (contoh: `24 jam (1 hari)`).
   * `Area Pemakaian` (contoh: `Jabodetabek`), `Sales` (dropdown dari master Pengaturan), `Lokasi Pengambilan`, `Lokasi Pengembalian`.
   * `Tag Merah Pendek (Opsional)` (contoh: `15rb`, `20rb`, `bubut`) dan `Catatan Tambahan` (untuk mencatat rincian biaya sewa, DP, deposit, atau catatan internal secara manual).
2. **Catatan Merah (Tanpa Penyewa / Servis):**
   * Memilih mobil, rentang tanggal & jam servis, serta keterangan servis/perawatan.
   * **Perilaku Blokir:** Catatan Merah bersifat *hard-block* sama seperti booking aktif sehingga mobil tidak dapat disewa atau muncul di hasil *Mobil Tersedia* selama rentang waktu servis berlangsung.

#### B. Validasi Anti-Bentrok (*Hard-Block*)
* Setiap kali mobil atau rentang waktu diubah di form booking/servis, sistem memeriksa bentrokan terhadap booking aktif (non-dibatalkan) dan catatan merah lainnya beserta **Jeda Minimal**.
* Jika terjadi konflik, tombol `Simpan Jadwal` dinonaktifkan (*disabled*) dan tampil kotak peringatan merah berisi: **`Jadwal Ditolak! Mobil siap mulai pukul [Tgl Jam]`** disertai daftar rincian transaksi yang bentrok (durasi, nama penyewa, dan rentang waktunya).

#### C. Modal Detail Jadwal Sewa & Fitur Salin WhatsApp
* Menampilkan badge jenis sewa & status (`Dibooking`, `Sedang disewa`, `Selesai`, `Dibatalkan`), nama penyewa, No. HP, Unit & Plat, Cabang, Durasi presisi (hari, jam, dan total jam), Waktu Mulai & Selesai, Area Pemakaian, Sales, serta Catatan Tambahan bertanda `Internal`.
* **Aksi Utama:**
  * `Lihat Detail Penyewa` (khusus Super Admin).
  * `Salin untuk WhatsApp` (Admin & Super Admin): Menyalin format pesan ringkasan jadwal booking yang otomatis menyertakan teks **Info Pembayaran** dari menu Pengaturan (tanpa menyertakan *Catatan Tambahan Internal*).
  * `Barcode Pertalite` (Admin & Super Admin).
  * `Serah (Serahkan Mobil)` $\rightarrow$ berubah menjadi `Lihat / Update Serah` setelah tercatat.
  * `Terima (Aktif setelah Serah)` $\rightarrow$ dinonaktifkan sebelum proses Serah tersimpan, lalu aktif berwarna hijau setelah Serah tersimpan.
  * **Aturan Kunci Pasca-Serah:** Tombol `Batalkan`, `Hapus Jadwal`, dan `Ubah Jadwal` **hanya tersedia saat status masih `Dibooking`**. Setelah mobil diserahkan (status `Sedang disewa`), jadwal **tidak dapat dibatalkan maupun dihapus** (ditegakkan di UI dan backend).

#### D. Alur Serah & Terima Kendaraan (Khusus Super Admin)
* **Form Serah Kendaraan (Mobil Diserahkan):**
  * Kotak peringatan kuning **Pengingat Cek Pelunasan** disertai checkbox konfirmasi: *"Sudah dicek pelunasan & kelengkapan dokumen secara manual"*.
  * **Kilometer (KM) \*:** Input angka wajib (contoh: `24500`).
  * **Posisi Bensin:** Pilihan segmented `E`, `1/4`, `1/2`, `3/4`, `Full` dengan *progress bar* visual.
  * **Catatan Kondisi:** Textarea untuk mencatat baret, kondisi ban, kelengkapan STNK/tools, dll.
  * **Foto Kondisi:** Mendukung `Ambil dari Kamera HP` dan `Pilih Beberapa Foto` (multi-upload) dengan kompresi gambar otomatis di sisi klien sebelum dikirim ke server.
  * Menyimpan data melalui tombol `Simpan Serah & Set 'Sedang disewa'` akan mengubah status booking menjadi `Sedang disewa`, mengunci opsi pembatalan/hapus, mencatat timestamp serta nama staf yang memproses, menampilkan kartu ringkasan Serah di Detail Jadwal (`Serah: [Tgl Jam] • KM • Bensin • Jumlah foto • Oleh`), dan mengaktifkan tombol `Terima`.
* **Form Terima Kendaraan (Mobil Dikembalikan):**
  * Dirancang ringkas dan hanya berisi:
    1. **Catatan Kondisi Pengembalian** (textarea untuk mencatat kondisi unit saat kembali).
    2. **Unggah Foto Kondisi** (`Ambil dari Kamera HP` / `Pilih Beberapa Foto`, multi-upload dengan kompresi otomatis).
  * Menyimpan data akan mengubah status jadwal menjadi `Selesai` serta membebaskan unit pada jadwal berikutnya sesuai jeda minimal.

### 3.6 Modul Armada
* Pencarian berdasarkan plat nomor, merek, tipe, atau transmisi.
* Tabel dikelompokkan berdasarkan **Cabang** dengan kolom:
  * `Plat`: Menampilkan nomor plat disertai tanda bintang merah (`*`) jika unit memiliki **MiTag (tracker iPhone)** (dengan tooltip: *"Dilengkapi MiTag (Tracking iPhone)"*). **Tidak ada badge `Doc` / `No Doc`.**
  * `Merek & Tipe`, `Transmisi` (`CVT`, `IVT`, `AT`, `AT/EV`), `Warna` (dengan indikator titik warna visual), `Cabang`, `Status [Tanggal Hari Ini]`, dan `Aksi` (`Barcode`, `Edit`, `Hapus`).
* Tombol `+ Tambah Mobil` (khusus Super Admin) untuk mendaftarkan unit baru beserta toggle **Dilengkapi MiTag (Tracking iPhone)** dan unggahan file **Barcode Pertalite**.

### 3.7 Modul Penyewa (Khusus Super Admin)
* Filter tab kategori: `Semua`, `Penyewa Reguler`, dan `Rekanan RTR`.
* Pencarian berdasarkan nama, No. HP, email, atau catatan rekanan.
* Tombol aksi `+ Penyewa Reguler` dan `+ Rekanan RTR`.
* Tabel menampilkan `Nama`, `Kategori` (`Reguler` / `RTR`), `No. HP`, `Instansi / Catatan`, badge kelengkapan `Dokumen` (contoh: `3/3 dok` mencakup KTP, SIM A, dan ID Kerja/KTM), serta aksi `Detail`, `Edit`, `Hapus`.
* **Keamanan Foto Identitas:** Setiap kali Super Admin membuka pratinjau/tautan foto KTP, SIM A, atau ID Kerja/KTM, backend wajib menulis entri baru ke tabel **Log Akses Foto Identitas** secara otomatis.

### 3.8 Modul Pengaturan (Khusus Super Admin)
Terdiri dari enam blok konfigurasi terpusat:
1. **Aturan Jadwal & Jeda Antar Sewa:** Dropdown konfigurasi `Jeda Minimal Antar Sewa` (bawaan `0 jam`, opsi bertahap misal `0`, `1`, `2`, `3`, `4`, `6` jam) yang langsung diterapkan pada Timeline, Cari Kosong, dan validasi Form Booking.
2. **Hari Libur Nasional:** Input tanggal (`dd/mm/yyyy`) dan nama hari libur (`+ Tambah` & `Hapus`) untuk mewarnai merah header kolom pada Timeline secara otomatis di luar Sabtu/Minggu.
3. **Master Cabang & Sales:** Pengelolaan daftar cabang operasional (contoh: `Utama`, `Duren Sawit`) dan daftar staf Sales (contoh: `Rina (Sales)`) yang digunakan sebagai opsi dropdown pada filter, armada, dan form booking.
4. **Info Pembayaran & Teks WhatsApp:** Textarea konfigurasi teks rekening/instruksi pembayaran (contoh: `Transfer ke BCA 2198857888 a/n Raya Asta Vahana PT`) beserta tombol `Simpan Info Pembayaran` yang menjadi sumber otomatis fitur `Salin untuk WhatsApp`.
5. **Kelola Akun Staf:** Form pembuatan akun staf baru (Nama, Email, Password awal, Role: `Admin` / `Super Admin`) dan tabel daftar akun dengan tombol aktifkan/nonaktifkan akun (tanpa registrasi mandiri).
6. **Log Akses Foto Identitas:** Tabel audit baca-saja (*read-only*, tidak dapat dihapus) menampilkan kolom `Waktu`, `Pengguna` (staf yang membuka), `Penyewa`, dan `Dokumen` (KTP / SIM A / ID Kerja).

---

## 4. Arsitektur Teknis & Desain Database (Laravel Rust + Supabase)

### 4.1 Stack & Integrasi
* **Backend & Routing (Laravel Rust):** Menangani autentikasi sesi, validasi request bertipe ketat (*typed validation*), penegakan RBAC via Middleware/Policy, kalkulasi overlap jadwal, dan integrasi API Supabase.
* **Database (Supabase PostgreSQL):** Sumber kebenaran utama (*single source of truth*) menggunakan koneksi PostgreSQL (via connection pooler untuk transaksi web dan direct connection untuk migrasi skema).
* **Penyimpanan File (Supabase Storage):** Menggunakan **Private Buckets** untuk tiga kategori berkas:
  * `vehicle-barcodes` (Barcode Pertalite — diakses Admin & Super Admin via *Signed URL*).
  * `handover-photos` (Foto kondisi Serah & Terima — diunggah oleh Super Admin setelah kompresi klien ke WebP/JPEG $\le 800\text{ KB}$; dapat dilihat Admin & Super Admin via *Signed URL*).
  * `customer-identities` (KTP, SIM A, ID Kerja/KTM — **strictly Super Admin only** via *Short-lived Signed URL* berdurasi 60 detik; endpoint pembuat *Signed URL* di Laravel Rust wajib mencatat entri ke `identity_access_logs` sebelum mengembalikan URL).

### 4.2 Skema Tabel Database (Supabase PostgreSQL)

| Tabel | Kolom Kunci & Tipe Data | Keterangan & Relasi |
| :--- | :--- | :--- |
| `users` | `id (UUID PK)`, `name`, `email (UNIQUE)`, `password_hash`, `role (ENUM: admin, super_admin)`, `is_active (BOOL)`, `created_at` | Akun staf internal; tanpa pendaftaran publik. |
| `branches` | `id (UUID PK)`, `name (UNIQUE)`, `is_active (BOOL)`, `created_at` | Master cabang (contoh: Utama, Duren Sawit). |
| `sales_reps` | `id (UUID PK)`, `name`, `is_active (BOOL)`, `created_at` | Master pilihan Sales pada form booking. |
| `vehicles` | `id (UUID PK)`, `branch_id (FK)`, `plate_number (UNIQUE)`, `brand_model`, `transmission`, `color_name`, `color_hex`, `has_mitag (BOOL DEFAULT FALSE)`, `barcode_storage_path`, `notes`, `deleted_at` | Master armada; `has_mitag = true` menampilkan `*` merah di plat nomor. Soft-delete agar riwayat booking tetap utuh. |
| `customers` | `id (UUID PK)`, `category (ENUM: regular, rtr)`, `name`, `phone`, `email`, `organization_notes`, `created_at`, `deleted_at` | Data Penyewa Reguler & Rekanan RTR. |
| `customer_documents` | `id (UUID PK)`, `customer_id (FK)`, `doc_type (ENUM: ktp, sim_a, work_id)`, `storage_path`, `uploaded_by (FK)`, `created_at` | Maksimal 1 dokumen aktif per tipe per penyewa (menghitung status `3/3 dok`). |
| `bookings` | `id (UUID PK)`, `vehicle_id (FK)`, `customer_id (FK NULLABLE)`, `sales_rep_id (FK NULLABLE)`, `entry_type (ENUM: regular, rtr, maintenance)`, `status (ENUM: booked, ongoing, completed, cancelled)`, `start_at (TIMESTAMPTZ)`, `end_at (TIMESTAMPTZ)`, `usage_area`, `pickup_location`, `return_location`, `red_tag`, `internal_notes`, `created_by (FK)`, `created_at` | Menyimpan Sewa Reguler, RTR, maupun Catatan Merah (`entry_type = maintenance`, `customer_id = NULL`). Status `ongoing` tidak dapat diubah ke `cancelled` atau dihapus. |
| `vehicle_handovers` | `id (UUID PK)`, `booking_id (FK)`, `handover_type (ENUM: serah, terima)`, `payment_verified (BOOL NULLABLE)`, `odometer_km (INT NULLABLE)`, `fuel_level (ENUM: E, 1/4, 1/2, 3/4, Full NULLABLE)`, `condition_notes`, `photo_paths (JSONB)`, `handled_by (FK)`, `recorded_at (TIMESTAMPTZ)` | Unique constraint `(booking_id, handover_type)`. Untuk `serah`: `odometer_km` & `fuel_level` wajib; untuk `terima`: hanya menggunakan `condition_notes` & `photo_paths`. |
| `holidays` | `id (UUID PK)`, `holiday_date (DATE UNIQUE)`, `name`, `created_at` | Daftar hari libur nasional untuk Timeline. |
| `app_settings` | `key (VARCHAR PK)`, `value (TEXT)`, `updated_by (FK)`, `updated_at` | Menyimpan `min_buffer_hours` (default `0`) dan `whatsapp_payment_info`. |
| `identity_access_logs` | `id (UUID PK)`, `accessed_by (FK users)`, `customer_id (FK)`, `doc_type`, `accessed_at (TIMESTAMPTZ)` | Append-only audit log setiap pembukaan foto identitas. |

### 4.3 Logika Inti Validasi Anti-Bentrok (Buffer Time)
Dengan nilai jeda minimal $B$ jam (diambil dari `app_settings.min_buffer_hours`), sebuah jadwal baru $[S_{\text{new}}, E_{\text{new}}]$ dinyatakan **bentrok** dengan jadwal aktif yang sudah ada $[S_{\text{exist}}, E_{\text{exist}}]$ (berstatus `booked` atau `ongoing`, baik sewa maupun `maintenance`) pada `vehicle_id` yang sama apabila memenuhi:

$$
S_{\text{new}} < (E_{\text{exist}} + B\text{ jam}) \quad \text{DAN} \quad (E_{\text{new}} + B\text{ jam}) > S_{\text{exist}}
$$

* **Atomic Protection:** Pemeriksaan konflik dilakukan di dalam transaksi database dengan penguncian baris kendaraan (`SELECT ... FOR UPDATE` pada baris `vehicles` terkait) agar dua Super Admin yang menekan *Simpan Jadwal* secara bersamaan tidak menghasilkan *race condition* atau *double booking*.
* **Perhitungan `Siap mulai`:** Waktu siap kendaraan setelah jadwal bentrok adalah $\max(E_{\text{exist}}) + B\text{ jam}$.

---

## 5. Kebutuhan Non-Fungsional (NFR)

* **Responsivitas & Mobile-First untuk Serah-Terima:** Modal `Serah` / `Terima` dan papan `Hari Ini` wajib optimal di layar ponsel karena staf lapangan akan mengambil foto kondisi kendaraan langsung dari kamera HP (`accept="image/*" capture="environment"`).
* **Kompresi Gambar Sisi Klien:** Foto kondisi kendaraan yang diambil dari kamera HP otomatis dikompresi di browser (resolusi maksimal `1600px`, kualitas `75–80%` JPEG/WebP) sebelum diunggah ke Supabase Storage agar hemat kuota dan cepat di jaringan seluler.
* **Konsistensi Zona Waktu:** Semua penyimpanan timestamp menggunakan `TIMESTAMPTZ` (UTC di PostgreSQL) dan seluruh tampilan, filter tanggal, penanda `HARI INI`, serta kalkulasi batas `00.00` dikonversi seragam ke `Asia/Jakarta` (WIB).
* **Performa Timeline:** Query jadwal pada Timeline hanya memuat rentang jendela tanggal yang terlihat (misalnya 22–31 hari sesuai jendela navigasi) dengan indeks komposit PostgreSQL pada `bookings (vehicle_id, status, start_at, end_at)`.