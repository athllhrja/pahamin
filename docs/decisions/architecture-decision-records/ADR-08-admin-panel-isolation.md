# ADR-08: Isolasi Autentikasi Panel Administrasi (`/admin`), RPC Terproteksi, & Edge Function (`DD-08`)

- **ADR ID:** `ADR-08` (merujuk `DD-08`)
- **Status:** `Accepted`
- **Date:** `2026-12-26` *(berlaku mulai rilis `v1.2.0` — verifikasi deployment live tetap pending)*
- **Related Requirements:** `BR-10`, `FR-ADM-01..04`, `NFR-SEC-01`, `NFR-SEC-09`, `NFR-SEC-17`
- **Related Design:** [security-design.md](../../design/security-design.md), [database-design.md](../../design/database-design.md)

## Context
Panel administrasi internal (`/admin`) diperlukan untuk memantau metrik agregat, melihat konfigurasi `/llm/limits`, membuat/menghapus akun pengguna dasar, dan menindaklanjuti laporan `umpan_balik` (`baru`/`diproses`/`selesai`) tanpa membuka akses ke data belajar pribadi mahasiswa.

## Problem
Bagaimana menerapkan hak admin tanpa meletakkan `role` pada metadata klien yang dapat dipalsukan, tanpa memberi `SERVICE_ROLE_KEY` ke Next.js, dan tanpa mengganggu alur masuk mahasiswa reguler.

## Decision
1. Daftar admin disimpan di tabel `public.admin_pahamin` tanpa hak baca bagi `anon` maupun `authenticated`.
2. Seluruh kueri & mutasi `/admin` berjalan lewat RPC `SECURITY DEFINER` (`akses_admin`, `ringkasan_admin`, `pengguna_admin`, `umpan_balik_admin`, `ubah_status_admin`, serta ekstensi `dashboardAdmin` pada `202612270001`: `monitoring_admin`, `status_maintenance`, `ubah_maintenance_admin`) yang tidak pernah mengekspos isi PDF, chunk, chat, atau daftar tugas individu mahasiswa.
3. Akses Next.js `/admin` menggunakan cookie terpisah `pahamin-admin` (`httpOnly`, `sameSite=strict`, `path=/` agar `web/proxy.ts` dapat mengizinkan bypass mode pemeliharaan `/maintenance` secara terautentikasi), dilindungi rate limiter percobaan login (`5/15m` per IP di `web/lib/admin/rate-limit.ts`) & `timingSafeSecretEqual`, memvalidasi kecocokan `PAHAMIN_ADMIN_EMAIL` (`isConfiguredAdminEmail`) dan RPC `akses_admin()`, dan mendelegasikan operasi buat/hapus user ke Edge Function `admin-pengguna` (`web/app/admin/user-actions.ts`).
4. Halaman `/login` (`LoginForm` -> `establishAdminSessionFromLogin()`) dan `/auth/callback` juga memeriksa status administrator di server; bila sah, sistem menerbitkan cookie `pahamin-admin` dan mengarahkan langsung ke `/admin` (mahasiswa tetap diarahkan ke `/ruang-paham?new=1`). Pintasan tersembunyi `5x` klik logo pada `Navbar` dan `SidebarBrand` telah dihapus agar pengguna biasa tidak memicu dialog admin, sementara `/admin` langsung tetap menampilkan `AdminLoginForm` (plus mode demo lokal bila `NODE_ENV === "development"` dan `PAHAMIN_ADMIN_EMAIL` kosong), dan `logoutAdmin()` mengakhiri cookie admin sekaligus sesi `@supabase/ssr`.

## Alternatives Considered
- **Menyimpan role di `user_metadata` JWT & memanggil `auth.admin.*` dari Next.js API route:** Ditolak karena `SERVICE_ROLE_KEY` akan masuk runtime Next.js (`ADR-02`).

## Consequences
- **Positif:** Hak istimewa admin terisolasi berlapis di DB & Edge Function, admin cukup masuk lewat `/login` tanpa pintasan tersembunyi pada logo UI, dan `logoutAdmin()` memakai `signOut({ scope: "local" })` di client admin maupun client SSR.
- **Negatif / Celah Teridentifikasi:** Edge Function `admin-pengguna` saat ini mengembalikan HTTP `200 { message }` saat validasi bisnis gagal, dan aksi admin belum memiliki tabel audit histori (`ADR-15`).

## Implementation Status (`P4-05`)
- **Penyatuan Pintu Masuk `/login` (`P4-05`) & Pencabutan Pemicu Logo `5x`:** Perubahan telah diimplementasikan dan lulus uji unit (`actions.test.ts`, `admin.test.ts`, `app-sidebar.test.tsx`); pastikan variabel lingkungan `PAHAMIN_ADMIN_EMAIL` terisi di Vercel/hosting lalu lakukan verifikasi live `/login` → `/admin` pasca-push.
