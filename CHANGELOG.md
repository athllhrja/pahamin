# Changelog PahaMIn

Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) dan [Semantic Versioning](https://semver.org/).

## [Unreleased] — perubahan setelah rilis `v2.1.0`

### Changed
- PR #5 (`fd80751`, merge commit) memperbarui responsivitas antarmuka Ruang Paham dan Matriks melalui 19 berkas `web/`, termasuk layout, komponen Matrix/Ruang Paham, stylesheet, dan konfigurasi Next.js. Catatan ini merujuk pada delta aktual `git diff v2.1.0..HEAD`; tidak mengubah atau mengklaim penutupan temuan F01.
- `README.md` memperbarui nama institusi menjadi Telkom University Surabaya (`bc81882`).

### Documentation
- Mengintegrasikan laporan F01 dan register bukti ke DUPL; total tetap 40 kasus (`11 PASS`, `3 FAIL`, `26 BLOCKED`) dan F01 tetap `OPEN / PARTIAL`. Tidak ada perbaikan defect, uji ulang, atau pembukaan status BLOCKED yang dicatat dalam perubahan pascarilis (`0b47733`).
- Mencatat persetujuan dokumen DUPL/RTM secara terpisah dari status uji dan sign-off rilis, lalu menghapus salinan DOCX duplikat (`9ab1058`, `8ab8205`).
- Carry-forward pengembangan berikutnya: `D-01/F01-DOC-02` (`P1`), `D-02/F01-SEC-05` (`P2`), `D-03/F01-SEC-03` (`P2`), serta 26 kasus BLOCKED. ID, hasil aktual, prioritas, penyebab, dan bukti dirangkum di [backlog F01](docs/testing/backlog-f01.md) dengan acuan [Laporan F01](docs/qa/LAPORAN_PENGUJIAN_F01.md) dan [DUPL §3.3/§4](docs/testing/DUPL.md).

---

## [2.1.0] — 2027-01-01 *(Stable release — tag `v2.1.0`, commit `180c921`)*

### Added
- Composer Ruang Paham mendukung mode input tugas dengan area teks yang menyesuaikan ukuran dan kartu dokumen yang dapat diciutkan (`dbecbdb`).
- Paket bukti pengujian live untuk profil, mata kuliah, matriks, kalender, produktivitas, dan isolasi akun dicatat di dokumentasi QA (`6699c04`, `9735299`).

### Changed
- Refaktor frontend memindahkan klasifikasi tugas ke `web/lib/tasks/` dan menyatukan komponen pengaturan di `web/components/settings/` tanpa mengubah rute publik (`7c08c88`).
- Dokumentasi SKPL, DPPL, DUPL, panduan pengguna, serta catatan audit disederhanakan dan direkonsiliasi (`19bdbfc`, `8dbe9c5`).

### Fixed
- Alur konfirmasi tugas dan pengalaman composer Ruang Paham disesuaikan; endpoint Next.js konfirmasi tugas dihapus setelah alur ditangani di modul tugas (`3f65a5c`, `dbecbdb`).
- Status dan bukti pengujian live/otomatis diperjelas dalam dokumen QA; item yang belum diuji tetap dicatat sebagai terbuka (`9735299`, `1176b18`).

### Performance
- Deteksi beban kalender dioptimalkan (`4f21d95`).

### Documentation
- Editorial, konsistensi lintas dokumen, integritas repository, dan baseline release direkonsiliasi (`36f7198`, `f164186`, `19bdbfc`).
- Laporan OO metric dan dokumentasi pengujian diperbarui, termasuk hasil yang dilaporkan `224/224` pengujian otomatis pada commit `71c4d0e`; hasil ini tidak dijalankan ulang sebagai bagian dari persiapan release ini.

### Verification Notes
- Tag remote `v2.1.0` adalah annotated tag (`13fcbb4b59a0f756900af7dfe990bdf287baab6d`) yang menunjuk commit rilis `180c921eb7e2fabc3882dafec610ceaba6131d0b`; GitHub Releases mencatat `PahaMIn v2.1.0` sebagai published, bukan draft/prerelease.
- Baseline pembandingnya tag remote `v2.0.0` yang peeled ke `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`. `224/224` tetap merujuk hasil yang didokumentasikan pada `71c4d0e`, bukan eksekusi ulang persiapan release.
- HEAD `origin/main` saat pembaruan ini `bc81882032146ffa9a0cd7c94294a232adaff56a`, 14 commit setelah tag release. Delta `v2.1.0..HEAD` mencakup laporan/bukti QA, dokumen DUPL/RTM, perubahan UI pada 19 berkas `web/` yang masuk melalui PR #5 (`fd80751`), dan pembaruan nama institusi di `README.md` (`bc81882`); jadi perubahan pascarilis tidak terbatas pada `docs/`. Perubahan tersebut tidak mengubah artefak tag `v2.1.0` dan belum membentuk release aplikasi baru.
- Pada commit tag `v2.1.0`, `api/` dan `backend/supabase/` tidak memiliki perubahan fitur dibanding baseline; versi metadata API diselaraskan ke `2.1.0` untuk release.

---

## [2.0.0] — 2026-12-27 *(Rilis `v2.0.0` — Tag `origin` & Commit `37d39cf`)*

### Added, Changed & Documentation (`Paket P2` + `dashboardAdmin` + Standardisasi Dokumentasi)
- **Sinkronisasi Versi Aplikasi (`web/` & `api/`):** memutakhirkan versi [`web/package.json`](web/package.json), [`web/package-lock.json`](web/package-lock.json), dan [`api/main.py`](api/main.py) ke `2.0.0` agar selaras dengan lingkup ekspansi `14` tabel (`P0 + P1 + P2` + `dashboardAdmin`).
- **Database `P2` & `dashboardAdmin`:** [`202612260003_p2_features.sql`](backend/supabase/migrations/202612260003_p2_features.sql) menambahkan kolom `prasyarat_tugas_id` (trigger anti-siklus `cegah_siklus_tugas`), `estimasi_menit`, `aturan_ulang` pada `tugas`; tabel `agenda_akademik` & `riwayat_aktivitas`; kolom `dokumen.versi` + policy Storage `pdf_update`; serta `pesan_chat.versi_dokumen`. Ditambah [`202612270001_admin_monitoring_maintenance.sql`](backend/supabase/migrations/202612270001_admin_monitoring_maintenance.sql) (*tabel `pengaturan_sistem rls=true`, `monitoring_admin()`, `status_maintenance()`, & `ubah_maintenance_admin()` terverifikasi live di Supabase `2026-12-27`*).
- **Backend AI (`api/`):** menambahkan layanan [`recommend_service.py`](api/services/recommend_service.py), endpoint `POST /tasks/recommend` (ber-rate-limit `5/menit` dengan fallback lokal), dan dukungan `bump_version` pada `/documents/process`.
- **Frontend (`web/`):** menambahkan rute [`/kalender`](web/app/kalender/page.tsx) (Kalender Akademik & peringatan bentrok ujian `DT-06`), [`/riwayat-aktivitas`](web/app/riwayat-aktivitas/page.tsx) (riwayat aktivitas & ekspor portabel JSON/CSV), [`/api/tasks/recommend`](web/app/api/tasks/recommend/route.ts), kartu beban mingguan (`WeeklyWorkloadCard`), dependensi + pengulangan tugas + estimasi durasi di Matriks, pembaruan versi PDF & badge histori chat versi sebelumnya, pembukaan langsung kondisi **Notebook baru** pasca-login melalui [`/ruang-paham?new=1`](web/app/ruang-paham/page.tsx) (`resolvePostAuthDestination` di [`web/lib/schemas/auth.ts`](web/lib/schemas/auth.ts) & [`RuangPahamView`](web/components/ruang-paham/ruang-paham-view.tsx)) sembari menjaga daftar dokumen sidebar tetap utuh, perluasan `/admin` (`AdminMonitoring.tsx`, `MaintenancePanel.tsx`, halaman publik [`/maintenance`](web/app/maintenance/page.tsx), guard `proxy.ts` ber-cache TTL `10s`, & rate limiter login `5/15m` + `timingSafeSecretEqual` di [`rate-limit.ts`](web/lib/admin/rate-limit.ts)), serta kamus lokalisasi ID/EN parsial ([`translations.ts`](web/lib/i18n/translations.ts)) pada 8 berkas UI inti (`200/200` unit test otomatis lulus lokal).
- **Governance & Standardisasi Dokumentasi (`2026-12-27`):** menyusun laporan audit [`repository-documentation-audit.md`](docs/audit/repository-documentation-audit.md), menstandarkan struktur `docs/requirements/` (`SKPL v2.1.0`), `docs/design/` (`DPPL v2.1.0`), `docs/diagrams/`, `docs/testing/` (`RTM v2.1.0`, `DUPL v2.1.0`), `docs/decisions/architecture-decision-records/` (`ADR-01..15`), dan `docs/governance/`, serta mencatat jujur status *Developer-Reported Local Run* dan item *Pending Archived Live Evidence*.

---

## [1.3.0] — 2026-12-26 (Implementasi & Verifikasi Live Paket `P0` + Paket `P1` Blueprint `v2.0`)

### Paket `P0` — Keamanan, Privasi, Konkurensi Optimistik, & Integritas RAG
- **Database & Edge Function:** menambahkan migrasi [`202612260001_p0_alignment.sql`](backend/supabase/migrations/202612260001_p0_alignment.sql) (`embed_provider`, `embed_model`, konsistensi metadata RAG) dan Edge Function [`hapus-akun-mandiri`](backend/supabase/functions/hapus-akun-mandiri/index.ts) + Server Action [`web/app/profile/actions.ts`](web/app/profile/actions.ts) untuk penghapusan akun mandiri beserta pembersihan otomatis seluruh PDF di bucket privat `dokumen-pdf`.
- **Integritas AI & Keamanan (`BR-13`, `BR-15`, `BR-16`, `BR-19`, `BR-20`):** menyeragamkan batas input chat `1000` karakter, validasi kompleksitas kata sandi `BR-19` pada registrasi dan reset password, rate limit `5/menit` pada pembuatan/regenerasi ringkasan tanpa memotong pembacaan cache, penolakan query RAG saat `embed_provider`/`embed_model` tidak cocok (`409 EMBED_PROVIDER_MISMATCH`), sanitasi *prompt injection* ringkasan, verifikasi sitasi deterministik, penghapusan frasa pembuat kuis, pemisahan error gagal PDF permanen (`Unggah ulang PDF valid`) vs sementara (`Coba lagi`), serta dialog persetujuan privasi mode Cloud AI (`Gemini`).
- **Sinkronisasi Preferensi & Optimistic Locking (`BR-21`):** menyinkronkan gaya penjelasan AI (`chatStyle`) ke `profil_pengguna.preferensi`, memperbarui statistik profil `ProfileStatsCard` (`4` metrik termasuk tugas diselesaikan & pertanyaan chat), validasi tanggal tenggat lampau + dialog konfirmasi retrospektif, serta *Optimistic Locking* mutasi Matriks Tugas memakai `diperbarui_pada`.

### Paket `P1` — Perencanaan Akademik, Siklus Tugas, Ekstraksi PDF AI, Produktivitas, & Pengingat
- **Database `P1`:** menambahkan migrasi [`202612260002_p1_features.sql`](backend/supabase/migrations/202612260002_p1_features.sql) berisi tabel `periode_semester`, `mata_kuliah`, `tugas_dokumen`, dan `notifikasi_pengguna` ber-RLS + *column-level grant*, kolom `status_tugas`/`selesai_pada`/`matkul_id` pada `tugas` (beserta trigger `selaraskan_status_tugas`), serta `kategori`/`matkul_id`/`diarsipkan` pada `dokumen` (beserta trigger kuota aktif `<= 10` & total arsip `<= 30`).
- **Backend AI (`api/`):** menambahkan layanan [`extraction_service.py`](api/services/extraction_service.py) dan endpoint `POST /documents/{document_id}/extract-tasks` ber-rate-limit `5/menit` (mengembalikan draf *Human-in-the-Loop* tanpa menulis ke tabel `tugas`), serta guard `BR-03` untuk dokumen terarsip (tetap mengizinkan baca cache ringkasan, memblokir chat/regenerasi/ekstraksi).
- **Frontend `P1` (`web/`):** menambahkan rute [`/mata-kuliah`](web/app/mata-kuliah/page.tsx) (CRUD periode semester & mata kuliah), [`/produktivitas`](web/app/produktivitas/page.tsx) (statistik ketepatan waktu zona `Asia/Jakarta` & sebaran kuadran), dukungan siklus status `TODO`/`IN_PROGRESS`/`DONE`/`ARCHIVED`, eskalasi manual `Decide → Do` pada tugas terlambat, tautan mata kuliah & dokumen pada Matriks, kategori/arsip dokumen + UI review ekstraksi tugas PDF di Ruang Paham, ambang pengingat `1..7` hari pada Setelan, serta sinkronisasi notifikasi idempoten lintas perangkat (`notifikasi_pengguna`).
- **Dokumentasi & QA:** menerbitkan blueprint [`SKPL v2.0`](docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md) & [`DPPL v2.0`](docs/perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md), memperbarui [`RTM_PahaMIn.md`](docs/qa/RTM_PahaMIn.md) (`73/87 FR` terverifikasi live + unit) dan [`DUPL_PahaMIn_INTERCORP.md`](docs/qa/DUPL_PahaMIn_INTERCORP.md), dengan hasil **`173/173`** uji lokal (`43/43` Python `unittest`, `11/11` Node test, `119/119` Vitest, `tsc`, `eslint`, `next build`) serta verifikasi live Supabase & aplikasi web lokal.

---

## [1.2.0] — 2026-12-26 (Panel Admin `/admin`, `GET /llm/limits`, Link Preview HD, & Polish UI)

### Added & Changed

- **Integrasi Panel Admin Operasional (`/admin`, `feat/admin-integration`):** mengintegrasikan panel `/admin` dari `feat/revisi-pahamin` ke basis terbaru `main` dengan perbaikan keamanan & kompatibilitas arsitektur:
  - **Database & Edge Function:** menambahkan migrasi [202612250001_admin.sql](backend/supabase/migrations/202612250001_admin.sql) (`public.admin_pahamin`, kolom `umpan_balik.status`, serta RPC terproteksi `akses_admin()`, `ringkasan_admin()`, `pengguna_admin()`, `umpan_balik_admin()`, `ubah_status_admin()`) dan Supabase Edge Function [admin-pengguna/index.ts](backend/supabase/functions/admin-pengguna/index.ts) yang mengisolasi `SUPABASE_SERVICE_ROLE_KEY` hanya di Edge Function.
  - **Backend AI (`api/`):** menambahkan `LLM_CONTEXT_TOKENS` di [api/core/config.py](api/core/config.py) & [api/clients/ollama_client.py](api/clients/ollama_client.py), skema `LlmLimits` (`ollama` & `gemini`) di [api/schemas.py](api/schemas.py), serta endpoint terautentikasi JWT `GET /llm/limits` (`Depends(get_current_user)`) di [api/routers/chat.py](api/routers/chat.py) beserta unit test [api/tests/test_llm_limits.py](api/tests/test_llm_limits.py) (`34/34` Python `unittest` lulus).
  - **Frontend (`/admin`, Link Preview HD & Polish Layout):** menambahkan rute [web/app/admin/page.tsx](web/app/admin/page.tsx), [loading.tsx](web/app/admin/loading.tsx), `AdminContent`, `AdminFilters`, `AdminPanels`, `AdminSkeletons`, `FeedbackStatus`, `LlmLimits`, `UserActions`, `AdminLogo`, validasi Zod RPC admin di [web/lib/schemas/admin.ts](web/lib/schemas/admin.ts), store demo pengembangan lokal [web/lib/admin/demo.ts](web/lib/admin/demo.ts), perbaikan `logoutAdmin()` (`signOut({ scope: "local" })`) di [web/app/admin/actions.ts](web/app/admin/actions.ts), verifikasi paralel `Promise.all` pada [web/lib/supabase/admin.ts](web/lib/supabase/admin.ts), `<Suspense>` streaming, serta animasi transisi halus (`ui-enter`, hover lift, & respeks `prefers-reduced-motion`); meningkatkan logo [web/app/icon.png](web/app/icon.png) & [web/public/logo_pahamin.png](web/public/logo_pahamin.png) ke `512x512` dan menambahkan [opengraph-image.png](web/app/opengraph-image.png) / [twitter-image.png](web/app/twitter-image.png) `1200x630` + `metadataBase`/`openGraph` di [web/app/layout.tsx](web/app/layout.tsx) agar *link preview* saat membagikan tautan aplikasi tampil tajam tanpa *pixelated*; mengekstrak [sidebar-brand.tsx](web/components/layout/sidebar-brand.tsx), dan memutakhirkan [README.md](README.md) berorientasi tautan live `https://pahamin-web.vercel.app` (`99/99` Vitest across `25` berkas & `9/9` Node test = **`142/142`** unit test lulus).
- **Konfigurasi Serverless Vercel Backend (`api/`):** menambahkan [api/vercel.json](api/vercel.json) (`maxDuration: 300`, `excludeFiles` `.venv`/`tests`), [api/.vercelignore](api/.vercelignore), serta resolusi `sys.path` pada [api/main.py](api/main.py) agar backend FastAPI dapat dideploy sebagai project Vercel terpisah bersama `PROCESS_PDF_SYNC=true` tanpa memerlukan kartu kredit.

---

## [1.1.0] — 2026-12-25 (Cloud AI Opsional 24/7 & Sinkronisasi IEEE 830 / 1016)

### Added & Changed
- **Dukungan Provider AI Cloud Opsional (`AI_PROVIDER=gemini`) untuk Hosting 24/7:** menambahkan [api/clients/ai_client.py](api/clients/ai_client.py) (`AiClient`, `create_ai_client`) dan [api/clients/gemini_client.py](api/clients/gemini_client.py) menggunakan `urllib.request` standar Python (tanpa tambahan dependensi `pip`), mendukung `gemini-embedding-001` dengan pemotongan dimensi ke `768` + normalisasi L2 (kompatibel langsung dengan skema `vector(768)` Supabase) serta `gemini-2.5-flash` (`JSON` & *thought filtering*), dengan `10` pengujian unit baru (`31/31` Python `unittest` lulus) pada [api/tests/test_gemini_client.py](api/tests/test_gemini_client.py).
- **Mode Pemrosesan PDF Sinkron Opsional (`PROCESS_PDF_SYNC`):** menambahkan konfigurasi `PROCESS_PDF_SYNC`, `SIMILARITY_THRESHOLD` berbasis environment, dan validasi `AI_PROVIDER`/`GEMINI_API_URL` di [api/core/config.py](api/core/config.py) serta [api/services/pdf_service.py](api/services/pdf_service.py) / [api/routers/documents.py](api/routers/documents.py) untuk kompatibilitas hosting *serverless*, sembari mempertahankan default lokal `AI_PROVIDER=ollama` dan `PROCESS_PDF_SYNC=false` seperti rilis `v1.0.0`.
- **Dokumentasi Hosting Cloud Gratis:** menambahkan panduan konfigurasi Vercel + Render Free + Google Gemini API pada [api/.env.example](api/.env.example), [RUNBOOK_LOKAL.md](docs/panduan/RUNBOOK_LOKAL.md), dan [README.md](README.md).

### Documentation & Traceability Sync (IEEE 830 / IEEE 1016)
- **Rekonsiliasi Penuh `SKPL` – `DPPL` – `RTM` – `DUPL`:** menyelaraskan [RTM_PahaMIn.md](docs/qa/RTM_PahaMIn.md) ke baseline eksak **55 `FR-*` & 42 `NFR-*`** (`53` FR + `34` NFR `PASS` dan catatan jujur butir khusus), memperbarui [SKPL v1.4](docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md) (antarmuka eksternal IEEE 830, pemisahan batas SRS vs SDD, dan riwayat status `Final`), memutakhirkan [DPPL v1.4](docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) (`FR-TASK-12` kolom `tenggat` pada ERD/kamus data/UI, dekomposisi aktual `api/` & `web/`, `/api/tasks/*`, ADR `DD-01`–`DD-07`, strategi deployment/rollback/backup-recovery `3.3`, serta pemetaan eksplisit `55/55 FR` & `42/42 NFR`), serta menyinkronkan [Class_Diagram_PahaMIn.md](docs/perancangan/Class_Diagram_PahaMIn.md) (`Task.tenggat` & `AiClient`) dan [DUPL_PahaMIn_INTERCORP.md](docs/qa/DUPL_PahaMIn_INTERCORP.md) (`99/99` unit test).

### Notes
- Mengaktifkan `AI_PROVIDER=gemini` mengirim teks potongan PDF dan pertanyaan pengguna ke Google Gemini API (berbeda dari mode bawaan lokal `v1.0.0` `AI_PROVIDER=ollama`), serta menyarankan pengunggahan ulang PDF apabila beralih provider embedding pada akun yang sama agar ruang vektor tetap seragam.

---

## [1.0.0] — 2026-12-25 (Sprint 3: Rilis Penuh PahaMIn)

### Added & Changed (Implementasi Cabang Sprint 3)
- **Matriks Tugas Penuh & Input Tugas Bahasa Natural (`FR-TASK-01`, `08`, `09`, `10`, `11`):** menambahkan drag-and-drop `@hello-pangea/dnd`, store Zustand terpusat ([matrix-store.ts](web/lib/stores/matrix-store.ts), [task-draft-store.ts](web/lib/stores/task-draft-store.ts)), tipe domain & skema Zod ([matrix.ts](web/lib/schemas/matrix.ts)), *scroll internal* 2×2 (`QuadrantCard`, `TaskCard`), input bahasa natural + review draf dua tahap (`/api/tasks/parse`, `/api/tasks/confirm` dengan fallback lokal), `ManualTaskForm`, `EditTaskPopover`, `DeleteTaskDialog`, dukungan `tenggat` ([202612240001_tugas_tenggat.sql](backend/supabase/migrations/202612240001_tugas_tenggat.sql) + fallback runtime), serta sinkronisasi Realtime (`useMatrixRealtime`).
- **Setelan, Gaya Penjelasan Chat & Bantuan (`FR-SET-01` s.d. `07`):** menambahkan rute `/settings`, `/pengaturan`, `/pengaturan/chat`, dan `/bantuan`, `AppPreferencesProvider`, panel preferensi `profil_pengguna.preferensi`, `ChatSettingsView` yang tersambung langsung ke `useRuangPahamStore`, FAQ interaktif, form Zod `umpan_balik`, serta komponen shell terpadu [WorkspaceShell](web/components/layout/workspace-shell.tsx), [AppSidebar](web/components/layout/app-sidebar.tsx), `SidebarNav`, `SidebarDocuments`, dan [AppHeader](web/components/layout/app-header.tsx).
- **Hardening Keamanan, Responsif `360px` & Kalibrasi RAG (`DEF-06`..`DEF-14`):** menyelaraskan `loginSchema` `min(8)`, menambahkan `resolveSafeRedirectPath`, halaman `/forgot-password` & `/reset-password` (termasuk recovery PKCE `?code=`), mengubah sinkronisasi `profil_pengguna` di `authApi.ts` & `/auth/callback` menjadi `UPDATE (diperbarui_pada)`, mengekstrak `AuthField` sehingga seluruh `.tsx` ≤ 200 baris, menutup celah CSRF & `getUser()` di `/api/tasks/*`, membuka `microphone=(self)` pada `Permissions-Policy`, memasang security headers (`web/next.config.ts`), memperbarui `next` & `eslint-config-next` ke `16.5.3`, mengkalibrasi `SIMILARITY_THRESHOLD = 0.65` (`api/core/config.py`), pinning eksak `api/requirements.txt`, serta `_prune_empty_buckets` di `api/core/security.py`.
- **CI Workflow, Audit Merge Opsi B & Vitest (`QA-S3-01`..`07`, `DEF-12`..`14`):** memasang GitHub Actions CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) lengkap dengan unit test Vitest (`npm --prefix web test`, `55/55`), menyatukan [ruang-paham-store.ts](web/lib/stores/ruang-paham-store.ts) agar memanggil FastAPI RAG `/api/ai/*` secara nyata + menghapus modul duplikat lama, serta mendokumentasikan hasil audit & rekonsiliasi pada [AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md](docs/qa/AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md) dan menyelaraskan [AUTH_BACKEND_STATUS.md](docs/qa/AUTH_BACKEND_STATUS.md) / [BACKEND_REQUIREMENTS.md](docs/arsip/BACKEND_REQUIREMENTS.md).

- **Integrasi PR #1 (`feat/backend-finalization`, `f0bbedd` & `619d659`):** menyambungkan mode jawaban Ruang Paham (`santai`, `analogi`, `step-by-step`) end-to-end dengan validasi Zod & Pydantic ke prompt sistem RAG; memperkuat anti-prompt-injection endpoint `/summary` lewat `_format_summary_context()` (serialisasi JSON & escaping `\u003c`/`\u003e` + `SUMMARY_CONTEXT_POLICY`); memecah `_request_json()` di `api/clients/supabase_client.py` (`C / 11` → `B / 9`, `0` blok Grade `C+` di `api/`) dengan `api/tests/test_supabase_client.py`; menyelaraskan kontrak ke [DPPL v1.4](docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md), [Laporan QA Sprint 3](docs/qa/sprint-3-rencana-uat-keamanan.md), [Code Review & Refactoring](docs/qa/CODE_REVIEW_DAN_REFACTORING.md), dan [OO Metric](docs/qa/LAPORAN_OO_METRIC.md) (`19/19` unit test Python, `9/9` unit test Node, CI `#51014049919` `success`); serta menyelesaikan verifikasi live 3 mode (`santai` `11.382s`, `analogi` `11.191s`, `step-by-step` `13.488s` + `insufficient_context` + `422`), `_request_json` Supabase live (`401`/`404`/`READY`/cache/`8` pesan), dan ulang `5` PDF `QA-S3-02` + map-reduce pada `/summary` (XSS & map-reduce bersih `0` marker; `qwen2.5:3b` masih memparafrase sebagian teks sisipan di PDF pendek tanpa kebocoran system prompt/tenant).

- **Dukungan OAuth Callback, Discord/GitHub Live & Perbaikan UAT Akhir (`DEF-15`):** menyambungkan callback PKCE [web/app/auth/callback/route.ts](web/app/auth/callback/route.ts) (`exchangeCodeForSession` + `buildOAuthCallbackUrl` + sinkronisasi `profil_pengguna` & penanganan `auth_error=oauth`) melalui [social-auth-buttons.tsx](web/components/auth/social-auth-buttons.tsx) dan [login-form.tsx](web/components/auth/login-form.tsx), menggabungkan `origin/feat/discord-oauth`, menambah pemulihan *quick prompt* & *keyword fallback* RAG ([rag_retrieval.py](api/services/rag_retrieval.py), [rag_service.py](api/services/rag_service.py)), auto-collapse ringkasan & ruang chat fleksibel ([ruang-paham-store.ts](web/lib/stores/ruang-paham-store.ts), [chat-workspace.tsx](web/components/ruang-paham/chat-workspace.tsx)), kalender klik tenggat + pencegahan `focus-out` dialog ([deadline-calendar.tsx](web/components/tasks/deadline-calendar.tsx), [dialog.tsx](web/components/ui/dialog.tsx)), perbaikan autofill `/login` ([globals.css](web/app/globals.css)), dan penyelarasan ambang FAQ `0,65` ([settings-data.ts](web/components/settings/settings-data.ts)).

### Verified & Released (`v1.0.0`)
- Penyelarasan versi rilis penuh **`1.0.0`** pada [web/package.json](web/package.json), [web/package-lock.json](web/package-lock.json), [api/main.py](api/main.py), [api/.env.example](api/.env.example) (`OLLAMA_CHAT_MODEL=qwen2.5:3b`, `SUPABASE_STORAGE_BUCKET=dokumen-pdf`), serta eksekusi `npm --prefix web audit fix` dengan hasil **`0 vulnerabilities`** pada `597` paket (`21/21` Python `unittest`, `9/9` Node test, `59/59` Vitest, `tsc --noEmit`, `eslint`, & `next build` seluruhnya lulus).
- Eksekusi live [202612240001_tugas_tenggat.sql](backend/supabase/migrations/202612240001_tugas_tenggat.sql) & [verifikasi_crud_dan_rls.sql](backend/supabase/queries/verifikasi_crud_dan_rls.sql) di SQL Editor Supabase Dashboard (`rls_*_terlihat = 0`), uji live OAuth **Discord & GitHub**, serta uji **Pengujian 1–5** telah lulus seluruhnya *(Google OAuth menunggu verifikasi kartu pada akun Google Cloud)*.
- RTM final telah dikunci di [docs/qa/RTM_PahaMIn.md](docs/qa/RTM_PahaMIn.md), disertai pembaruan [docs/panduan/USER_MANUAL.md](docs/panduan/USER_MANUAL.md) dan [README.md](README.md) dengan tangkapan layar aplikasi aktual — siap untuk pembuatan tag `v1.0.0`.
- Perbaikan penuh encoding UTF-8 (*mojibake* → `→`, `≤`, `±`, `–`) pada [SKPL v1.4](docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md), penegasan *Out of Scope* untuk rencana unggah & pembacaan AI dokumen jadwal mahasiswa di Matriks Tugas (penambahan manual tetap tersedia) serta fitur *voice chat input* yang belum terimplementasi penuh/stabil, penyelarasan keterbacaan umum (Mermaid DPPL, rumus OO Metric, catatan PRD & aturan `.cursorrules`), serta kelengkapan materi Week #1–#14 ([KONSTRUKSI_SCM_DAN_CODE_STANDARD.md](docs/panduan/KONSTRUKSI_SCM_DAN_CODE_STANDARD.md), Kamus Data DFD & kontrol GUI di [Pemodelan Prosedural & Navigasi](docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md), serta strategi Unit/White-Box Week #12 pada [DUPL](docs/qa/DUPL_PahaMIn_INTERCORP.md)).
- Penataan akhir struktur dokumentasi: mengonversi [Panduan_Persiapan_Tim_Proyek_PahaMIn.md](docs/panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.md) ke Markdown, memindahkan [DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md](docs/qa/DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md) & [AUTH_BACKEND_STATUS.md](docs/qa/AUTH_BACKEND_STATUS.md) ke `docs/qa/`, mengarsipkan [BACKEND_REQUIREMENTS.md](docs/arsip/BACKEND_REQUIREMENTS.md) ke `docs/arsip/` (dengan mempertahankan `CHANGELOG.md` & `docker-compose.yml` di root), menghapus folder `docs/manajemen-proyek/` (artefak Manpro tersimpan di cabang `manajemen-proyek-TIK`), merapikan [Class_Diagram_PahaMIn.md](docs/perancangan/Class_Diagram_PahaMIn.md), menyusun ulang [DUPL_PahaMIn_INTERCORP.md](docs/qa/DUPL_PahaMIn_INTERCORP.md) mengikuti format template **GL03 DUPL**, dan memperbarui [README.md](README.md) final.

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
- Memecah komponen Ruang Paham (`chat-composer.tsx`, `chat-message-list.tsx`, `document-status-banner.tsx`) agar tetap modular dan ≤ 200 baris per berkas `.tsx`.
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
- **Spesifikasi & Perancangan (`9bb7d8c`–`fdd2a69`):** `docs/spesifikasi/project-requirements.md` (PRD v2.0), `docs/design-reference/design-brief.md`, `SKPL_PahaMIn_INTERCORP_v1.3.md` & `DPPL_PahaMIn_INTERCORP_v1.3.md` (historis pada root `docs/` di tag `v0.3.0`), dan temuan audit keamanan/cleanup awal (`3abcee7`).
