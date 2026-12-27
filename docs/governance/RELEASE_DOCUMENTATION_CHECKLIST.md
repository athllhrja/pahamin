# Checklist Kelengkapan Dokumentasi Rilis

**ID Dokumen:** GOV-CHK-002  
**Versi Dokumen:** 1.0.0  
**Tanggal Ditetapkan:** 2026-12-27  
**Status:** Approved for Release Gate Usage

Checklist ini dijalankan sebelum menerbitkan Git Tag rilis baru (misal `v1.4.0` atau `v2.0.0`):

1. **Sinkronisasi Versi Aplikasi:**
   - [ ] Versi `version` pada `web/package.json` dan `api/main.py` telah diperbarui sesuai target rilis.
   - [ ] `CHANGELOG.md` memiliki seksi tanggal rilis resmi yang memindahkan butir `[Unreleased]` ke versi rilis terkait.
2. **Baseline & Keutuhan Historis:**
   - [ ] Tag rilis terdahulu (`v0.3.0`, `v1.0.0`, `v1.1.0`, `v1.2.0`, `v1.3.0`) tidak dimodifikasi.
   - [ ] Tabel pada `docs/governance/RELEASE_BASELINE.md` menambahkan baris pemetaan versi rilis baru terhadap versi terkini `SKPL.md`, `DPPL.md`, `traceability-matrix.md`, dan `DUPL.md`.
   - [ ] `README.md`, `docs/panduan/RUNBOOK_LOKAL.md`, dan `docs/panduan/USER_MANUAL.md` mencerminkan jumlah tabel, migrasi SQL, Edge Functions, dan metrik test rilis yang sebenarnya.
3. **Verifikasi Teknis & Live Environment Gate:**
   - [ ] Seluruh unit test & static check lokal lulus tanpa kasus *skip* atau *relaxation* (`unittest`, `node --test`, `vitest`, `tsc --noEmit`, `eslint`, `next build`, `compileall`).
   - [ ] Migrasi SQL terbaru di `backend/supabase/migrations/` dan Edge Functions terbaru sudah terverifikasi berjalan pada environment target, atau dicatat jelas sebagai item pengecualian tertunda bila belum di-deploy.
   - [ ] Item verifikasi tertunda (seperti uji live `/admin`, audit `pip-audit`/`npm audit`, OAuth Google live, dan benchmark performa pada database nyata) ditinjau keputusannya sebelum sign-off rilis.
4. **Traceability & Integritas Tautan:**
   - [ ] Tidak ada FR/NFR yang hilang atau duplikat di `traceability-matrix.md`.
   - [ ] Seluruh file path kode dan test yang dirujuk oleh `RTM` terkonfirmasi ada di working tree rilis.
   - [ ] Tidak ada perubahan lokal yang tidak disengaja atau file sementara/log pengujian terbawa ke commit rilis.
