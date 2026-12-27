# GL03 — Dokumen Uji Perangkat Lunak (DUPL) PahaMIn

**ID Dokumen:** TST-DUPL-001  
**Nomor Dokumen Historis:** `DUPL-001 PahaMIn`  
**Versi Dokumen:** 2.1.0  
**Referensi Rilis Aplikasi:** PahaMIn `v2.0.0` *(Commit & Tag `v2.0.0` dari `37d39cf`)*  
**Terakhir Diperbarui:** 2026-12-27  
**Status:** Approved *(Disetujui Pemilik Proyek untuk Target Rilis `v2.0.0` pada `2026-12-27` — Eksekusi Lokal `209/209`, Live DB `14` Tabel `rls=true`, `/admin`, & `hapus-akun-mandiri` Terarsip; Item UAT UI Lanjutan & Verifikasi Live Pasca-Push Tercatat Jujur di Bagian 5.1)*  
**Dokumen Terkait:** [test-plan.md](test-plan.md) | [test-case.md](test-case.md) | [traceability-matrix.md](traceability-matrix.md) | [LAPORAN_OO_METRIC.md](../qa/LAPORAN_OO_METRIC.md)

---

## Daftar Isi

1. [Pendahuluan & Ringkasan Pengujian](#1-pendahuluan--ringkasan-pengujian)
2. [Hasil Eksekusi Pengujian Unit & Analisis Statis Terbaru (`2026-12-27`)](#2-hasil-eksekusi-pengujian-unit--analisis-statis-terbaru-2026-12-27)
3. [Ringkasan Pengujian Integrasi & Sistem (`DUPL-01..06` + `P0/P1/P2`)](#3-ringkasan-pengujian-integrasi--sistem-dupl-0106--p0p1p2)
4. [User Acceptance Test (UAT Historis vs Cakupan Baru)](#4-user-acceptance-test-uat-historis-vs-cakupan-baru)
5. [Register Pengujian Tertunda / Blocked & Defect Log (`DEF-01` s.d. `DEF-15`)](#5-register-pengujian-tertunda--blocked--defect-log-def-01-sd-def-15)
6. [Lampiran Bukti & Metrik Kualitas](#6-lampiran-bukti--metrik-kualitas)

---

## 1. Pendahuluan & Ringkasan Pengujian

Dokumen Uji Perangkat Lunak (`DUPL`) PahaMIn mengonsolidasikan bukti pengujian historis sejak `v0.3.0`–`v1.2.0`, pembaruan rilis **`v1.3.0`** (`Paket P0 + P1`), serta pemeriksaan aktual working tree **Paket `P2`** per `2026-12-27`. Pembaruan ini mengoreksi ketidaksinkronan sebelumnya pada `docs/qa/DUPL_PahaMIn_INTERCORP.md` (yang sempat mencampur angka lama `142/142`, klaim usang `187/187`, dan anchor daftar isi rusak).

### Pemisahan Kondisi Verifikasi per Baseline
- **Uji Otomatis Lokal Working Tree (`2026-12-27`):** **`209/209`** unit/schema/gateway tests lulus (`46/46` Python + `14/14` Node + `149/149` Vitest pada `37` file), `compileall`, `tsc --noEmit`, dan `eslint` (`0` error).
- **Baseline UAT Live Sprint 3 (`v1.0.0` `TL-01` Ollama Lokal):** Terverifikasi pada `6` tabel awal (`QA-S3-01..07`, benchmark median `3.519s`, `maxRight=360`, Discord/GitHub OAuth).
- **Paket `P0+P1` (`v1.3.0`) + Paket `P2` + `dashboardAdmin` + Perbaikan Pra-Push (`v2.0.0`):** Seluruh modul `web/` dan `api/` lulus unit/integration mock lokal (`209/209`) dan build `web@2.0.0` (`32` rute termasuk `/maintenance`). Di lingkungan live Supabase (`2026-12-27`), katalog **`14` tabel** (`rls=true`, termasuk `pengaturan_sistem`, `monitoring_admin()`, `status_maintenance()`, & `ubah_maintenance_admin()` dari `202612270001`), kedua Edge Functions, UI `/admin` dasar, serta hapus akun mandiri `/profile` (`0` sisa DB/Storage) telah terverifikasi; item UAT UI lanjutan (`/login` redirect admin + `/maintenance` + scroll mobile `h-dvh`, rute `P2`) & backlog pasca-`v2.0.0` dicatat pada Bagian 5.1.

---

## 2. Hasil Eksekusi Pengujian Unit & Analisis Statis Terbaru (`2026-12-27`)

### 2.1 Eksekusi Automated Test Suite (`209/209` Passed, `0` Failed, `0` Skipped)

| Runner & Perintah Eksekusi | Berkas Uji | Hasil Aktual | Waktu / Catatan |
|---|---|---|---|
| **Python Unittest** (`api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v`) | `7` file (`test_gemini_client`, `test_llm_limits`, `test_p0_guards`, `test_p1_extraction`, `test_p2_features`, `test_rag_pipeline`, `test_supabase_client`) | **`46/46` OK** | `0.201s` (`PYTHONPATH=api`) |
| **Node.js Test Runner** (`node --test web\tests\ruang-paham.test.mjs`) | `1` file (`web/tests/ruang-paham.test.mjs`) | **`14/14` PASS** | Memverifikasi skema Zod, `resolvePostAuthDestination`, CSRF, fallback parser, `P2` dependency cycle, kalender `DT-06`, ekspor `< 5s` |
| **Vitest** (`npm --prefix web test`) | **`37`** file `.test.ts/.test.tsx` (rincian lengkap per berkas pada [test-case.md](test-case.md)) | **`149/149` PASS** | Vitest `4.1.12` (`environment: "node"`); mencakup `proxy.test.ts` (`Next-Action` passthrough & redirect `/admin`), `establishAdminSessionFromLogin`, `isConfiguredAdminEmail`, pasca-login `?new=1`, `AdminMonitoringSection`, `MaintenancePanel`, `h-dvh` scroll shell, cache `maintenance`, & `rate-limit`; `0` skipped |
| **Total Suite Otomatis** | **`45` berkas uji** | **`209/209` Lulus** | Memperbarui `142` (`v1.2`), `157` (`P0`), `173` (`v1.3.0`), `200`, & `205` (pra-`proxy.test.ts`). |

### 2.2 Static Analysis, Build Check, & OO Metrics (`2026-12-27`)

| Pemeriksaan | Perintah | Hasil Aktual |
|---|---|---|
| **Python Compile** | `api\.venv\Scripts\python.exe -m compileall -q api` | Exit `0` (`0` syntax error) |
| **TypeScript & Next Typegen** | `next typegen web` & `tsc --noEmit -p web/tsconfig.json` | Exit `0` (`0` error) |
| **ESLint** | `npm --prefix web run lint` | Exit `0` (`0` error; `3` warning `@next/next/no-img-element` di `web/components/auth/social-auth-buttons.tsx:21,33,45`) |
| **Radon Cyclomatic Complexity** | `radon cc api -i .venv,tests -s -a` | `147` blok, rata-rata **`A (3.29)`**; `5` blok Grade C (`prepare_processing` `C/20`, `recommend_tasks_with_ai` `C/20`, `_local_fallback_recommendations` `C/13`, `parse_tasks_with_ai` `C/11`, `RagChatService.answer_question` `C/11`). `radon mi` seluruh `19` file Grade **`A`** (`22.05`–`100.00`). |
| **Lizard Complexity & Duplication** | `lizard api web -x ...` | `23.027` NLOC, rata-rata NLOC `11.9`, AvgCCN `2.9`, `1.570` fungsi (`32` melebihi ambang peringatan), tingkat duplikasi `1.82%` (`98.44%` unik). |
| **Audit CVE Offline (`npm audit`)** | `npm --prefix web audit --omit=dev` | **Blocked di sandbox offline** (`ENOTFOUND registry.npmjs.org`); `pip-audit` **tidak terpasang** di `api/.venv` maupun `.github/workflows/ci.yml`. |

---

## 3. Ringkasan Pengujian Integrasi & Sistem (`DUPL-01..06` + `P0/P1/P2`)

### 3.1 Baseline Terverifikasi Live pada Sprint 3 (`v1.0.0`, Perangkat `TL-01` Ollama Lokal)
- **Autentikasi & Sesi (`DUPL-01`):** Login/daftar email + OAuth PKCE **Discord & GitHub**, redirect `web/proxy.ts`, & update `profil_pengguna.diperbarui_pada` lulus live (`Pengujian 4`).
- **Matriks & Kalender Tenggat (`DUPL-02`):** CRUD, drag-and-drop antar-kuadran + reload, kalender tenggat `DeadlineCalendar`, & rollback error jaringan lulus (`Pengujian 3`, `matrix-store.test.ts`).
- **PDF & Pipeline RAG (`DUPL-03`, `DUPL-04`):** Unggah `3` & `12` halaman, penolakan non-PDF/`.exe`/`> 5 MB`/`< 100` char, kuota ke-11 `QUOTA_EXCEEDED`, `10/10` luar materi `insufficient_context`, `5/5` anti-prompt-injection di `/chat`, sitasi halaman & streak WIB teruji (`Pengujian 2`, `QA-S3-02`, `QA-S3-03`, `Lampiran A`).
- **Benchmark RAG (`QA-S3-04`):** `20/20` pertanyaan HTTP `200` pada `TL-01` (`qwen2.5:3b` + `nomic-embed-text`): chat median **`3.519s`**, P95 **`4.001s`**, summary cached **`0.591s`**, summary baru **`24.227s`**, proses PDF 20 halaman **`6.929s`**.
- **Profil, Setelan, RLS `6` Tabel Awal & Mobile `360px` (`DUPL-05`, `DUPL-06`, `QA-S3-01`, `QA-S3-06`):** `verifikasi_crud_dan_rls.sql` (`6` tabel awal `rls_*_terlihat = 0`), tema gelap & `maxRight = 360px` pada 5 rute awal Chrome/Edge/Firefox terverifikasi.

### 3.2 Verifikasi Unit / Mock untuk Ekspansi `v1.2.0` + `v1.3.0 (P0+P1)` + `P2`
| ID Uji (`DUPL`) | Cakupan Aturan & Fitur | Jenis Verifikasi Aktual | Hasil & Catatan Transparan |
|---|---|---|---|
| `DUPL-ADM` (`v1.2.0` + `dashboardAdmin` + `P4-05`) | `/admin` (`akses_admin`, `ringkasan_admin`, `pengguna_admin`, `umpan_balik_admin`, `LlmLimits`, `admin-pengguna`) + **Monitoring (`/health`, `monitoring_admin`), `/maintenance`, penyatuan `/login` → `/admin`, & `rate-limit`** | Unit/Mock + **Live UI & Supabase (`2026-12-27`)** | **Live DB & UI Dasar Verified (`2026-12-27`) + Unit Tested (`20` Vitest ADM + `5` Sidebar + `3` Python):** Panel dasar `/admin` (`ringkasan_admin`, `LlmLimits`, `"Status laporan disimpan."`, proteksi `Admin`, & `"Pengguna berhasil dihapus."`) serta skema SQL `202612270001` (`pengaturan_sistem rls=true` & 3 RPC baru) terverifikasi aktif di Supabase live (`2026-12-27`); `establishAdminSessionFromLogin`, `isConfiguredAdminEmail`, pencabutan pintasan `5×` klik logo, dan `logoutAdmin` SSR+admin lulus Vitest (verifikasi live `/login` → `/admin` pasca-push & `/maintenance` menyusul). |
| `DUPL-21` (`P0`) | *Optimistic Locking* (`diperbarui_pada`) mutasi status & detail tugas (`BR-21`) | Unit (`matrix-store.test.ts`) | **Unit Tested** *(catatan: `deleteTask` tidak memakai lock timestamp -> `BR-25`)*. |
| `DUPL-DT-05` (`P0`) | Kunci paralel `/process` (`409`), error permanen vs sementara PDF, & `embed_provider` mismatch | Unit + **Live DB Catalog** | **Unit Tested** (`6` Py + `3` Vitest) + **Live DB Catalog Verified** (`embed_provider`, `embed_model`, `bersihkan-dokumen-macet` `* * * * *`). |
| `DUPL-BR-15` (`P0/P1/P2`) | Sanitasi output ringkasan, ekstraksi PDF HITL (`16` chunk / `20` item), `/tasks/recommend`, hapus jalur kuis | Unit (`test_p1_extraction.py`, `test_p2_features.py`, `p0-ux-guards.test.tsx`) | **Unit Tested** (benchmark korpus `5` dokumen live & perbaikan log `recommend_service.py` menyusul). |
| `DUPL-ACAD` & `DUPL-DT-06` (`P1/P2`) | Semester, mata kuliah (`23505`), kalender `agenda_akademik`, beban kerja 7 hari WIB & kepadatan ujian | Unit + **Live DB Catalog** | **Unit Tested** + **Live Schema/Trigger/Policy Verified** (`periode_semester`, `mata_kuliah`, `agenda_akademik` aktif `rls=true`, policy `*_pemilik`, & trigger `*_diperbarui` `enabled=O`); uji lintas 2 akun `13` tabel masih **Pending**. |
| `DUPL-BR-08` & `STT-01` (`P2`) | Anti-siklus prasyarat, dialog override, durasi `5..1440`, & spawn tugas berulang mingguan/bulanan | Unit + **Live DB Catalog** | **Unit Tested** + **Live Kolom & Trigger Verified** (`prasyarat_tugas_id`, `estimasi_menit`, `aturan_ulang`, `status_tugas`, `selesai_pada`, trigger `tugas_anti_siklus` & `tugas_selaraskan_status` `enabled=O`); uji UI E2E `P2` masih **Pending**. |
| `DUPL-PRIV` (`P0/P2`) | Ekspor JSON/CSV bebas vektor/token (`< 5s` sintetis), i18n 8 file UI, hapus akun mandiri `/profile` (`hapus-akun-mandiri`), `pdf_update` | Unit + **Live DB & UI (`2026-12-27`)** | **Live Verified (`FR-PRIV-02` `2026-12-27`) + Unit Tested:** Uji akun dummy di `/profile` memicu `hapus-akun-mandiri` dan menghasilkan **`0` sisa** di `auth.users`, `profil_pengguna`, `dokumen`, & `storage.objects` (`dokumen-pdf`); `riwayat_aktivitas`, `dokumen.versi`, `pdf_update` aktif di DB live, ekspor `< 5s` unit-tested, i18n parsial 8 file. |
| `DUPL-DT-04` (`P1`) | Pemicu notifikasi idempoten & produktivitas batas hari `23:55`/`00:05 WIB` | Unit (`notification-reminders-sync.test.ts`) | **Unit Tested**. |

---

## 4. User Acceptance Test (UAT Historis vs Cakupan Baru)

- **UAT Sprint 3 (`v1.0.0` / `25 Des 2026`):** `Pengujian 1–5` (Basis Data RLS 6 tabel, Ruang Paham Ollama lokal E2E, Matriks & Kalender Tenggat, Auth/Discord/GitHub/Profil, Mobile `360px` & Dark Mode) **Diterima** pada lingkungan demo lokal saat itu.
- **Verifikasi Katalog, Trigger, & Policy Live Supabase (`v2.0.0` / `27 Des 2026`):** Query inspeksi PostgreSQL di Supabase SQL Editor membuktikan seluruh **14 tabel** (`13` domain + `pengaturan_sistem`) aktif dengan `rls=true`, **`18` RLS policy** aktif pada tabel user/publik (serta *default-deny* pada `admin_pahamin`), **`12` trigger tabel `public`** aktif (`enabled=O`, termasuk `tugas_anti_siklus`, `tugas_selaraskan_status`, `dokumen_arsip_guard`, `dokumen_kuota`, `dokumen_bukti_unggah`, `dokumen_hapus_file`, `streak_setelah_chat`, & trigger `*_diperbarui`), **15 kolom evolusi `P0/P1/P2`**, ekstensi `vector 0.8.2` & `pg_cron 1.6.4`, job cron **`bersihkan-dokumen-macet`** (`* * * * * | active=true`), **`4` policy Storage `dokumen-pdf`**, serta **`12` fungsi/RPC** (`9` dasar/P2 + `monitoring_admin`, `status_maintenance`, `ubah_maintenance_admin`).
- **Verifikasi Live Panel Admin `/admin` & Hapus Akun Mandiri `/profile` (`v2.0.0` / `27 Des 2026`):**
  1. Pengujian UI `/admin` live (mode demo nonaktif) membuktikan tampilan metrik `ringkasan_admin`, `Batas penggunaan LLM` (`Ollama Lokal · qwen2.5:3b`), `"Status laporan disimpan."`, proteksi badge `Admin`, dan `"Pengguna berhasil dihapus."` via `admin-pengguna`.
  2. Pengujian UI `/profile` memakai akun dummy berisi PDF uji via `hapus-akun-mandiri` terkonfirmasi menghasilkan **`sisa_auth_user = 0`**, **`sisa_profil = 0`**, **`sisa_dokumen_db = 0`**, dan **`sisa_file_storage = 0`** di Supabase PostgreSQL & Storage `dokumen-pdf`.
- **Catatan Audit Kejujuran:** Seluruh skema/trigger/policy **`14` tabel**, kedua Edge Functions (`admin-pengguna` & `hapus-akun-mandiri`), panel `/admin` dasar, & hapus akun mandiri bersih `0`-sisa telah terbukti aktif di lingkungan live (`2026-12-27`). Item yang masih tertunda tersisa: skrip uji 2-akun `verifikasi_crud_dan_rls.sql` untuk `14` tabel, UAT UI `/maintenance` & monitoring di `/admin`, pencatatan stopwatch eksplisit `≤ 10s` hapus akun, `npm/pip-audit`, `axe-core` / `360px` rute baru, serta benchmark DOM 100 tugas / korpus 5 PDF (Bagian 5.1).

---

## 5. Register Pengujian Tertunda / Blocked & Defect Log (`DEF-01` s.d. `DEF-15`)

### 5.1 Daftar Item yang Belum Selesai Verifikasi Live (`2026-12-27`)

| ID / Requirement | Item Uji | Status Kejujuran | Alasan / Tindakan Lanjut |
|---|---|---|---|
| `202612270001` (`dashboardAdmin`), `FR-ADM-01,02,04` | Eksekusi live SQL monitoring & maintenance (`pengaturan_sistem`, `monitoring_admin()`, `status_maintenance()`, `ubah_maintenance_admin()`), penyatuan `/login` → `/admin`, & UAT `/maintenance` | **Live DB Verified (`2026-12-27`); UI UAT `/login` → `/admin` & `/maintenance` Pending Push/Env** | `pengaturan_sistem` (`rls=true`) & 3 RPC (`SECURITY DEFINER`) aktif di Supabase live (`2026-12-27`) serta unit test lokal lulus `20/20` di suite ADM; uji live redirect `/login` → `/admin` (dengan `PAHAMIN_ADMIN_EMAIL` di hosting) & toggle `/admin?menu=pemeliharaan` → `/maintenance` menyusul pasca-push. |
| `202612260003` (`P2`), `NFR-PRV-05` | Uji lintas 2 akun `verifikasi_crud_dan_rls.sql` untuk 14 tabel + stopwatch `<= 10s` hapus akun & UAT UI rute `P2` | **Partial (`14 Tabel RLS/Policy/Trigger, /admin` dasar, & `hapus-akun-mandiri 0-Sisa` Live; Uji 2-Akun `14` Tabel & UAT UI `P2` Pending)** | Seluruh `14/14` tabel (`13` domain + `pengaturan_sistem`) `rls=true`, `12` trigger, `admin-pengguna`, serta `hapus-akun-mandiri` (`0/0/0/0` sisa di DB & Storage) telah terbukti live (`2026-12-27`); skrip transaksi uji 2-akun `14` tabel & pengukuran durasi eksplisit `<= 10s` menyusul. |
| `FR-AUTH-02` (Google OAuth) | Login Google OAuth live via `/auth/callback` | **Pending External Verification** | Konfigurasi aplikasi siap; aktivasi OAuth Google Cloud tertahan di penyedia eksternal. |
| `NFR-SEC-15` | Pemindaian `pip-audit` & `npm audit --omit=dev` pada CI & lokal | **Blocked / Missing in CI** | `pip-audit` tidak ada di `.github/workflows/ci.yml` maupun `.venv`; sandbox offline memblokir `npm audit`. |
| `NFR-PERF-05, 06, 07` & `NFR-REL-06` | Benchmark DOM browser `100` tugas (`≤ 2s`) & korpus live `5` dokumen akademik (`≥ 80%`, `≤ 15s`) | **Pending Live Verification** | Baru tersedia benchmark sintetis Node.js (`< 100ms`) dan mock `test_p1_extraction.py`. |
| `NFR-UX-02, 03, 06` | Audit kontras WCAG & `axe-core` + inspeksi `360px` & scroll mobile `h-dvh` pada rute baru (`P1`/`P2`) | **Unit Tested (`h-dvh`); Audit Browser `P1/P2` Pending Push** | Paket `axe-core` belum terintegrasi; `WorkspaceShell`/`CalendarView` memakai `h-dvh` + `min-h-0` (teruji unit di `p2-views.test.tsx`); hanya 5 rute Sprint 3 yang diaudit live mobile `360px`. |
| `NFR-NET-01..03` & `NFR-REL-03` | Port scan dari perangkat LAN ke-2 & uji perubahan status pasif `10–15` menit oleh job `pg_cron` `TIMEOUT` | **Partial (`Job Cron Active Live`; Uji Perilaku Pending)** | `bersihkan-dokumen-macet` (`* * * * *`, `active=true`) terkonfirmasi hidup di `cron.job` (`2026-12-27`); port scan LAN ke-2 & uji pasif transisi `PROCESSING → TIMEOUT` belum direkam. |
| `FR-TASK-13` (`/tasks/confirm`) & `FR-SET-04` | Kontrak nyata `/tasks/confirm` di FastAPI & terjemahan Bahasa Inggris seluruh rute | **Known Implementation Gap (Partial)** | `/tasks/confirm` masih 404 fallback ke klien; i18n baru terpasang di 8 file UI. |

### 5.2 Rekap Defect Log Historis (`DEF-01` s.d. `DEF-15`)
- **`DEF-01`–`DEF-05` (`Sprint 0–2`):** Redirect `proxy.ts`, nama bucket `dokumen-pdf`, kode `INVALID_PDF`, `{error}` Supabase, default `PENDING` → **Closed (`v0.2.0`–`v0.3.0`)**.
- **`DEF-06`–`DEF-12` (`Sprint 1–2`):** Password min 8, `next@16.5.3` + CSP, `update()` profil, Zod Matriks/Profil, `_prune_empty_buckets` → **Closed (`Sprint 3`)**.
- **`DEF-13`–`DEF-14` (`Pasca-Merge Opsi B`):** Konsolidasi store duplikat, `tenggat`, CSRF `/api/tasks/*`, PKCE `?code=`, Vitest CI → **Closed (`main`)**.
- **`DEF-15` (`UAT Pengujian 2–4`):** Keyword fallback RAG, `summaryOpen` auto-collapse, `DeadlineCalendar` focus-out, `.auth-light-surface` autofill → **Closed (`main`)**.

---

## 6. Lampiran Bukti & Metrik Kualitas

### A. Tangkapan Layar Historis & Bukti Live (`docs/qa/assets/`)
1. [Upload READY, Ringkasan, & Sitasi RAG (`Sprint 3`)](../qa/assets/screenshot_1_rag_chat_sitasi.png)
2. [Penolakan Aman `insufficient_context` (`Sprint 3`)](../qa/assets/screenshot_2_insufficient_context.png)
3. [Persistensi Riwayat `pesan_chat` Pasca-Reload (`Sprint 3`)](../qa/assets/screenshot_3_pesan_chat_reloaded.png)
4. [Statistik Profil & `streak_belajar` (`Sprint 3`)](../qa/assets/screenshot_4_profil_streak.png)
5. [Mobile `360x780` & Mode Gelap `0` Overflow (`Sprint 3`)](../qa/assets/screenshot_5_sprint3_360px_dark_ui.png)
6. [Panel `/admin` Live — Ringkasan & `/llm/limits` (`2026-12-27`)](../qa/assets/v2_admin_ringkasan.png)
7. [Panel `/admin` Live — Moderasi Umpan Balik (`2026-12-27`)](../qa/assets/v2_admin_umpan_balik.png)
8. [Panel `/admin` Live — Daftar Pengguna & Hapus via `admin-pengguna` *(email disamarkan)* (`2026-12-27`)](../qa/assets/v2_admin_pengguna.png)

### B. Laporan Metrik Kode (`Radon` & `Lizard`)
Pengukuran OO Metric historis Sprint 3 tersimpan pada [LAPORAN_OO_METRIC.md](../qa/LAPORAN_OO_METRIC.md), sedangkan angka terbaru `2026-12-27` (mencakup modul `P0+P1+P2`) tercantum pada Bagian 2.2 dokumen ini.
