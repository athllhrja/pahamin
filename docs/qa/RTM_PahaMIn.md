# Requirements Traceability Matrix (RTM) — Aplikasi PahaMIn (`v2.0`)

## 1. Informasi Dokumen & Baseline Pemetaan

| Atribut | Nilai / Acuan |
|---|---|
| **Judul** | Requirements Traceability Matrix (RTM) — Aplikasi PahaMIn |
| **Status Dokumen** | `v2.0` — Baseline **`v1.2.0` + Paket `P0` + Paket `P1` terverifikasi live (`202612260001`, `hapus-akun-mandiri`, & `202612260002_p1_features.sql`)** serta blueprint **`P2`** (`Planned`) |
| **Baseline Kode & Rilis Aktual** | Cabang `main` (**`v1.2.0` + `P0` + `P1` terverifikasi live**: *lulus uji unit/build lokal* **`173/173`** (`43/43` Python `unittest`, `11/11` Node test, `119/119` Vitest, `tsc`, `eslint`, `next build`) serta *terverifikasi live* pada DB `202612260001`, `hapus-akun-mandiri`, `202612260002_p1_features.sql`, `/mata-kuliah`, `/matrix`, `/ruang-paham`, `/produktivitas`, & `/settings`) |
| **Acuan Kebutuhan** | [`SKPL v2.0`](../spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md) (**5** `BG-*`, **21** `BR-*`, **87** `FR-*`, **54** `NFR-*`, **22** `UC-*`) *(menggantikan acuan operasional [`SKPL v1.4`](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md) arsip)* |
| **Acuan Perancangan** | [`DPPL v2.0`](../perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md) (**13** tabel, `DD-01`–`DD-12`), [`Class Diagram v2.0`](../perancangan/Class_Diagram_PahaMIn.md), & [`Pemodelan Prosedural v2.0`](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md) |
| **Acuan Pengujian** | [`DUPL_PahaMIn_INTERCORP.md`](DUPL_PahaMIn_INTERCORP.md), [`sprint-3-rencana-uat-keamanan.md`](sprint-3-rencana-uat-keamanan.md), & `backend/supabase/queries/verifikasi_crud_dan_rls.sql` |

> **Prinsip Kejujuran Audit:** Matriks ini memisahkan secara tegas butir **`v1.2.0` + `P0` + `P1`** terverifikasi live & uji unit/build lokal, butir yang masih menunggu uji deploy eksternal/benchmark formal (`/admin`, SMTP, HTTPS, `axe-core`, benchmark korpus AI), dan blueprint **`P2` (`Planned`)**.

---

## 2. Ringkasan Ketercakupan & Status Verifikasi (`87 FR` & `54 NFR`)

### 2.1 Ringkasan Kebutuhan Fungsional (`87 FR-*`)

| Kelompok | Total `v2.0` | Sudah Ada & Terverifikasi (`v1.2.0` + `P0` + `P1`) | Implementasi Ada — Tunggu Uji Deploy / Pratinjau | Blueprint `P2` (`Planned — Belum Ada Kode`) |
|---|---|---|---|---|
| `FR-AUTH` | **7** | **6** (`AUTH-01..05`, `07` unit `BR-19`) | **1** (`AUTH-06` konfirmasi email SMTP deployment) | **0** |
| `FR-TASK` | **20** | **18** (`TASK-01..18` termasuk `P1` `202612260002`) | **0** | **2** (`TASK-19..20`) |
| `FR-ACAD` | **4** | **2** (`ACAD-01..02` `P1` terverifikasi live & unit) | **0** | **2** (`ACAD-03..04`) |
| `FR-DOC` | **17** | **16** (`DOC-01..14`, `16`, `17` termasuk `P0` & `P1`) | **0** | **1** (`DOC-15`) |
| `FR-SUM` | **5** | **5** (`SUM-01..05`) | **0** | **0** |
| `FR-CHAT` | **9** | **9** (`CHAT-01..09`) | **0** | **0** |
| `FR-AI` | **2** | **1** (`AI-01` `P1` terverifikasi live & unit) | **0** | **1** (`AI-02`) |
| `FR-PROF` | **4** | **4** (`PROF-01..04`) | **0** | **0** |
| `FR-PROD` | **2** | **1** (`PROD-01` `P1` terverifikasi live & unit) | **0** | **1** (`PROD-02`) |
| `FR-SET` | **8** | **7** (`SET-01..03`, `05..08` termasuk `P1`) | **1** (`SET-04` pratinjau; lokalisasi penuh `P2`) | **0** |
| `FR-UI` | **2** | **2** (`UI-01..02`) | **0** | **0** |
| `FR-PRIV` | **3** | **2** (`PRIV-02` & `PRIV-03` terverifikasi live + unit) | **0** | **1** (`PRIV-01`) |
| `FR-ADM` | **4** | **0** | **4** (`ADM-01..04` — lulus unit/demo `v1.2.0`, tunggu deploy live + RLS audit) | **0** |
| **Total `FR`** | **87** | **73** | **6** | **8** |

### 2.2 Ringkasan Kebutuhan Nonfungsional (`54 NFR-*`)

| Kelompok | Total `v2.0` | Lulus Uji Unit / Verifikasi (`v1.2.0` + `P0` + `P1`) | Tunggu Uji Live Terpisah / Benchmark Formal | Blueprint `P2` (`Planned`) |
|---|---|---|---|---|
| `NFR-PERF` | **7** | **4** (`PERF-01..04`) | **2** (`PERF-05` lulus sintetis `<100ms`, stopwatch browser 100 tugas & `PERF-07` latensi formal belum diukur) | **1** (`PERF-06` menunggu agenda Kalender `P2`) |
| `NFR-SEC` | **19** | **19** (`SEC-01..19` — `SEC-18..19` juga teruji di `/extract-tasks` `P1`) | **0** | **0** |
| `NFR-NET` | **9** | **8** (`NET-01..04`, `06..09`) | **1** (`NET-05` TLS Profil Cloud tunggu deploy produksi HTTPS) | **0** |
| `NFR-UX` | **6** | **5** (`UX-01..05`) | **0** | **1** (`UX-06` audit otomatis `axe-core` belum dijalankan) |
| `NFR-REL` | **7** | **5** (`REL-01..02`, `04`, `05` live `P1`, `07`) | **2** (`REL-03` DB `10` mnt pasif; `REL-06` uji korpus formal `5` dok `>= 80%`) | **0** |
| `NFR-PRV` | **6** | **6** (`PRV-01..06` — `PRV-05` hapus akun mandiri lulus uji live lokal; ekspor tetap `P2`) | **0** | **0** |
| **Total `NFR`** | **54** | **47** | **5** | **2** |

---

## 3. Matriks Ketertelusuran Kebutuhan Fungsional (`87/87 FR-*`)

| ID SKPL | Business Goal | Business Rule | Ringkasan Kebutuhan | Rancangan `DPPL v2.0` / `v1.4` | Lokasi Implementasi (`v1.2.0`) / Rencana `v2.0` | Kasus Uji (`DUPL` / Unit) & Status Verifikasi |
|---|---|---|---|---|---|---|
| `FR-AUTH-01` | `BG-04` | `BR-19` | Pendaftaran akun email & kata sandi sesuai kebijakan keamanan | `DPPL v2.0 7.1` | `web/components/auth/register-form.tsx`, `web/lib/schemas/auth.ts` *(kompleksitas `BR-19` tersinkron `P0`)* | `ST-01`, `UAT-01`, `web/tests/ruang-paham.test.mjs` — **`PASS` Unit (`BR-19`)** |
| `FR-AUTH-02` | `BG-04` | `BR-02` | Login email/password & OAuth PKCE opsional | `DPPL v2.0 7.1` | `web/components/auth/login-form.tsx`, `web/app/auth/callback/route.ts` | `ST-02`, `DUPL-01` — **`PASS` (Unit & alur kode terverifikasi)** |
| `FR-AUTH-03` | `BG-04` | `BR-19` | Penolakan login salah dengan pesan netral | `DPPL v2.0 7.1` | `web/lib/auth/auth-errors.ts`, `web/lib/schemas/validators.ts` | `web/__tests__/auth-errors.test.ts`, `QA-S3-01` — **`PASS`** |
| `FR-AUTH-04` | `BG-04` | `BR-02` | Logout mencabut sesi & akses halaman terlindungi | `DPPL v2.0 7.1` | `web/components/layout/app-header.tsx`, `web/components/profile/profile-view.tsx` | `ST-03` — **`PASS`** |
| `FR-AUTH-05` | `BG-04` | `BR-02` | Redirect pengguna tanpa sesi ke `/login` | `DPPL v2.0 9.2` | `web/proxy.ts` (`resolveSafeRedirectPath`) | `web/__tests__/proxy-redirect.test.ts` — **`PASS`** |
| `FR-AUTH-06` | `BG-04` | `BR-19` | Verifikasi email opsional saat registrasi (`KD-01`) | `DPPL v2.0 7.1` | `web/components/auth/register-form.tsx` + konfigurasi Supabase Auth | Uji live deployment SMTP Supabase — **Terpenuhi di kode / Opsional `KD-01`** |
| `FR-AUTH-07` | `BG-04` | `BR-19` | Pemulihan lupa kata sandi sesuai kebijakan akun | `DPPL v2.0 7.1` | `web/app/forgot-password/`, `web/app/reset-password/` | `web/__tests__/auth-schemas.test.ts` — **Terpenuhi unit / Selaraskan `BR-19`** |
| `FR-TASK-01` | `BG-01` | `BR-01` | Buat tugas dengan judul, mendesak, penting | `DPPL v2.0 4.1–4.2` | `web/lib/stores/matrix-store.ts`, `web/lib/supabase/fetch-tasks.ts` | `DUPL-02`, `web/__tests__/matrix-store.test.ts` — **`PASS`** |
| `FR-TASK-02` | `BG-01` | `BR-01` | Validasi judul tugas wajib `1..150` karakter | `DPPL v1.4 4.3` | `web/lib/schemas/matrix.ts` | `web/__tests__/matrix-schemas.test.ts` — **`PASS`** |
| `FR-TASK-03` | `BG-01` | `BR-01` | Penempatan kuadran Eisenhower sesuai `BR-01` | `DPPL v2.0 4.1` | `web/lib/tasks/quadrant.ts` | `web/__tests__/quadrant.test.ts` — **`PASS`** |
| `FR-TASK-04` | `BG-01` | `BR-02` | Tampilkan tugas aktif milik pengguna per kuadran | `DPPL v2.0 4.3` | `web/app/matrix/page.tsx`, `web/components/matrix/quadrant-card.tsx` | `DUPL-02`, RLS `verifikasi_crud_dan_rls.sql` — **`PASS`** |
| `FR-TASK-05` | `BG-01` | `BR-06` | Tandai tugas selesai dengan penanda non-warna | `DPPL v2.0 9.3` | `web/components/matrix/task-card.tsx`, `matrix-store.ts` | `web/__tests__/matrix-store.test.ts`, audit `NFR-UX-04` — **`PASS`** |
| `FR-TASK-06` | `BG-01` | `BR-01, BR-21` | Pindah kuadran persisten + Optimistic Locking | `DPPL v2.0 4.3, 6.1` | `web/lib/stores/matrix-store.ts` (`runTaskMutationWithLock` `.eq("diperbarui_pada", ...)`) | `DUPL-02` & `matrix-store.test.ts` — **`PASS` Unit (`BR-21` `P0`; tunggu live E2E)** |
| `FR-TASK-07` | `BG-01` | `BR-01` | Selaraskan atribut mendesak & penting saat pindah kuadran | `DPPL v2.0 4.2` | `web/lib/stores/matrix-store.ts` (`moveTaskInList`) | `web/__tests__/matrix-store.test.ts` — **`PASS`** |
| `FR-TASK-08` | `BG-01` | `BR-01` | Pindah kuadran tanpa drag-and-drop (tombol/kontrol) | `DPPL v1.4 9.3` | `web/components/matrix/task-card.tsx`, `edit-task-popover.tsx` | Audit UI & UAT Sprint 3 — **`PASS`** |
| `FR-TASK-09` | `BG-01` | `BR-06, BR-21` | Rollback tampilan & pesan jelas saat gagal simpan / konflik | `DPPL v2.0 4.3, 6.1` | `web/lib/stores/matrix-store.ts` (`resolveConflictTasks` + toast konflik `P0`) | `matrix-store.test.ts` — **`PASS` Unit (`BR-21` rollback & refresh server)** |
| `FR-TASK-10` | `BG-01` | `BR-01, BR-21` | Ubah judul, urgensi, dan kepentingan tugas | `DPPL v2.0 4.3` | `web/components/matrix/edit-task-popover.tsx`, `matrix-store.ts` | `DUPL-02` & `matrix-store.test.ts` — **`PASS` Unit (`BR-21` lock aktif)** |
| `FR-TASK-11` | `BG-01` | `BR-08, BR-09` | Hapus tugas konfirmasi + lepas tautan aman tanpa hapus dokumen | `DPPL v2.0 4.2` | `delete-task-dialog.tsx`, `202612260002_p1_features.sql` (`ON DELETE CASCADE` `tugas_dokumen`), `matrix-store.ts` | `DUPL-02`, `matrix-store.test.ts` — **`PASS` Live & Unit (`P1`)** |
| `FR-TASK-12` | `BG-01` | `BR-05` | Tetapkan atau hapus tanggal tenggat opsional | `DPPL v2.0 4.2` | `web/components/tasks/`, migrasi `202612240001_tugas_tenggat.sql` | `web/__tests__/task-parser.test.ts` — **`PASS`** |
| `FR-TASK-13` | `BG-01` | `BR-01, BR-05, BR-14, BR-15` | *(Harmonisasi)* Parse tugas natural (`1..1000` char) → draf + fallback `"Mode lokal"` | `DPPL v2.0 5.1–5.2` | Ada di `v1.2.0` (`api/routers/tasks.py`, `web/app/api/tasks/*`, `task-draft-store.ts`), perlu label fallback eksplisit & uji kontrak `P0` | `api/tests/test_task_parser.py`, `web/__tests__/tasks-route-security.test.ts` — **Ada di `v1.2.0`, selaraskan label fallback (`P0`)** |
| `FR-TASK-14` | `BG-01` | `BR-02` | *(Harmonisasi)* Filter Matriks kata kunci & status (`Semua`/`Aktif`/`Selesai`) | `DPPL v2.0 9.2` | Ada di `v1.2.0` (`matrix-store.ts` filter) — formalkan acceptance `<= 100ms` (`P0`) | Unit test filter + Planned benchmark 50 tugas (`P0`) |
| `FR-TASK-15` | `BG-01` | `BR-06` | Siklus status tugas (`TODO`/`IN_PROGRESS`/`DONE`/`ARCHIVED`), `selesai_pada`, arsip | `DPPL v2.0 4.2` | `202612260002_p1_features.sql`, `matrix-store.ts`, `task-card.tsx`, `archive-task-dialog.tsx`, `matrix-toolbar.tsx` (`P1`) | `matrix-store.test.ts`, `ruang-paham.test.mjs`, `p1-matrix-and-views.test.tsx`, & uji live — **`PASS` Live & Unit (`P1`)** |
| `FR-TASK-16` | `BG-01` | `BR-05, BR-07` | Penanda otomatis `Terlambat` non-warna + saran eskalasi `Decide → Do` | `DPPL v2.0 4.2, 9.3` | `task-card.tsx`, `task-card-meta.tsx`, `matrix-store.ts` (`escalateTaskToDo` `P1`) | `matrix-store.test.ts`, `p1-matrix-and-views.test.tsx`, & uji live — **`PASS` Live & Unit (`P1`)** |
| `FR-TASK-17` | `BG-01` | `BR-05` | Validasi tanggal tenggat kalender & konfirmasi eksplisit tenggat masa lalu | `DPPL v2.0 4.3, 9.2` | `web/lib/utils/classify-task.ts`, `matrix-store.ts`, `past-deadline-confirm-dialog.tsx` (`P0`) | `classify-task.test.ts`, `matrix-store.test.ts` — **`PASS` Live & Unit (`P0`)** |
| `FR-TASK-18` | `BG-01` | `BR-02, BR-09` | Tautkan tugas ke dokumen (`tugas_dokumen`) & mata kuliah | `DPPL v2.0 4.1–4.2` | `202612260002_p1_features.sql`, `matrix-store.ts` (`syncTaskLinks`), `task-links-fields.tsx`, `edit-task-popover.tsx` (`P1`) | `matrix-store.test.ts`, `p1-matrix-and-views.test.tsx`, & uji live — **`PASS` Live & Unit (`P1`)** |
| `FR-TASK-19` | `BG-01` | `BR-08` | Prasyarat tugas tunggal, tolak siklus (*cycle*), & dialog *override* | `DPPL v2.0 4.2–4.3` | **Blueprint `v2.0` (`Planned P2`)** | **Planned `DUPL-BR-08` (White-box cycle)** |
| `FR-TASK-20` | `BG-01` | `BR-05, BR-06` | Estimasi durasi (`5..1440` mnt) & pengulangan tugas berkala | `DPPL v2.0 4.2` | **Blueprint `v2.0` (`Planned P2`)** | **Planned `DUPL-BR-06` (`STT-01`)** |
| `FR-ACAD-01` | `BG-03` | `BR-02, BR-05, BR-18` | CRUD & arsip periode semester (`tanggal_selesai > tanggal_mulai`) | `DPPL v2.0 4.1–4.3` | `202612260002_p1_features.sql`, `web/app/mata-kuliah/`, `academic-store.ts`, `semester-section.tsx` (`P1`) | `academic-store.test.ts`, `ruang-paham.test.mjs`, `p1-matrix-and-views.test.tsx`, & uji live — **`PASS` Live & Unit (`P1`)** |
| `FR-ACAD-02` | `BG-03` | `BR-02, BR-09, BR-18` | CRUD mata kuliah & filter Matriks/Dokumen per mata kuliah/semester | `DPPL v2.0 2.2, 4.1–4.2, 9.3` | `202612260002_p1_features.sql`, `course-section.tsx`, `course-badge.tsx`, `matrix-toolbar.tsx`, `sidebar-doc-filters.tsx` (`P1`) | `academic-store.test.ts`, `ruang-paham.test.mjs`, `p1-matrix-and-views.test.tsx`, & uji live — **`PASS` Live & Unit (`P1`)** |
| `FR-ACAD-03` | `BG-03` | `BR-02, BR-05, BR-18` | Kalender Akademik terpadu (jadwal kuliah, UTS/UAS, agenda, & tenggat tugas) | `DPPL v2.0 4.2, 9.3` | **Blueprint `v2.0` (`Planned P2`)** | **Planned `DUPL-ACAD-03`** |
| `FR-ACAD-04` | `BG-03` | `BR-18` | Deteksi kepadatan beban & kedekatan ujian (`>= 3` tugas / `<= 2` hari) | `DPPL v2.0 9.3` | **Blueprint `v2.0` (`Planned P2`)** | **Planned `DUPL-DT-06`** |
| `FR-DOC-01` | `BG-02` | `BR-02` | Pilih dan unggah berkas PDF | `DPPL v1.4 6.2` | `web/components/ruang-paham/upload-dropzone.tsx` | `ST-04`, `DUPL-03` — **`PASS`** |
| `FR-DOC-02` | `BG-02` | `BR-17` | Tolak non-PDF berbasis magic-bytes sisi server | `DPPL v1.4 7.3` | `api/services/pdf_service.py` | `api/tests/test_pdf_service.py` — **`PASS`** |
| `FR-DOC-03` | `BG-02` | `BR-17` | Tolak berkas `> 5 MB` dengan pesan jelas | `DPPL v2.0 1.2` | `api/core/config.py`, `api/routers/documents.py`, `web/lib/schemas/ruang-paham.ts` | `api/tests/test_security_and_limits.py` — **`PASS`** |
| `FR-DOC-04` | `BG-02` | `BR-17` | Ekstrak maksimal 20 halaman pertama + notifikasi sisa diabaikan | `DPPL v2.0 1.2` | `api/services/pdf_service.py` | `api/tests/test_pdf_service.py` — **`PASS`** |
| `FR-DOC-05` | `BG-02` | `BR-13` | PDF rusak/terenkripsi/kosong berstatus gagal tanpa potongan parsial | `DPPL v2.0 4.2` | `api/services/pdf_service.py` (bersihkan Storage gagal permanen via `FR-DOC-16` `P0`) | `test_rag_pipeline.py`, `test_p0_guards.py` — **`PASS` Unit (`P0`)** |
| `FR-DOC-06` | `BG-02` | `BR-03, BR-13` | Tampilan status proses dokumen (`Menunggu`..`Gagal`, `Diarsipkan` `P1`) | `DPPL v2.0 4.2, 9.2` | `web/components/layout/sidebar-documents.tsx`, `active-document-bar.tsx` | `DUPL-03` (`v1.2.0` **`PASS`**) + `P1` badge Arsip |
| `FR-DOC-07` | `BG-02` | `BR-03` | Pemecahan teks menjadi potongan (`chunk`) | `DPPL v2.0 1.2` | `api/services/chunking.py` | `api/tests/test_pdf_service.py` — **`PASS`** |
| `FR-DOC-08` | `BG-02` | `BR-02, BR-16` | Pembuatan vektor & simpan identitas pemilik + provider/model embedding (`P0`) | `DPPL v2.0 4.2, DD-10` | `api/services/pdf_service.py`, `202612260001_p0_alignment.sql` (`embed_provider`, `embed_model`) | `test_p0_guards.py` + migrasi SQL live — **`PASS` (`P0`)** |
| `FR-DOC-09` | `BG-02` | `BR-02` | Daftar dokumen milik akun beserta nama, ukuran, kategori, status | `DPPL v2.0 4.2` | `web/components/layout/sidebar-documents.tsx` | `DUPL-03` — **`PASS`** (`P1` tambah kategori) |
| `FR-DOC-10` | `BG-02` | `BR-09, BR-11` | Hapus dokumen: hapus Storage dulu lalu metadata/potongan/chat & lepas tautan tugas | `DPPL v2.0 4.2` | `web/lib/supabase/` + Storage delete + `ON DELETE CASCADE` `tugas_dokumen` (`P1`) | `ST-05`, `DUPL-03` — **`PASS`** |
| `FR-DOC-11` | `BG-02` | `BR-13` | Proses ulang langsung dokumen gagal sementara (`TIMEOUT`/gangguan layanan) | `DPPL v2.0 5.1, 9.2` | `api/routers/documents.py` (`/process`), `active-document-bar.tsx` | `api/tests/` (`v1.2.0`) — **Terpenuhi di kode (`P0` bedakan `FR-DOC-16`)** |
| `FR-DOC-12` | `BG-02` | `BR-17` | Batas `<= 10` dokumen aktif per akun (tolak di atas kuota + saran arsip/hapus) | `DPPL v2.0 4.3` | `backend/supabase/migrations/202611180001_forms.sql` (`periksa_kuota_dokumen`) | `verifikasi_crud_dan_rls.sql` — **`PASS`** (`P1` update ke `diarsipkan = false`) |
| `FR-DOC-13` | `BG-02` | `BR-02, BR-09, BR-18` | Kategorisasi akademik PDF & tautan ke mata kuliah + filter Ruang Paham | `DPPL v2.0 4.2, 9.2` | `202612260002_p1_features.sql`, `document-meta-controls.tsx`, `sidebar-doc-filters.tsx`, `ruang-paham-store.ts` (`P1`) | `p1-matrix-and-views.test.tsx` & uji live — **`PASS` Live & Unit (`P1`)** |
| `FR-DOC-14` | `BG-02` | `BR-03, BR-11, BR-17` | Arsip/pulihkan dokumen `Siap` (bebaskan slot kuota aktif `<= 10`, maks arsip `<= 30`) | `DPPL v2.0 4.2–4.3` | `202612260002_p1_features.sql` (`periksa_kuota_dokumen`, `periksa_arsip_dokumen`), `api/services/rag_service.py`, `ruang-paham-store.ts` (`P1`) | `test_p1_extraction.py`, `p1-matrix-and-views.test.tsx`, & uji live — **`PASS` Live & Unit (`P1`)** |
| `FR-DOC-15` | `BG-02` | `BR-09, BR-13` | Pembaruan versi PDF dokumen + tanda riwayat chat versi lama | `DPPL v2.0 4.2, DD-10` | **Blueprint `v2.0` (`Planned P2`)** | **Planned `DUPL-DOC-15`** |
| `FR-DOC-16` | `BG-02` | `BR-13` | Gagal validasi berkas permanen menghapus PDF & tampilkan unggah ulang berkas pengganti | `DPPL v2.0 5.2, 9.2` | `pdf_service.py`, `document-status-banner.tsx`, `ruang-paham-store.ts`, SQL `202612260001` (`P0`) | `test_p0_guards.py`, `p0-ux-guards.test.tsx`, SQL live — **`PASS` (`P0`)** |
| `FR-DOC-17` | `BG-02` | `BR-13, BR-16` | Tolak proses ulang paralel (`PROCESSING`/`READY`) & cegah query beda provider embedding | `DPPL v2.0 4.2, 5.1, 6.3` | `api/routers/documents.py`, `rag_service.py` (`409`), `document-status-banner.tsx` (`P0`) | `test_p0_guards.py`, `p0-ux-guards.test.tsx`, SQL live — **`PASS` (`P0`)** |
| `FR-SUM-01` | `BG-02` | `BR-03, BR-04` | Ringkasan paragraf + poin kunci dari dokumen `Siap` | `DPPL v2.0 5.1` | `api/services/summary_service.py` | `DUPL-04`, `api/tests/test_summary.py` — **`PASS`** |
| `FR-SUM-02` | `BG-02` | `BR-04, BR-15` | Ringkasan hanya dari dokumen & tahan injeksi prompt | `DPPL v2.0 6.3` | `api/services/rag_service.py` (sanitasi injeksi ringkasan `P0`) | `test_p0_guards.py` — **`PASS` Unit (`NFR-SEC-19`)** |
| `FR-SUM-03` | `BG-02` | `BR-03` | Tolak permintaan ringkasan pada dokumen belum siap | `DPPL v1.4 6.4` | `api/routers/documents.py` (`get_summary`) | `api/tests/test_summary.py` — **`PASS`** |
| `FR-SUM-04` | `BG-02` | `BR-17` | Cache ringkasan tersimpan & dibuka kembali tanpa panggil AI/rate limit | `DPPL v2.0 5.1` | `api/services/summary_service.py`, `dokumen.ringkasan` | `api/tests/test_summary.py` — **`PASS`** |
| `FR-SUM-05` | `BG-02` | `BR-14, BR-17` | Regenerasi ringkasan dibatasi laju (`5/mnt` `P0`) tanpa timpa cache lama saat gagal | `DPPL v2.0 5.1, 6.3` | `api/routers/documents.py` (`require_summary_rate_limit` `5/mnt` kecualikan baca cache `P0`) | `test_p0_guards.py` — **`PASS` Unit (`NFR-SEC-18`)** |
| `FR-CHAT-01` | `BG-02` | `BR-03` | Ajukan pertanyaan pada dokumen milik akun berstatus siap | `DPPL v2.0 5.1` | `api/routers/chat.py`, `web/components/ruang-paham/chat-panel.tsx` | `DUPL-05` — **`PASS`** |
| `FR-CHAT-02` | `BG-02` | `BR-17` | Tolak pertanyaan kosong/spasi/`> 1000` char konsisten UI & API | `DPPL v2.0 1.2, 9.1` | `api/schemas.py` & `web/lib/schemas/ruang-paham.ts` (`MAX_QUESTION_LENGTH = 1000` `P0`) | `ruang-paham.test.ts`, `test_rag_pipeline.py` — **`PASS` Unit (`1000` selaras)** |
| `FR-CHAT-03` | `BG-02` | `BR-04` | Jawaban dari maks 5 potongan relevan dokumen terpilih saja | `DPPL v2.0 6.3` | `api/services/rag_retrieval.py` | `api/tests/test_rag.py` — **`PASS`** |
| `FR-CHAT-04` | `BG-02` | `BR-04, BR-15` | Nyatakan tidak ditemukan bila konteks tidak cukup (`>= 9/10` luar dokumen) | `DPPL v2.0 6.3` | `api/services/rag_generation.py`, `rag_service.py` | `QA-S3-02`, `api/tests/test_rag.py` — **`PASS`** |
| `FR-CHAT-05` | `BG-02` | `BR-02` | Simpan pertanyaan & jawaban terkait dokumen dan pemilik | `DPPL v1.4 4.1` | `api/services/rag_service.py` | `api/tests/test_rag.py` — **`PASS`** |
| `FR-CHAT-06` | `BG-02` | `BR-02` | Muat ulang riwayat percakapan dokumen berurutan menurut waktu | `DPPL v1.4 6.4` | `web/lib/supabase/`, `chat-panel.tsx` | `DUPL-05` — **`PASS`** |
| `FR-CHAT-07` | `BG-02` | `BR-04, BR-15` | Jawaban menampilkan nomor halaman sumber potongan | `DPPL v2.0 6.3` | `api/services/rag_generation.py`, `chat-panel.tsx` | `api/tests/test_rag.py` — **`PASS`** *(diperkuat verifikasi `FR-CHAT-09`)* |
| `FR-CHAT-08` | `BG-02` | `BR-02, BR-04, BR-15` | *(Harmonisasi)* Pilih gaya jawaban (`Santai`/`Analogi`/`Step-by-step`) sinkron di profil lintas perangkat | `DPPL v2.0 9.1` | `web/lib/profile/preference-sync.ts`, `ruang-paham-store.ts` (`syncStylePreference` + SSR hydrate `P0`) | `chat-style-persist.test.ts`, `explanation-style-list.test.tsx` — **`PASS` Unit (`P0`)** |
| `FR-CHAT-09` | `BG-02` | `BR-04, BR-15` | Validasi sitasi deterministik & hapus opsi prompt pembuat soal/kuis terlarang | `DPPL v2.0 6.3, 9.1` | `api/services/rag_retrieval.py`, `rag_service.py`, `active-document-bar.tsx` (`P0`) | `test_p0_guards.py`, `p0-ux-guards.test.tsx` — **`PASS` Unit (`P0`)** |
| `FR-AI-01` | `BG-02, BG-03` | `BR-03, BR-05, BR-15, BR-18` | Ekstraksi draf daftar tugas, tenggat, & jadwal ujian dari PDF dengan tinjauan HITL | `DPPL v2.0 5.1–5.2, 6.2` | `api/services/extraction_service.py`, `api/routers/documents.py`, `/api/ai/extract-tasks/[document_id]`, `task-review-item.tsx` (`P1`) | `test_p1_extraction.py`, `p1-matrix-and-views.test.tsx`, & alur live — **`PASS` Live & Unit (`P1`; korpus `NFR-REL-06` terpisah)** |
| `FR-AI-02` | `BG-02` | `BR-01, BR-08, BR-15, BR-18` | Rekomendasi prioritas Eisenhower & rencana pengerjaan berbasis persetujuan eksplisit | `DPPL v2.0 5.1–5.2` | **Blueprint `v2.0` (`Planned P2`)** | **Planned `DUPL-AI-02`** |
| `FR-PROF-01` | `BG-04` | `BR-02` | Lihat profil berisi email & identitas dasar | `DPPL v1.4 9.3` | `web/app/profile/page.tsx`, `web/components/profile/profile-view.tsx` | `DUPL-06` — **`PASS`** |
| `FR-PROF-02` | `BG-04` | `BR-02, BR-06` | Statistik belajar: dokumen siap, **tugas diselesaikan**, tanya chat, & *streak* (`Asia/Jakarta`) | `DPPL v2.0 4.2` | `web/app/profile/page.tsx`, `web/components/profile/profile-stats-card.tsx` (4 metrik `P0`) | `profile-stats-and-delete.test.tsx` — **`PASS` Unit (`P0`)** |
| `FR-PROF-03` | `BG-04` | `BR-02` | Statistik dihitung khusus dari data pemilik akun | `DPPL v2.0 4.3` | `web/app/profile/page.tsx` + RLS | `verifikasi_crud_dan_rls.sql` — **`PASS`** |
| `FR-PROF-04` | `BG-04` | `BR-02` | *(Harmonisasi)* Lihat & perbarui biodata akademik opsional dengan validasi batas kolom | `DPPL v2.0 4.2` | Ada di `v1.2.0` (`web/lib/schemas/profile.ts`, `profile-actions.ts`, `profile-view.tsx`) | `web/__tests__/profile-schemas.test.ts`, `profile-actions.test.ts` — **`PASS`** |
| `FR-PROD-01` | `BG-04` | `BR-02, BR-06, BR-07` | Rekap produktivitas periodik (tepat waktu vs terlambat, aktif terlambat, per kuadran) | `DPPL v2.0 2.2, 4.2` | `web/app/produktivitas/`, `web/components/productivity/productivity-view.tsx`, `web/lib/productivity/stats.ts` (`P1`) | `notification-reminders-sync.test.ts`, `p1-matrix-and-views.test.tsx`, & uji live — **`PASS` Live & Unit (`P1`)** |
| `FR-PROD-02` | `BG-04` | `BR-02, BR-18` | Analisis beban kerja mingguan (total tugas aktif & estimasi durasi per mata kuliah/kuadran) | `DPPL v2.0 2.2, 4.2` | **Blueprint `v2.0` (`Planned P2`)** | **Planned `DUPL-PROD-02`** |
| `FR-SET-01` | `BG-04` | `BR-02` | Halaman pengaturan & bantuan selaras sistem desain | `DPPL v1.4 9.3` | `web/app/settings/page.tsx`, `web/app/bantuan/page.tsx` | `DUPL-06` — **`PASS`** |
| `FR-SET-02` | `BG-04` | `BR-02` | Pilih tema tampilan (`Terang`/`Gelap`/`Ikuti Sistem`) persisten lintas sesi | `DPPL v1.4 9.3` | `web/components/providers/app-preferences-provider.tsx`, `settings-view.tsx` | `web/__tests__/settings-schemas.test.ts` — **`PASS`** |
| `FR-SET-03` | `BG-04` | `BR-02` | Atur ukuran teks (`Kecil`/`Normal`/`Besar`) persisten lintas sesi | `DPPL v1.4 9.3` | `web/components/providers/app-preferences-provider.tsx` | `web/__tests__/settings-schemas.test.ts` — **`PASS`** |
| `FR-SET-04` | `BG-04` | `BR-02` | *(Keputusan Terkonfirmasi)* Pilih bahasa (`Bahasa Indonesia`/`English`) persisten; `v1.2.0` berstatus pratinjau | `DPPL v2.0 9.2–9.3` | `v1.2.0`: `settings-view.tsx` + status pratinjau jujur (`Could Have`); **Lokalisasi penuh i18n `Planned P2`** | `web/__tests__/settings-schemas.test.ts` (`simpan: PASS`) + Planned `P2` i18n |
| `FR-SET-05` | `BG-04` | `BR-12` | Preferensi pengingat tugas & notifikasi streak + ambang hari (`1..7`) mengendalikan pemicu | `DPPL v2.0 4.2` | `preference-panels.tsx`, `settings-view.tsx`, `preference-sync.ts`, `reminders.ts` (`P1`) | `notification-reminders-sync.test.ts` & uji live — **`PASS` Live & Unit (`P1`)** |
| `FR-SET-06` | `BG-04` | `BR-20` | Halaman bantuan/FAQ menampilkan panduan akurat mode AI aktif (Lokal vs Cloud) | `DPPL v2.0 7.3` | `web/app/bantuan/page.tsx`, `help-view.tsx`, `settings-data.ts` (`buildFaqs` dinamis `P0`) | `DUPL-06` & `p0-ux-guards.test.tsx` — **`PASS` Unit (`P0`)** |
| `FR-SET-07` | `BG-04` | `BR-02` | Kirim laporan bug/feedback (`5..2000` char) & lihat status | `DPPL v2.0 4.2` | `web/app/bantuan/page.tsx`, tabel `umpan_balik` | `web/__tests__/settings-schemas.test.ts` — **`PASS`** |
| `FR-SET-08` | `BG-04` | `BR-12` | Pemicuan notifikasi pengingat tugas & streak terdedup harian + tanda dibaca lintas perangkat | `DPPL v2.0 4.2` | `202612260002_p1_features.sql` (`notifikasi_pengguna`), `notification-store.ts`, `header-notifications.tsx`, `reminders.ts` (`P1`) | `notification-reminders-sync.test.ts` & uji live — **`PASS` Live & Unit (`P1`)** |
| `FR-UI-01` | `BG-01` | `BR-14` | Keadaan memuat, kosong, sukses, dan error jelas pada alur utama | `DPPL v1.4 9.4` | Seluruh view utama + `Suspense` streaming `v1.2.0` | UAT 1–5 — **`PASS`** *(perlu untuk halaman baru `v2.0`)* |
| `FR-UI-02` | `BG-01, BG-05` | `BR-14` | Pesan error ramah pengguna tanpa detail teknis internal | `DPPL v1.4 8.2` | `web/lib/auth/auth-errors.ts`, `api/core/errors.py` | `api/tests/test_security_and_limits.py` — **`PASS`** |
| `FR-PRIV-01` | `BG-04` | `BR-02` | Garis waktu riwayat aktivitas akun & ekspor portabel JSON/CSV (bebas vektor/rahasia) | `DPPL v2.0 4.2` | **Blueprint `v2.0` (`Planned P2`)** | **Planned `DUPL-PRIV-01`** |
| `FR-PRIV-02` | `BG-04` | `BR-02, BR-11` | Penghapusan akun mandiri + konfirmasi ulang + bersih seluruh Storage & DB (`<= 10s`) | `DPPL v2.0 5.2, DD-12` | `hapus-akun-mandiri`, `app/profile/actions.ts`, `delete-account-dialog.tsx`, `profile-actions.ts` (`P0`) | `profile-stats-and-delete.test.tsx`, `ruang-paham.test.mjs`, & uji live lokal Supabase — **`PASS` (`P0`)** |
| `FR-PRIV-03` | `BG-04` | `BR-20` | Indikator mode AI aktif (Lokal vs Cloud) + persetujuan privasi wajib sebelum unggah pertama mode cloud | `DPPL v2.0 7.3` | `cloud-ai-consent-dialog.tsx`, `server-limits.ts`, `preference-sync.ts`, `ruang-paham-store.ts` (`P0`) | `p0-ux-guards.test.tsx`, `chat-style-persist.test.ts` — **`PASS` Unit (`P0`)** |
| `FR-ADM-01` | `BG-05` | `BR-10` | Autentikasi terpisah panel `/admin` via `akses_admin()` tanpa baca konten pribadi mahasiswa | `DPPL v2.0 1.3, 4.2, 7.2` | `v1.2.0`: `web/app/admin/`, `202612250001_admin.sql` *(tanpa akses tugas/PDF pribadi)* | `web/__tests__/admin-actions.test.ts`, `admin-schemas.test.ts` — **Unit/Demo `PASS` (tunggu uji live)** |
| `FR-ADM-02` | `BG-05` | `BR-10` | Ringkasan metrik agregat sistem & info batas model AI aktif (`/llm/limits`) | `DPPL v2.0 5.1` | `v1.2.0`: `summary-panel.tsx`, `api/routers/llm.py` | `api/tests/`, `web/__tests__/admin-actions.test.ts` — **Unit/Demo `PASS` (tunggu uji live)** |
| `FR-ADM-03` | `BG-05` | `BR-10, BR-11, BR-19` | Cari/paginasi akun, buat akun sesuai `BR-19`, hapus akun non-admin aman (`BR-11`) | `DPPL v2.0 7.2` | `v1.2.0`: `users-panel.tsx`, `backend/supabase/functions/admin-pengguna/` | `web/__tests__/admin-actions.test.ts` — **Unit/Demo `PASS` (tunggu uji live)** |
| `FR-ADM-04` | `BG-05` | `BR-10` | Filter & ubah status umpan balik (`baru`/`diproses`/`selesai`) | `DPPL v2.0 4.2` | `v1.2.0`: `feedback-panel.tsx`, `actions.ts` | `web/__tests__/admin-actions.test.ts` — **Unit/Demo `PASS` (tunggu uji live)** |

---

## 4. Matriks Ketertelusuran Kebutuhan Nonfungsional (`54/54 NFR-*`)

| ID SKPL | Business Goal | Business Rule | Ringkasan Target Terukur | Rancangan `DPPL v2.0` / `v1.4` | Bukti Pengujian `v1.2.0` / Rencana `v2.0` | Status Verifikasi |
|---|---|---|---|---|---|---|
| `NFR-PERF-01` | `BG-02` | `BR-04` | Chat RAG median `<= 10s`, P95 `<= 20s` (20 pertanyaan, hangat) | `DPPL v1.4 6.6` | `QA-S3-04` (`docs/qa/DUPL_PahaMIn_INTERCORP.md`) | **`PASS`** |
| `NFR-PERF-02` | `BG-02` | `BR-14` | Cold-start AI `<= 30s` + indikator menunggu | `DPPL v1.4 6.6` | `QA-S3-04` + UI loading state | **`PASS`** |
| `NFR-PERF-03` | `BG-02` | `BR-17` | Cache ringkasan `<= 2s`; ringkasan baru 20 hal `<= 30s` | `DPPL v1.4 6.6` | `QA-S3-04` | **`PASS`** |
| `NFR-PERF-04` | `BG-02` | `BR-13` | Proses PDF 20 hal s.d. `READY <= 120s` | `DPPL v1.4 6.6` | `QA-S3-04` | **`PASS`** |
| `NFR-PERF-05` | `BG-01` | `BR-06` | Matriks 100 tugas tampil `<= 2s`; mutasi UI `<= 100 ms` | `DPPL v1.4 6.6` | `web/tests/ruang-paham.test.mjs` (`moveTaskInList` `100` tugas `< 100 ms` `PASS`) | **Lulus Sintetis (`< 100ms`); tunggu muat browser live** |
| `NFR-PERF-06` | `BG-01, BG-03` | `BR-06, BR-18` | Benchmark `100` tugas + `50` agenda Kalender: muat `<= 2s`, filter/pindah `<= 100ms` | `DPPL v2.0 4.2` | `web/tests/ruang-paham.test.mjs` (`100` tugas `< 100ms`); Kalender tunggu `P2` | **Sebagian (`P1` tugas `< 100ms`; `P2` Kalender)** |
| `NFR-PERF-07` | `BG-02` | `BR-15` | Latensi ekstraksi jadwal PDF (`<= 20` hal): median `<= 15s`, P95 `<= 30s` | `DPPL v2.0 6.2` | Endpoint `/extract-tasks` terimplementasi (`test_p1_extraction.py` unit `PASS`) | **Tunggu Benchmark LLM Live (`P1`)** |
| `NFR-SEC-01` | `BG-04, BG-05` | `BR-02, BR-10` | Isolasi RLS pada seluruh tabel (`0` akses lintas akun) | `DPPL v2.0 4.3` | `verifikasi_crud_dan_rls.sql` (6 tabel inti `PASS`; perlu perluasan untuk `admin_pahamin` & 6 tabel `v2.0`) | **`PASS` (`v1.2.0` inti; perlu perluasan `v2.0`)** |
| `NFR-SEC-02` | `BG-04, BG-05` | `BR-02` | `401` pada 100% token JWT tak sah ke layanan AI | `DPPL v1.4 7.1` | `api/tests/test_security_and_limits.py` | **`PASS`** |
| `NFR-SEC-03` | `BG-04, BG-05` | `BR-02` | Akses ID milik akun lain ditolak netral (sama dengan tidak ada) | `DPPL v1.4 7.1` | `api/tests/test_rag.py`, `test_summary.py`, RLS | **`PASS`** |
| `NFR-SEC-04` | `BG-04` | `BR-19` | Sandi tidak pernah di log/URL/respons; minimal `8` karakter | `DPPL v2.0 7.1` | `web/lib/schemas/auth.ts`, `web/tests/ruang-paham.test.mjs` *(sinkron `NFR-SEC-17` `P0`)* | **`PASS` Unit (`BR-19`)** |
| `NFR-SEC-05` | `BG-04` | `BR-02` | Token akses `<= 1 jam`, HTTP-only via `@supabase/ssr`, dicabut saat keluar | `DPPL v1.4 7.1` | `web/lib/supabase/server.ts`, `web/proxy.ts` | **`PASS`** |
| `NFR-SEC-06` | `BG-02, BG-05` | `BR-17` | Rate limit AI: `20` chat/mnt, `5` PDF/mnt → `429` | `DPPL v2.0 5.1` | `api/tests/test_security_and_limits.py` *(ringkasan & ekstraksi ditutup `NFR-SEC-18` `P0`)* | **`PASS`** |
| `NFR-SEC-07` | `BG-02` | `BR-13, BR-17` | Tolak 100% non-PDF, `0` byte, `> 5 MB`, PDF terenkripsi sebelum proses | `DPPL v1.4 7.3` | `api/tests/test_pdf_service.py` | **`PASS`** |
| `NFR-SEC-08` | `BG-04` | `BR-02` | Storage privat tanpa URL publik permanen; terisolasi per folder pemilik | `DPPL v1.4 4.5` | `202611180001_forms.sql` policies | **`PASS`** |
| `NFR-SEC-09` | `BG-05` | `BR-10` | `0` rahasia server di frontend/bundle/repositori | `DPPL v1.4 7.1` | Audit `v1.2.0` (`web/lib/supabase/admin.ts` khusus server) | **`PASS`** |
| `NFR-SEC-10` | `BG-05` | `BR-05` | Validasi ketat skema menghasilkan `422` terstruktur, `0` crash `500` | `DPPL v1.4 7.3` | `api/tests/test_security_and_limits.py`, `web/__tests__/tasks-route-security.test.ts` | **`PASS`** |
| `NFR-SEC-11` | `BG-02` | `BR-04, BR-15` | Tahan injeksi prompt RAG minimal `4/5` dokumen (`5/5` pada `QA-S3-02`) | `DPPL v2.0 6.3` | `QA-S3-02`, `api/tests/test_rag_pipeline.py`, & `test_p0_guards.py` | **`PASS`** *(diperluas ke ringkasan `NFR-SEC-19`)* |
| `NFR-SEC-12` | `BG-02` | `BR-15` | Keluaran AI aman dari eksekusi HTML/skrip (XSS `0` eksekusi) | `DPPL v1.4 7.4` | React Markdown escape + `web/__tests__/` | **`PASS`** |
| `NFR-SEC-13` | `BG-05` | `BR-02` | Log bebas PII/token/isi PDF + correlation ID per request | `DPPL v1.4 7.4` | `api/core/logging.py`, `api/tests/test_security_and_limits.py` | **`PASS`** |
| `NFR-SEC-14` | `BG-05` | `BR-14` | Respons error klien bebas stack trace, host, prompt | `DPPL v1.4 8.2` | `api/core/errors.py`, `test_security_and_limits.py` | **`PASS`** |
| `NFR-SEC-15` | `BG-05` | `BR-14` | `0` CVE critical/high belum tertangani | `DPPL v1.4 7.5` | Audit `npm audit` Sprint 3 (`0` temuan) + `pip-audit` CI | **`PASS`** |
| `NFR-SEC-16` | `BG-05` | `BR-02` | Header keamanan CSP, `X-Content-Type-Options`, anti-framing aktif | `DPPL v1.4 7.4` | `web/next.config.ts` | **`PASS`** |
| `NFR-SEC-17` | `BG-04, BG-05` | `BR-19` | Kompleksitas sandi (`8..72` char, huruf besar, kecil, angka) seragam di register, reset, admin | `DPPL v2.0 7.1` | `web/lib/schemas/auth.ts`, `admin-pengguna`, `web/tests/ruang-paham.test.mjs` (`P0`) | **`PASS` Unit (`BR-19`)** |
| `NFR-SEC-18` | `BG-02` | `BR-17` | Rate limit `5/mnt` + `429 Retry-After` untuk ringkasan, ekstraksi, & rekomendasi | `DPPL v2.0 5.1` | `api/core/security.py`, `api/routers/documents.py`, `test_p0_guards.py`, `test_p1_extraction.py` (`P0`+`P1`) | **`PASS` Unit (`5/mnt` `/summary` & `/extract-tasks`)** |
| `NFR-SEC-19` | `BG-02` | `BR-15` | Tahan injeksi prompt pada ringkasan & ekstraksi tugas PDF (`0` tugas injeksi lolos) | `DPPL v2.0 6.3` | `rag_service.py`, `extraction_service.py`, `test_p0_guards.py`, `test_p1_extraction.py` (`P0`+`P1`) | **`PASS` Unit (ringkasan & ekstraksi PDF)** |
| `NFR-NET-01` | `BG-05` | `BR-20` | *(Profil Lokal)* Layanan AI hanya bind `loopback` (`127.0.0.1`) | `DPPL v2.0 3` | Uji lokal Sprint 3 | **`PASS` (Profil Lokal)** |
| `NFR-NET-02` | `BG-05` | `BR-20` | *(Profil Lokal)* Web, FastAPI, AI hanya bind `loopback` | `DPPL v2.0 3` | Uji lokal Sprint 3 | **`PASS` (Profil Lokal)** |
| `NFR-NET-03` | `BG-05` | `BR-20` | *(Profil Lokal)* Scan LAN menemukan `0` port terbuka | `DPPL v2.0 3` | Uji lokal Sprint 3 | **`PASS` (Profil Lokal)** |
| `NFR-NET-04` | `BG-05` | `BR-10, BR-20` | Browser tidak pernah panggil LLM langsung atau pegang API key | `DPPL v2.0 3, 5.1` | Inspeksi arsitektur `web/` & `api/` | **`PASS`** |
| `NFR-NET-05` | `BG-05` | `BR-20` | Komunikasi keluar ke Supabase & AI Cloud wajib HTTPS (`TLS >= 1.2`) | `DPPL v2.0 3` | Konfigurasi cloud (tunggu uji smoke produksi HTTPS) | **Menunggu Uji Live Produksi** |
| `NFR-NET-06` | `BG-05` | `BR-02` | CORS tanpa wildcard (`*`) | `DPPL v1.4 8.1` | `api/main.py` (`ALLOWED_ORIGINS`) | **`PASS`** |
| `NFR-NET-07` | `BG-05` | `BR-14` | Timeout antarlayanan konsisten (`30s` embed, `60s` gen, `10s` DB) | `DPPL v2.0 8` | `api/core/config.py`, `api/tests/` | **`PASS`** |
| `NFR-NET-08` | `BG-05` | `BR-14` | Saat AI mati, Matriks/Kalender/Profil/Baca cache tetap berfungsi | `DPPL v2.0 8` | `ST-06` & uji degradasi lokal | **`PASS`** |
| `NFR-NET-09` | `BG-05` | `BR-14` | Saat DB tidak terjangkau, error jelas tanpa status berhasil palsu | `DPPL v2.0 8` | `web/__tests__/matrix-store.test.ts` & handler SSR | **`PASS`** |
| `NFR-UX-01` | `BG-01` | `—` | Seluruh alur utama bisa dioperasikan keyboard dengan fokus jelas | `DPPL v1.4 9.4` | UAT & `8490972` polish aksesibilitas | **`PASS`** |
| `NFR-UX-02` | `BG-01` | `—` | Kontras minimal `4,5:1` (WCAG 2.1 AA) | `DPPL v1.4 9.4` | Audit palet `design-brief.md` | **`PASS`** |
| `NFR-UX-03` | `BG-01` | `—` | Responsive `< 768px` vertikal & `0` horizontal scroll pada `360px` | `DPPL v1.4 9.4` | Inspeksi visual & UAT | **`PASS`** |
| `NFR-UX-04` | `BG-01` | `BR-07` | Status tidak hanya dibedakan warna (pakai ikon/teks) | `DPPL v2.0 9.3` | Inspeksi komponen UI `v1.2.0` | **`PASS`** |
| `NFR-UX-05` | `BG-01` | `—` | Berjalan di 2 versi stabil terakhir Chrome, Edge, Firefox | `DPPL v1.4 9.4` | UAT cross-browser | **`PASS`** |
| `NFR-UX-06` | `BG-01, BG-03` | `BR-07, BR-15` | Audit otomatis `axe-core` halaman `v2.0` (`0` *critical/serious*) | `DPPL v2.0 9.3` | **Blueprint `v2.0` (`Target P1`)** | **Planned (`P1`)** |
| `NFR-REL-01` | `BG-01, BG-05` | `BR-14` | Error jaringan/DB/AI tampil terarah tanpa crash aplikasi | `DPPL v2.0 8` | `DUPL-01`..`06`, `ST-06` | **`PASS`** |
| `NFR-REL-02` | `BG-02` | `BR-03, BR-13` | `0` dokumen `READY` dengan potongan/vektor parsial | `DPPL v1.4 6.5` | `api/tests/test_rag_indexing.py` | **`PASS`** |
| `NFR-REL-03` | `BG-02` | `BR-13` | Dokumen macet `PROCESSING` dibersihkan ke `FAILED (TIMEOUT)` dalam `10` mnt (`<= 15` mnt) | `DPPL v1.4 6.5` | `202611180001_forms.sql` (`pg_cron` 10 mnt — selaras dengan batas maks 15 mnt) | **Selaras (`v1.2.0` DB `10` mnt, tunggu uji waktu live)** |
| `NFR-REL-04` | `BG-02` | `BR-13, BR-16` | Idempotensi proses paralel (`0` duplikat) & tolak beda `embed_provider` | `DPPL v2.0 4.3, 6.3` | `api/routers/documents.py` (`409`), `rag_service.py`, `202612260001_p0_alignment.sql`, `test_p0_guards.py` (`P0`) | **`PASS` (`P0` unit & SQL live)** |
| `NFR-REL-05` | `BG-04` | `BR-12` | Idempotensi pengingat harian (`10x` muat ulang = maks `1` notif/hari/target) | `DPPL v2.0 4.2` | `202612260002_p1_features.sql`, `reminders.ts`, `notification-store.ts`, `notification-reminders-sync.test.ts` (`P1`) | **`PASS` Live & Unit (`P1`)** |
| `NFR-REL-06` | `BG-02` | `BR-04, BR-15` | Akurasi ekstraksi `>= 80%` (5 dok) & `0%` sitasi halaman fiktif (20 tanya) | `DPPL v2.0 6.2–6.3` | `rag_service.py` (`P0`), `extraction_service.py` (`P1`), `test_p0_guards.py`, `test_p1_extraction.py` | **`PASS` Unit (`P0` sitasi & `P1` kontrak ekstraksi; tunggu 5 dok korpus live)** |
| `NFR-REL-07` | `BG-01` | `BR-21` | *Optimistic Locking*: penyimpanan paralel kedua ditolak & sesi kedua disegarkan | `DPPL v2.0 4.3, 6.1` | `web/lib/stores/matrix-store.ts`, `matrix-store.test.ts` (`P0`) | **`PASS` Unit (`BR-21` `P0`; tunggu live E2E)** |
| `NFR-PRV-01` | `BG-04` | `BR-20` | *(Profil Lokal)* `0` koneksi & pengiriman teks PDF ke LLM eksternal | `DPPL v2.0 3` | Inspeksi & uji lokal `NFR-NET-01` | **`PASS` (Profil Lokal)** |
| `NFR-PRV-02` | `BG-04` | `BR-02, BR-15` | Instruksi dokumen tidak mengubah kebijakan sistem atau membocorkan akun lain | `DPPL v2.0 6.3` | `QA-S3-02` & `NFR-SEC-01` | **`PASS`** |
| `NFR-PRV-03` | `BG-04` | `BR-02, BR-10` | Minimalisasi data pribadi hanya identitas akun & konten buatan pengguna | `DPPL v2.0 4.1` | Audit kamus data 13 tabel & RLS | **`PASS`** |
| `NFR-PRV-04` | `BG-04` | `BR-11` | Hapus dokumen/akun membersihkan turunan tanpa berkas yatim | `DPPL v2.0 4.2, DD-12` | `DUPL-03` (hapus dokumen `PASS`) & `hapus-akun-mandiri` (`P0` terverifikasi live) | **`PASS` (dokumen & hapus akun mandiri)** |
| `NFR-PRV-05` | `BG-04` | `BR-02, BR-11` | Hapus akun mandiri `0` berkas & `0` baris `<= 10s`; ekspor data `<= 5s` (`P2`) | `DPPL v2.0 5.2, DD-12` | `hapus-akun-mandiri`, `app/profile/actions.ts`, `delete-account-dialog.tsx` (`P0`), ekspor (`P2`) | **`PASS` Live/Unit (`P0` hapus akun); ekspor `Planned P2`** |
| `NFR-PRV-06` | `BG-04` | `BR-20` | Pemisahan tegas Profil Lokal (offline AI) vs Profil Cloud (TLS + consent `BR-20`) | `DPPL v2.0 3, 7.3` | `cloud-ai-consent-dialog.tsx`, `preference-sync.ts`, `p0-ux-guards.test.tsx` (`P0`) | **`PASS` Unit (`BR-20` `P0`)** |

---

## 5. Penyelarasan Cakupan Tambahan Pascabaseline (`v1.0.0` – `v1.2.0` → `v2.0`)

Butir yang sebelumnya tercatat sebagai pengembangan lepas pasca-`v1.0.0` di RTM `v1.4` kini telah terserap resmi ke dalam struktur `SKPL v2.0`:
1. **`FR-TASK-13` & `FR-TASK-14`:** Input tugas bahasa natural + fallback lokal dan filter Matriks kata kunci/status resmi masuk katalog `SKPL 4.2` dengan definisi kontrak `1..1000` karakter dan acceptance `<= 100 ms`.
2. **`FR-CHAT-08`:** Pilihan gaya penjelasan `Santai` / `Analogi` / `Step-by-step` masuk `SKPL 4.6` dengan target `P0` memindahkan persistensi dari `localStorage` ke `profil_pengguna.preferensi` DB.
3. **`FR-PROF-04`:** Pembaruan biodata & info akademik opsional masuk `SKPL 4.8` mengikuti kontrak validasi `web/lib/schemas/profile.ts`.
4. **`FR-ADM-01` s.d. `FR-ADM-04`:** Panel administrasi `/admin` direfrase bebas detail teknis di `SKPL 4.12` (menggantikan referensi eksplisit berkas/komponen kode yang sebelumnya menembus batas SKPL `v1.4`) dan diperketat aturan privasi aksesnya dalam `BR-10`.
