# Rencana Pengujian Perangkat Lunak PahaMIn (*Test Plan*)

**ID Dokumen:** `TST-PLAN-001`  
**Versi Dokumen:** `2.1.1`\
**Referensi Rilis:** PahaMIn `v2.0.0` *(Commit dan Tag `v2.0.0` dari `37d39cf`)*  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Dokumen Terkait:** [SKPL.md](../requirements/SKPL.md) | [DPPL.md](../design/DPPL.md) | [test-case.md](test-case.md) | [DUPL.md](DUPL.md) | [traceability-matrix.md](traceability-matrix.md) | [Pedoman Keterlacakan](../governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md)

---

Checkpoint F05 pada [DUPL](DUPL.md) mencatat 224/224 PASS unit/mock pada 2026-12-30. [Paket F01](F01-LIVE-TEST-PACK.md) tetap OPEN / NOT RUN. Bukti historis lingkungan live berlaku hanya untuk cakupan yang tercatat. Rencana ini menunggu peninjauan ulang.

## 1. Tujuan dan Prinsip Integritas Pengujian

Rencana pengujian ini mendefinisikan strategi, lingkungan, cakupan, dan kriteria kelulusan untuk memverifikasi **87 Kebutuhan Fungsional (`FR-*`)**, **54 Kebutuhan Nonfungsional (`NFR-*`)**, dan **25 Aturan Bisnis (`BR-*`)** PahaMIn.

**Aturan Utama:**
1. Hasil **Pengujian Unit dan *Mock*** (`unittest`, `Vitest`, `node --test`) hanya membuktikan kebenaran logika terisolasi dan skema — **tidak boleh** dipakai untuk mengeklaim keberhasilan penerapan sistem (*deployment*) *live* pada Supabase atau penyedia AI.
2. Item pengujian yang memerlukan konektivitas eksternal (`202612260003_p2_features.sql` *live*, `/admin` *live*, Google OAuth *live*, `pip-audit`, `axe-core`, *benchmark* 100 tugas browser nyata, uji 5 dokumen korpus) dicatat jujur dengan status `Pending Live Verification` atau `Blocked`.

---

## 2. Lingkungan Pengujian (*Test Environments*)

| Lingkungan | Konfigurasi dan Alat | Fungsi Pengujian |
|---|---|---|
| **ENV-01: Lokal Otomatis dan Statis (*Luring / CI*)** | Python `3.10+` (`unittest`, `compileall`, `radon 6.0.1`, `lizard 1.26.2`), Node.js `--test`, `Vitest 4.1.12`, `next typegen`, `tsc --noEmit`, `eslint` | Pengujian unit (`224` kasus pada checkpoint F05), validasi skema Zod/Pydantic, *rollback* *state store*, dan analisis statis CI (`.github/workflows/ci.yml`). |
| **ENV-02: Lokal Terintegrasi (`TL-01` / `ASM-04`)** | Lenovo IdeaPad Gaming 3 15ACH6 (Ryzen 5 5600H, RTX 3050 4 GB VRAM, 16 GB RAM, AC Power), Ollama lokal (`qwen2.5:3b`, `nomic-embed-text:latest`), proyek Supabase Cloud/Staging | Uji E2E lokal, *benchmark* `NFR-PERF-01..04`, kalibrasi ambang RAG `0,65` (`QA-S3-03`), SQL RLS editor, responsivitas `360px`. |
| **ENV-03: Penerapan Cloud 24/7 (*Profil Cloud `NFR-PRV-06`*)** | Next.js Vercel, FastAPI Render/Serverless (`AI_PROVIDER=gemini`), Supabase Cloud, dan Edge Functions (`admin-pengguna`, `hapus-akun-mandiri`) | Uji TLS HTTPS, persetujuan `CloudAiConsentDialog`, *live* `/admin`, `hapus-akun-mandiri` ≤ 10s, dan pekerjaan `pg_cron` pasif > 10 menit. |

---

## 3. Ruang Lingkup dan Jenis Pengujian (`8` Kategori)

| Jenis Pengujian | Sasaran Verifikasi | Alat / Metode | Status Saat Ini (`2026-12-27`) |
|---|---|---|---|
| **1. Pengujian Unit** | Logika bisnis, *parser*, skema Zod/Pydantic, *rollback* dan penguncian optimistis Zustand, *fallback* lokal | `unittest` (`46` kasus / `7` berkas), `node --test` (`14` kasus / `1` berkas), `Vitest` (`164` kasus / `37` berkas) = **`224` kasus** | **`224/224` PASS** (`F05`, `2026-12-30`, unit/mock) |
| **2. Pengujian Integrasi** | Alur antarkomponen (`Gateway ↔ FastAPI` *mock*, `Store ↔ Basis Data` *mock*, skrip kueri SQL RLS, kontrak RPC) | *Mock* Supabase/Fetch (`test_rag_pipeline.py`, `composer-task-mode.test.ts`), `verifikasi_crud_dan_rls.sql` | `Unit Tested` (*Mock* Lulus); `verifikasi_crud_dan_rls.sql` baru mencakup `6` tabel (perlu ekspansi `14` tabel) |
| **3. Pengujian End-to-End (E2E)** | Alur lengkap pengguna (`Pengujian 1–5`) di browser terhadap server dan basis data aktif | Pengujian manual/skenario browser | `Live Verified` pada Baseline `v1.0.0–v1.3.0 P1`; rute `P2` (`/kalender`, `/riwayat-aktivitas`, rekomendasi) dan `/maintenance` berstatus `Pending Live Verification` |
| **4. Verifikasi Lingkungan Live** | Migrasi `202612250001..202612270001`, Edge Functions, `pg_cron`, dan Google OAuth | Dasbor Supabase, SQL Editor, log *cloud* | Catatan historis katalog `2026-12-27` melaporkan cakupan `14` tabel (`rls=true`), *trigger*, `pg_cron`, serta 3 RPC `202612270001`; ini bukan bukti eksekusi runtime RPC. `monitoring_admin()`, `status_maintenance()`, `ubah_maintenance_admin()`, dan `cegah_siklus_tugas()` tetap `NOT RUN`. Catatan historis lain mencakup 2 Edge Functions, `/admin` dasar, dan `hapus-akun-mandiri` (`0` sisa), terbatas pada lingkungan/cakupan laporan saat itu; UAT UI `/maintenance` dan Google OAuth berstatus `Pending Live Verification` |
| **5. Pengujian Keamanan** | RLS isolasi akun, pemeriksaan *origin* CSRF, `401/404/429`, sanitasi XSS dan *prompt injection*, audit CVE | `test_p0_guards.py`, `test_p1_extraction.py`, `p0-ux-guards.test.tsx`, `QA-S3-01..02`, `npm/pip-audit` | *Prompt*/XSS/CSRF berstatus `Unit Tested`; `pip-audit`/`npm audit` CI berstatus `Blocked` (Tidak Ada di CI) |
| **6. Pengujian Kinerja** | Latensi RAG `<= 10s`, *cached* `<= 2s`, ekstraksi `<= 15s`, Matriks 100 tugas `<= 100ms` / render `<= 2s` | `QA-S3-04` (`ASM-04`), *benchmark* Node sintetis | `QA-S3-04` `Live Verified` (`v1.0.0`); `100`-task Node `Unit Tested` sintetis; *stopwatch* browser dan ekstraksi 5 dokumen berstatus `Pending Live Verification` |
| **7. Pengujian Kebergunaan dan Aksesibilitas** | Navigasi *keyboard*, label non-warna, mode gelap, *mobile* `360px` tanpa *horizontal scroll*, `axe-core` WCAG AA | `ruang-paham-a11y.test.tsx`, `QA-S3-06` (`360px`), `axe-core` | Sprint 3 `360px` `Live Verified`; `axe-core` komponen `P1/P2` berstatus `Not Implemented` |
| **8. Pemeriksaan Regresi dan Statis** | Pemeriksaan kompilasi, tipe, *lint*, panjang komponen `.tsx <= 200`, komentar `0` | `compileall`, `tsc --noEmit`, `eslint`, `.github/workflows/ci.yml` | Lulus Penuh pada *working tree* `2026-12-27` (`0` galat) |

---

## 4. Kriteria Masuk dan Keluar Pengujian (*Entry and Exit Criteria*)

### Kriteria Masuk (*Entry Criteria*)
- Kode terkompilasi tanpa galat sintaks; migrasi SQL terdokumentasi di `backend/supabase/migrations/`.
- Berkas `.env` lokal atau variabel *mock* CI tersedia tanpa mengekspos kunci rahasia.

### Kriteria Keluar Rilis Produksi (*Exit Criteria*)
1. **100%** pengujian unit otomatis lulus (`224/224`, `0` gagal, `0` dilewati) dan gerbang CI statis hijau (`tsc`, `eslint`, `compileall`, `next build`).
2. Seluruh cacat `Critical` dan `High` tertutup dan diverifikasi ulang (`DEF-01` s.d. `DEF-15` tertutup; cacat baru atau utang desain tercatat terbuka dengan prioritas).
3. Seluruh migrasi SQL hingga target rilis dan Edge Functions terverifikasi berjalan pada lingkungan Supabase target sebelum penandaan tag rilis produksi.


**Riwayat revisi terarah**

| Versi | Tanggal | Perubahan | Dasar |
|---|---|---|---|
| `2.1.1` | `2026-12-31` | Perbarui batas bukti F05 dan pisahkan persetujuan historis. | [DOC-R05](../audit/DOC-R05-REMEDIATION-2026-12-31.md) |
