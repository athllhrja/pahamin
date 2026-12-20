# Backend PahaMIn

Implementasi saat ini dibatasi pada tiga form sesuai kebutuhan terbaru:

- Login email/password, logout, dan pemeriksaan sesi.
- Tambah tugas dengan judul, mendesak, dan penting; daftar tugas ditampilkan dalam empat kuadran.
- Upload materi PDF ke Ruang Paham dan daftar materi milik pengguna.

Autentikasi, PostgreSQL, dan penyimpanan file dijalankan oleh Supabase. Folder ini menyimpan layanan TypeScript, validasi, tipe data, migrasi SQL, dan pengujiannya. Tidak ada server HTTP tambahan yang harus dinyalakan. Komponen form dan adaptor cookies/routing Next.js tetap di `web`. Keamanan data ditegakkan oleh RLS dan constraint database, bukan hanya validasi browser.

```text
backend/
  controllers/          handler HTTP login, tugas, dan dokumen
  http/                 pembatasan body, respons, dan proteksi CSRF
  services/             login, tugas, dan alur upload di server
  validation/           pemeriksaan isi PDF di server
  supabase/             klien, pemeriksaan sesi, dan migrations/
  types/                tipe database
  schemas.ts            validasi form
  config.ts             batas file dan konfigurasi publik
  errors.ts             pesan kesalahan
  tests/                pengujian lokal
```

AI, ekstraksi PDF, embedding, chatbot, ringkasan, dan cron tidak digunakan. Kerangka lama `api/` tetap disimpan, tetapi tidak perlu dijalankan.

## Persiapan

Dari root repository, pasang dependency kedua folder:

```powershell
cd backend
npm.cmd ci
cd ../web
npm.cmd ci
Copy-Item .env.example .env.local
```

Isi `web/.env.local` dengan konfigurasi project Supabase:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=PUBLIC_KEY_DARI_SUPABASE
```

URL dipakai untuk koneksi Supabase. Key harus berupa public anon/publishable key, yang memang digunakan browser. Jangan gunakan service role atau secret key. Tidak diperlukan environment FastAPI/Ollama.

## Database

Untuk **project baru**, jalankan file berikut secara berurutan melalui Supabase SQL Editor:

1. `supabase/migrations/202611180001_forms.sql`
2. `supabase/migrations/202611180002_upload_receipts.sql`

Migrasi membuat tabel `profil_pengguna` (penguncian kuota), `tugas`, `dokumen`, RLS, pemeriksaan sesi aktif, serta bucket privat `dokumen-pdf`. Batas upload adalah 5 MiB (5.242.880 byte) dan 10 dokumen per pengguna. Reservasi upload ikut dihitung dalam kuota.

Jika **keempat migrasi versi sebelumnya sudah diterapkan**, jangan jalankan `202611180001_forms.sql`; cukup tambahkan `202611180002_upload_receipts.sql`. Migrasi pertama ditujukan untuk database baru, bukan pengganti otomatis schema lama. Jika migrasi lama baru diterapkan sebagian, periksa schema terlebih dahulu. Arsip di `docs/backend-archive/` tidak dijalankan sebagai bagian setup ini dan tidak menghapus data lama.

Di Supabase Authentication, buat pengguna melalui **Users → Add user**, isi email/password minimal delapan karakter, dan konfirmasi email akun uji. Form pendaftaran belum termasuk cakupan. Atur Site URL lokal ke `http://127.0.0.1:3000`, panjang minimum password delapan karakter, dan masa berlaku access token paling lama 3.600 detik.

## Menjalankan tiga form

Dari folder `web`:

```powershell
npm.cmd run dev
```

Buka `http://127.0.0.1:3000/masuk`, login, lalu tambah tugas di `/tugas` dan upload PDF di `/ruang-paham`. Muat ulang halaman untuk memeriksa data tetap tersimpan; tombol keluar mengakhiri sesi. Akun lain tidak boleh melihat tugas maupun materi akun pertama.

Endpoint upload memeriksa sesi, ukuran, tipe, dan isi PDF menggunakan parser server, termasuk penolakan PDF rusak, tanpa halaman, dan terenkripsi. Setelah validasi, layanan menyimpan metadata, mengunggah file, lalu mencatat `diunggah_pada` setelah database memastikan objek Storage tersedia. Materi yang berhasil ditampilkan sebagai **Materi tersimpan**; `status_proses` tetap `PENDING`. Ekstraksi teks, deteksi materi tanpa teks, dan seluruh pipeline AI belum diaktifkan.

Jika upload gagal, layanan mencoba menghapus file dan metadata reservasinya. Kegagalan jaringan atau pembersihan dapat meninggalkan item **Unggahan belum terkonfirmasi**. Gunakan muat ulang untuk memeriksa keadaan terbaru. Untuk membersihkan secara manual melalui dashboard, hapus objek di Storage terlebih dahulu, lalu baris metadata yang cocok di tabel `dokumen`.

Sesi menggunakan cookies HttpOnly Supabase SSR. Browser memanggil endpoint backend; token tidak dikembalikan dalam JSON login. Mutasi memeriksa Origin yang sama untuk mencegah CSRF. RLS juga memeriksa `auth.sessions` melalui `sesi_aktif`, sehingga akses dibatasi ketika sesi dicabut. Konfigurasi autentikasi dan pembatasan percobaan login mengikuti project Supabase.

## Pemeriksaan

```powershell
cd backend
npm.cmd test
cd ../web
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

Saat server lokal berjalan, jalankan `node backend/tests/http-smoke.mjs` dari root repository untuk memeriksa halaman publik, header keamanan, dan redirect halaman privat.

Suite backend mencakup validasi, kuota, isolasi pengguna, sesi dicabut, bukti upload, dan pembersihan ketika upload gagal. Pengujian database memakai PostgreSQL lokal PGlite dengan simulasi schema Auth/Storage; ini tidak menggantikan uji integrasi Supabase cloud atau uji konkurensi. Migrasi dan uji akun/upload pada project Supabase nyata belum dijalankan dari workspace ini.
