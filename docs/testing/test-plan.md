# Rencana Pengujian Perangkat Lunak PahaMIn (`Test Plan`)

**ID Dokumen:** TST-PLAN-001  
**Versi Dokumen:** 2.1.0  
**Referensi Rilis:** PahaMIn `v2.0.0` *(Target Rilis Aktif `P0+P1+P2` — pra-tag dari `HEAD v1.3.0`)*  
**Terakhir Diperbarui:** 2026-12-27  
**Status:** Approved *(Disetujui Pemilik Proyek untuk Target Rilis `v2.0.0` pada `2026-12-27` — Pengecualian Backlog Pasca-`v2.0.0`: `npm/pip-audit`, `POST /tasks/confirm` FastAPI, i18n `FR-SET-04`, `axe-core`, uji 2-akun `13` tabel, & Google OAuth)*  
**Dokumen Terkait:** [SKPL.md](../requirements/SKPL.md) | [DPPL.md](../design/DPPL.md) | [test-case.md](test-case.md) | [DUPL.md](DUPL.md) | [traceability-matrix.md](traceability-matrix.md) | [Pedoman Traceability](../governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md)

---

## 1. Tujuan & Prinsip Integritas Pengujian

Rencana pengujian ini mendefinisikan strategi, lingkungan, cakupan, dan kriteria kelulusan untuk memverifikasi **87 Functional Requirements (`FR-*`)**, **54 Non-Functional Requirements (`NFR-*`)**, dan **25 Business Rules (`BR-*`)** PahaMIn.

**Aturan Utama:**
1. Hasil **Unit Test & Mock** (`unittest`, `Vitest`, `node --test`) hanya membuktikan kebenaran logika terisolasi dan skema — **tidak boleh** dipakai untuk mengeklaim keberhasilan deployment live pada Supabase atau AI Provider.
2. Item pengujian yang memerlukan konektivitas eksternal (`202612260003_p2_features.sql` live, `/admin` live, Google OAuth live, `pip-audit`, `axe-core`, benchmark 100 tugas browser nyata, uji 5 dokumen korpus) dicatat jujur dengan status `Pending Live Verification` atau `Blocked`.

---

## 2. Lingkungan Pengujian (*Test Environments*)

| Lingkungan | Konfigurasi & Alat | Fungsi Pengujian |
|---|---|---|
| **ENV-01: Lokal Otomatis & Statis *(Offline/CI)*** | Python `3.10+` (`unittest`, `compileall`, `radon 6.0.1`, `lizard 1.26.2`), Node.js `--test`, `Vitest 4.1.12`, `next typegen`, `tsc --noEmit`, `eslint` | Unit testing (`200` kasus uji), validasi skema Zod/Pydantic, rollback state store, dan analisis statis CI (`.github/workflows/ci.yml`). |
| **ENV-02: Lokal Terintegrasi (`TL-01` / `ASM-04`)** | Lenovo IdeaPad Gaming 3 15ACH6 (Ryzen 5 5600H, RTX 3050 4 GB VRAM, 16 GB RAM, AC Power), Ollama lokal (`qwen2.5:3b`, `nomic-embed-text:latest`), proyek Supabase Cloud/Staging | Uji E2E lokal, benchmark `NFR-PERF-01..04`, kalibrasi RAG threshold `0,65` (`QA-S3-03`), SQL RLS editor, responsivitas `360px`. |
| **ENV-03: Deployment Cloud 24/7 *(Profil Cloud `NFR-PRV-06`)*** | Next.js Vercel + FastAPI Render/Serverless (`AI_PROVIDER=gemini`) + Supabase Cloud + Edge Functions (`admin-pengguna`, `hapus-akun-mandiri`) | Uji TLS HTTPS, persetujuan `CloudAiConsentDialog`, live `/admin`, `hapus-akun-mandiri` ≤ 10s, dan job `pg_cron` pasif > 10 menit. |

---

## 3. Ruang Lingkup & Jenis Pengujian (`8` Kategori)

| Jenis Pengujian | Sasaran Verifikasi | Alat / Metode | Status Saat Ini (`2026-12-27`) |
|---|---|---|---|
| **1. Unit Testing** | Logika bisnis, parser, Zod/Pydantic schemas, Zustand rollback & optimistic lock, fallback lokal | `unittest` (`46` kasus / `7` file), `node --test` (`14` kasus / `1` file), `Vitest` (`140` kasus / `36` file) = **`200` kasus** | **200/200 Lulus** (`2026-12-27`) |
| **2. Integration Testing** | Alur multi-komponen (`Gateway ↔ FastAPI` mock, `Store ↔ DB mock`, SQL RLS query script, RPC contracts) | Mock Supabase/Fetch (`test_rag_pipeline.py`, `composer-task-mode.test.ts`), `verifikasi_crud_dan_rls.sql` | **Unit Mock Lulus**; `verifikasi_crud_dan_rls.sql` baru mencakup `6` tabel (perlu ekspansi `14` tabel) |
| **3. End-to-End (E2E) Testing** | Alur lengkap pengguna (`Pengujian 1–5`) di browser terhadap server & DB aktif | Pengujian manual/skenario browser | **Lulus pada Baseline `v1.0.0–v1.3.0 P1`**; rute `P2` (`/kalender`, `/riwayat-aktivitas`, recommend) & `/maintenance` **Pending Live** |
| **4. Live Environment Verification** | Migrasi `202612250001..202612270001`, Edge Functions, `pg_cron`, & Google OAuth | Supabase Dashboard, SQL Editor, Cloud logs | **Live Verified (`2026-12-27`)** untuk seluruh **`14` tabel** (`rls=true`, trigger, `pg_cron`, 3 RPC `202612270001`), `2` Edge Functions, `/admin` dasar, & `hapus-akun-mandiri` (`0` sisa); **UAT UI `/maintenance` & Google OAuth Pending** |
| **5. Security Testing** | RLS isolasi akun, CSRF origin check, `401/404/429`, sanitasi XSS & prompt injection, audit CVE | `test_p0_guards.py`, `test_p1_extraction.py`, `p0-ux-guards.test.tsx`, `QA-S3-01..02`, `npm/pip-audit` | Prompt/XSS/CSRF **Unit Tested**; `pip-audit`/`npm audit` CI **Blocked / Tidak Ada di CI** |
| **6. Performance Testing** | Latensi RAG `<= 10s`, cached `<= 2s`, extract `<= 15s`, Matriks 100 tugas `<= 100ms` / render `<= 2s` | `QA-S3-04` (`ASM-04`), benchmark Node sintetis | `QA-S3-04` **Live (`v1.0.0`)**; 100-task Node **Unit Sintetis**; stopwatch browser & 5-dokumen extract **Pending Live** |
| **7. Usability & Accessibility Testing** | Keyboard nav, label non-warna, dark mode, mobile `360px` tanpa horizontal scroll, `axe-core` WCAG AA | `ruang-paham-a11y.test.tsx`, `QA-S3-06` (`360px`), `axe-core` | Sprint 3 `360px` **Verified**; `axe-core` komponen `P1/P2` **Not Implemented** |
| **8. Regression & Static Check** | Pemeriksaan kompilasi, tipe, lint, panjang komponen `.tsx <= 200`, komentar `0` | `compileall`, `tsc --noEmit`, `eslint`, `.github/workflows/ci.yml` | **Lulus Penuh** pada working tree `2026-12-27` (`0` error) |

---

## 4. Kriteria Masuk & Keluar Pengujian (*Entry & Exit Criteria*)

### Entry Criteria
- Kode terkompilasi tanpa syntax error; migrasi SQL terdokumentasi di `backend/supabase/migrations/`.
- Berkas `.env` lokal atau variabel mock CI tersedia tanpa mengekspos kunci rahasia.

### Exit Criteria Rilis Produksi
1. **100%** test unit otomatis lulus (`200/200`, `0` failed, `0` skipped) dan gerbang CI statis hijau (`tsc`, `eslint`, `compileall`, `next build`).
2. Seluruh defect `Critical` dan `High` tertutup dan diverifikasi ulang (`DEF-01` s.d. `DEF-15` tertutup; defect baru atau utang desain tercatat terbuka dengan prioritas).
3. Seluruh migrasi SQL hingga target rilis dan Edge Functions terverifikasi berjalan pada environment Supabase target sebelum penandaan tag rilis produksi.
