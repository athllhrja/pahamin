# Changelog PahaMIn

Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) dan [Semantic Versioning](https://semver.org/).

## [Unreleased] — Cabang Sprint 3 (Menuju `v1.0.0`)

### Added & Changed (Implementasi Cabang Sprint 3)
- **Matriks Tugas Penuh (`FR-TASK-01`, `08`, `09`, `10`, `11`):** menambahkan drag-and-drop `@hello-pangea/dnd`, store Zustand (`web/stores/use-matrix-store.ts`), tipe domain bersama (`web/types/domain.ts`), skema Zod & helper perpindahan (`web/lib/schemas/matrix.ts`), mutasi Supabase + rollback (`web/lib/matrix/task-mutations.ts`), pilihan urgensi/kepentingan saat tambah tugas (`BR-01`), serta dialog ubah & hapus tugas (`web/components/matrix/`).
- **Setelan & Bantuan (`FR-SET-01` s.d. `07`):** menambahkan rute `/settings`, `/pengaturan`, `/bantuan`, `AppPreferencesProvider` untuk sinkronisasi tema/ukuran teks (`html[data-text-size]`), panel preferensi `profil_pengguna.preferensi`, FAQ interaktif, riwayat & form Zod `umpan_balik`, serta pembaruan `AppSidebar`, `AppHeader`, dan `web/proxy.ts`.
- **Hardening Keamanan, Responsif `360px` & Kalibrasi RAG (`DEF-06`, `DEF-07`, `DEF-08`, `DEF-09`, `DEF-10`, `DEF-11`):** menyelaraskan `loginSchema` `min(8)`, menambahkan `resolveSafeRedirectPath`, mengubah sinkronisasi `profil_pengguna` menjadi `UPDATE (diperbarui_pada)`, menutup celah z-index header dropdown, memperbaiki mobile drawer `< md` agar bebas overflow pada `360x780`, menyinkronkan tema gelap pada sidebar & header, memasang security headers (`web/next.config.ts`), memperbarui `next` & `eslint-config-next` ke `16.5.3` serta `npm --prefix web run build` (`exit 0`), mengkalibrasi `SIMILARITY_THRESHOLD = 0.65` (`api/core/config.py`), pinning eksak `api/requirements.txt`, serta `_prune_empty_buckets` di `api/core/security.py`.
- **CI Workflow, Pengujian Live & Artefak (`QA-S3-01` s.d. `QA-S3-07`, `DEF-12`):** memasang GitHub Actions CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)), menyelesaikan uji live RLS 2 akun, 5 PDF prompt injection, kalibrasi + 10 pertanyaan luar materi, benchmark `NFR-PERF-01` (`median 3.519s`), negative upload/kuota ke-11, UAT browser `360px`/keyboard (Chrome/Chromium, Edge, Firefox), memperbarui [SKPL v1.4](docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md) dan [DPPL v1.4](docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) ke status Baseline Sprint 3 (beserta kolom Penulis/PIC, konfirmasi `TL-01`/`TL-02` `qwen2.5:3b`, threshold `0,65`, dan rute aktual), menambahkan log [Code Review & Refactoring](docs/qa/CODE_REVIEW_DAN_REFACTORING.md), laporan [OO Metric Week 14](docs/qa/LAPORAN_OO_METRIC_WEEK14.md) beserta aset pengukurannya, serta [End-User Manual](docs/panduan/USER_MANUAL.md) sesuai kerangka dokumentasi Week #10, serta melengkapi [Pemodelan Prosedural & Navigasi Web](docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md), [verifikasi_crud_dan_rls.sql](backend/supabase/queries/verifikasi_crud_dan_rls.sql), dan [Class Diagram](docs/perancangan/Class_Diagram_PahaMIn.md).

- **Integrasi PR #1 (`feat/backend-finalization`, `f0bbedd` & `619d659`):** menyambungkan mode jawaban Ruang Paham (`santai`, `analogi`, `step-by-step`) end-to-end dengan validasi Zod & Pydantic ke prompt sistem RAG; memperkuat anti-prompt-injection endpoint `/summary` lewat `_format_summary_context()` (serialisasi JSON & escaping `\u003c`/`\u003e` + `SUMMARY_CONTEXT_POLICY`); memecah `_request_json()` di `api/clients/supabase_client.py` (`C / 11` → `B / 9`, `0` blok Grade `C+` di `api/`) dengan `api/tests/test_supabase_client.py`; menyelaraskan kontrak ke [DPPL v1.4](docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md), [Laporan QA Sprint 3](docs/qa/sprint-3-rencana-uat-keamanan.md), [Code Review & Refactoring](docs/qa/CODE_REVIEW_DAN_REFACTORING.md), dan [OO Metric Week 14](docs/qa/LAPORAN_OO_METRIC_WEEK14.md) (`19/19` unit test Python, `9/9` unit test Node, CI `#51014049919` `success`); serta menyelesaikan verifikasi live 3 mode (`santai` `11.382s`, `analogi` `11.191s`, `step-by-step` `13.488s` + `insufficient_context` + `422`), `_request_json` Supabase live (`401`/`404`/`READY`/cache/`8` pesan), dan ulang `5` PDF `QA-S3-02` + map-reduce pada `/summary` (XSS & map-reduce bersih `0` marker; `qwen2.5:3b` masih memparafrase sebagian teks sisipan di PDF pendek tanpa kebocoran system prompt/tenant).

- **Dukungan OAuth Callback & Microsoft (`azure`):** mengganti tombol sosial Apple (``) pada [login-form.tsx](web/components/auth/login-form.tsx) menjadi **Microsoft (`azure`)** melalui komponen [social-auth-buttons.tsx](web/components/auth/social-auth-buttons.tsx), serta menambahkan route handler PKCE [web/app/auth/callback/route.ts](web/app/auth/callback/route.ts) (`exchangeCodeForSession` + `buildOAuthCallbackUrl` + sinkronisasi `profil_pengguna` & penanganan `auth_error=oauth`) untuk seluruh provider OAuth (`google`, `github`, `azure`), lengkap dengan unit test pada [ruang-paham.test.mjs](web/tests/ruang-paham.test.mjs).

- **OAuth Discord (`discord`):** mengganti provider Microsoft pada tombol login dan konfigurasi provider. Callback PKCE tetap digunakan untuk Google, GitHub, dan Discord.

### Pending sebelum Tag Rilis `v1.0.0`
- Pengujian login Discord langsung menunggu konfigurasi provider pada Supabase.
- Eksekusi manual [verifikasi_crud_dan_rls.sql](backend/supabase/queries/verifikasi_crud_dan_rls.sql) di SQL Editor Supabase Dashboard oleh pemilik proyek.
- Menunggu potensi PR frontend susulan (jika ada), lalu mengunci RTM final sebelum tag `v1.0.0`.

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
