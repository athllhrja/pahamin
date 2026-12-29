# Laporan Verifikasi Independen — DPPL `v2.4.0` (`DOC-DPPL-INDEPENDENT-VERIFICATION-001`)

**ID Laporan:** `AUD-DPPL-VER-001`  
**Judul:** Audit Terarah Independen Pascarevisi Terkontrol Tahap 3 — [`docs/design/DPPL.md`](../design/DPPL.md) (`v2.4.0`)  
**Versi Dokumen:** `1.0.0`  
**Tanggal:** `2026-12-29`  
**Status:** `Final Verification Report (Read-Only)`  
**Peran Audit:** Independent Senior Software Architect, Database Architect, API Contract Auditor, dan Technical Documentation Auditor  
**Objek Utama Audit:** [`docs/design/DPPL.md`](../design/DPPL.md) (`v2.4.0`) dan laporan revisi [`DOC-DPPL-CONTROLLED-REVISION-001.md`](DOC-DPPL-CONTROLLED-REVISION-001.md)  
**Register Acuan:** [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`v1.3.0`)  
**Baseline Git Pemeriksaan:** Branch `main` @ `f1641865fc9946b404d636727b74964e85f21675`  

---

## 1. Executive Summary dan Verdict

Audit independen bersifat *read-only* telah dilaksanakan terhadap hasil Revisi Terkontrol Tahap 3 pada [`DPPL.md`](../design/DPPL.md) (`v2.4.0`) dengan memeriksa langsung `11` berkas migrasi SQL, *source code* `web/` dan `api/`, `ADR-01` s.d. `ADR-15`, alur CI/container, serta dokumen induk lintas repositori ([`SKPL.md`](../requirements/SKPL.md) `v2.4.1`, [`traceability-matrix.md`](../testing/traceability-matrix.md) `v2.3.1`, dan [`DUPL.md`](../testing/DUPL.md) `v2.6.0`).

Secara struktural, arsitektural, dan kuantitatif, sebagian besar perbaikan Tahap 3 **terbukti akurat**:
- Pemicu usang `Logo 5x` benar telah dicabut dari [Navbar.tsx](../../web/components/layout/Navbar.tsx) dan [sidebar-brand.tsx](../../web/components/layout/sidebar-brand.tsx); `/maintenance` eksis; dan batas arsitektur `Next.js → Supabase` (CRUD Matriks, Akademik, Profil) vs `Next.js → FastAPI → AiClient` (AI/PDF) sesuai implementasi.
- Seluruh hitungan objek primer terkonfirmasi secara independen: **`14`** tabel `public`, **`14`** aktivasi RLS, **`18`** *policy* `public`, **`4`** *policy* Storage, **`13`** *trigger* aktif bersih (`12 public + 1 auth.users`), **`22`** pernyataan `CREATE FUNCTION` (`21` nama unik: `9` fungsi *trigger*, `3` *helper*, `9` RPC API), **`18`** `page.tsx`, **`9`** *route handler* Next.js, **`9`** `loading.tsx`, dan **`8`** *endpoint* FastAPI aktif dengan `/tasks/confirm` belum terdaftar (`404`).
- Status `ADR-01..12` (`Accepted`) vs `ADR-13..15` (`Proposed`), `Status: Draft`, versi aplikasi `v2.0.0`, serta keselarasan lintas `SKPL`/`RTM`/`DUPL` terverifikasi konsisten.

Namun, audit semantik dan pemeriksaan sumber primer menemukan **tiga kesalahan faktual dan diagram terlokalisasi (`MEDIUM`) di dalam `DPPL.md v2.4.0`** serta **tiga kesenjangan dokumentasi (`LOW`)**:
1. **`VER-DPPL-001` (`MEDIUM` — *Defect* Keamanan SQL `§3.3`):** Klaim bahwa semua `9` fungsi *trigger* internal dicabut hak eksekusinya melalui `REVOKE ALL` keliru untuk **`3` fungsi *trigger*** (`periksa_kuota_dokumen`, `cegah_file_yatim`, `periksa_bukti_unggah`), yang pada migrasi SQL tidak memiliki pernyataan `REVOKE ALL`.
2. **`VER-DPPL-002` (`MEDIUM` — *Inconsistency* Diagram Sequence `§5.8.1`):** Urutan eksekusi mengabaikan bahwa `web/proxy.ts` mengecek `getMaintenanceStatus()` sebelum `AUTH_PATHS` tanpa me-*bypass* `/login`, mengatribusikan pemanggilan dan redirect `establishAdminSessionFromLogin()` ke `PRX` (padahal redirect dilakukan `LoginForm` klien), serta memadukan kueri `SELECT ... FROM dokumen` dengan hasil akhir `"Render halaman WorkspaceShell atau /admin"`.
3. **`VER-DPPL-003` (`MEDIUM` — *Defect* Notasi DFD `§5.3`):** DFD Level 1 (`L3017`) menarik garis langsung dari *Data Store* `D10` ke entitas eksternal `M` tanpa melewati proses `1.0` (`web/proxy.ts`), berdampingan dengan garis antarsimpan `D5 --> D1` (`L2998`).
4. **`VER-DPPL-004` s.d. `VER-DPPL-006` (`LOW`):** Sub-header bagian internal `§3.1–§3.16` dan `§5` masih tertinggal pada `2.2.0` / `2026-12-27` / `v1.3.0 + Working Tree P2`; perbedaan skema vs atomisitas antara kontrak `/api/tasks/confirm` dan *fallback* sekuensial `useMatrixStore.addTask()` belum dijelaskan; dan `§3.9.3` menyebut `Python 3.12` untuk pekerjaan CI `.github/workflows/ci.yml` yang sebenarnya memakai `python-version: "3.10"` (`3.12` berasal dari `api/Dockerfile`).

**Verdict Akhir:** **`REQUIRES CORRECTION`** — Meskipun kerangka utama arsitektur dan seluruh angka hitungan `DPPL.md v2.4.0` valid dan lulus *automated validation*, tiga kesalahan faktual/diagram pada `§3.3`, `§5.8.1`, dan `§5.3` (`VER-DPPL-001` s.d. `VER-DPPL-003`) bersifat menyesatkan bagi pembaca spesifikasi keamanan database, alur sesi, dan pemodelan DFD. Koreksi terarah wajib diterapkan pada `DPPL.md` sebelum status revisi Tahap 3 dapat diterima sebagai `CONDITIONAL PASS`.

---

## 2. Baseline Git

Pemeriksaan Git *read-only* sebelum dan sesudah audit (tanpa mengubah *branch*, *stage*, *commit*, *tag*, maupun melakukan `fetch`/`push`/`reset`/`clean`/`stash`/`checkout`/`restore`):

| Atribut Git | Nilai Pra-Audit (`2026-12-29`) | Nilai Pasca-Audit (`2026-12-29`) |
|---|---|---|
| **Branch aktif** | `main` (`origin/main` tidak di-*fetch*) | `main` (`origin/main` tidak di-*fetch*) |
| **`HEAD` commit** | `f1641865fc9946b404d636727b74964e85f21675` | `f1641865fc9946b404d636727b74964e85f21675` |
| **Staged files** | `0` berkas (`(empty)`) | `0` berkas (`(empty)`) |
| **Tracked modified (`M`)** | `6` berkas (`DPPL.md` `+3059/-11`, `RELEASE_BASELINE.md` `+19/-11`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md` `+10/-1`, `SKPL.md` `+760/-11`, `DUPL.md` `+384/-95`, `traceability-matrix.md` `+68/-59`) | Identik (`6` berkas; **0** perubahan `numstat`) |
| **Untracked entries (`??`)** | `13` entri pra-audit | `13` entri awal utuh ditambah `1` laporan audit ini: [`docs/audit/DOC-DPPL-INDEPENDENT-VERIFICATION-001.md`](DOC-DPPL-INDEPENDENT-VERIFICATION-001.md) |
| **Status working tree** | **Tidak bersih** (perubahan pengguna dan revisi Tahap 1–3) | **Tidak bersih** *(seluruh perubahan pra-ada dipertahankan utuh)* |

---

## 3. Dokumen dan Sumber yang Diperiksa

Seluruh kesimpulan audit diverifikasi langsung dari berkas primer berikut:
- **Dokumen Sasaran dan Pendukung:** [`docs/design/DPPL.md`](../design/DPPL.md) (`v2.4.0`), [`docs/requirements/SKPL.md`](../requirements/SKPL.md) (`v2.4.1`), [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.3.1`), [`docs/testing/DUPL.md`](../testing/DUPL.md) (`v2.6.0`), [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`v1.3.0`), [`DOC-DPPL-CONTROLLED-REVISION-001.md`](DOC-DPPL-CONTROLLED-REVISION-001.md), dan [`DOCUMENTATION_VERSIONING_POLICY.md`](../governance/DOCUMENTATION_VERSIONING_POLICY.md).
- **Migrasi SQL (`11` berkas):** [`backend/supabase/migrations/202611180001_forms.sql`](../../backend/supabase/migrations/202611180001_forms.sql) s.d. [`202612270001_admin_monitoring_maintenance.sql`](../../backend/supabase/migrations/202612270001_admin_monitoring_maintenance.sql).
- **Source Code Frontend (`web/`):** `web/proxy.ts`, `web/app/page.tsx`, `web/app/login/`, `web/app/auth/callback/route.ts`, `web/app/admin/{page,actions}.ts*`, `web/app/maintenance/page.tsx`, `web/app/pengaturan/page.tsx`, seluruh `18` `page.tsx`, `9` `route.ts`, `9` `loading.tsx`, `web/components/layout/{Navbar,sidebar-brand}.tsx`, `web/components/auth/login-form.tsx`, `web/components/admin/AdminLogo.tsx`, `web/lib/supabase/admin.ts`, `web/lib/admin/maintenance.ts`, `web/lib/tasks/{confirm-tasks,task-gateway}.ts`, `web/lib/stores/{matrix-store,task-draft-store}.ts`, `web/lib/profile/profile-actions.ts`, dan `web/lib/stores/__tests__/composer-task-mode.test.ts`.
- **Source Code Backend (`api/`) dan Infrastruktur:** `api/main.py`, `api/core/config.py`, `api/schemas.py`, `api/routers/{health,chat,documents,tasks}.py`, `api/services/{pdf_service,extraction_service,recommend_service}.py`, `.github/workflows/ci.yml`, `docker-compose.yml`, dan `api/Dockerfile`.
- **Keputusan Arsitektur:** Seluruh `15` berkas `ADR-01` s.d. `ADR-15` di [`docs/decisions/architecture-decision-records/`](../decisions/architecture-decision-records/README.md).

---

## 4. Hasil Audit `DOC-R04-A` — Navigasi dan Admin

Verifikasi terhadap `§3.7` (baris 691–715), `§5.3` (baris 3076–3109), dan `§5.8.1` (baris 2792–2860) serta kode `web/`:

1. **Penghapusan `Logo 5x` (`VERIFIED`):** Inspeksi langsung [`Navbar.tsx`](../../web/components/layout/Navbar.tsx) (baris 1–80) dan [`sidebar-brand.tsx`](../../web/components/layout/sidebar-brand.tsx) (baris 1–77) mengonfirmasi nihil *event listener* klik `5×` pada logo; komponen admin bernama historis [`AdminLogo.tsx`](../../web/components/admin/AdminLogo.tsx) kini hanya mengekspor `AdminLoginForm`. Peta navigasi `DPPL.md §5.3` (baris 3078–3109) telah menghapus `ROOT -.->|"Logo 5x"| ADMIN` (hanya tersisa sebagai catatan riwayat `v2.4.0` pada baris 37).
2. **Rute `/maintenance` (`VERIFIED` dengan batas kondisi):** [`web/app/maintenance/page.tsx`](../../web/app/maintenance/page.tsx) eksis (merender pesan pemeliharaan atau redirect ke `/` jika tidak aktif) dan tercantum pada `§3.7` (baris 696) serta `§5.3` (baris 3092).
3. **Mekanisme Maintenance dan Bypass di `web/proxy.ts` (`PARTIAL` → Temuan `VER-DPPL-002`):** [`web/proxy.ts`](../../web/proxy.ts#L19-L48) benar mem-bypass `["/admin", "/maintenance", "/api"]` setelah menangani alias `/masuk` → `/login` dan `/daftar` → `/register`. Namun `web/proxy.ts` menjalankan `getMaintenanceStatus()` **sebelum** pemeriksaan `AUTH_PATHS` — sehingga `/login` **ikut dialihkan ke `/maintenance`** bila `maintenance_aktif = true` dan cookie admin belum ada. `§5.8.1` menggambarkan alur `/login` (`LoginForm`) terjadi di Blok A sebelum guard Blok B tanpa menjelaskan kondisi tersebut, dan `getMaintenanceStatus()` (`maintenance.ts:32-46`) membaca status in-memory demo apabila `PAHAMIN_ADMIN_DEMO_PASSWORD` aktif (tidak memanggil RPC `status_maintenance()`).
4. **Penyatuan Login Admin dan Auth Callback (`PARTIAL` → Temuan `VER-DPPL-002`):** [`login-form.tsx:58-65`](../../web/components/auth/login-form.tsx#L58-L65) memanggil [`establishAdminSessionFromLogin()`](../../web/app/admin/actions.ts#L103-L135), [`auth/callback/route.ts:39-48`](../../web/app/auth/callback/route.ts#L39-L48) memeriksa `isConfiguredAdminEmail` + `verifyAdminToken()`, [`app/page.tsx:18-23`](../../web/app/page.tsx#L18-L23) dan [`proxy.ts:100-105`](../../web/proxy.ts#L100-L105) mengarahkan sesi admin ke `/admin`, serta [`admin/page.tsx:41-68`](../../web/app/admin/page.tsx#L41-L68) menyediakan `AdminLoginForm`. Namun pada `§5.8.1` (baris 2831–2853), `PRX` (`web/proxy.ts + Server Page`) digambarkan memanggil `establishAdminSessionFromLogin()`, melakukan redirect klien, sekaligus menjalankan `SELECT dokumen_id... FROM dokumen` sebelum `"Render halaman WorkspaceShell atau /admin"` — mencampurkan `Server Action`, `LoginForm` (`router.replace`), dan `RuangPahamPage`.
5. **Pembedaan Route Tersedia vs Dilindungi vs Diuji (`VERIFIED`):** Terdapat `18` `page.tsx`, `12` prefiks pada `PROTECTED_PREFIXES` (`web/proxy.ts:7-20`, termasuk dua prefiks tanpa `page.tsx`: `/tugas` dan `/profil`), dan status UAT *live* untuk `/maintenance`, `/kalender`, `/riwayat-aktivitas`, dan pengalihan admin *hosting* tetap tercatat `NOT RUN` / `Pending Live Verification` di `§3.7` serta tidak diklaim lulus.

---

## 5. Hasil Audit `DOC-R04-B` — Database dan Diagram

Verifikasi independen seluruh `11` migrasi SQL (`backend/supabase/migrations/`):

1. **Tabel, RLS, dan Policies (`VERIFIED` sesuai migrasi):**
   - Tepat **`14` tabel `public`** dibuat (`profil_pengguna`, `tugas`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `umpan_balik`, `admin_pahamin`, `periode_semester`, `mata_kuliah`, `tugas_dokumen`, `notifikasi_pengguna`, `agenda_akademik`, `riwayat_aktivitas`, `pengaturan_sistem`), tidak ada `DROP TABLE` maupun tabel ganda/usang, dan seluruh **`14`** tabel memiliki `ENABLE ROW LEVEL SECURITY`.
   - Parsing *multiline* mengonfirmasi **`18` *policy* aktif pada `public.*`** (`agenda_akademik_pemilik`, `dokumen_pemilik`, `mata_kuliah_pemilik`, `notifikasi_pengguna_pemilik`, `pengaturan_sistem_select`, `periode_semester_pemilik`, `pesan_pemilik`, `potongan_pemilik`, `profil_select`, `profil_update`, `riwayat_aktivitas_pemilik`, `tugas_delete`, `tugas_insert`, `tugas_select`, `tugas_update`, `tugas_dokumen_pemilik`, `umpan_balik_insert`, `umpan_balik_select`) dan **`4` *policy* aktif pada `storage.objects`** (`pdf_delete`, `pdf_insert`, `pdf_select`, `pdf_update`).
2. **Pembedaan `14` Tabel `public` = `13` Entitas Domain + `1` *Singleton* `pengaturan_sistem` (`VERIFIED`):**
   - `DPPL.md` (`§3.10`, `§3.11`, `§5.1–§5.9`) konsisten memosisikan `SystemSettings` (`pengaturan_sistem`, PK `id boolean PRIMARY KEY DEFAULT true CHECK (id)`) sebagai **tabel ke-14**, bukan tabel ke-15 di luar 14 tabel.
   - Penambahan atribut dan relasi `SystemSettings` pada `§5.2–§5.3`, metode pemeliharaan/monitoring pada `AdminService` (`§5.4` dan `§5.7`), serta evaluasi `1NF/2NF/3NF` (`§5.6`) didukung oleh DDL `202612270001_admin_monitoring_maintenance.sql`.
3. **DFD Level 0 dan Level 1 (`PARTIAL` → Temuan `VER-DPPL-003`):** `D10` benar merepresentasikan `pengaturan_sistem` (*singleton* maintenance), dan DFD Level 0 akurat menyebut `14 Tabel`. Namun pada DFD Level 1 (`L3017`), panah `D10 -.->|"proxy.ts alihkan non-admin ke /maintenance"| M` melanggar kaidah DFD karena menghubungkan *data store* langsung ke entitas eksternal tanpa proses (`P1`), berdampingan dengan `D5 --> D1` (`L2998`).
4. **Batas Pembuktian RLS (`VERIFIED`):** `DPPL.md` (`§0`, `§3.3`, `§3.6`, `§3.9`) secara konsisten membedakan aktivasi RLS dan jumlah *policy* dari hasil isolasi lintas akun, serta mempertahankan uji 2-akun `14` tabel (`TC-LIVE-01`) sebagai `NOT RUN` (laporan `2026-12-27` dicatat hanya sebagai laporan katalog historis).

---

## 6. Hasil Audit `DOC-R04-C` — Trigger, Function, dan RPC

Hasil parsing independen terhadap `11` berkas migrasi SQL mengonfirmasi seluruh hitungan utama sekaligus menemukan kesalahan penjelasan hak akses:

1. **Klasifikasi Trigger dan Function (`VERIFIED` hitungan, `DEFECT` penjelasan `REVOKE ALL` → `VER-DPPL-001`):**
   - **Deklarasi Function:** **`22` pernyataan `CREATE [OR REPLACE] FUNCTION`**, `0` `DROP FUNCTION`, **`21` nama/signature unik** (`periksa_kuota_dokumen()` didefinisikan di `202611180001_forms.sql` lalu ditimpa `CREATE OR REPLACE FUNCTION` di `202612260002_p1_features.sql`). Tidak ada *function overload*.
   - **Trigger Aktif (`13` bersih):** Setelah memperhitungkan `4` `DROP TRIGGER IF EXISTS` sebelum pembuatan ulang (`tugas_selaraskan_status` dan `dokumen_arsip_guard` di `202612260002_p1_features.sql`; `tugas_anti_siklus` dan `agenda_akademik_diperbarui` di `202612260003_p2_features.sql`), tersisa **`13` trigger aktif**: **`12`** pada schema `public` (`dokumen_kuota`, `dokumen_hapus_file`, `dokumen_bukti_unggah`, `dokumen_arsip_guard`, `tugas_diperbarui`, `tugas_selaraskan_status`, `tugas_anti_siklus`, `streak_setelah_chat`, `streak_setelah_hapus_chat`, `profil_diperbarui`, `periode_semester_diperbarui`, `agenda_akademik_diperbarui`) ditambah **`1`** pada schema `auth` (`auth.users :: saat_akun_dibuat` → `public.buat_profil()`).
   - **Pemetaan 21 Function Unik (`9 + 3 + 9`):**
     - `9` fungsi *trigger* (`RETURNS trigger`): `buat_profil`, `periksa_kuota_dokumen`, `cegah_file_yatim`, `periksa_bukti_unggah`, `catat_waktu_perubahan`, `perbarui_streak_belajar`, `selaraskan_status_tugas`, `periksa_arsip_dokumen`, `cegah_siklus_tugas`. **Temuan `VER-DPPL-001`:** `DPPL.md` baris `354` mengklaim kesembilan fungsi *trigger* dicabut haknya lewat `REVOKE ALL`, padahal **`3` fungsi (`periksa_kuota_dokumen`, `cegah_file_yatim`, `periksa_bukti_unggah`) tidak memiliki `REVOKE ALL`** di migrasi SQL.
     - `3` fungsi *helper* non-API: `2` *helper* RLS (`sesi_aktif`, `tugas_milik_pengguna`, keduanya `SECURITY DEFINER`, `search_path = ''`, `REVOKE ALL FROM public, anon; GRANT EXECUTE TO authenticated`) dan `1` *helper* internal (`hitung_streak_belajar`, `SECURITY INVOKER`, `search_path = ''`, `REVOKE ALL FROM public, anon, authenticated`). *(Catatan API exposure PostgreSQL/PostgREST: karena `sesi_aktif()` dan `tugas_milik_pengguna()` berada di schema `public` dengan `GRANT EXECUTE TO authenticated`, secara teknis PostgREST tetap mengizinkan pemanggilan RPC terautentikasi meskipun peran rancangan mereka murni helper RLS.)*
     - `9` RPC API: `cari_potongan` (`SECURITY INVOKER`, `GRANT TO authenticated`), `7` RPC Admin (`akses_admin`, `ringkasan_admin`, `pengguna_admin`, `umpan_balik_admin`, `ubah_status_admin`, `ubah_maintenance_admin`, `monitoring_admin` — semuanya `SECURITY DEFINER`, `search_path = ''`, mengecek `akses_admin()`, `GRANT TO authenticated`), dan `status_maintenance` (`SECURITY DEFINER`, `search_path = ''`, `GRANT TO anon, authenticated`).
2. **Pemisahan Empat Tingkat Bukti (`VERIFIED`):** `DPPL.md` (`§3.3` sub 3 butir `Batas Pembuktian Objek SQL`, baris 363) secara eksplisit memisahkan file migrasi lokal, objek hasil *replay* lokal, catatan laporan katalog historis `2026-12-27`, dan objek yang belum teruji saat *runtime*, serta tidak menyebut *replay* lokal sebagai bukti database produksi.

---

## 7. Hasil Audit `DOC-R04-D` — API, Sequence, dan Fallback

1. **Batas Arsitektur Next.js vs FastAPI (`VERIFIED`):** Penelusuran kode [`matrix-store.ts`](../../web/lib/stores/matrix-store.ts), [`profile-actions.ts`](../../web/lib/profile/profile-actions.ts), [`academic-store.ts`](../../web/lib/stores/academic-store.ts), dan [`calendar-store.ts`](../../web/lib/stores/calendar-store.ts) mengonfirmasi `100%` mutasi CRUD berjalan langsung `Next.js → Supabase`, tanpa memanggil `/api/*` atau FastAPI. `DPPL.md` (`§2`, `§3.1`, `§3.12`, `§5.4`) konsisten menjaga batas ini.
2. **Endpoint FastAPI dan Route Handler Next.js (`VERIFIED`):**
   - [`api/routers/`](../../api/routers/) mengekspos tepat **`8` endpoint**: `GET /health`, `GET /llm/limits`, `POST /documents/process`, `POST /documents/{document_id}/summary`, `POST /documents/{document_id}/extract-tasks`, `POST /chat`, `POST /tasks/parse`, dan `POST /tasks/recommend`. Seluruh kontrak request/response (`api/schemas.py`), Bearer JWT, dan rate limit (`20/m` vs `5/m`) sesuai dengan `DPPL.md §3.4`.
   - `web/app/` mengekspos tepat **`9` *route handler*** (`GET /auth/callback`, `GET /api/ai/limits`, `POST /api/ai/process`, `POST /api/ai/summary/[document_id]`, `POST /api/ai/extract-tasks/[document_id]`, `POST /api/ai/chat`, `POST /api/tasks/parse`, `POST /api/tasks/confirm`, `POST /api/tasks/recommend`), sesuai `§3.4.3`.
3. **Verifikasi Independen `FR-TASK-13` dan `POST /tasks/confirm` (`VERIFIED` status, *Gap* Minor `VER-DPPL-005`):**
   - `api/routers/tasks.py` (`112` baris) tidak mendaftarkan `/tasks/confirm` → mengembalikan `404 Not Found`.
   - [`web/app/api/tasks/confirm/route.ts`](../../web/app/api/tasks/confirm/route.ts) meneruskan ke `${FASTAPI_URL}/tasks/confirm` melalui [`task-gateway.ts:103-105`](../../web/lib/tasks/task-gateway.ts#L103-L105) yang memetakan `404/501` ke HTTP `404`.
   - [`web/lib/tasks/confirm-tasks.ts:137-144`](../../web/lib/tasks/confirm-tasks.ts#L137-L144) mengubah HTTP `404/501/503` menjadi `{ kind: "fallback_local" }`.
   - [`web/lib/stores/task-draft-store.ts:407-465`](../../web/lib/stores/task-draft-store.ts#L407-L465) kemudian mengiterasi `draftTasks` dan memanggil `useMatrixStore.getState().addTask(...)` lalu `syncTaskLinks()`.
   - [`composer-task-mode.test.ts:346-371`](../../web/lib/stores/__tests__/composer-task-mode.test.ts#L346-L371) hanya menguji cabang `404` dengan `fetch` dan `mockInsert` tiruan (*mock*/unit); eksekusi *fallback* *live* tetap `UNVERIFIED`.
   - **Risiko Perbedaan Perilaku (`VER-DPPL-005`):** `confirmTaskInputSchema` hanya mengirim `{ clientId, title, quadrant, deadline }` (tanpa `confirmPastDeadline` maupun `matkulId`), sedangkan jalur *fallback* klien mengirim per item secara berurutan ke Supabase (`addTask` lalu `syncTaskLinks`), berisiko *partial save* bila salah satu item gagal di tengah dan tidak memiliki deduplikasi *idempotencyKey* sisi server bila dimuat ulang. Catatan perbedaan ini belum didokumentasikan pada `§3.4` 2.9 atau `§3.5.2`.
4. **Diagram Sequence Ekstraksi AI (`§3.14` 4b) dan `§5.8.1`:** Subbagian `§3.14` 4b (`L1354–1379`) akurat memisahkan ekstraksi (`persisted=false`), review HITL, pemanggilan `/api/tasks/confirm`, respons FastAPI `404`, jalur `fallback_local`, dan penyimpanan lewat `useMatrixStore.addTask()` (`Live UNVERIFIED`). Namun `§5.8.1` masih memiliki ketidaktepatan pada alur pemeliharaan/login/dokumen (`VER-DPPL-002`).

---

## 8. Hasil Audit `DOC-R04-E` — ADR dan Governance

Pemeriksaan seluruh `15` berkas di `docs/decisions/architecture-decision-records/`:
1. **`ADR-01` s.d. `ADR-12`:** Semua berstatus eksplisit **`Accepted`** (verified di baris header masing-masing berkas).
2. **`ADR-13`, `ADR-14`, dan `ADR-15`:** Ketiganya berstatus eksplisit **`Proposed`** (*Rekomendasi Pasca-Audit `2026-12-27` — Belum Diputuskan*). Tidak ditemukan bukti persetujuan formal yang bertentangan.
3. **Kepatuhan `DPPL.md v2.4.0` (`VERIFIED`):**
   - `DPPL.md` tidak menyebut ADR `Proposed` sebagai `Accepted` dan memisahkan rencana vs implementasi kode pada `§4` (baris 1474–1489) serta merujuk `ADR-14` di `G-SEC-01..03` dan `ADR-15` di `G-SEC-06` (`§3.6`, baris 660–669).
   - Header utama `DPPL.md` menjaga **`Versi Dokumen: 2.4.0`**, **`Status: Draft`**, dan **`Referensi Rilis Aplikasi: PahaMIn v2.0.0`** terpisah sesuai `GOV-VER-001`.
4. **Kesenjangan Minor Sub-Header (`VER-DPPL-004`):** Sub-dokumen internal di `§3.1–§3.16` (baris 77..1423) serta `§5` (baris 1495, 2901) belum memutakhirkan metadata `Versi Dokumen: 2.2.0` / `2026-12-28` / `2026-12-27` / `v1.3.0 + Working Tree P2` ke `v2.4.0` (`2026-12-29`).

---

## 9. Hasil Cross-Document Audit (`DPPL v2.4.0` vs `SKPL v2.4.1`, `RTM v2.3.1`, `DUPL v2.6.0`)

| Aspek Perbandingan | `SKPL v2.4.1` | `RTM v2.3.1` | `DUPL v2.6.0` | `DPPL v2.4.0` | Status Konsistensi |
|---|---|---|---|---|---|
| **Tabel `public` dan RLS** | `14` tabel, `18+4` policy, 2-akun `NOT RUN` | `14` tabel `NFR-SEC-01`, `18+4`, 2-akun `NOT RUN` | `14` tabel, `18+4`, 2-akun `NOT RUN` | `14` tabel `public`, `18+4`, 2-akun `NOT RUN` | **Konsisten** *(catatan `REVOKE ALL` `DPPL §3.3` masuk `VER-DPPL-001`)* |
| **`FR-TASK-13` dan `/tasks/confirm`** | `Implemented (Partial)`, API `404`, live `UNVERIFIED`, `ADR-13 Proposed` | `Partial / Needs Alignment`, `404`, live `UNVERIFIED`, `ADR-13 Proposed` | `DUPL-TEMP-01`: API `404`, live `UNVERIFIED`, `ADR-13 Proposed` | `[Planned / Client-Fallback-Only]`, `404`, live `UNVERIFIED`, `ADR-13 Proposed` | **Konsisten** |
| **`BR-22` (`umpan_balik`)** | `Missing — Proposed`; hanya ubah `status` | Tidak ubah `BR-22`; `FR-ADM-04` rujuk `ADR-15` | `FR-ADM-04` `Partial` | `catatan_admin` tidak ada di `202612250001`; `ubah_status_admin` hanya ubah `status`; `ADR-15 Proposed` | **Konsisten** |
| **`FR-SET-04` (i18n)** | `Implemented (Partial)`: 8 *namespace*, 8 berkas UI | `Partial / Needs Alignment` (8 berkas UI) | `PARTIAL` (8 berkas UI) | `§3.7.3`: `TRANSLATIONS` di tepat `8` berkas UI | **Konsisten** |
| **Batas Arsitektur dan Route/Endpoint** | CRUD `Next.js ↔ Supabase`; AI `FastAPI`; `9` `loading.tsx` | Path aktual eksplisit (termasuk `FR-ADM-01` dan `/maintenance`) | Konsisten `209/209` unit vs *live* `NOT RUN` | `8` endpoint FastAPI, `9` route handler Next.js, `18` `page.tsx`, `9` `loading.tsx` | **Konsisten** *(`§5.8.1` dan `§5.3` DFD catat `VER-DPPL-002/003`)* |
| **Versi Aplikasi dan Status Dokumen** | `v2.0.0` / Dok `2.4.1` (`Draft`) | `v2.0.0` / Dok `2.3.1` (`Draft`) | `v2.0.0` / Dok `2.6.0` (`Draft`) | `v2.0.0` / Dok `2.4.0` (`Draft`) | **Konsisten** *(sub-header internal `VER-DPPL-004`)* |

- **Status Dokumen Modular / Di Luar Cakupan (`DOC-R05 OPEN`, tidak diubah):** `docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`, `Class_Diagram_PahaMIn.md`, `docs/design/*.md`, `docs/requirements/*.md`, `test-case.md v2.1.0`, dan `test-plan.md v2.1.0` masih tertinggal di versi sebelumnya, dan `api-contract.md` / `comprehensive-project-audit.md` belum memiliki baris `**Status:**` (`DOC-R10 OPEN`).

---

## 10. Hasil Automated Validation (Independen)

Pemeriksaan skrip *inline Python* independen dijalankan langsung terhadap sumber SQL, `web/`, `api/`, dan berkas Markdown (tanpa memakai skrip agen revisi dan tanpa mengubah berkas repo):

| Pemeriksaan Deterministik (`§J`) | Metode Verifikasi Independen | Hasil Aktual Teramati | Status |
|---|---|---|---|
| **1–4. `14` Tabel, `14` RLS, `18` Public + `4` Storage Policy** | *Comment-stripped regex parser multiline* pada 11 migrasi SQL | `14` `CREATE TABLE public.*`, `14` `ENABLE RLS`, `18` policy `public.*`, `4` policy `storage.objects` (`0` *drop* tak terganti) | `PASS` |
| **5–7. `13` Trigger, `21` Function Unik, `9` RPC API** | Ekstraksi `CREATE/DROP TRIGGER` dan `CREATE/DROP FUNCTION` + `GRANT/REVOKE` | `13` *trigger* aktif (`12 public + 1 auth.users`), `22` deklarasi `CREATE FUNCTION` (`21` unik), `0` `DROP FUNCTION`; **namun** hanya `6/9` *trigger fn* memiliki `REVOKE ALL` (`VER-DPPL-001`) | `PASS` *(hitungan)* / `FAIL` *(klaim teks `REVOKE ALL`)* |
| **8–11. `18` Halaman, `9` Handler, `8` FastAPI Endpoint, `/tasks/confirm` `404`** | Pencarian *glob* `web/app/**` dan inspeksi AST/regex `api/routers/*.py` | `18` `page.tsx`, `9` `route.ts`, `9` `loading.tsx`, `8` endpoint FastAPI, `/tasks/confirm` absen di `api/routers/` | `PASS` |
| **12–13. Broken Links dan Struktur Markdown (`DPPL`, `Register`, `Rep3`)** | Validasi kolom tabel GFM, penutup blok kode, dan resolusi path relatif disk | `DPPL`: `0` error tabel, `0` fence terbuka, `0` broken link (`69` dicek); `Register` dan `Rep3`: `0` error tabel/fence/link | `PASS` |
| **14–16. Versi, Status, Register ID, dan Konsistensi Rujukan** | Ekstraksi regex header `SKPL`/`RTM`/`DUPL`/`DPPL`/`Register` | `SKPL/RTM` tepat `87 FR` + `54 NFR`; `Register`: `29` Finding ID unik (`+` 3 sub-ID `DOC-R11-A..C`) dan `24` Evidence ID (`EV-01..24`, seluruhnya `9` kolom) | `PASS` |

---

## 11. Hasil Semantic Audit (Dinilai Terpisah dari Automated Validation)

Walaupun **Automated Validation** lolos untuk seluruh metrik kuantitatif dan sintaksis, **Semantic Audit** menyingkap ketidaksesuaian substansial pada penalaran alur dan aturan database:
1. **Keakuratan Penjelasan Keamanan SQL (`§3.3`):** Klasifikasi fungsi sudah memisahkan `trigger`, `helper`, dan `RPC`, tetapi penyamarataan `REVOKE ALL` pada kesembilan fungsi *trigger* keliru terhadap DDL aktual (`VER-DPPL-001`).
2. **Keakuratan Alur Kontrol Autentikasi dan Pemeliharaan (`§5.8.1`):** Urutan diagram tidak mencerminkan urutan evaluasi nyata pada `web/proxy.ts` (pemeliharaan memblokir `/login`), mencampurkan peran `proxy.ts`, Server Action `establishAdminSessionFromLogin()`, redirect klien `LoginForm`, dan kueri `dokumen` milik `/ruang-paham` ke `/admin` (`VER-DPPL-002`).
3. **Kaidah Pemodelan DFD (`§5.3`):** Penambahan `D10 -.-> M` memutus alur proses pemeliharaan (`P1`/`proxy.ts`) dengan menggambar data store langsung ke aktor (`VER-DPPL-003`).
4. **Konsistensi Metadata Bagian (`§3`, `§5`) dan Rincian CI (`§3.9.3`):** Sub-header `2.2.0`/`2026-12-27`/`v1.3.0` serta catatan `Python 3.12` pada `ci.yml` menurunkan kepresisian rujukan (`VER-DPPL-004`, `VER-DPPL-006`).
5. **Kejujuran Status Pengujian dan ADR:** Terpenuhi — tidak ada pengujian `NOT RUN`/`UNVERIFIED` atau `ADR` `Proposed` yang dinaikkan secara artifisial.

---

## 12. Daftar Temuan Baru (`VER-DPPL-*`)

*(Menggunakan prefix wajib `VER-DPPL-*`; Finding ID historis pada register tetap dipertahankan tanpa dihapus atau diubah.)*

### A. Temuan Substantif yang Memerlukan Koreksi pada `DPPL.md v2.4.0`

#### `VER-DPPL-001` — Klaim `REVOKE ALL` Keliru pada Tiga Fungsi *Trigger* Internal
- **Finding ID:** `VER-DPPL-001`
- **Judul:** Klaim `REVOKE ALL` pada `§3.3` Tidak Akurat untuk `3` dari `9` Fungsi *Trigger*
- **Severity:** `MEDIUM`
- **Category:** `Defect`
- **Lokasi:** [`docs/design/DPPL.md`](../design/DPPL.md#L354-L355) (`§3.3` sub 3, baris 354–355)
- **Expected:** Membedakan `6` fungsi *trigger* dengan `REVOKE ALL ... FROM public, anon, authenticated` dari `3` fungsi *trigger* (`periksa_kuota_dokumen`, `cegah_file_yatim`, `periksa_bukti_unggah`) yang tidak memiliki `REVOKE ALL` dalam migrasi, sambil menjelaskan bahwa tipe `RETURNS trigger` mencegah pemanggilan langsung via PostgREST RPC.
- **Actual:** Baris 354 menyatakan semua `9` fungsi *trigger* unik dicabut hak eksekusi publik/authenticated via `REVOKE ALL`.
- **Evidence:** [`202611180001_forms.sql:82-92,108-115`](../../backend/supabase/migrations/202611180001_forms.sql#L82-L92), [`202611180002_upload_receipts.sql:6-18`](../../backend/supabase/migrations/202611180002_upload_receipts.sql#L6-L18), dan [`202612260002_p1_features.sql:179-195`](../../backend/supabase/migrations/202612260002_p1_features.sql#L179-L195) tidak memuat pernyataan `REVOKE ALL` pada ketiga fungsi tersebut (serta dicatat bahwa `sesi_aktif()` dan `tugas_milik_pengguna()` di schema `public` memakai `GRANT EXECUTE TO authenticated`).
- **Impact:** Pembaca atau penguji keamanan SQL yang mengaudit DDL dari deskripsi `DPPL` akan menemukan kontradiksi langsung dengan `3` fungsi di migrasi.
- **Recommended Correction:** Ubah kalimat sub-butir baris 354 agar merinci `6` fungsi *trigger* dengan `REVOKE ALL` vs `3` fungsi *trigger* tanpa `REVOKE ALL` eksplisit (aman secara panggilan karena bertipe `RETURNS trigger`).
- **Dependency:** `DOC-R04-C`
- **Verification Status:** `Verified (Open)`

#### `VER-DPPL-002` — Diagram Urutan Login dan Proxy `§5.8.1` Mengaburkan Urutan Maintenance dan Aktor `/admin`
- **Finding ID:** `VER-DPPL-002`
- **Judul:** Ketidaktepatan Urutan Maintenance Guard `/login`, Pemanggil `establishAdminSessionFromLogin()`, dan Kueri `dokumen` untuk `/admin` pada `§5.8.1`
- **Severity:** `MEDIUM`
- **Category:** `Inconsistency`
- **Lokasi:** [`docs/design/DPPL.md`](../design/DPPL.md#L2816-L2856) (`§5.8.1`, baris 2816–2856)
- **Expected:** Menggambarkan (1) `web/proxy.ts` memeriksa `getMaintenanceStatus()` **sebelum** `AUTH_PATHS` termasuk `/login` (mengalihkan `/login` ke `/maintenance` saat aktif, kecuali lewat `/maintenance -> /admin`); (2) `establishAdminSessionFromLogin()` sebagai Server Action (`admin/actions.ts`) dan `LoginForm` (`router.replace("/admin")`) sebagai pemanggil pengalihan; serta (3) pemisahan alur `RuangPahamPage` (`SELECT ... FROM dokumen`) dari `/admin` (`ringkasan_admin()`, `monitoring_admin()`).
- **Actual:** Diagram menempatkan alur `LoginForm` di Blok A sebelum guard pemeliharaan Blok B, mengarahkan pemanggilan Server Action ke peserta `PRX` seolah `proxy.ts`/page yang melakukan redirect langsung, menggambar `getMaintenanceStatus() -> RPC status_maintenance()` tanpa cabang demo/env, serta menggabungkan `SELECT dokumen_id ... FROM dokumen` langsung ke `"Render halaman WorkspaceShell atau /admin"`.
- **Evidence:** [`web/proxy.ts:24-106`](../../web/proxy.ts#L24-L106), [`web/components/auth/login-form.tsx:58-65`](../../web/components/auth/login-form.tsx#L58-L65), [`web/app/admin/actions.ts:103-135`](../../web/app/admin/actions.ts#L103-L135), [`web/lib/admin/maintenance.ts:31-79`](../../web/lib/admin/maintenance.ts#L31-L79), dan [`web/app/admin/page.tsx:70-135`](../../web/app/admin/page.tsx#L70-L135).
- **Impact:** Menyesatkan pemahaman urutan eksekusi `proxy.ts` saat mode pemeliharaan aktif serta tanggung jawab antarmodul SSR, Server Action, dan klien.
- **Recommended Correction:** Pecah peserta/alur pada `§5.8.1` agar cek `proxy.ts` maintenance mendahului akses halaman auth/terlindungi (dengan bypass `/admin`), bedakan Server Action dari redirect `LoginForm`, dan pisahkan cabang muat data `/ruang-paham` vs RPC `/admin`.
- **Dependency:** `DOC-R04-A`, `DOC-R04-D`
- **Verification Status:** `Verified (Open)`

#### `VER-DPPL-003` — Pelanggaran Notasi DFD `D10 -.-> M` pada `§5.3` DFD Level 1
- **Finding ID:** `VER-DPPL-003`
- **Judul:** Aliran Data Langsung dari *Data Store* `D10` ke Entitas Eksternal `M` (dan Antarsimpan `D5 --> D1`) pada `§5.3`
- **Severity:** `MEDIUM`
- **Category:** `Defect`
- **Lokasi:** [`docs/design/DPPL.md`](../design/DPPL.md#L2998-L3018) (`§5.3` sub 1.2 DFD Level 1, baris 3017 dan 2998)
- **Expected:** Setiap aliran dari/ke entitas eksternal maupun antardata store pada DFD Level 1 melewati suatu *Process* (`P1` `1.0 Autentikasi dan Kedaulatan Akun` atau proses pengatur proxy).
- **Actual:** Baris 3017 memuat panah langsung `D10 -.->|"proxy.ts alihkan non-admin ke /maintenance"| M` dari *Data Store* `D10` ke *External Entity* `M`, selain panah historis `D5 --> D1` di baris 2998.
- **Evidence:** [`DPPL.md`](../design/DPPL.md#L2998-L3018) (`P1` memetakan `web/proxy.ts` pada tabel Kamus Data baris 3026, namun di diagram justru `D10` langsung menuju `M`).
- **Impact:** Pelanggaran sintaksis standar DFD terstruktur yang mudah terdeteksi pada penilaian akademik perancangan perangkat lunak.
- **Recommended Correction:** Ubah aliran `D10` agar dibaca oleh proses (`D10 -->|"status_maintenance()"| P1`) dan `P1` mengirimkan pengalihan `/maintenance` ke `M` (serta evaluasi memodelkan `perbarui_streak_belajar` melalui proses pengelola chat/profil).
- **Dependency:** `DOC-R04-B`
- **Verification Status:** `Verified (Open)`

---

### B. Temuan Editorial / Tata Kelola / Celah Ringan (`DPPL.md`)

#### `VER-DPPL-004` — Sub-Header Bagian Internal `DPPL.md` Tertinggal dari Versi Induk `2.4.0`
- **Finding ID:** `VER-DPPL-004`
- **Severity:** `LOW` | **Category:** `Governance Gap`
- **Lokasi:** `DPPL.md` baris `77..789` (`2.2.0` / `2026-12-28`), `867..1423` (`2026-12-27`), serta `1495` dan `2901` (`v1.3.0 + Working Tree P2`)
- **Expected:** Sub-dokumen konsolidasi internal yang isinya berubah pada Tahap 3 (`§3.3`, `§3.4`, `§3.5`, `§3.6`, `§3.7`, `§3.9`, `§3.14`, `§5`) disinkronkan atau ditandai merujuk versi induk `2.4.0` (`2026-12-29`).
- **Actual:** Masih menampilkan metadata `2.2.0` / `2026-12-28` / `2026-12-27` / `v1.3.0 + Working Tree P2`.
- **Evidence:** Pembacaan langsung baris terkait di `DPPL.md` dibandingkan `DOC-R10` pada `SKPL.md v2.4.1`.
- **Impact:** Editorial/tata kelola; tidak mengubah arsitektur tetapi memberi kesan sinkronisasi parsial seperti yang dulu terjadi di `SKPL` sebelum Tahap 2.
- **Recommended Correction:** Selaraskan sub-header `Versi`/`Terakhir Diperbarui` pada bagian tersentuh ke `2.4.0` / `2026-12-29` dan perbarui keterangan konteks `§5` dari `v1.3.0` ke `v2.0.0`.
- **Dependency:** `DOC-R10` | **Verification Status:** `Verified (Open)`

#### `VER-DPPL-005` — Kesenjangan Risiko Perilaku `confirmTasks` Backend vs Fallback Sekuensial Klien
- **Finding ID:** `VER-DPPL-005`
- **Severity:** `LOW` | **Category:** `Documentation Gap`
- **Lokasi:** `DPPL.md` `§3.4` sub 2.9 (baris 506) dan `§3.5.2` (baris 570)
- **Expected:** Mencatat perbedaan kontrak dan risiko perilaku bila `ADR-13` kelak memilih Opsi A/B.
- **Actual:** Tidak menyebut bahwa `confirmTaskInputSchema` (`/api/tasks/confirm`) hanya mengirim `{ clientId, title, quadrant, deadline }` tanpa `confirmPastDeadline`/`matkulId`, serta bahwa *fallback* `useMatrixStore.addTask()` menjalankan *insert* per item secara sekuensial (berpotensi *partial save* tanpa rollback lintas item).
- **Evidence:** [`confirm-tasks.ts:12-45`](../../web/lib/tasks/confirm-tasks.ts#L12-L45) dan [`task-draft-store.ts:407-465`](../../web/lib/stores/task-draft-store.ts#L407-L465).
- **Impact:** Membantu mencegah regresi paritas jika endpoint backend `/tasks/confirm` diimplementasikan.
- **Recommended Correction:** Tambahkan 1 catatan ringkas pada `§3.4` sub 2.9 atau `§4` baris `ADR-13`.
- **Dependency:** `DOC-C03`, `ADR-13` | **Verification Status:** `Verified (Open)`

#### `VER-DPPL-006` — Ketidaksesuaian Versi Python CI di `§3.9.3` (`3.12` vs `3.10`)
- **Finding ID:** `VER-DPPL-006`
- **Severity:** `LOW` | **Category:** `Inconsistency`
- **Lokasi:** [`docs/design/DPPL.md`](../design/DPPL.md#L839) (`§3.9.3`, baris 839)
- **Expected:** Mencatat tepat versi `Python "3.10"` untuk `.github/workflows/ci.yml` (dan `python:3.12-slim` khusus `api/Dockerfile`).
- **Actual:** Baris 839 menyebut `` `backend`: Python `3.12` `` di dalam daftar pekerjaan GitHub Actions CI.
- **Evidence:** [`.github/workflows/ci.yml:20`](../../.github/workflows/ci.yml#L20) menetapkan `python-version: "3.10"`, sedangkan [`api/Dockerfile:1`](../../api/Dockerfile#L1) memakai `FROM python:3.12-slim`.
- **Impact:** Rujukan konfigurasi CI minor meleset 1 minor version Python.
- **Recommended Correction:** Koreksi baris 839 menjadi `Python 3.10` (`ci.yml`) dengan catatan `python:3.12-slim` pada `api/Dockerfile`.
- **Dependency:** — | **Verification Status:** `Verified (Open)`

---

## 13. Temuan Lama yang Dapat Diterima atau Belum Dapat Ditutup

| Finding ID | Cakupan pada `DPPL.md v2.4.0` | Penilaian Auditor Independen |
|---|---|---|
| **`DOC-R04`** | `DOC-R04-A..E` di `DPPL.md` + `docs/perancangan/*` | **Belum dapat diterima penuh (`REQUIRES CORRECTION` pada `DPPL.md` untuk `VER-DPPL-001..003`, serta tetap `RESOLVED-UNVERIFIED`/`OPEN` di register hingga `DOC-R05` dan `DOC-R09` beres).** Mayoritas perbaikan (`Logo 5x`, `/maintenance`, `14` tabel DFD/Class Diagram, hitungan `13`/`21`/`9`, `ADR-13..15 Proposed`) valid, tetapi 3 temuan `MEDIUM` masih terbuka di dalam `DPPL.md`. |
| **`DOC-C01`** | `14` tabel, `14` RLS, `18+4` policy | **Penyelarasan induk Diterima; Finding Tetap `OPEN`.** Konfigurasi 11 migrasi cocok dengan dokumen induk, tetapi `TC-LIVE-01` 2-akun `14` tabel tetap `NOT RUN` dan modul `DOC-R05` belum diselaraskan. |
| **`DOC-C03`** | `FR-TASK-13` / `/tasks/confirm` `404` / fallback | **Penyelarasan induk Diterima; Finding Tetap `OPEN`.** Kode dan uji unit *mock* terkonfirmasi jujur terpisah dari bukti *live*; live fallback tetap `UNVERIFIED` dan `ADR-13` tetap `Proposed`. |
| **`DOC-R10`** | `Draft` vs `Approved`, versi `v2.0.0`, sub-header | **Tata kelola induk `Draft` Diterima; Temuan tetap `OPEN`.** Masih terdapat sub-header internal `VER-DPPL-004`, header `**Status:**` hilang pada `api-contract.md` dan `comprehensive-project-audit.md`, serta pengesahan akhir belum dilakukan. |
| **`DOC-R05`, `DOC-R09`** | Berkas modular/perancangan dan seluruh uji *live* | **Tetap `OPEN` / Di luar cakupan Tahap 3.** |

---

## 14. Keterbatasan Bukti

1. Audit bersifat **statis dan *read-only*** atas kode sumber, 11 berkas migrasi SQL, ADR, serta berkas konfigurasi; **tidak dilakukan eksekusi langsung terhadap PostgreSQL/Supabase produksi maupun lokal**, **tidak dijalankan ulang test suite** (`209` test historis), dan **tidak dijalankan uji browser**.
2. Keadaan database *live* (`14/14` RLS, RPC `202612270001`, dan konfigurasi eksposur schema API PostgREST pada dashboard Supabase terkelola) berstatus **`UNVERIFIED` pada sesi audit ini**; catatan `2026-12-27` diperlakukan murni sebagai laporan historis.
3. Isolasi transaksi 2-akun `14` tabel (`TC-LIVE-01`), fallback *live* `FR-TASK-13`, UAT `/kalender`, `/riwayat-aktivitas`, `/maintenance`, pengalihan *hosting* `/login -> /admin`, dan `NFR-SEC-15`/`NFR-UX-06` belum memiliki bukti eksekusi runtime.
4. Kondisi remote `origin/main` tidak diperiksa karena larangan `git fetch`.

---

## 15. Rekomendasi Koreksi dan Prioritas

*(Sesuai aturan read-only audit ini, [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) dan [`DPPL.md`](../design/DPPL.md) tidak diubah; pembaruan dilakukan pada siklus tindak lanjut berikutnya.)*

1. **Prioritas 1 — Patch Koreksi Terarah `DPPL.md` (`v2.4.0` → `v2.4.1`, `PATCH` sesuai `GOV-VER-001`):**
   - Perbaiki `VER-DPPL-001` pada `DPPL.md §3.3` baris 354–358 (bedakan `6` fungsi *trigger* ber-`REVOKE ALL` vs `3` tanpa `REVOKE ALL`, serta catat izin `authenticated` helper RLS di schema `public`).
   - Perbaiki `VER-DPPL-002` pada `§5.8.1` baris 2816–2856 (urutkan guard pemeliharaan `web/proxy.ts` sebelum `/login`, perjelas `establishAdminSessionFromLogin()` dan redirect `LoginForm`, pisahkan `RuangPahamPage` dari `/admin`).
   - Perbaiki `VER-DPPL-003` pada `§5.3` DFD Level 1 baris 3017 (arahkan `D10` ke proses `P1`, lalu `P1` ke `M`; luruskan `D5 --> D1` baris 2998).
   - Sekalian rapikan `VER-DPPL-004` (sub-header bagian tersentuh ke `2.4.1` / `2026-12-29` dan `§5` `v2.0.0`), `VER-DPPL-005` (catatan paritas `confirmTaskInputSchema` vs fallback sekuensial), dan `VER-DPPL-006` (`ci.yml` Python `3.10` vs `Dockerfile` `3.12`).
2. **Prioritas 2 — Pemutakhiran `DOCUMENTATION-AUDIT-REGISTER.md`:** Setelah hasil audit disetujui dan patch di atas diterapkan, catat `VER-DPPL-001..006` beserta bukti audit ini dan mutakhirkan status `DOC-R04` ke `RESOLVED-UNVERIFIED` atas dasar patch terbaru (selama berkas modular `DOC-R05` dan uji *live* `DOC-R09` masih terbuka).
3. **Prioritas 3 — Antrean Tahap 4 dan Pengujian Live (`DOC-R05`, `DOC-R06`, `DOC-R08`, `DOC-R09`):** Lanjutkan konsolidasi `DUPL.md`/`DUPL_PahaMIn_v2.0.0.docx`, keputusan `Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md` + `Class_Diagram_PahaMIn.md` + modul `docs/design/*.md`, penambahan header `**Status:**` `api-contract.md`/`comprehensive-project-audit.md`, serta eksekusi uji *live* terbuka sebelum peninjauan pengesahan akhir (`Draft -> Approved`).

---

## 16. Git Safety Report

- Audit murni bersifat *read-only* pada seluruh repositori kecuali pembuatan berkas laporan tunggal ini: `docs/audit/DOC-DPPL-INDEPENDENT-VERIFICATION-001.md`.
- `DPPL.md`, `DOCUMENTATION-AUDIT-REGISTER.md`, `SKPL.md`, `DUPL.md`, `traceability-matrix.md`, berkas modular, source code, migrasi SQL, dan konfigurasi aplikasi **tidak disentuh**.
- Tidak ada operasi `git reset`, `clean`, `stash`, `checkout`, `restore`, `commit`, `tag`, `push`, atau `fetch` yang dijalankan.
- *Working tree* tetap **tidak bersih** (mempertahankan tepat `6` berkas `M` pra-audit dengan `diff --numstat` identik, `0` *staged*, dan `13` entri `??` lama ditambah laporan ini menjadi `14` entri `??`).
