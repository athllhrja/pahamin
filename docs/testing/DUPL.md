# GL03 — Dokumen Uji Perangkat Lunak (DUPL) PahaMIn

**ID Dokumen:** `TST-DUPL-001`  
**Nomor Dokumen Historis:** `DUPL-001 PahaMIn`  
**Versi Dokumen:** `2.1.0`  
**Referensi Rilis Aplikasi:** PahaMIn `v2.0.0` *(Commit dan Tag `v2.0.0` dari `37d39cf`)*  
**Terakhir Diperbarui:** `2026-12-27`  
**Status:** `Approved` *(Disetujui Pemilik Proyek untuk Baseline Rilis `v2.0.0` pada `2026-12-27` — Eksekusi Lokal `209/209`, Basis Data Live `14` Tabel `rls=true`, `/admin`, dan `hapus-akun-mandiri` Terarsip; Item UAT UI Lanjutan serta Verifikasi *Live* Hosting Tercatat Jujur di Bagian 5.1)*  
**Dokumen Terkait:** [test-plan.md](test-plan.md) | [test-case.md](test-case.md) | [traceability-matrix.md](traceability-matrix.md) | [LAPORAN_OO_METRIC.md](../qa/LAPORAN_OO_METRIC.md)

---

## Daftar Isi

1. [Pendahuluan dan Ringkasan Pengujian](#1-pendahuluan-dan-ringkasan-pengujian)
2. [Hasil Eksekusi Pengujian Unit dan Analisis Statis Terbaru (`2026-12-27`)](#2-hasil-eksekusi-pengujian-unit-dan-analisis-statis-terbaru-2026-12-27)
3. [Ringkasan Pengujian Integrasi dan Sistem (`DUPL-01..06` dan `P0/P1/P2`)](#3-ringkasan-pengujian-integrasi-dan-sistem-dupl-0106-dan-p0p1p2)
4. [Uji Penerimaan Pengguna (UAT Historis vs Cakupan Baru)](#4-uji-penerimaan-pengguna-uat-historis-vs-cakupan-baru)
5. [Daftar Pengujian Tertunda dan Catatan Cacat (`DEF-01` s.d. `DEF-15`)](#5-daftar-pengujian-tertunda-dan-catatan-cacat-def-01-sd-def-15)
6. [Lampiran Bukti dan Metrik Kualitas](#6-lampiran-bukti-dan-metrik-kualitas)

---

## 1. Pendahuluan dan Ringkasan Pengujian

Dokumen Uji Perangkat Lunak (`DUPL`) PahaMIn mengonsolidasikan bukti pengujian historis sejak `v0.3.0`–`v1.2.0`, pembaruan rilis **`v1.3.0`** (`Paket P0 + P1`), serta pemeriksaan aktual *working tree* **Paket `P2`** per `2026-12-27`. Pembaruan ini mengoreksi ketidaksinkronan sebelumnya pada `docs/qa/DUPL_PahaMIn_INTERCORP.md` (yang sempat mencampur angka lama `142/142`, klaim usang `187/187`, dan *anchor* daftar isi rusak).

### Pemisahan Kondisi Verifikasi per Baseline
- **Pengujian Otomatis Lokal Working Tree (`2026-12-27`):** **`209/209`** pengujian unit, skema, dan gerbang lulus (`46/46` Python, `14/14` Node, serta `149/149` Vitest pada `37` berkas), `compileall`, `tsc --noEmit`, dan `eslint` (`0` error).
- **Baseline UAT Live Sprint 3 (`v1.0.0` `TL-01` Ollama Lokal):** Terverifikasi pada `6` tabel awal (`QA-S3-01..07`, *benchmark* median `3.519s`, `maxRight=360`, Discord/GitHub OAuth).
- **Paket `P0+P1` (`v1.3.0`), Paket `P2`, `dashboardAdmin`, dan Perbaikan Pasca-Tag (`main` `36f7198`):** Seluruh modul `web/` dan `api/` lulus uji unit dan integrasi *mock* lokal (`209/209`) serta *build* `web@2.0.0` (`32` rute termasuk `/maintenance`). Di lingkungan *live* Supabase (`2026-12-27`), katalog **`14` tabel** (`rls=true`, termasuk `pengaturan_sistem`, `monitoring_admin()`, `status_maintenance()`, dan `ubah_maintenance_admin()` dari `202612270001`), kedua Edge Functions, UI `/admin` dasar, serta hapus akun mandiri `/profile` (`0` sisa basis data/Storage) berstatus `Live Verified`; item UAT UI lanjutan (*hosting* `/login` pengalihan admin, `/maintenance`, *scroll* *mobile* `h-dvh`, rute `P2`) dan *backlog* pasca-`v2.0.0` dicatat pada Bagian 5.1.

---

## 2. Hasil Eksekusi Pengujian Unit dan Analisis Statis Terbaru (`2026-12-27`)

### 2.1 Eksekusi Suite Pengujian Otomatis (`209/209` Lulus, `0` Gagal, `0` Dilewati)

| Runner dan Perintah Eksekusi | Berkas Uji | Hasil Aktual | Waktu dan Catatan |
|---|---|---|---|
| **Python Unittest** (`api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v`) | `7` berkas (`test_gemini_client`, `test_llm_limits`, `test_p0_guards`, `test_p1_extraction`, `test_p2_features`, `test_rag_pipeline`, `test_supabase_client`) | **`46/46` Lulus** | `0.201s` (`PYTHONPATH=api`) |
| **Node.js Test Runner** (`node --test web\tests\ruang-paham.test.mjs`) | `1` berkas (`web/tests/ruang-paham.test.mjs`) | **`14/14` Lulus** | Memverifikasi skema Zod, `resolvePostAuthDestination`, CSRF, cadangan *parser*, `P2` siklus dependensi, kalender `DT-06`, ekspor `< 5s` |
| **Vitest** (`npm --prefix web test`) | **`37`** berkas `.test.ts/.test.tsx` (rincian lengkap per berkas pada [test-case.md](test-case.md)) | **`149/149` Lulus** | Vitest `4.1.12` (`environment: "node"`); mencakup `proxy.test.ts` (`Next-Action` *passthrough* dan pengalihan `/admin`), `establishAdminSessionFromLogin`, `isConfiguredAdminEmail`, pasca-masuk `?new=1`, `AdminMonitoringSection`, `MaintenancePanel`, `h-dvh` *scroll shell*, *cache* `maintenance`, dan `rate-limit`; `0` dilewati |
| **Total Suite Otomatis** | **`45` berkas uji** | **`209/209` Lulus** | Memperbarui `142` (`v1.2`), `157` (`P0`), `173` (`v1.3.0`), `200`, dan `205` (pra-`proxy.test.ts`). |

### 2.2 Analisis Statis, Pemeriksaan Build, dan Metrik OO (`2026-12-27`)

| Pemeriksaan | Perintah | Hasil Aktual |
|---|---|---|
| **Kompilasi Python** | `api\.venv\Scripts\python.exe -m compileall -q api` | Exit `0` (`0` galat sintaks) |
| **TypeScript dan Next Typegen** | `next typegen web` dan `tsc --noEmit -p web/tsconfig.json` | Exit `0` (`0` galat) |
| **ESLint** | `npm --prefix web run lint` | Exit `0` (`0` galat; `3` peringatan `@next/next/no-img-element` di `web/components/auth/social-auth-buttons.tsx:21,33,45`) |
| **Kompleksitas Siklomatik Radon** | `radon cc api -i .venv,tests -s -a` | `147` blok, rata-rata **`A (3.29)`**; `5` blok Grade C (`prepare_processing` `C/20`, `recommend_tasks_with_ai` `C/20`, `_local_fallback_recommendations` `C/13`, `parse_tasks_with_ai` `C/11`, `RagChatService.answer_question` `C/11`). `radon mi` seluruh `19` berkas Grade **`A`** (`22.05`–`100.00`). |
| **Kompleksitas dan Duplikasi Lizard** | `lizard api web -x ...` | `23.027` NLOC, rata-rata NLOC `11.9`, AvgCCN `2.9`, `1.570` fungsi (`32` melebihi ambang peringatan), tingkat duplikasi `1.82%` (`98.44%` unik). |
| **Audit CVE Luring (`npm audit`)** | `npm --prefix web audit --omit=dev` | `Blocked` di *sandbox* luring (`ENOTFOUND registry.npmjs.org`); `pip-audit` **tidak terpasang** di `api/.venv` maupun `.github/workflows/ci.yml`. |

---

## 3. Ringkasan Pengujian Integrasi dan Sistem (`DUPL-01..06` dan `P0/P1/P2`)

### 3.1 Baseline Terverifikasi Live pada Sprint 3 (`v1.0.0`, Perangkat `TL-01` Ollama Lokal)
- **Autentikasi dan Sesi (`DUPL-01`):** Masuk/daftar email serta OAuth PKCE **Discord dan GitHub**, pengalihan `web/proxy.ts`, dan pembaruan `profil_pengguna.diperbarui_pada` lulus *live* (`Pengujian 4`).
- **Matriks dan Kalender Tenggat (`DUPL-02`):** CRUD, *drag-and-drop* antarkuadran beserta muat ulang, kalender tenggat `DeadlineCalendar`, dan *rollback* galat jaringan lulus (`Pengujian 3`, `matrix-store.test.ts`).
- **PDF dan Pipeline RAG (`DUPL-03`, `DUPL-04`):** Unggah `3` dan `12` halaman, penolakan non-PDF/`.exe`/`> 5 MB`/`< 100` char, kuota ke-11 `QUOTA_EXCEEDED`, `10/10` luar materi `insufficient_context`, `5/5` anti-*prompt-injection* di `/chat`, sitasi halaman, dan *streak* WIB teruji (`Pengujian 2`, `QA-S3-02`, `QA-S3-03`, `Lampiran A`).
- **Benchmark RAG (`QA-S3-04`):** `20/20` pertanyaan HTTP `200` pada `TL-01` (`qwen2.5:3b` dan `nomic-embed-text`): *chat* median **`3.519s`**, P95 **`4.001s`**, ringkasan *cached* **`0.591s`**, ringkasan baru **`24.227s`**, proses PDF 20 halaman **`6.929s`**.
- **Profil, Setelan, RLS `6` Tabel Awal, dan Mobile `360px` (`DUPL-05`, `DUPL-06`, `QA-S3-01`, `QA-S3-06`):** `verifikasi_crud_dan_rls.sql` (`6` tabel awal `rls_*_terlihat = 0`), tema gelap, dan `maxRight = 360px` pada 5 rute awal Chrome/Edge/Firefox terverifikasi.

### 3.2 Verifikasi Unit dan Mock untuk Ekspansi `v1.2.0`, `v1.3.0 (P0+P1)`, dan `P2`
| ID Uji (`DUPL`) | Cakupan Aturan dan Fitur | Jenis Verifikasi Aktual | Hasil dan Catatan Transparan |
|---|---|---|---|
| `DUPL-ADM` (`v1.2.0` + `dashboardAdmin` + `P4-05`) | `/admin` (`akses_admin`, `ringkasan_admin`, `pengguna_admin`, `umpan_balik_admin`, `LlmLimits`, `admin-pengguna`), **Pemantauan (`/health`, `monitoring_admin`), `/maintenance`, penyatuan `/login` → `/admin`, dan `rate-limit`** | Unit/*Mock* + **UI dan Supabase Live (`2026-12-27`)** | `Live Verified` (Basis Data dan UI Dasar `2026-12-27`) + `Unit Tested` (`20` Vitest ADM, `5` Sidebar, `4` `proxy.test.ts`, `3` Python): Panel dasar `/admin` (`ringkasan_admin`, `LlmLimits`, `"Status laporan disimpan."`, proteksi `Admin`, dan `"Pengguna berhasil dihapus."`) serta skema SQL `202612270001` (`pengaturan_sistem rls=true` dan 3 RPC baru) aktif di Supabase *live* (`2026-12-27`); `establishAdminSessionFromLogin`, `isConfiguredAdminEmail`, *passthrough* `proxy.ts`, pencabutan pintasan `5×` klik logo, dan `logoutAdmin` SSR+admin lulus Vitest serta teruji di dev lokal (verifikasi *live* *hosting* `/login` → `/admin` dengan `PAHAMIN_ADMIN_EMAIL` dan `/maintenance` menyusul). |
| `DUPL-21` (`P0`) | Penguncian optimistis (`diperbarui_pada`) mutasi status dan detail tugas (`BR-21`) | Unit (`matrix-store.test.ts`) | `Unit Tested` *(catatan: `deleteTask` tidak memakai kunci timestamp -> `BR-25`)*. |
| `DUPL-DT-05` (`P0`) | Kunci paralel `/process` (`409`), galat permanen vs sementara PDF, dan ketidakcocokan `embed_provider` | Unit + **Katalog Basis Data Live** | `Unit Tested` (`6` Py + `3` Vitest) + Katalog Basis Data `Live Verified` (`embed_provider`, `embed_model`, `bersihkan-dokumen-macet` `* * * * *`). |
| `DUPL-BR-15` (`P0/P1/P2`) | Sanitasi keluaran ringkasan, ekstraksi PDF HITL (`16` *chunk* / `20` item), `/tasks/recommend`, hapus jalur kuis | Unit (`test_p1_extraction.py`, `test_p2_features.py`, `p0-ux-guards.test.tsx`) | `Unit Tested` (*benchmark* korpus `5` dokumen *live* dan perbaikan log `recommend_service.py` menyusul). |
| `DUPL-ACAD` dan `DUPL-DT-06` (`P1/P2`) | Semester, mata kuliah (`23505`), kalender `agenda_akademik`, beban kerja 7 hari WIB, dan kepadatan ujian | Unit + **Katalog Basis Data Live** | `Unit Tested` + Skema/Trigger/Policy `Live Verified` (`periode_semester`, `mata_kuliah`, `agenda_akademik` aktif `rls=true`, *policy* `*_pemilik`, dan *trigger* `*_diperbarui` `enabled=O`); uji lintas 2 akun `13` tabel masih `Pending Live Verification`. |
| `DUPL-BR-08` dan `STT-01` (`P2`) | Anti-siklus prasyarat, dialog *override*, durasi `5..1440`, dan pembuatan tugas berulang mingguan/bulanan | Unit + **Katalog Basis Data Live** | `Unit Tested` + Kolom dan Trigger `Live Verified` (`prasyarat_tugas_id`, `estimasi_menit`, `aturan_ulang`, `status_tugas`, `selesai_pada`, *trigger* `tugas_anti_siklus` dan `tugas_selaraskan_status` `enabled=O`); uji UI E2E `P2` masih `Pending Live Verification`. |
| `DUPL-PRIV` (`P0/P2`) | Ekspor JSON/CSV bebas vektor/token (`< 5s` sintetis), i18n 8 berkas UI, hapus akun mandiri `/profile` (`hapus-akun-mandiri`), `pdf_update` | Unit + **Basis Data dan UI Live (`2026-12-27`)** | `Live Verified` (`FR-PRIV-02` `2026-12-27`) + `Unit Tested`: Uji akun tiruan di `/profile` memicu `hapus-akun-mandiri` dan menghasilkan **`0` sisa** di `auth.users`, `profil_pengguna`, `dokumen`, dan `storage.objects` (`dokumen-pdf`); `riwayat_aktivitas`, `dokumen.versi`, `pdf_update` aktif di basis data *live*, ekspor `< 5s` teruji unit, i18n parsial 8 berkas. |
| `DUPL-DT-04` (`P1`) | Pemicu notifikasi idempoten dan produktivitas batas hari `23:55`/`00:05 WIB` | Unit (`notification-reminders-sync.test.ts`) | `Unit Tested`. |

---

## 4. Uji Penerimaan Pengguna (UAT Historis vs Cakupan Baru)

- **UAT Sprint 3 (`v1.0.0` / `25 Des 2026`):** `Pengujian 1–5` (Basis Data RLS 6 tabel, Ruang Paham Ollama lokal E2E, Matriks dan Kalender Tenggat, Auth/Discord/GitHub/Profil, Mobile `360px` dan Mode Gelap) **Diterima** pada lingkungan demo lokal saat itu.
- **Verifikasi Katalog, Trigger, dan Policy Live Supabase (`v2.0.0` / `27 Des 2026`):** Kueri inspeksi PostgreSQL di Supabase SQL Editor membuktikan seluruh **14 tabel** (`13` domain + `pengaturan_sistem`) aktif dengan `rls=true`, **`18` RLS policy** aktif pada tabel pengguna/publik (serta *default-deny* pada `admin_pahamin`), **`12` trigger tabel `public`** aktif (`enabled=O`, termasuk `tugas_anti_siklus`, `tugas_selaraskan_status`, `dokumen_arsip_guard`, `dokumen_kuota`, `dokumen_bukti_unggah`, `dokumen_hapus_file`, `streak_setelah_chat`, dan *trigger* `*_diperbarui`), **15 kolom evolusi `P0/P1/P2`**, ekstensi `vector 0.8.2` dan `pg_cron 1.6.4`, pekerjaan *cron* **`bersihkan-dokumen-macet`** (`* * * * * | active=true`), **`4` policy Storage `dokumen-pdf`**, serta **`12` fungsi/RPC** (`9` dasar/P2 + `monitoring_admin`, `status_maintenance`, `ubah_maintenance_admin`).
- **Verifikasi Live Panel Admin `/admin` dan Hapus Akun Mandiri `/profile` (`v2.0.0` / `27 Des 2026`):**
  1. Pengujian UI `/admin` *live* (mode demo nonaktif) membuktikan tampilan metrik `ringkasan_admin`, `Batas penggunaan LLM` (`Ollama Lokal · qwen2.5:3b`), `"Status laporan disimpan."`, proteksi lencana `Admin`, dan `"Pengguna berhasil dihapus."` via `admin-pengguna`.
  2. Pengujian UI `/profile` memakai akun tiruan berisi PDF uji via `hapus-akun-mandiri` terkonfirmasi menghasilkan **`sisa_auth_user = 0`**, **`sisa_profil = 0`**, **`sisa_dokumen_db = 0`**, dan **`sisa_file_storage = 0`** di Supabase PostgreSQL dan Storage `dokumen-pdf`.
- **Catatan Audit Kejujuran:** Seluruh skema/*trigger*/*policy* **`14` tabel**, kedua Edge Functions (`admin-pengguna` dan `hapus-akun-mandiri`), panel `/admin` dasar, serta hapus akun mandiri bersih `0`-sisa telah terbukti aktif di lingkungan *live* (`2026-12-27`). Item yang masih tertunda tersisa: skrip uji 2-akun `verifikasi_crud_dan_rls.sql` untuk `14` tabel, UAT UI `/maintenance` dan pemantauan di `/admin`, pencatatan *stopwatch* eksplisit `≤ 10s` hapus akun, `npm/pip-audit`, `axe-core` / `360px` rute baru, serta *benchmark* DOM 100 tugas / korpus 5 PDF (Bagian 5.1).

---

## 5. Daftar Pengujian Tertunda dan Catatan Cacat (`DEF-01` s.d. `DEF-15`)

### 5.1 Daftar Item yang Belum Selesai Verifikasi Live (`2026-12-27`)

| ID / Kebutuhan | Item Uji | Status Kejujuran | Alasan dan Tindakan Lanjut |
|---|---|---|---|
| `202612270001` (`dashboardAdmin`), `FR-ADM-01,02,04` | Eksekusi *live* SQL pemantauan dan pemeliharaan (`pengaturan_sistem`, `monitoring_admin()`, `status_maintenance()`, `ubah_maintenance_admin()`), penyatuan `/login` → `/admin`, dan UAT `/maintenance` | Basis Data `Live Verified` (`2026-12-27`); UI UAT *Hosting* `/login` → `/admin` dan `/maintenance` `Pending Live Verification` | `pengaturan_sistem` (`rls=true`) dan 3 RPC (`SECURITY DEFINER`) aktif di Supabase *live* (`2026-12-27`), uji unit lokal lulus `20/20` di suite ADM + `4/4` `proxy.test.ts`, dan `/login` → `/admin` telah diuji di dev lokal; uji *live* pengalihan di *hosting* (dengan `PAHAMIN_ADMIN_EMAIL`) dan sakelar `/admin?menu=pemeliharaan` → `/maintenance` berstatus `Pending Live Verification`. |
| `202612260003` (`P2`), `NFR-PRV-05` | Uji lintas 2 akun `verifikasi_crud_dan_rls.sql` untuk 14 tabel, *stopwatch* `<= 10s` hapus akun, dan UAT UI rute `P2` | `Partial / Needs Alignment` (`14` Tabel RLS/Policy/Trigger, `/admin` dasar, dan `hapus-akun-mandiri` `0`-Sisa `Live Verified`; Uji 2-Akun `14` Tabel dan UAT UI `P2` `Pending Live Verification`) | Seluruh `14/14` tabel (`13` domain + `pengaturan_sistem`) `rls=true`, `12` *trigger*, `admin-pengguna`, serta `hapus-akun-mandiri` (`0/0/0/0` sisa di basis data dan Storage) telah terbukti *live* (`2026-12-27`); skrip transaksi uji 2-akun `14` tabel dan pengukuran durasi eksplisit `<= 10s` menyusul. |
| `FR-AUTH-02` (Google OAuth) | Masuk Google OAuth *live* via `/auth/callback` | `Pending Live Verification` (Eksternal) | Konfigurasi aplikasi siap; aktivasi OAuth Google Cloud tertahan di penyedia eksternal. |
| `NFR-SEC-15` | Pemindaian `pip-audit` dan `npm audit --omit=dev` pada CI dan lokal | `Blocked` / Tidak Ada di CI | `pip-audit` tidak ada di `.github/workflows/ci.yml` maupun `.venv`; *sandbox* luring memblokir `npm audit`. |
| `NFR-PERF-05, 06, 07` dan `NFR-REL-06` | *Benchmark* DOM browser `100` tugas (`≤ 2s`) dan korpus *live* `5` dokumen akademik (`≥ 80%`, `≤ 15s`) | `Pending Live Verification` | Baru tersedia *benchmark* sintetis Node.js (`< 100ms`) dan *mock* `test_p1_extraction.py`. |
| `NFR-UX-02, 03, 06` | Audit kontras WCAG dan `axe-core` serta inspeksi `360px` dan *scroll* *mobile* `h-dvh` pada rute baru (`P1`/`P2`) | `Unit Tested` (`h-dvh`); Audit Browser `P1/P2` `Pending Live Verification` | Paket `axe-core` belum terintegrasi; `WorkspaceShell`/`CalendarView` memakai `h-dvh` dan `min-h-0` (teruji unit di `p2-views.test.tsx`); hanya 5 rute Sprint 3 yang diaudit *live* *mobile* `360px`. |
| `NFR-NET-01..03` dan `NFR-REL-03` | Pemindaian port dari perangkat LAN ke-2 dan uji perubahan status pasif `10–15` menit oleh pekerjaan `pg_cron` `TIMEOUT` | `Partial / Needs Alignment` (`Job Cron Active Live`; Uji Perilaku `Pending Live Verification`) | `bersihkan-dokumen-macet` (`* * * * *`, `active=true`) terkonfirmasi hidup di `cron.job` (`2026-12-27`); pemindaian port LAN ke-2 dan uji pasif transisi `PROCESSING → TIMEOUT` belum direkam. |
| `FR-TASK-13` (`/tasks/confirm`) dan `FR-SET-04` | Kontrak nyata `/tasks/confirm` di FastAPI dan terjemahan Bahasa Inggris seluruh rute | `Partial / Needs Alignment` | `/tasks/confirm` masih 404 jatuh ke mekanisme cadangan klien; i18n baru terpasang di 8 berkas UI. |

### 5.2 Rekap Catatan Cacat Historis (`DEF-01` s.d. `DEF-15`)
- **`DEF-01`–`DEF-05` (`Sprint 0–2`):** Pengalihan `proxy.ts`, nama *bucket* `dokumen-pdf`, kode `INVALID_PDF`, `{error}` Supabase, bawaan `PENDING` → **Ditutup (`v0.2.0`–`v0.3.0`)**.
- **`DEF-06`–`DEF-12` (`Sprint 1–2`):** Kata sandi min 8, `next@16.5.3` + CSP, `update()` profil, Zod Matriks/Profil, `_prune_empty_buckets` → **Ditutup (`Sprint 3`)**.
- **`DEF-13`–`DEF-14` (`Pasca-Merge Opsi B`):** Konsolidasi *store* duplikat, `tenggat`, CSRF `/api/tasks/*`, PKCE `?code=`, Vitest CI → **Ditutup (`main`)**.
- **`DEF-15` (`UAT Pengujian 2–4`):** Cadangan kata kunci RAG, *auto-collapse* `summaryOpen`, *focus-out* `DeadlineCalendar`, `.auth-light-surface` *autofill* → **Ditutup (`main`)**.

---

## 6. Lampiran Bukti dan Metrik Kualitas

### A. Tangkapan Layar Historis dan Bukti Live (`docs/qa/assets/`)
1. [Upload READY, Ringkasan, dan Sitasi RAG (`Sprint 3`)](../qa/assets/screenshot_1_rag_chat_sitasi.png)
2. [Penolakan Aman `insufficient_context` (`Sprint 3`)](../qa/assets/screenshot_2_insufficient_context.png)
3. [Persistensi Riwayat `pesan_chat` Pasca-Reload (`Sprint 3`)](../qa/assets/screenshot_3_pesan_chat_reloaded.png)
4. [Statistik Profil dan `streak_belajar` (`Sprint 3`)](../qa/assets/screenshot_4_profil_streak.png)
5. [Mobile `360x780` dan Mode Gelap `0` Overflow (`Sprint 3`)](../qa/assets/screenshot_5_sprint3_360px_dark_ui.png)
6. [Panel `/admin` Live — Ringkasan dan `/llm/limits` (`2026-12-27`)](../qa/assets/v2_admin_ringkasan.png)
7. [Panel `/admin` Live — Moderasi Umpan Balik (`2026-12-27`)](../qa/assets/v2_admin_umpan_balik.png)
8. [Panel `/admin` Live — Daftar Pengguna dan Hapus via `admin-pengguna` *(email disamarkan)* (`2026-12-27`)](../qa/assets/v2_admin_pengguna.png)

### B. Laporan Metrik Kode (`Radon` dan `Lizard`)
Pengukuran OO Metric historis Sprint 3 tersimpan pada [LAPORAN_OO_METRIC.md](../qa/LAPORAN_OO_METRIC.md), sedangkan angka terbaru `2026-12-27` (mencakup modul `P0+P1+P2`) tercantum pada Bagian 2.2 dokumen ini.
