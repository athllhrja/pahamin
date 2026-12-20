# Changelog PahaMIn

Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) dan [Semantic Versioning](https://semver.org/).

## [Unreleased] — Target Sprint 3 (`v1.0.0`)

### Rencana & Sisa Lingkup SKPL v1.3
- Menambahkan drag-and-drop (`@hello-pangea/dnd`), state global Zustand, pilihan urgensi/kepentingan saat tambah tugas, serta ubah/hapus tugas pada `/matrix` (`FR-TASK-01`, `FR-TASK-10`, `FR-TASK-11`).
- Mengimplementasikan halaman `/settings` (`/pengaturan`) dan `/bantuan` untuk preferensi (`profil_pengguna.preferensi`), FAQ statis, serta form `umpan_balik` (`FR-SET-01` s.d. `FR-SET-07`).
- Menambahkan security headers di `web/next.config.ts` (`NFR-SEC-16`), memperbarui `next` dari `16.3.5` (`GHSA-vcvr-r3jv-pc5j`), dan menyelaraskan `min(8)` pada `loginSchema` (`web/lib/schemas/auth.ts`).
- Menutup celah open redirect `nextPath` (`!nextPath.startsWith("//")`), memperbaiki label `"Sign In"` / tautan `"Forgot Password?"` ke `/register`, serta menambahkan pemeriksaan `{ error }` pada `upsert` `profil_pengguna` dan `console.error` pada blok `catch` (`web/components/auth/login-form.tsx`, `web/components/auth/register-form.tsx`, `web/components/profile/profile-view.tsx`).
- Menambahkan validasi Zod untuk form `MatrixView` & `ProfileView` serta mengaktifkan atau merapikan tombol placeholder `Mic` (`web/components/matrix/matrix-view.tsx`, `web/components/ruang-paham/chat-composer.tsx`).
- Melakukan pinning versi eksak pada `api/requirements.txt` dan membersihkan key bucket kosong di `_rate_buckets` (`api/core/security.py`).
- Menjalankan verifikasi penuh Sprint 3 (`QA-S3-01` s.d. `QA-S3-07`: isolasi RLS 2 akun langsung, 5 PDF prompt injection, kalibrasi threshold + 10 pertanyaan luar materi, benchmark `NFR-PERF-01`, uji negatif/kuota upload, keyboard/`360px`, dan `npm run build` produksi pada jaringan aktif + CI).
- Melengkapi artefak materi kuliah: DFD Level 0/1 + PSPEC/Decision Table `BR-01`, Webpage Navigation Map aktual, skrip SQL `INSERT` & `SELECT` untuk seluruh 6 tabel, serta penyelarasan akhir `docs/perancangan/Class_Diagram_PahaMIn.md`.
- Merapikan kategori direktori dokumentasi pada `docs/` (`spesifikasi/`, `perancangan/`, `design-reference/`, `arsip/`).

---

## [0.3.0] — 2026-12-20 (Sprint 2: Integrasi RAG End-to-End & Baseline `main`)

### Added
- **Next.js Server Gateway (`DD-01`):** route handler `/api/ai/process`, `/api/ai/summary/[document_id]`, dan `/api/ai/chat` ([web/lib/ai/gateway.ts](web/lib/ai/gateway.ts), [web/lib/ai/csrf.ts](web/lib/ai/csrf.ts)) dengan pengecekan CSRF (`Origin` + `application/json`), autentikasi sesi SSR, penerusan JWT, `X-Request-ID`, timeout 65 detik, dan `Cache-Control: no-store`.
- **Integrasi Ruang Paham End-to-End:** upload PDF → metadata `dokumen` → `POST /api/ai/process` → polling status 2 detik (`DD-05`) → panel Ringkas Materi (`SummaryService`) → RAG Chat bersitasi `Sumber: Halaman X` dan fallback `insufficient_context` (`Di luar cakupan materi`).
- **Migrasi Database Reproducible:** 5 file SQL migration di `backend/supabase/migrations/` (`202611180001_forms.sql` s.d. `202612040003_timeout_dokumen.sql`) mencakup 6 tabel domain, ekstensi `pgvector`, fungsi `cari_potongan`, trigger kuota & streak, RLS, bucket privat `dokumen-pdf`, dan job `pg_cron`.
- **Pengujian & Dokumentasi QA:** 12 unit test backend (`api/tests/test_rag_pipeline.py`), 4 unit test frontend/gateway (`web/tests/ruang-paham.test.mjs`), uji kontrak API live (`403`/`401`/`422`/`404`), serta laporan QA & DUPL di `docs/qa/`.
- **Runbook & Restrukturisasi Dokumen:** `docs/panduan/RUNBOOK_LOKAL.md`, pemisahan konsolidasi `docs/manajemen-proyek/` (`PC/` & `PMP/`), serta penyelarasan versi `0.3.0` di `web/package.json` dan `api/main.py`.

### Fixed
- Menyamakan default `STORAGE_BUCKET` di `api/core/config.py` menjadi `"dokumen-pdf"` dan menyelaraskan `kode_error` menjadi `"INVALID_PDF"` di `api/services/pdf_service.py` (sesuai DPPL 4.2).
- Memperbaiki error izin kolom `42501` saat insert `dokumen` dengan mengandalkan `DEFAULT 'PENDING'` pada database (`web/lib/ai/ruang-paham-actions.ts`).
- Menambahkan penghapusan objek Storage `dokumen-pdf` sebelum penghapusan baris `dokumen` (`removeDocumentAndStorage`) dan pemeriksaan `{ error }` eksplisit di `RuangPahamView` & `MatrixView`.
- Menambahkan filter `.eq("status_proses", "READY")` untuk statistik `File diunggah` pada `web/app/profile/page.tsx` (`FR-PROF-02`).

### Changed
- Memecah komponen Ruang Paham (`chat-composer.tsx`, `chat-message-list.tsx`, `document-status-banner.tsx`, `use-ruang-paham.ts`) agar tetap modular dan ≤ 200 baris per berkas `.tsx`.
- Menggabungkan branch `Backend-AI-FastAPI` (`afdd8f9`), `Frontend-Auth-Login` (`09f49e6`), dan `chore/rapikan-docs` (`b30882f`) ke `main`.

---

## [0.2.0] — 2026-10-27 (Sprint 1: Modul Autentikasi, UI Inti & Engine AI Terpisah)

### Added
- **Frontend (`Frontend-Auth-Login`, `86e2d9d`, `3c2f10b`):** halaman `/login`, `/register`, proteksi sesi `web/proxy.ts`, validasi Zod (`web/lib/schemas/auth.ts`), UI awal `/ruang-paham`, `/matrix`, `/profile`, serta Sequence Diagram Login (`docs/perancangan/Class_Diagram_PahaMIn.md` Bab 8).
- **Backend AI (`Backend-AI-FastAPI`, `afdd8f9`):** layanan FastAPI lengkap sesuai DPPL v1.3 (`DocumentProcessingService`, `SummaryService`, `RagChatService`, `OllamaClient`, `SupabaseClient`, autentikasi JWT, sliding-window rate limiter, handler error terstruktur, dan penghapusan CORS wildcard).
- **Dokumentasi Model & Manajemen Proyek (`989b1f5`–`83113b7`):** `docs/perancangan/Class_Diagram_PahaMIn.md` dan artefak Project Charter & PMP.

---

## [0.1.0] — 2026-10-07 (Sprint 0: Inisiasi, Spesifikasi & Desain)

### Added
- **Scaffolding Awal (`9749856`, `e5f7413` / tag `VersiAwal`):** kerangka monorepo `web/` (Next.js, Tailwind CSS v4, shadcn/ui, Supabase client) dan `api/` (FastAPI `GET /health`), `.cursorrules`, serta 31 ekspor layar Figma (`docs/design-reference/figma-exports/`).
- **Spesifikasi & Perancangan (`9bb7d8c`–`fdd2a69`):** `docs/spesifikasi/project-requirements.md` (PRD v2.0), `docs/design-reference/design-brief.md`, `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.3.md`, `docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.3.md`, dan temuan audit keamanan/cleanup awal (`3abcee7`).
