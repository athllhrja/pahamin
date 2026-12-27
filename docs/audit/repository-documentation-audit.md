# Laporan Audit Dokumentasi & Konsistensi Repository PahaMIn

**ID Dokumen:** AUD-PAHAMIN-001  
**Versi Dokumen:** 1.0.0  
**Tanggal Audit:** 2026-12-27  
**Baseline Git Diperiksa:** `HEAD` `397b434` (`tag: v1.3.0`, 2026-12-26) + Working Tree Uncommitted (`Paket P2`)  
**Status Dokumen:** Approved (Fakta Audit Terverifikasi Langsung dari Repository)  
**Peran Penyusun:** Senior Software Architect, Requirements Engineer, QA & Technical Auditor

---

## 1. Ringkasan Eksekutif Audit

Audit menyeluruh dilakukan terhadap seluruh source code (`web/`, `api/`, `backend/`), konfigurasi CI/CD dan container, riwayat Git (`VersiAwal` hingga `v1.3.0` + perubahan uncommitted Paket `P2`), eksekusi test suite lokal, metrik kualitas kode (`radon`, `lizard`, `tsc`, `eslint`), serta seluruh berkas dokumentasi di `docs/` dan root repository sebelum dilakukan restrukturisasi atau pembaruan dokumen apa pun.

### Temuan Utama
1. **Pergeseran Baseline Multi-Tahap:** Referensi historis `v1.2.0` (`59 FR`, `42 NFR`, `15 UC`, `7` tabel) telah dilampaui oleh rilis **`v1.3.0`** (`397b434`, `Paket P0 + P1`: `11` tabel, `9` migrasi SQL, `2` Edge Functions) serta implementasi **Paket `P2`** yang saat ini berada di *working tree* belum di-commit (`13` tabel via `202612260003_p2_features.sql`, halaman `/kalender` dan `/riwayat-aktivitas`, i18n, versi PDF, dependensi tugas, serta `POST /tasks/recommend`), sementara `web/package.json` dan `api/main.py` masih mencantumkan versi `1.3.0`.
2. **Ketidaksinkronan Berat pada `RTM_PahaMIn.md`, `DUPL_PahaMIn_INTERCORP.md`, dan `README.md`:**
   - `RTM_PahaMIn.md` mencantumkan sekitar **50 path file dan test file fiktif/tidak ada di disk** (seperti `web/__tests__/*`, `api/tests/test_rag.py`, `api/services/summary_service.py`, `api/routers/llm.py`, `web/lib/auth/auth-errors.ts`) serta mengeklaim `pip-audit CI` (`NFR-SEC-15`) dan `ALLOWED_ORIGINS` di `api/main.py` (`NFR-NET-06`) padahal keduanya **tidak ada**.
   - `DUPL_PahaMIn_INTERCORP.md` dan `docs/qa/README.md` melaporkan `187/187` unit test (dan Bagian 1–2.5 DUPL masih beku di `v1.2.0`), sedangkan eksekusi aktual pada working tree menghasilkan **`191/191`** unit test lulus (`46/46` Python + `14/14` Node + `131/131` Vitest pada `33` file Vitest).
   - `README.md` mencampur badge `v1.3.0` (`173/173`, `11 tabel`) dengan isi teks `v1.2.0` (`142/142`, `7 tabel`, `7 migrasi`, `Ollama-only`, `SKPL/DPPL v1.4`).
3. **Celah Kontrak API & Keamanan yang Perlu Transparansi:**
   - `POST /tasks/confirm` didokumentasikan pada `DPPL v2.0` dan dipanggil oleh `web/app/api/tasks/confirm/route.ts`, tetapi **belum diimplementasikan** di `api/routers/tasks.py` (frontend jatuh ke fallback lokal saat menerima HTTP `404`).
   - `web/lib/tasks/task-gateway.ts` belum menyertakan `X-Request-ID`, `Cache-Control: no-store`, dan header `Retry-After` sebagaimana `web/lib/ai/gateway.ts`, serta melewati verifikasi `getUser()` apabila variabel lingkungan Supabase kosong.
   - `api/services/recommend_service.py` memiliki blok `except Exception:` tanpa logging dan belum mengurutkan ulang `suggested_order` bila tugas memiliki prasyarat belum selesai pada respons AI.
   - `api/core/security.py` menyimpan rate limiter `_rate_buckets` di memori proses (tidak terkoordinasi antar-worker/serverless), `recommend` dan `extract` memakai limit proses yang sama namun `require_summary_user` tidak pernah dipakai sebagai dependency router (dilakukan di dalam `SummaryService` hanya saat *cache miss*).
   - `backend/supabase/queries/verifikasi_crud_dan_rls.sql` masih menguji 6 tabel awal dan belum mencakup `admin_pahamin` maupun 6 tabel `P1`/`P2`.
4. **Kepatuhan Standar Kode & Batas Lingkungan Verifikasi:**
   - Kepatuhan `.tsx <= 200 baris` terpenuhi **100%** (`0` file melebihi `200` baris dari `162` file `.tsx`; maksimum `200` baris pada `select.tsx` dan `task-review-card.tsx`).
   - Komentar kode manual pada `web/`, `api/`, `backend/supabase/functions/` berjumlah **0** (`4` komentar hanya pada berkas auto-generated `web/next-env.d.ts`), dan penggunaan TypeScript `any` eksplisit berjumlah **0**.
   - Pengujian **live Supabase/Ollama/Gemini**, `/admin` live, migrasi `202612260003_p2_features.sql` live, OAuth Google live, `pip-audit`, `npm audit`, pemindaian port LAN, serta benchmark 100 tugas/5 dokumen live **belum terverifikasi** di lingkungan runtime saat audit ini berjalan (sandbox terisolasi tanpa jaringan eksternal).

---

## 2. Inventaris Repository (`Repository Inventory`)

Total berkas kerja aktif (tidak termasuk `.git`, `node_modules`, `.next`, `.venv`, `__pycache__`, `.pytest_cache`): **496 berkas**.

| Direktori / Lokasi | Jumlah Berkas | Isi & Tanggung Jawab Aktual | Status Git terhadap `v1.3.0` (`397b434`) |
|---|---:|---|---|
| Root (`/`) | 7 | `README.md`, `CHANGELOG.md`, `AGENTS.md`, `.cursorrules`, `.gitignore`, `docker-compose.yml` | Tracked (`v1.3.0`) |
| `.github/` | 1 | `.github/workflows/ci.yml` (backend unittest + compileall; frontend ci, node test, vitest, next typegen, tsc, eslint, next build) | Tracked (`v1.3.0`) |
| `web/` | 282 | Aplikasi Next.js (`16.5.3`, React `19.2.8`, Zustand `5.0.15`, Zod `4.6.5`): `app/` (`17` `page.tsx`, `9` `route.ts`, `9` `loading.tsx`), `components/` (`122` non-test, `162` `.tsx` total), `lib/` (`48` non-test, `6` Zustand stores), `tests/` (`ruang-paham.test.mjs`, mock `server-only.ts`), `33` file Vitest, `content/landing.ts`, `types/domain.ts`, `proxy.ts`, `next.config.ts`, termasuk `dev-server.log` lokal & `tsconfig.tsbuildinfo` | `49` modified + `26` untracked (`Paket P2`) |
| `api/` | 33 | Backend FastAPI (`0.141.1`, PyMuPDF `1.28.2`, Pydantic `2.13.5`): `main.py`, `schemas.py`, `core/` (`config.py`, `errors.py`, `security.py`), `clients/` (`ai_client.py`, `ollama_client.py`, `gemini_client.py`, `supabase_client.py`), `routers/` (`documents.py`, `tasks.py`, `chat.py`), `services/` (`pdf_service.py`, `rag_service.py`, `rag_retrieval.py`, `extraction_service.py`, `task_parser.py`, `recommend_service.py`), `tests/` (`7` file `test_*.py`), `Dockerfile`, `requirements.txt`, `.env` lokal | `6` modified + `2` untracked (`recommend_service.py`, `test_p2_features.py`) |
| `backend/` | 13 | `supabase/migrations/` (`10` file SQL: `202611180001` s.d. `202612260003`), `supabase/functions/` (`2` Deno Edge Functions: `admin-pengguna`, `hapus-akun-mandiri`), `supabase/queries/verifikasi_crud_dan_rls.sql` | `202612260002` modified + `202612260003_p2_features.sql` untracked |
| `docs/` | 93 | Berkas Markdown, `31` PNG Figma (`design-reference/figma-exports/`), PNG aset QA & panduan | `5` modified (`Class_Diagram`, `Pemodelan_Prosedural`, `DUPL`, `RTM`, `qa/README`) |
| `.agent/`, `.agents/`, `.impeccable/` | 67 | Skill UI/UX proyek (`impeccable`, `web-design-guidelines`) dan konfigurasi hooks | Tracked (`v1.3.0`) |

### 2.1. Riwayat Tag & Branch Git Terverifikasi

| Referensi Git | Commit | Tanggal (+08:00) | Versi App | Cakupan Fungsional |
|---|---|---|---|---|
| `VersiAwal` | `e5f7413` | 2026-09-23 | Pre-release | Scaffolding awal proyek |
| `Release1_Sprint_1` | `51316ff` | 2026-10-27 | Sprint 1 | Auth awal & fondasi sistem |
| `v0.3.0` | `478250e` (tag `aafbf67`) | 2026-12-20 17:10 | `0.3.0` | MVP Matriks + Ruang Paham dasar |
| `v1.0.0` | `da683df` (tag `631f906`) | 2026-12-25 03:25 | `1.0.0` | Rilis Sprint 3 (`6` tabel, Google OAuth, `89` unit test per `CHANGELOG`) |
| `v1.1.0` | `2a0d6ee` (tag `6c65551`) | 2026-12-25 14:41 | `1.1.0` | Dukungan adapter `AiClient` (`Ollama` & `Gemini`), profil Cloud 24/7 |
| `v1.2.0` (`origin/main`) | `def51f0` (tag `0586e7f`) | 2026-12-26 02:00 | `1.2.0` | Deadline (`tenggat`), Panel Admin (`/admin`), `7` tabel, `142` test (`59 FR / 42 NFR / 15 UC`) |
| `v1.3.0` (`HEAD`, `main`) | `397b434` (tag `d2adbb5`) | 2026-12-26 14:49 | `1.3.0` | Paket `P0 + P1` (`11` tabel, `9` migrasi, `hapus-akun-mandiri`, `87 FR / 54 NFR` di SKPL v2.0, `173` test pada saat tag) |
| Working Tree (Uncommitted) | — | 2026-12-27 | `1.3.0` + `P2` | Paket `P2` lengkap (`13` tabel via `202612260003`, `/kalender`, `/riwayat-aktivitas`, `/api/tasks/recommend`, i18n, versi PDF, dependensi & durasi tugas, `191/191` unit test lokal) |

---

## 3. Inventaris Dokumentasi Existing (`Documentation Inventory`)

| Kategori | Berkas Existing | Versi / Status Teramati | Temuan Utama (Duplikasi, Versi Lama, Konflik, Referensi) |
|---|---|---|---|
| **Requirements Engineering** | `docs/spesifikasi/project-requirements.md` | `v2.1` (26 Des 2026), Disetujui Tim | Belum membedakan fitur yang sudah dirilis di `v1.3.0` vs uncommitted `P2`. |
| **Requirements Engineering** | `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md` | `v1.4` (26 Des 2026), *Baseline Sprint 3 + Admin* | **Konflik:** Tidak ditandai *Archived/Superseded*; internal kontradiksi aktor (`Satu-satunya aktor adalah Mahasiswa` vs diagram `Mahasiswa + Administrator`), `KD-01` vs OAuth PKCE, `8.4` (`DD-01..07`) vs DPPL (`DD-01..08`), `2.5` mengeksklusi ekstraksi tugas PDF. |
| **Requirements Engineering** | `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md` | `v2.0` (26 Des 2026), *Blueprint v2.0* | Masih melabeli fitur `P0/P1` sebagai target `v2.0` dan `P2` sebagai *Planned*; `UC-01..15` tidak dijabarkan ulang dari `v1.4`; beberapa `FR/NFR` memerlukan prasyarat/kondisi pengukuran/kriteria uji eksplisit; belum memiliki analisis 15 kasus aturan bisnis terstruktur (Fase 5). |
| **System Design / Architecture / DB / API / Security** | `docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md` | `v1.4` (26 Des 2026) | **Konflik:** Tidak ditandai *Superseded*; salah tulis jumlah tabel/migrasi (*enam tabel* / *keenam migrasi* padahal 7), salah tempat aturan kuota-10 (RLS vs trigger `periksa_kuota_dokumen`), salah klaim fungsi `SECURITY DEFINER` tunggal, salah judul `9.8 (UC-07)`. |
| **System Design / Architecture / DB / API / Security** | `docs/perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md` | `v2.0` (26 Des 2026) | Dokumen delta terhadap `v1.4` (tidak mandiri). **Link rusak:** L300 menggunakan URI lokal `file:///c:/Users/Lenov/...`. Menyebut `POST /tasks/confirm` (belum ada di FastAPI), `api/services/task_ai_service.py` (tidak ada), `useProductivityStore` (tidak ada), dan `require_extract_user` (limit ditangani di service). Ketidaksesuaian detail DDL DB (`selesai_pada`, `target_id` default UUID nol, `ringkasan varchar(255)`, partial index `mata_kuliah`, trigger `periode_semester`/`agenda_akademik`). |
| **Database & OO Class Modeling** | `docs/perancangan/Class_Diagram_PahaMIn.md` | Undated (`v1.2.0` + `v2.0` Sec 8.5) | **Konflik internal:** Sec `1–7` & `8.5` memodelkan `13` tabel (`v2.0`), sementara Sec `8.1–8.4` masih menulis `7` tabel dan sequence diagram L1262 & L1290 masih menampilkan `UPSERT public.profil_pengguna` (aktual: `UPDATE diperbarui_pada`). |
| **Process & Navigation Modeling** | `docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md` | Undated (uncommitted P2 update) | Selaras secara internal untuk DFD `1.0–8.0`, `DT-01..06`, PSPEC `2.0–8.0`, dan peta navigasi `P1/P2`, namun terpisah dari `DPPL`. |
| **Testing & Traceability** | `docs/qa/RTM_PahaMIn.md` | `v2.0` (uncommitted) | **Kritis:** ~50 path file/test fiktif, klaim `pip-audit CI` (`NFR-SEC-15`) & `ALLOWED_ORIGINS` (`NFR-NET-06`) palsu, konflik internal `FR-TASK-13..14`, nomor sub-bab `DPPL v1.4` salah sistematis, status `PASS` mencampur unit test dengan verifikasi live. |
| **Testing & Verification** | `docs/qa/DUPL_PahaMIn_INTERCORP.md` | Header `v1.3.0 + P2`, bagian dalam `v1.2.0` | **Anchor TOC rusak (L29)**; Sec `1.1–2.5` beku di `v1.2.0` (`142/142`, `97/97` vs `99/99`, menolak UI hapus akun mandiri yang sudah ada di `v1.3.0`); Sec `2.6` salah jumlah (`187/187`, `32` file Vitest; aktual **`191/191`**, `33` file Vitest). |
| **Testing / Sprint History** | `docs/qa/README.md`, `sprint-0..3`, `AUDIT_MERGE...`, `AUTH_BACKEND_STATUS.md`, `CODE_REVIEW...`, `DOKUMENTASI_PERUBAHAN...`, `LAPORAN_OO_METRIC.md` | Beku pada `v0.1.0`–`v1.0.0` (kecuali `qa/README.md`) | Nilai historis Sprint 0–3 valid bila ditandai sebagai arsip sprint; `AUTH_BACKEND_STATUS.md` dan `LAPORAN_OO_METRIC.md` usang terhadap `v1.1.0–P2`. |
| **Guides, Governance & AI Prompts** | `docs/panduan/` (`8` file) & `docs/prompts/` (`8` file) | Beragam (`v0.3.0`–`v1.2.0` / undated) | `USER_MANUAL.md` dan `RUNBOOK_LOKAL.md` beku di `v1.2.0` (`7` migrasi); `docs/panduan/README.md` salah label `RUNBOOK_LOKAL.md` (`v0.3.0`); `.cursorrules` memuat `OLLAMA_HOST`, `document_chunks`, `QuizResponse`; `UI_DESIGN_REFERENCE.md` menyebut UI masih scaffolding; `handoff-scaffolding.md` hanya menunjuk `SKPL/DPPL v1.4`. |
| **UI Design Reference & Archive** | `docs/design-reference/` (`design-brief.md`, `31` PNG) & `docs/arsip/` (`3` file) | Pra-implementasi UI / Sprint 1 | `design-brief.md` otoritatif untuk token visual/Figma (`AGENTS.md`), catatan "belum ada social login/deadline" perlu konteks historis. `PahaMIn_Asisten_...md` di `arsip/` belum ber-banner arsip. |
| **Root Project Docs** | `README.md`, `CHANGELOG.md` | `v1.3.0` (campur `v1.2.0`) | `README.md` konflik internal (`173` vs `142` tests, `11` vs `7` tabel); `CHANGELOG.md` `[Unreleased]` belum mencatat perubahan Paket `P2` dan L108 menunjuk path `v1.3` yang dulu ada di `docs/` root. |

---

## 4. Matriks Konsistensi Implementasi vs Dokumentasi (`Implementation Consistency Matrix`)

Legenda status: `MATCH`, `PARTIAL`, `MISMATCH`, `NOT IMPLEMENTED`, `NOT DOCUMENTED`, `NOT VERIFIED`.

| Area | Dokumentasi Diperiksa | Bukti Implementasi Aktual di Repository | Status | Keterangan Gap / Ketidaksesuaian |
|---|---|---|---|---|
| **Authentication & OAuth** | `SKPL v1.4/v2.0` (`FR-AUTH-*`), `DPPL` | `web/lib/authApi.ts`, `web/app/auth/callback/route.ts`, `web/proxy.ts`, `web/lib/schemas/auth.ts`, `profil_pengguna` | **PARTIAL** | Kode lokal sesuai (`loginSchema min(8)`, `registerSchema 8..72 + upper/lower/digit`, `UPDATE diperbarui_pada`, `getClaims()`, safe redirect). Gap: `Class_Diagram` L1262/L1290 masih menulis `UPSERT`; `RTM` mengacu `auth-errors.ts` fiktif; login Google OAuth live belum diuji di lingkungan produksi. |
| **Task Management & Matriks Eisenhower** | `FR-TASK-01..20`, `BR-01..04, 15, 21` | `web/lib/stores/matrix-store.ts`, `web/lib/schemas/matrix.ts`, `202611180001..202612260003`, `web/app/matrix/page.tsx` | **MATCH** (Unit/Kode) | DnD optimistic + rollback, `DO/DECIDE/DELEGATE/DELETE`, lifecycle `TODO/IN_PROGRESS/DONE/ARCHIVED`, Optimistic Locking (`diperbarui_pada`), `matkul_id`, link ke dokumen (`tugas_dokumen`), dependensi (`prasyarat_tugas_id` + cycle guard + override), `estimasi_menit`, `aturan_ulang` terimplementasi dan diuji unit/mock. Verifikasi live DB `202612260003` masih pending. |
| **Deadline (`tenggat`)** | `FR-TASK-12, 17`, `BR-05`, `DPPL` | `tugas.tenggat` (`date`), `DeadlinePicker`, `DeadlineCalendar`, `PastDeadlineConfirmDialog`, `validateTaskDeadline` | **MATCH** (Unit/Kode) | Tanggal lampau wajib konfirmasi (`allowPast` / `confirmPastDeadline`), kalender grid 42 hari Senin–Minggu (`calendar-grid.ts`), label WIB terlambat/hari ini/besok. |
| **AI Task Parse, Confirm & Recommend** | `FR-TASK-13`, `FR-AI-01`, `DPPL v2.0 §5.1` | `api/routers/tasks.py`, `api/services/task_parser.py`, `recommend_service.py`, `web/app/api/tasks/{parse,confirm,recommend}/route.ts`, `task-gateway.ts` | **MISMATCH** | **1.** `POST /tasks/confirm` didokumentasikan di `DPPL v2.0` tetapi **tidak ada** di `api/routers/tasks.py` (`404` -> fallback lokal). **2.** `/tasks/parse` memakai `require_chat_user` (`20/mnt`), bukan `5/mnt`. **3.** `task-gateway.ts` tidak menyertakan `X-Request-ID`/`Cache-Control`/`Retry-After`. **4.** `recommend_service.py` menelan `Exception` tanpa log dan tidak memaksa prasyarat turun peringkat `suggested_order` pada respons AI. |
| **Academic Planning & Calendar** | `FR-ACAD-01..04` (`SKPL v2.0`), `DT-06` | `periode_semester`, `mata_kuliah`, `agenda_akademik`, `/mata-kuliah`, `/kalender`, `academic-store.ts`, `calendar-store.ts` | **PARTIAL** | Kode `P1` (`v1.3.0`) & `P2` (uncommitted) lengkap hingga validasi bentrok ujian/beban 7 hari WIB (`computeWeeklyWorkload` >= 1200 mnt). Gap: `agenda_akademik` punya trigger `diperbarui_pada` yang tidak dicatat di `DPPL v2.0`; migrasi `P2` belum diverifikasi di Supabase live. |
| **Document Upload, Versioning & Extraction** | `FR-DOC-01..17`, `BR-06..09, 16`, `DPPL` | `api/routers/documents.py`, `api/services/pdf_service.py`, `web/lib/stores/ruang-paham-store.ts`, `dokumen` & `potongan_dokumen` | **PARTIAL** | Batas `5 MB`, `%PDF-`, `20` halaman, `500` token/`50` overlap, kuota `10` dokumen via trigger `periksa_kuota_dokumen`, arsip tidak dihitung kuota, `versi` dokumen & pencatatan error bekerja di kode. Gap: `bump_version` menaikkan `versi` dan menghapus `ringkasan` **sebelum** download PDF/embedding sukses; `CORRUPT` di config tidak pernah dilempar (`400 INVALID_PDF` di HTTP, granular di DB `kode_error`). |
| **Summary & RAG AI Chat** | `FR-SUM-*`, `FR-CHAT-*`, `FR-AI-01`, `AiClient` | `api/routers/chat.py`, `rag_service.py`, `rag_retrieval.py`, `extraction_service.py`, `ollama_client.py`, `gemini_client.py` | **PARTIAL** | `AiClient` Protocol (`OllamaClient`/`GeminiClient`), 3 gaya bahasa (`santai`, `analogi`, `step-by-step`), overview sampling, cosine threshold `0.3`, keyword fallback, `insufficient_context`, sanitasi kutipan halaman & skrip, batas ekstrak `16` chunk/`20` item, serta pelacakan `versi_dokumen` bekerja. Gap: konteks chat di `<konteks>` tidak di-JSON-escape seperti ringkasan; `require_summary_user` tidak terpakai (rate limit di dalam `SummaryService` hanya saat cache miss). |
| **Admin Panel & Moderation** | `FR-ADM-01..04`, `DPPL` | `web/app/admin/*`, `web/components/admin/*`, `web/lib/supabase/admin.ts`, `202612250001_admin.sql`, `admin-pengguna/index.ts`, `GET /llm/limits` | **PARTIAL** / **NOT VERIFIED** (Live) | Implementasi & unit test mock `admin.ts`/`actions.test.ts` tersedia (`5` klik logo, cookie `httpOnly` `sameSite=strict`, `akses_admin()`, `5` RPC, Edge Function `admin-pengguna`). Gap: `admin-pengguna` mengembalikan HTTP `200` untuk error validasi; panel `AdminPanels.tsx` ada di 1 file bukan 3 file terpisah; **eksekusi & deployment live `/admin` belum terverifikasi bukti**. |
| **Profile, Productivity, Activity & Self-Delete** | `FR-PROF-*`, `FR-PROD-01`, `FR-PRIV-01..05`, `FR-SET-04` | `profile/page.tsx`, `profile/actions.ts`, `hapus-akun-mandiri`, `/produktivitas`, `/riwayat-aktivitas`, `stats.ts`, `export-user-data.ts`, `log-activity.ts`, `web/lib/i18n/translations.ts` | **PARTIAL** | `hapus-akun-mandiri` via Edge Function & UI `ProfileStatsCard` (`v1.3.0`) ada; `/produktivitas` (WIB `Asia/Jakarta` + `weekly-workload-card` `P2`) & ekspor portabel JSON/CSV (`P2`) tersedia. Gap: `DPPL v2.0` salah menyebut `useProductivityStore` (tidak ada; hitung sinkron via helper) dan menempatkan privasi di `/profile` padahal `P2` membuatnya di `/riwayat-aktivitas`; logging `riwayat_aktivitas` bersifat *best-effort* sisi klien (bukan trigger DB atomik); lokalisasi Inggris (`useLanguage` + `getTranslation`) baru terpasang pada 8 berkas UI (`sidebar-nav`, `app-header`, `matrix-toolbar`, `calendar-view`, `productivity-view`, `weekly-workload-card`, `activity-export-view`, `settings-view`), sedangkan komponen halaman lain masih berbahasa Indonesia hard-coded. |
| **Database Schema & RLS** | `DPPL v1.4/v2.0 §4` | `backend/supabase/migrations/202611180001`..`202612260003` (`13` tabel, `6` RPC, RLS, Storage, `pg_cron`) | **PARTIAL** | Semua `13` tabel memakai RLS ketat `auth.uid() = user_id` / `akses_admin()`. Gap: ketidakcocokan detail dokumentasi (`tugas.selesai_pada` dijaga trigger tanpa CHECK SQL, `notifikasi_pengguna.target_id` NOT NULL default UUID nol, `riwayat_aktivitas.ringkasan varchar(255)`, 2 partial index `mata_kuliah`, trigger `diperbarui_pada` di `periode_semester` & `agenda_akademik`); skrip `verifikasi_crud_dan_rls.sql` usang (`6` tabel). |
| **Security Controls & CI** | `NFR-SEC-01..16`, `DPPL §7` | `next.config.ts` (CSP/headers), `csrf.ts`, `gateway.ts`, `security.py`, `.github/workflows/ci.yml` | **MISMATCH** / **PARTIAL** | Header CSP (`unsafe-inline` style/script), CSRF double-origin check pada `/api/ai/*` & `/api/tasks/*`, Pydantic `extra="forbid"`, dan zero-log token diterapkan. Gap: **tidak ada `pip-audit` / `npm audit` di CI** (bertentangan dengan klaim `RTM`); **tidak ada CORS middleware di `api/main.py`**; `_rate_buckets` in-memory tidak lintas instans; `/api/ai/limits` dan SSR workspace punya fallback mode demo bila env Supabase kosong. |
| **Testing, RTM & DUPL** | `RTM_PahaMIn.md`, `DUPL_PahaMIn_INTERCORP.md` | `api/tests/` (`7` file, `46` test), `web/` (`33` Vitest = `131` + `1` Node = `14`), `tsc`, `eslint`, `compileall` | **MISMATCH** | Test berjalan lulus **`191/191`** secara lokal pada working tree, namun dokumen melaporkan `187/187`, mencantumkan ~50 path/test fiktif di RTM, melabeli item live-only sebagai `PASS`, dan memiliki Bagian 1–2.5 DUPL yang masih berisi teks `v1.2.0`. |
| **Deployment & Runbook** | `DPPL §8`, `RUNBOOK_LOKAL.md`, `docker-compose.yml` | `docker-compose.yml`, `api/Dockerfile`, `api/.vercelignore`, `web/.env.example`, `api/.env.example` | **PARTIAL** / **NOT VERIFIED** (Live) | Konfigurasi Docker/Vercel/Render terdokumentasi di file config. Gap: `RUNBOOK_LOKAL.md` & `USER_MANUAL.md` tertinggal di `v1.2.0` (`7` migrasi); deployment live Vercel/Render/Supabase tidak dapat diverifikasi di sandbox offline. |

---

## 5. Rincian Temuan Kritis, Spesifikasi Konflik, & Dokumentasi Hilang

### 5.1. Dokumen atau Bagian yang Hilang (*Missing Documentation*)
1. Dokumen **Business Rules** mandiri dengan struktur formal atribut lengkap (`Rule ID`, `Condition`, `Expected Behavior`, `Exception`, `Related FR/UC/Design`, `Verification`, `Status`) serta analisis 15 skenario edge-case bisnis (Fase 5.3).
2. Dokumen **Acceptance Criteria** dan **System Scope** terpisah sesuai struktur standar `docs/requirements/`.
3. Dokumen **Error Handling** terpadu untuk 12 kondisi error (input tidak valid, unauthorized, forbidden, not found, DB failure, network failure, AI timeout, provider unavailable, PDF extraction failure, embedding failure, concurrent modification, rate limit exceeded).
4. **Architecture Decision Records (ADR)** individual yang memisahkan keputusan yang sudah disetujui (*Accepted*) dari usulan perbaikan (*Proposed*).
5. **Documentation Governance Suite**: Kebijakan Versioning Dokumen, Prosedur Manajemen Perubahan (*Change Impact Analysis*), Checklist Review PR/Dokumentasi, Checklist Rilis, Panduan Pemeliharaan Traceability, dan Pemetaan Baseline Rilis lintas tag Git (`v1.0.0`, `v1.1.0`, `v1.2.0`, `v1.3.0`, `Next Release / P2`).
6. Direktori diagram terorganisasi per kategori (`docs/diagrams/{use-case,architecture,database,sequence,activity,deployment}/`).
7. Dokumentasi kontrak untuk **10 komponen desain, 8 endpoint FastAPI, 9 Next.js route handlers, 2 Supabase Edge Functions, dan 6 RPC admin/vektor** dalam satu katalog API & Komponen yang bebas path fiktif.

### 5.2. Daftar Path / Simbol Fiktif & Tautan Rusak
- `docs/qa/DUPL_PahaMIn_INTERCORP.md:29`: Anchor TOC rusak (`#26-rencana-pengujian-blueprint-v20-planned--ekspansi-p0--p1--p2`).
- `docs/perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md:300`: Hardcoded path lokal Windows `file:///c:/Users/Lenov/pahamin/...`.
- `CHANGELOG.md:108`: Referensi teks ke `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.3.md` & `DPPL v1.3` (di `v0.3.0` file berada langsung di `docs/`).
- `docs/qa/RTM_PahaMIn.md`: ~50 path backtick fiktif (`web/__tests__/*`, `web/lib/auth/auth-errors.ts`, `web/lib/schemas/validators.ts`, `web/lib/tasks/quadrant.ts`, `web/components/ruang-paham/upload-dropzone.tsx`, `chat-panel.tsx`, `api/routers/llm.py`, `api/core/logging.py`, `api/services/chunking.py`, `summary_service.py`, `rag_generation.py`, `api/tests/{test_pdf_service,test_summary,test_rag,test_security_and_limits,test_rag_indexing,test_task_parser}.py`).
- `docs/perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md`: `api/services/task_ai_service.py`, `require_extract_user`, `useProductivityStore`.

### 5.3. Utang Teknis Implementasi & Kualitas Kode (*Technical Debt*)
Diukur langsung pada working tree tanggal 2026-12-27:
1. **Verifikasi Pengujian Otomatis Lokal:**
   - Python (`api/.venv/Scripts/python.exe -m unittest discover -s api/tests -v`): **46/46 lulus** (`0.202s`).
   - Node (`node --test web/tests/ruang-paham.test.mjs`): **14/14 lulus**.
   - Vitest (`npm --prefix web test`): **33/33 file, 131/131 test lulus**.
   - Static checks: `compileall` (exit 0), `next typegen` + `tsc --noEmit` (0 error), `eslint` (0 error, 3 warning `@next/next/no-img-element` di `web/components/auth/social-auth-buttons.tsx:21,33,45`), `.tsx <= 200` baris (`0` pelanggaran).
2. **Kompleksitas Siklomatik & Duplikasi (`radon` & `lizard`):**
   - `radon cc api -i .venv,tests -s -a`: **147 blok**, rata-rata **`A (3.29)`**, semua 19 file Maintainability Index **Grade `A`** (22.05–100.00), tetapi ada **5 fungsi Grade `C`**:
     - `prepare_processing` (`C / 20`) & `recommend_tasks_with_ai` (`C / 20`)
     - `_local_fallback_recommendations` (`C / 13`)
     - `parse_tasks_with_ai` (`C / 11`) & `RagChatService.answer_question` (`C / 11`)
   - `lizard api web`: **23.027 NLOC**, rata-rata NLOC `11.9`, rata-rata CCN `2.9`, `1.570` fungsi (`32` melebihi ambang peringatan default lizard), duplikasi **`1.82%`** (`unique 98.44%`).
3. **Utang Teknis Arsitektural & Operasional (Rekomendasi Perbaikan Kode Terpisah — Tidak Diubah Selama Governance Dokumentasi):**
   - Implementasi `POST /tasks/confirm` di FastAPI (atau hapus panggilan mati jika diputuskan murni client-Supabase).
   - Penyelarasan `web/lib/tasks/task-gateway.ts` (tambahkan `X-Request-ID`, `Cache-Control: no-store`, `Retry-After`, wajib auth `getUser()` di mode non-dev).
   - Penanganan `except Exception` + logging & koreksi pengurutan prasyarat di `api/services/recommend_service.py`.
   - Pemindahan `bump_version` + reset `ringkasan` agar hanya commit setelah download/ekstrak PDF valid atau pemulihan transaksional, serta penggunaan Redis/Supabase rate limiting bila FastAPI dideploy multi-worker.
   - Pembatasan eksposur mode demo saat deployment produksi (`fail-closed` bila env Supabase kosong di `NODE_ENV=production`), penyelarasan `useCalendarStore` (`updateAgenda`/`deleteAgenda` cek `userId`), penerapan lock `diperbarui_pada` pada `deleteTask`, dan pembersihan prefix rute usang (`/tugas`, `/profil`) di `web/proxy.ts`.
   - Penambahan `pip-audit` & `npm audit` pada `.github/workflows/ci.yml` serta pemutakhiran `verifikasi_crud_dan_rls.sql` untuk seluruh `13` tabel.
   - Penyelarasan `docs/panduan/.cursorrules` (§2.2, §6.2, §7.3: ganti `OLLAMA_HOST` -> `OLLAMA_URL`, `document_chunks` -> `potongan_dokumen`, hapus contoh `QuizResponse`, lengkapi Gemini & `/tasks/*`).

---

## 6. Rencana Remediasi Terprioritas (`Prioritized Remediation List`)

| Prioritas | Paket Kerja | Lingkup Tindakan |
|---|---|---|
| **P1 — Correctness & Release Integrity** | Baseline Rilis & Rekonsiliasi Sinkron | Tetapkan baseline historis (`v1.0.0`, `v1.1.0`, `v1.2.0`, `v1.3.0`) vs working tree (`P2`); tandai `v1.4` sebagai arsip historis; sinkronkan `SKPL`, `DPPL`, `RTM`, dan `DUPL` ke `191/191` test dan path riil; laporkan jujur status `Not Verified Live` untuk `/admin`, `202612260003`, OAuth Google, `pip-audit`, WCAG runtime, & benchmark 100 tugas/5 PDF. |
| **P2 — Documentation Completeness** | Struktur Standar & Spesifikasi Mendalam | Bangun `docs/requirements/`, `docs/design/`, `docs/diagrams/`, `docs/testing/`; lengkapi `business-rules.md` (termasuk 15 pertanyaan domain + DT + STT), `error-handling.md`, `api-contract.md`, `database-design.md`, `security-design.md`, `deployment-design.md`, `component-design.md`, `ui-design.md`; perbarui `README.md`, `CHANGELOG.md`, `RUNBOOK_LOKAL.md`, `USER_MANUAL.md`. |
| **P3 — Governance & Architecture Decisions** | ADR & Tata Kelola Perubahan | Susun `docs/decisions/architecture-decision-records/` (`ADR-01..15`), `docs/governance/` (versioning, change management, checklists, traceability guide, release baseline), dan verifikasi seluruh link relatif serta konsistensi antar-dokumen. |
| **P4 — Business Capability & Technical Backlog** | Usulan Peningkatan Terkurasi (Non-Coding) | Dokumentasikan proposal kemampuan bisnis (`Accountability Admin Audit Trail`, `Server-side Activity Triggers`, `Smart Study Reminder & Timezone Scheduling`, `Batch Confirmation Persistence`), serta backlog refactoring kode & CI security audit untuk rilis pasca-P2. |
