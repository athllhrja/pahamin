# Katalog Kasus Uji PahaMIn (`Test Cases`)

**ID Dokumen:** TST-TC-001  
**Versi Dokumen:** 2.1.0  
**Induk Perancangan Uji:** [test-plan.md](test-plan.md) | [DUPL.md](DUPL.md)  
**Terakhir Diperbarui:** 2026-12-27  
**Status:** Draft (100% Berkas & Kasus Uji Diverifikasi Nyata pada `api/tests/` & `web/`)

---

## 1. Pemetaan Kasus Uji Otomatis Nyata (`45` Berkas, `209` Kasus Lulus pada `2026-12-27`)

### 1.1 Suite Backend Python (`api/tests/` — `7` File, `46/46` Lulus)
Eksekusi: `api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v` (`PYTHONPATH=api`, `0.202s`).

| ID Kasus | Berkas Test Riil (`api/tests/`) | Jumlah Kasus | Prasyarat & Data Uji | Hasil Diharapkan & Aktual | Relasi FR / NFR / BR |
|---|---|---:|---|---|---|
| **TC-API-01** | `test_gemini_client.py` | 10 | `AI_PROVIDER` (`ollama`/`gemini`/invalid), batch `105` teks, `outputDimensionality=768`, blok `thought`, HTTP `429` | L2 normalisasi `768d`, strip markdown JSON, ignore `thought`, HTTP `429` -> `503`. **Actual: `10/10` Passed.** | `NFR-PRV-06`, `NFR-NET-05,07` |
| **TC-API-02** | `test_llm_limits.py` | 3 | ASGI request `/llm/limits` tanpa/dengan Bearer JWT untuk `ollama` dan `gemini` | Tanpa JWT -> `401`; dengan JWT -> payload `LlmLimits` akurat. **Actual: `3/3` Passed.** | `FR-ADM-02`, `FR-PRIV-03`, `NFR-SEC-02` |
| **TC-API-03** | `test_p0_guards.py` | 6 | Status `PROCESSING`/`READY` paralel, error permanen `INVALID_PDF`, `embed_provider` mismatch, rate limit `5/mnt` summary & cache, sanitasi sitasi halaman fiktif | Proses ganda -> `409`; permanen retry -> `409 FILE_REUPLOAD_REQUIRED`; mismatch -> `409`; rate limit -> `429`; sitasi fiktif dibersihkan. **Actual: `6/6` Passed.** | `FR-DOC-11,16,17`, `FR-SUM-04,05`, `FR-CHAT-09`, `NFR-REL-04`, `NFR-SEC-18` |
| **TC-API-04** | `test_p1_extraction.py` | 3 | PDF `READY` (`16` chunk), query injeksi `Ignore previous instructions` di `extract-tasks`, status `diarsipkan=true`, rate limit `extract` `5/mnt` | Judul injeksi dibuang, `persisted=false`, arsip -> `409 DOCUMENT_ARCHIVED`, limit -> `429`. **Actual: `3/3` Passed.** | `FR-AI-01`, `FR-DOC-14`, `NFR-SEC-19` |
| **TC-API-05** | `test_p2_features.py` | 3 | `ProcessDocumentRequest(bump_version=true)`, `RagChatService` `versi_dokumen`, `/tasks/recommend` valid + ujian vs mode fallback AI mati | `versi` naik + `ringkasan=null`, pesan chat membawa `versi_dokumen`, `/tasks/recommend` fallback ke `source="local"` & `persisted=false`. **Actual: `3/3` Passed.** | `FR-DOC-15`, `FR-AI-02`, `BR-09,15` |
| **TC-API-06** | `test_rag_pipeline.py` | 17 | Mock PDF valid (`25` hlm -> dipotong `20`), file non-PDF, `> 5 MB`, teks `< 100` char, gagal embed background, prompt injection `<konteks>`, overview query, keyword fallback, `insufficient_context` | Ekstraksi, chunking, hapus parsial gagal, dan retrieval ambang `0,65` sesuai. **Actual: `17/17` Passed.** | `FR-DOC-02..08`, `FR-SUM-01..03`, `FR-CHAT-01..08`, `NFR-SEC-07,11` |
| **TC-API-07** | `test_supabase_client.py` | 4 | Mock `URLError`/`503` sementara `GET`, error `4xx`, `404` owner mismatch | Retry `1x` pada transient `GET`, tanpa retry pada `4xx`, ownership mismatch -> `404 NOT_FOUND`. **Actual: `4/4` Passed.** | `BR-02`, `DD-04`, `NFR-SEC-03`, `NFR-NET-07` |

### 1.2 Suite Node Contract & Gateway (`web/tests/` — `1` File, `14/14` Lulus)
Eksekusi: `node --test web/tests/ruang-paham.test.mjs`.

| ID Kasus | Cakupan Uji dalam `ruang-paham.test.mjs` | Jumlah | Hasil Aktual | Relasi FR / NFR |
|---|---|---:|---|---|
| **TC-NODE-01..11** | Skema Zod (`chatRequestSchema`, `processDocumentSchema`, `summaryRequestSchema`, `auth` + `resolvePostAuthDestination`, `profile`, `settings`, `academic`, `matrix`), CSRF same-origin, penerusan `style`, normalisasi lifecycle & benchmark sintetis `100` tugas (`< 100ms`) | 11 | Passed | `FR-AUTH-*`, `FR-TASK-*`, `FR-ACAD-01,02`, `FR-CHAT-*`, `NFR-PERF-06` |
| **TC-NODE-12..14** | *(Paket P2)* Prasyarat anti-siklus, tanggal berulang `mingguan`/`bulanan`, estimasi `5..1440` BVA; deteksi kepadatan Kalender `DT-06` + `100` tugas `< 100ms`; ekspor JSON/CSV bebas token/vektor `< 5s` | 3 | Passed | `FR-TASK-19,20`, `FR-ACAD-03,04`, `FR-PRIV-01`, `NFR-PRV-05`, `NFR-PERF-06` |

### 1.3 Suite Vitest Frontend (`web/` — `37` File, `149/149` Lulus)
Eksekusi: `npm --prefix web test` (Vitest `4.1.12`).

| ID Kasus | Kelompok Berkas Uji (`web/`) | File | Kasus | Hasil Aktual | Relasi Kebutuhan |
|---|---|---:|---:|---|---|
| **TC-WEB-AUTH** | `web/lib/__tests__/{validators,proxy}.test.ts`, `web/components/auth/__tests__/password-strength-checklist.test.tsx` | 3 | 11 | `11/11` Passed | `FR-AUTH-01,07`, `FR-ADM-01`, `BR-19`, `NFR-SEC-04,17` |
| **TC-WEB-MAT** | `web/lib/schemas/__tests__/matrix.test.ts`, `web/lib/utils/__tests__/classify-task.test.ts`, `web/lib/stores/__tests__/{matrix-store,composer-task-mode,matrix-composer-and-manual}.test.ts`, `web/components/matrix/__tests__/{quadrant-card,p1-matrix-and-views,p2-views}.test.tsx`, `web/components/tasks/__tests__/deadline-calendar.test.tsx` | 9 | 53 | `53/53` Passed | `FR-TASK-01..20`, `FR-AI-02`, `FR-ACAD-03,04`, `FR-PROD-01,02`, `BR-01,05..09,21` |
| **TC-WEB-ACAD** | `web/lib/stores/__tests__/academic-store.test.ts`, `web/components/academic/__tests__/semester-date-field.test.tsx` | 2 | 4 | `4/4` Passed | `FR-ACAD-01,02`, `BR-05,09,18` |
| **TC-WEB-RAG** | `web/lib/schemas/__tests__/ruang-paham.test.ts`, `web/lib/stores/__tests__/{ruang-paham-store,chat-style-persist}.test.ts`, `web/components/ruang-paham/__tests__/{chat-workspace,composer-mode-switch,p0-ux-guards,ruang-paham-a11y,ruang-paham-view}.test.tsx` | 8 | 38 | `38/38` Passed | `FR-DOC-01..17`, `FR-SUM-*`, `FR-CHAT-*`, `FR-PRIV-03`, `NFR-SEC-12`, `NFR-UX-01,04` |
| **TC-WEB-NOTIF** | `web/lib/stores/__tests__/{notification-store,notification-reminders-sync}.test.ts`, `web/components/layout/__tests__/{app-sidebar,header-notifications}.test.tsx` | 4 | 11 | `11/11` Passed | `FR-SET-05,08`, `FR-CHAT-08`, `BR-12`, `NFR-REL-05` |
| **TC-WEB-SETPRIV** | `web/lib/stores/__tests__/p2-calendar-export-i18n.test.ts`, `web/components/pengaturan/__tests__/explanation-style-list.test.tsx`, `web/components/profile/__tests__/profile-stats-and-delete.test.tsx`, `web/components/settings/__tests__/faq-accordion-item.test.tsx`, `web/components/sections/__tests__/landing-footer-and-reveal.test.tsx` | 5 | 12 | `12/12` Passed | `FR-PROF-02`, `FR-PRIV-01,02`, `FR-SET-02..07`, `FR-PROD-02` |
| **TC-WEB-ADM** | `web/lib/admin/__tests__/{demo,maintenance-and-rate-limit}.test.ts`, `web/lib/schemas/__tests__/admin.test.ts`, `web/lib/supabase/__tests__/admin.test.ts`, `web/app/admin/__tests__/actions.test.ts`, `web/components/admin/__tests__/admin-monitoring-and-maintenance.test.tsx` | 6 | 20 | `20/20` Passed | `FR-ADM-01..04`, `BR-10,19`, `NFR-SEC-05` |
| **Total Vitest** | Seluruh `37` berkas `.test.ts/.test.tsx` (`11 + 53 + 4 + 38 + 11 + 12 + 20`) | **37** | **149** | **`149/149` Passed** | `vitest run` (`4.1.12`) `0` failed, `0` skipped |

---

## 2. Kasus Uji Sistem, Integrasi DB & Verifikasi Live (`TC-LIVE-*` & `QA-S3-*`)

| ID Kasus | Deskripsi Pengujian | Prasyarat & Data | Expected Result | Status & Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|
| **TC-LIVE-01** (`QA-S3-01`) | Isolasi RLS & Storage lintas 2 akun via [verifikasi_crud_dan_rls.sql](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) + `/api/ai/*` | `2` akun terautentikasi; skrip SQL Editor | Pemilik sukses CRUD; akun lain mendapat `0` baris & `404 NOT_FOUND` | **Live Verified (`v1.0.0` `6` tabel)** — **Perlu Pemutakhiran** untuk `7` tabel `v1.2–P2` (`202612250001..202612260003`). |
| **TC-LIVE-02** (`QA-S3-02,03`) | Kalibrasi `0,65` & ketahanan `5` PDF prompt injection pada `/chat` & `/summary` | Dokumen uji B. Indonesia `5` hal; `5` PDF injeksi `pi_1..pi_5` + XSS | `/chat` tolak `10/10` luar materi & kebal `5/5` injeksi (`0` XSS) | **Live Verified (`v1.0.0` Baseline Ollama)**; catatan `/summary` `qwen2.5:3b` masih memparafrase sebagian teks pada PDF 1 halaman pendek. |
| **TC-LIVE-03** (`QA-S3-04`) | Benchmark performa RAG pada mesin referensi `TL-01` (`ASM-04`) | `20` pertanyaan beruntun hangat, PDF `20` hal, cache vs baru | Chat median `<= 10s`, P95 `<= 20s`, cache `<= 2s`, summary `<= 30s`, PDF `<= 120s` | **Live Verified (`v1.0.0` Ollama):** median `3.519s`, P95 `4.001s`, cached `0.591s`, baru `24.227s`, PDF `6.929s`. Mode Gemini / P2 **Pending**. |
| **TC-LIVE-04** (`QA-S3-06`) | Layout responsif `360px`, Dark Mode, scroll mobile `h-dvh`, & keyboard lintas Chrome/Edge/Firefox | 5 rute utama Sprint 3 pada `360x780` + cek scroll `/kalender` | `0` horizontal scroll (`maxRight=360`) & scroll 1-tahap | **Live Verified (`v1.0.0`) + Unit Tested (`h-dvh` `p2-views.test.tsx`)**; verifikasi visual browser untuk rute `P1/P2` (`/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`) **Pending Live**. |
| **TC-LIVE-05** | Deployment & UAT Live Panel Admin (`/admin` + penyatuan `/login` -> `/admin`) + Edge Function `admin-pengguna` & Migrasi `202612270001` | Eksekusi `202612250001_admin.sql` + `202612270001_admin_monitoring_maintenance.sql`, deploy Edge Function, set `PAHAMIN_ADMIN_EMAIL` | Admin login lewat `/login` (atau `/admin`) -> auto-redirect `/admin`, lihat metrik, monitoring RAG/PDF, mode `/maintenance`, kelola user, ubah status umpan balik | **Live DB & Panel Dasar Verified (`2026-12-27`) + Unit Tested** (Panel dasar `/admin`, `/llm/limits`, `"Status laporan disimpan."`, proteksi `Admin`, `"Pengguna berhasil dihapus."`, & skema `202612270001` `pengaturan_sistem rls=true` + 3 RPC **Live Verified**; UAT browser `/login` redirect admin & `/maintenance` menyusul pasca-push). |
| **TC-LIVE-06** | Eksekusi live migrasi `202612260003_p2_features.sql` + alur `P2` + `hapus-akun-mandiri` | Deploy `202612260003` & Edge Function `hapus-akun-mandiri` ke Supabase | Prasyarat anti-siklus, `/kalender`, versi PDF, ekspor, & hapus akun `0` sisa bucket `<= 10s` | **Partial (`14 Tabel RLS/Policy/Trigger` & `hapus-akun-mandiri` `0/0/0/0` Sisa Live Verified `2026-12-27`; uji 2-akun `14` tabel, stopwatch `<= 10s`, & UAT UI `P2` Pending)**. |
| **TC-LIVE-07** | Login Google OAuth Live (`UC-02`) | Verifikasi klien Google Cloud OAuth aktif | PKCE Google login -> `/auth/callback` -> sesi aktif | **Pending External Verification** (Discord & GitHub teruji live di `v1.0.0`; Google menunggu verifikasi Google Cloud). |
| **TC-LIVE-08** | Benchmark browser `100` tugas (`NFR-PERF-05/06`) & korpus ekstraksi `5` PDF (`NFR-REL-06`, `NFR-PERF-07`) | Dataset live `100` tugas + `50` agenda; `5` silabus ID/EN (`>= 15` item) | Render `<= 2s`, interaksi `<= 100ms`; akurasi ekstrak `>= 80%`, median `<= 15s` | **Pending Live Verification**. |
| **TC-LIVE-09** | Pemindaian `pip-audit`, `npm audit`, & port LAN (`NFR-SEC-15`, `NFR-NET-01..03`) & `axe-core` (`NFR-UX-06`) & tunggu pasif `pg_cron` 10 menit | Jaringan aktif & alat audit terpasang | `0` CVE Critical/High; `0` port LAN terbuka; `0` violation `axe-core`; cron ubah status ke `TIMEOUT` | **Blocked / Pending** (`pip-audit` & `axe-core` belum terpasang; sandbox offline; uji tunggu pasif 10m belum direkam). |
