# ADR-15 [PROPOSED]: Jejak Audit Administratif (`audit_admin`) & Trigger DB untuk `riwayat_aktivitas`

- **ADR ID:** `ADR-15`
- **Status:** `Proposed` *(Rekomendasi Pasca-Audit `2026-12-27` — Merujuk `BR-22` & `BR-23`)*
- **Date:** `2026-12-27`
- **Related Requirements:** `FR-ADM-03, 04`, `FR-PRIV-01`, `BR-10`, `BR-22`, `BR-23`
- **Related Design:** [database-design.md](../../design/database-design.md), [business-rules.md](../../requirements/business-rules.md)

## Context
Migrasi `202612260003_p2_features.sql` menambahkan tabel `riwayat_aktivitas`, tetapi pencatatannya saat ini masih dilakukan lewat panggilan best-effort klien (`logUserActivity()` di `web/lib/activity/log-activity.ts`). Sementara itu, aksi panel `/admin` (`ubah_status_admin` dan `admin-pengguna`) belum menulis tabel histori audit.

## Problem
Log aktivitas dari browser dapat terlewat bila koneksi putus setelah operasi utama atau dimanipulasi klien, dan operasi admin tidak meninggalkan jejak kronologis *who changed what when*.

## Decision (Proposed Data Accountability)
1. Tambahkan tabel `public.audit_admin` (*append-only*, RLS tertutup seperti `admin_pahamin`) yang diisi langsung oleh RPC `ubah_status_admin` dan Edge Function `admin-pengguna`.
2. Pertimbangkan pemindahan pencatatan `riwayat_aktivitas` (`tugas`, `dokumen`, `periode_semester`, `mata_kuliah`, `agenda_akademik`) menjadi trigger SQL sisi database (atau pertahankan sebagai pilihan desain dengan batasan klien tercatat jelas bila skema ingin tetap ringan).

## Alternatives Considered
Membiarkan logging klien *best-effort*: diterima sementara pada fase `P2` untuk menjaga cakupan migrasi ringan, dengan syarat status akuntabilitas dicatat apa adanya tanpa klaim jaminan audit forensik server-side.

## Consequences
Memenuhi standar akuntabilitas rekayasa perangkat lunak jangka panjang sambil tetap menghormati prinsip pemisahan privasi admin `BR-10`.
