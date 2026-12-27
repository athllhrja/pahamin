# ADR-12: Hapus Akun Mandiri Bersih via Edge Function Terisolasi & Notifikasi Idempoten (`DD-12`)

- **ADR ID:** `ADR-12` (merujuk `DD-12`)
- **Status:** `Accepted` *(diimplementasikan di `v1.3.0`)*
- **Date:** `2026-12-26`
- **Related Requirements:** `BR-11`, `BR-12`, `FR-PRIV-02`, `FR-SET-08`, `NFR-PRV-05`, `NFR-REL-05`
- **Related Design:** [api-contract.md](../../design/api-contract.md), [database-design.md](../../design/database-design.md)

## Context
Mahasiswa membutuhkan hak kedaulatan menghapus akun beserta seluruh berkas PDF dan data turunannya secara bersih, serta menerima pengingat tenggat/streak in-app tanpa pengulangan harian.

## Problem
Menghapus user via `auth.admin.deleteUser()` langsung dari Next.js membocorkan `SERVICE_ROLE_KEY`, sedangkan gagal membersihkan bucket Storage terlebih dahulu akan melanggar trigger/menyisakan file yatim. Sementara itu, re-render/muat ulang halaman berpotensi memicu notifikasi duplikat.

## Decision
1. **Hapus Akun Mandiri (`hapus-akun-mandiri`):** Edge Function Deno terisolasi memeriksa JWT & `sesi_aktif()`, mewajibkan konfirmasi literal `"HAPUS AKUN"`, menolak akun admin (`403`), menghapus bertahap seluruh objek di bucket `dokumen-pdf/{user_id}/*`, lalu memanggil `auth.admin.deleteUser()` sehingga seluruh 12 tabel pengguna terhapus cascade bersih.
2. **Notifikasi Idempoten (`notifikasi_pengguna`):** Tabel dilengkapi constraint unik `(user_id, jenis, target_id, tanggal_pemicu)` dengan `target_id` default `'00000000-0000-0000-0000-000000000000'`, dipanggil melalui `upsert(..., { ignoreDuplicates: true })` di balik lock in-flight `activeNotificationSync`.

## Alternatives Considered
- **Mengharuskan mahasiswa menghapus satu per satu 10 PDF sebelum tutup akun:** Ditolak karena friksi UX buruk dan tidak memenuhi `FR-PRIV-02`.

## Consequences
- **Positif:** `0` objek Storage yatim setelah hapus akun dan maksimal `1` notifikasi harian per target.
- **Negatif:** Jalur live `hapus-akun-mandiri` tetap memerlukan verifikasi UAT terhadap proyek Supabase produksi (`Pending Live Verification`).
