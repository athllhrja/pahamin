# ADR-02: Penerusan JWT Pengguna (RLS Aktif) Tanpa `SUPABASE_SERVICE_ROLE_KEY` di Aplikasi (`DD-02`)

- **ID ADR:** `ADR-02` (merujuk `DD-02`)
- **Status:** `Accepted`
- **Tanggal:** `2026-10-07`
- **Kebutuhan Terkait:** `BR-02`, `NFR-SEC-01`, `NFR-SEC-02`, `NFR-SEC-09`, `NFR-REL-03`
- **Perancangan Terkait:** [database-design.md](../../design/database-design.md), [security-design.md](../../design/security-design.md)

## Konteks
FastAPI perlu membaca berkas PDF dari *bucket* privat Storage, menulis potongan vektor ke `potongan_dokumen`, memanggil `cari_potongan()`, dan menyimpan `pesan_chat`. Selain itu sistem membutuhkan pembersihan otomatis dokumen yang macet pada status `PROCESSING`.

## Masalah
Apakah FastAPI dan Next.js perlu memegang `SUPABASE_SERVICE_ROLE_KEY` (kunci master yang mem-*bypass* RLS)?

## Keputusan
1. Next.js (`web/`) maupun FastAPI (`api/`) **dilarang** menyimpan atau memakai `SUPABASE_SERVICE_ROLE_KEY`. FastAPI meneruskan `Authorization: Bearer <user JWT>` dan `SUPABASE_ANON_KEY` ke PostgREST/Storage sehingga seluruh kebijakan RLS dan fungsi `cari_potongan()` (`SECURITY INVOKER`) berjalan atas identitas pemilik sah.
2. Pembersihan dokumen macet `> 10` menit diserahkan kepada ekstensi internal PostgreSQL `pg_cron` (`bersihkan-dokumen-macet`).
3. Hanya operasi yang mutlak memerlukan hak *auth-admin* (`admin-pengguna` dan `hapus-akun-mandiri`) yang memakai `SUPABASE_SERVICE_ROLE_KEY`, terisolasi penuh di **Supabase Edge Functions**.

## Alternatif yang Dipertimbangkan
- **Memberi FastAPI `SUPABASE_SERVICE_ROLE_KEY`:** Ditolak karena satu *bug* otorisasi di FastAPI dapat membuka seluruh data lintas pengguna dan melanggar prinsip *least privilege* (`NFR-SEC-09`).

## Konsekuensi
- **Positif:** Perlindungan berlapis (*defense-in-depth*) berlaku bahkan pada lapisan akses data *backend* Python.
- **Negatif:** Token pengguna harus masih berlaku selama eksekusi pemrosesan PDF (`~120 detik`).
