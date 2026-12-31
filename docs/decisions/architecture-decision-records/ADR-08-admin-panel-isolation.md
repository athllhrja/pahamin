# ADR-08: Isolasi Autentikasi Panel Administrasi (`/admin`), RPC Terproteksi, dan Edge Function (`DD-08`)

- **ID ADR:** `ADR-08` (merujuk `DD-08`)
- **Status:** `Accepted`
- **Tanggal:** `2026-12-26` *(berlaku mulai rilis `v1.2.0` — verifikasi penerapan *live* masih tertunda)*
- **Kebutuhan Terkait:** `BR-10`, `FR-ADM-01..04`, `NFR-SEC-01`, `NFR-SEC-09`, `NFR-SEC-17`
- **Perancangan Terkait:** [security-design.md](../../design/security-design.md), [database-design.md](../../design/database-design.md)

## Konteks
Panel administrasi internal (`/admin`) diperlukan untuk memantau metrik agregat, melihat konfigurasi `/llm/limits`, membuat/menghapus akun pengguna dasar, dan menindaklanjuti laporan `umpan_balik` (`baru`/`diproses`/`selesai`) tanpa membuka akses ke data belajar pribadi mahasiswa.

## Masalah
Bagaimana menerapkan hak admin tanpa meletakkan `role` pada metadata klien yang dapat dipalsukan, tanpa memberi `SERVICE_ROLE_KEY` ke Next.js, dan tanpa mengganggu alur masuk mahasiswa reguler.

## Keputusan
1. Daftar admin disimpan di tabel `public.admin_pahamin` tanpa hak baca bagi `anon` maupun `authenticated`.
2. Seluruh kueri dan mutasi `/admin` berjalan melalui RPC `SECURITY DEFINER` (`akses_admin`, `ringkasan_admin`, `pengguna_admin`, `umpan_balik_admin`, `ubah_status_admin`, serta ekstensi `dashboardAdmin` pada `202612270001`: `monitoring_admin`, `status_maintenance`, `ubah_maintenance_admin`) yang tidak pernah mengekspos isi PDF, *chunk*, *chat*, atau daftar tugas individu mahasiswa.
3. Akses Next.js `/admin` menggunakan *cookie* terpisah `pahamin-admin` (`httpOnly`, `sameSite=strict`, `path=/` agar `web/proxy.ts` dapat mengizinkan *bypass* mode pemeliharaan `/maintenance` secara terautentikasi), dilindungi pembatas laju percobaan masuk (`5/15m` per IP di `web/lib/admin/rate-limit.ts`) dan `timingSafeSecretEqual`, memvalidasi kecocokan `PAHAMIN_ADMIN_EMAIL` (`isConfiguredAdminEmail`) dan RPC `akses_admin()`, serta mendelegasikan operasi buat/hapus pengguna ke Edge Function `admin-pengguna` (`web/app/admin/user-actions.ts`).
4. Halaman `/login` (`LoginForm` -> `establishAdminSessionFromLogin()`) dan `/auth/callback` juga memeriksa status administrator di server; bila sah, sistem menerbitkan *cookie* `pahamin-admin` dan mengarahkan langsung ke `/admin` (mahasiswa tetap diarahkan ke `/ruang-paham?new=1`). Pintasan tersembunyi `5x` klik logo pada `Navbar` dan `SidebarBrand` telah dihapus agar pengguna biasa tidak memicu dialog admin, sementara `/admin` langsung tetap menampilkan `AdminLoginForm` (ditambah mode demo lokal bila `NODE_ENV === "development"` dan `PAHAMIN_ADMIN_EMAIL` kosong), serta `logoutAdmin()` mengakhiri *cookie* admin sekaligus sesi `@supabase/ssr`.

## Alternatif yang Dipertimbangkan
- **Menyimpan *role* di `user_metadata` JWT dan memanggil `auth.admin.*` dari rute API Next.js:** Ditolak karena `SERVICE_ROLE_KEY` akan masuk ke *runtime* Next.js (`ADR-02`).

## Konsekuensi
- **Positif:** Hak istimewa admin terisolasi berlapis di basis data dan Edge Function, admin cukup masuk melalui `/login` tanpa pintasan tersembunyi pada logo UI, serta `logoutAdmin()` memakai `signOut({ scope: "local" })` di klien admin maupun klien SSR.
- **Negatif / Celah Teridentifikasi:** Edge Function `admin-pengguna` saat ini mengembalikan HTTP `200 { message }` saat validasi bisnis gagal, dan aksi admin belum memiliki tabel audit histori (`ADR-15`).

## Status Implementasi (`P4-05`)
- **Penyatuan Pintu Masuk `/login` (`P4-05`) dan Pencabutan Pemicu Logo `5x`:** Perubahan telah diimplementasikan dan lulus pengujian unit (`actions.test.ts`, `admin.test.ts`, `app-sidebar.test.tsx`); pastikan variabel lingkungan `PAHAMIN_ADMIN_EMAIL` terisi di Vercel/*hosting* lalu lakukan verifikasi *live* `/login` → `/admin` pasca-*push*.
