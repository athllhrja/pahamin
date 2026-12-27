# Daftar Periksa Kelengkapan Dokumentasi Rilis

**ID Dokumen:** `GOV-CHK-002`  
**Versi Dokumen:** `1.0.0`  
**Tanggal Ditetapkan:** `2026-12-27`  
**Status:** `Approved` *(Aktif sebagai Gerbang Rilis)*  
**Kebijakan Terkait:** [EDITORIAL_AND_LANGUAGE_POLICY.md](EDITORIAL_AND_LANGUAGE_POLICY.md)

Daftar periksa ini dijalankan sebelum menerbitkan Git Tag rilis baru (misalnya `v1.4.0` atau `v2.0.0`):

1. **Sinkronisasi Versi Aplikasi:**
   - [ ] Nilai `version` pada `web/package.json` dan `api/main.py` telah diperbarui sesuai target rilis.
   - [ ] `CHANGELOG.md` memiliki seksi tanggal rilis resmi yang memindahkan butir `[Unreleased]` ke versi rilis terkait.
2. **Baseline dan Keutuhan Historis:**
   - [ ] Tag rilis terdahulu (`v0.3.0`, `v1.0.0`, `v1.1.0`, `v1.2.0`, `v1.3.0`) tidak dimodifikasi.
   - [ ] Tabel pada `docs/governance/RELEASE_BASELINE.md` menambahkan baris pemetaan versi rilis baru terhadap versi terkini `SKPL.md`, `DPPL.md`, `traceability-matrix.md`, dan `DUPL.md`.
   - [ ] `README.md`, `docs/panduan/RUNBOOK_LOKAL.md`, dan `docs/panduan/USER_MANUAL.md` mencerminkan jumlah tabel, migrasi SQL, Edge Functions, dan metrik pengujian rilis yang sebenarnya.
3. **Verifikasi Teknis dan Gerbang Lingkungan Live:**
   - [ ] Seluruh pengujian unit dan pemeriksaan statis lokal lulus tanpa kasus dilewati atau pelonggaran asersi (`unittest`, `node --test`, `vitest`, `tsc --noEmit`, `eslint`, `next build`, `compileall`).
   - [ ] Migrasi SQL terbaru di `backend/supabase/migrations/` dan Edge Functions terbaru sudah terverifikasi berjalan pada lingkungan target, atau dicatat jelas sebagai item pengecualian tertunda bila belum di-*deploy*.
   - [ ] Item verifikasi tertunda (seperti uji live `/admin`, audit `pip-audit`/`npm audit`, OAuth Google live, dan *benchmark* performa pada basis data nyata) ditinjau keputusannya sebelum pengesahan (*sign-off*) rilis.
4. **Keterlacakan dan Integritas Tautan:**
   - [ ] Tidak ada `FR` atau `NFR` yang hilang atau duplikat di `traceability-matrix.md`.
   - [ ] Seluruh path berkas kode dan pengujian yang dirujuk oleh `RTM` terkonfirmasi ada di *working tree* rilis.
   - [ ] Tidak ada perubahan lokal yang tidak disengaja atau berkas sementara/log pengujian terbawa ke *commit* rilis.
