# Laporan Revisi Terkontrol SKPL PahaMIn (`DOC-SKPL-CONTROLLED-REVISION-001`)

**ID Laporan:** `AUD-SKPL-REV-001`  
**Judul:** Laporan Revisi Terkontrol Tahap 2 — Konsistensi dan Penyelarasan Bukti `SKPL.md`  
**Versi Dokumen Laporan:** `1.0.0`  
**Tanggal:** `2026-12-29`  
**Status:** `Draft` *(Laporan hasil revisi terkontrol untuk tinjauan independen)*  
**Peran Penanggung Jawab:** Senior Software Requirements Engineer, System Requirements Auditor, dan Technical Documentation Specialist  
**Dasar Penugasan:** Tindak lanjut temuan `DOC-R03` (`DOC-R03-A` s.d. `DOC-R03-F`) serta butir tata kelola terkait SKPL pada `DOC-R10` dari [DOC-INDEPENDENT-REAUDIT-001.md](DOC-INDEPENDENT-REAUDIT-001.md)  
**Dokumen Target yang Diubah:** [SKPL.md](../requirements/SKPL.md) (`2.3.0` → `2.4.0`)  
**Versi Rilis Aplikasi Acuan:** PahaMIn `v2.0.0` (`c8a3011e3b527819b2b79b4af002d799e31db103` pada tag lokal `v2.0.0`; `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` pada catatan tag `origin`; HEAD `main` audit `f1641865fc9946b404d636727b74964e85f21675`)  

---

## 1. Executive Summary

Revisi terkontrol tahap 2 ini dilaksanakan khusus terhadap dokumen induk kebutuhan [SKPL.md](../requirements/SKPL.md) untuk menyelesaikan seluruh sub-temuan **`DOC-R03`** (`DOC-R03-A` s.d. `DOC-R03-F`) dan aspek tata kelola **`DOC-R10`** pada SKPL berdasarkan bukti langsung migrasi SQL, kode sumber aplikasi, [DPPL.md](../design/DPPL.md), [traceability-matrix.md](../testing/traceability-matrix.md), [DUPL.md](../testing/DUPL.md), [ADR-13](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md), serta [RELEASE_BASELINE.md](../governance/RELEASE_BASELINE.md).

Ringkasan hasil penyelesaian:

| ID Temuan | Ringkasan Masalah Awal | Perubahan pada `SKPL.md` (`2.4.0`) | Klasifikasi |
|---|---|---|---|
| **`DOC-R03-A`** | Kontradiksi §5 (klaim DB *live* `2026-12-27`) vs §9 (klaim migrasi `202612260003` dan `hapus-akun-mandiri` masih `Pending Live Verification`) | Memisahkan 7 tingkat ketersediaan vs pembuktian secara eksplisit pada §2, §5 (`FR-TASK-19`, `FR-TASK-20`, `FR-ACAD-03`, `FR-DOC-15`, `FR-PRIV-01`, `FR-PRIV-02`), `KD-16`, dan §9 (`Acceptance Criteria` dan `Gerbang D`) | **`RESOLVED`** *(pada `SKPL.md`; eksekusi *live* dan berkas modular `v2.1.0` `DEFERRED`)* |
| **`DOC-R03-B`** | `BR-22` dan analisis #15 mengklaim `ubah_status_admin` memperbarui kolom `catatan_admin` dan `diperbarui_pada` yang tidak ada di migrasi | Menghapus klaim kolom non-eksis tersebut, menyelaraskan narasi dengan `202612250001_admin.sql` (`status` saja) serta `DPPL.md` §3.3 (`2.8`), dan mempertahankan `BR-22` sebagai `Missing` — `Proposed` | **`RESOLVED`** *(pada `SKPL.md`; `business-rules.md` `v2.1.0` `DEFERRED`)* |
| **`DOC-R03-C`** | Status `FR-TASK-13` memakai format bebas non-standar luar legenda §2/§5 | Menormalkan kolom status `FR-TASK-13` (dan §9) ke token standar `Implemented (Partial)` disertai pemisahan kode cadangan, FastAPI `404`, unit *mock*, persistensi *live* `UNVERIFIED`, dan `ADR-13` `Proposed` | **`RESOLVED`** *(pada `SKPL.md`; keputusan `ADR-13` dan uji *live* `NOT VERIFIED`)* |
| **`DOC-R03-D`** | Deskripsi `FR-SET-04` (*"label antarmuka utama"*) terlalu umum dan ambigu | Menetapkan cakupan terukur: terjemahan `id -> en` via `web/lib/i18n/translations.ts` pada tepat `8` *namespace* dan `8` berkas komponen UI inti, serta memerinci halaman/elemen statis Indonesia yang belum diterjemahkan | **`RESOLVED`** *(pada `SKPL.md`; selaras RTM `Partial / Needs Alignment`)* |
| **`DOC-R03-E`** | `FR-DOC-12` (`10` aktif), `FR-DOC-14`, dan `BAT-09` (`30` total) tampak tumpang tindih tanpa rincian validasi dan perilaku arsip vs hapus | Menjelaskan tegas kuota aktif (`10`, `diarsipkan = false`, `QUOTA_EXCEEDED`), total (`30`, aktif+arsip, `ARCHIVE_QUOTA_EXCEEDED`), efek arsip vs hapus, serta mencatat *gap* UI klien pada `ruang-paham-store.ts` | **`RESOLVED`** *(pada `SKPL.md`; perbaikan kode `ruang-paham-store.ts` `DEFERRED`)* |
| **`DOC-R03-F`** | `P4-05` (*Penyatuan Login di `/login`*) masih berada di tabel proposal masa depan meski sudah diimplementasikan | Memisahkan §8.6 menjadi `6.1 Usulan Belum Diimplementasikan` (`P4-01`–`P4-04`) dan `6.2 Direklasifikasi` (`P4-05`), mempertahankan ID/sejarah serta memisahkan status `Unit Tested` dari UAT *hosting* `Pending Live Verification` | **`RESOLVED`** |
| **`DOC-R10`** | Ambiguitas `Draft` vs `Approved`, sub-header bagian `2.1.0`/`2026-12-27`, rujukan §10 keliru ke DUPL saja, serta `api-contract.md` tanpa `Status` | Mempertahankan `Status: Draft` (`2.4.0`), membedakan persetujuan historis `2.1.0`, menyinkronkan sub-header bagian dan §10 ke RTM SSOT; item di luar `SKPL.md` (`api-contract.md`, `comprehensive-project-audit.md`) dicatat `DEFERRED` | **`PARTIALLY RESOLVED`** *(SKPL `RESOLVED`; berkas di luar cakupan `DEFERRED`)* |

**Keputusan Akhir:** **`CONDITIONAL PASS`** — Seluruh temuan dalam batas cakupan `SKPL.md` telah terselesaikan, terverifikasi silang dengan kode/migrasi/RTM, dan lolos validasi struktural (`87 FR`, `54 NFR`, `0` tautan rusak, `0` tabel rusak), dengan keterbatasan bukti pengujian *live* dan ketergantungan pembaruan dokumen di luar cakupan dinyatakan secara eksplisit.

---

## 2. Initial Repository and Git State

Pemeriksaan kondisi Git dan inventaris awal dilaksanakan sebelum penyuntingan (tanpa mengubah *branch*, membuat *commit*, membuat *tag*, melakukan `push`/`fetch`, maupun menjalankan `reset`/`clean`/`stash`/`checkout`):

| Atribut Git | Kondisi Awal (Sebelum Revisi) | Kondisi Akhir (Setelah Revisi) |
|---|---|---|
| **Branch aktif** | `main` (tracking `origin/main`) | `main` (tracking `origin/main`) |
| **`HEAD` commit** | `f1641865fc9946b404d636727b74964e85f21675` | `f1641865fc9946b404d636727b74964e85f21675` *(tidak berubah)* |
| **Staged files** | `0` berkas | `0` berkas |
| **Modified tracked files (`M`)** | `6` berkas: `docs/design/DPPL.md`, `docs/governance/RELEASE_BASELINE.md`, `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `docs/requirements/SKPL.md`, `docs/testing/DUPL.md`, `docs/testing/traceability-matrix.md` | Tetap **`6` berkas** yang sama; hanya `docs/requirements/SKPL.md` yang disentuh pada tahap ini (`819` → `822` baris dari `v2.3.0` ke `v2.4.0`; total *diff* working tree terhadap `HEAD` `f164186`: `+759/-11` baris) |
| **Untracked entries (`??`)** | `9` entri: `docs/INVENTARIS-DOKUMENTASI.md`, `docs/audit/DOC-CONSISTENCY-AUDIT-001.md`, `docs/audit/DOC-CONSISTENCY-REVISION-001.md`, `docs/audit/DOC-INDEPENDENT-REAUDIT-001.md`, `docs/audit/DOC-RTM-DUPL-CONTROLLED-REVISION-001.md`, `docs/audit/audit-findings-review.md`, `docs/audit/comprehensive-project-audit.md`, `docs/testing/DUPL_PahaMIn_v2.0.0.docx`, `docs/user-manual/` | `9` entri lama tetap utuh + `1` laporan baru sesuai batas penugasan: `docs/audit/DOC-SKPL-CONTROLLED-REVISION-001.md` |

Seluruh perubahan pengguna sebelumnya maupun berkas *untracked* dipertahankan utuh. *Working tree* masih memuat perubahan pengguna yang memang harus dijaga.

---

## 3. Findings Before Revision

Sebelum perubahan dilakukan pada `SKPL.md` (`v2.3.0`, terakhir diperbarui `2026-12-28`, `819` baris), pemeriksaan langsung terhadap dokumen serta berkas bukti menemukan kondisi berikut:

1. **`DOC-R03-A` (Kontradiksi Internal §5 vs §9 dan Pencampuran Status Verifikasi):**
   - Baris §5 `SKPL.md` untuk `FR-TASK-19`, `FR-TASK-20`, `FR-ACAD-03`, `FR-DOC-15`, dan `FR-PRIV-01` menyatakan `"Skema Basis Data Live; UAT UI Pending Live Verification"`, dan `FR-PRIV-02` menyatakan `"Live Verified 2026-12-27 + Unit Tested"`.
   - Sebaliknya, tabel §9 *Kriteria Penerimaan* (warisan `2026-12-27`) masih menulis *"eksekusi migrasi `202612260003_p2_features.sql` serta trigger SQL `cegah_siklus_tugas` di Supabase live berstatus `Pending Live Verification`"*, *"verifikasi CRUD live tabel `agenda_akademik` ... `Pending Live Verification`"*, *"eksekusi live Edge Function `hapus-akun-mandiri` ... `Pending Live Verification`"*, dan sub-header internal `REQ-*-001` masih tertulis `Versi Dokumen: 2.1.0` bertanggal `2026-12-27`.
2. **`DOC-R03-B` (Klaim Kolom Non-Eksis `catatan_admin` dan `diperbarui_pada`):**
   - Baris `BR-22` dan analisis *edge-case* #15 menyebut `ubah_status_admin` memperbarui kolom `catatan_admin` dan `diperbarui_pada` pada `umpan_balik`.
   - Pemeriksaan `backend/supabase/migrations/202612250001_admin.sql` dan `DPPL.md` §3.3 (`2.8`) membuktikan kolom tersebut **tidak ada** dalam skema `public.umpan_balik`.
3. **`DOC-R03-C` (Status Non-Standar `FR-TASK-13`):**
   - Baris `FR-TASK-13` memakai status `"Implemented (kode tersedia; fallback live UNVERIFIED; API leg FastAPI 404)"` yang tidak mengikuti token enum legenda §2/§5 (`Implemented (Partial)`).
4. **`DOC-R03-D` (Kejelasan Ruang Lingkup `FR-SET-04`):**
   - Deskripsi *"menerjemahkan label antarmuka utama"* belum merinci *namespace* kamus yang aktif vs komponen/halaman statis yang masih berbahasa Indonesia.
5. **`DOC-R03-E` (Kuota Dokumen `10` vs `30`):**
   - `FR-DOC-12` hanya menonjolkan `10` dokumen aktif, sementara `BAT-09` dan `FR-DOC-14` menyebut batas total `30` dokumen tanpa menjelaskan perbedaan mekanisme `QUOTA_EXCEEDED` vs `ARCHIVE_QUOTA_EXCEEDED`, perilaku arsip vs hapus, serta *gap* pemetaan `P0001` di klien.
6. **`DOC-R03-F` (Salah Klasifikasi `P4-05`):**
   - `P4-05` masih tercetak di dalam tabel proposal masa depan (§8.6) bersama `P4-01`–`P4-04` meski sudah diterapkan dan memiliki porsi uji unit pada tag lokal `v2.0.0` (`c8a3011`).
7. **`DOC-R10` (Metadata Tata Kelola dan Rujukan Lintas Dokumen):**
   - `SKPL.md` `2.3.0` berstatus `Draft`, sedangkan sub-header §4–§9 dan tabel §1.1 masih mencantumkan `2.1.0`/`2026-12-27`, serta §10 masih menunjuk `"dokumen DUPL konsolidasi"` alih-alih menempatkan `traceability-matrix.md` sebagai SSOT RTM. Sementara itu, `docs/design/api-contract.md` (`v2.1.0`) dan `docs/audit/comprehensive-project-audit.md` (`v1.0.0`) tidak memiliki baris `**Status:**` eksplisit.

---

## 4. `DOC-R03-A` Resolution

**Status Resolusi:** **`RESOLVED`** *(pada `SKPL.md`; eksekusi uji *live* tetap `NOT VERIFIED` / `Pending Live Verification` dan pembaruan berkas modular `docs/requirements/*.md` `v2.1.0` `DEFERRED`)*

### Bukti Aktual yang Diverifikasi
1. `backend/supabase/migrations/202612260003_p2_features.sql` tersedia di repositori (mendefinisikan kolom `prasyarat_tugas_id`, `estimasi_menit`, `aturan_ulang`, *trigger* `cegah_siklus_tugas`, tabel `agenda_akademik`, tabel `riwayat_aktivitas`, kolom `versi`/`versi_dokumen`, serta *policy* Storage `pdf_update`).
2. `backend/supabase/functions/hapus-akun-mandiri/index.ts` tersedia untuk pengosongan *bucket* `dokumen-pdf` dan `auth.admin.deleteUser`.
3. Laporan historis `2026-12-27` (sebagaimana dicatat pada `traceability-matrix.md` dan `DUPL.md`) mencatat pemeriksaan katalog *live* untuk `11` migrasi (`14` tabel `rls=true`) serta eksekusi `hapus-akun-mandiri` dengan hasil `0/0/0/0` sisa, tetapi tetap mencatat **belum adanya eksekusi *live*** untuk: UAT antarmuka P2 (`FR-TASK-19/20`, `FR-ACAD-03` via `TC-LIVE-10`, `FR-DOC-15` via `TC-LIVE-06`), uji isolasi dua akun pada 14 tabel (`TC-LIVE-01`), uji tunggu 10 menit `pg_cron` (`TC-LIVE-09`), serta catatan *stopwatch* `hapus-akun-mandiri <= 10s` (`NFR-PRV-05`).

### Perubahan yang Dilakukan pada `SKPL.md`
- **§2 butir 3 (Legenda Status):** Menambahkan definisi eksplisit pemisahan **7 kondisi**: (1) migrasi SQL tersedia; (2) migrasi diterapkan; (3) struktur skema/katalog diperiksa; (4) kode sumber tersedia; (5) fitur teruji unit/*mock*; (6) fitur teruji pada lingkungan *live* (interaksi UI/runtime/2-akun); dan (7) *acceptance criteria* terpenuhi penuh *end-to-end*.
- **§4 (`KD-16`) dan §5 (`FR-TASK-19`, `FR-TASK-20`, `FR-ACAD-03`, `FR-DOC-15`, `FR-PRIV-01`, `FR-PRIV-02`, serta `FR-ACAD-04`, `FR-AI-02`, `FR-PROD-02`):** Menyelaraskan status ke `Implemented (P2)` / `Implemented (v1.3.0 P0)` dengan pembedaan jujur antara ketersediaan kode+migrasi, catatan pemeriksaan struktur skema `2026-12-27`, kelulusan uji unit lokal, dan status `Pending Live Verification` untuk UAT antarmuka, transaksi *live*, serta *stopwatch* `≤ 10s`.
- **§9 (*Kriteria Penerimaan* baris 3, 4, 5, 7 + *Gerbang D*):** Memperbarui kalimat warisan `2026-12-27` agar sinkron sempurna dengan §5 (`migrasi 202612260003 dan kode tersedia; laporan historis mencatat struktur skema/trigger pada katalog live; eksekusi transaksi UI/UAT live dan uji 2-akun 14 tabel tetap Pending Live Verification / NOT RUN`, dan pada `hapus-akun-mandiri`, `0/0/0/0` sisa tercatat historis sementara *stopwatch* `≤ 10s` tetap `Pending Live Verification`).

---

## 5. `DOC-R03-B` Resolution

**Status Resolusi:** **`RESOLVED`** *(pada `SKPL.md`; penyelarasan berkas modular `docs/requirements/business-rules.md` `DEFERRED`)*

### Bukti Aktual yang Diverifikasi
- `backend/supabase/migrations/202612250001_admin.sql` (baris 9–11 dan 78–87) membuktikan bahwa tabel `public.umpan_balik` hanya mendapat tambahan kolom `status varchar(10) not null default 'baru' check (status in ('baru', 'diproses', 'selesai'))` dan fungsi `public.ubah_status_admin(p_id uuid, p_status text)` **hanya menjalankan**:
  `update public.umpan_balik set status = p_status where umpan_balik_id = p_id;`
- `DPPL.md` §3.3 subbagian `2.8` (baris 339) secara eksplisit menegaskan: *"kolom `catatan_admin` tidak ada di migrasi `202612250001_admin.sql`; `ubah_status_admin` hanya memperbarui kolom `status`"*.
- `web/app/admin/actions.ts` (`updateFeedbackStatus`) hanya mengirim `{ p_id, p_status }` ke RPC `ubah_status_admin`.

### Perubahan yang Dilakukan pada `SKPL.md`
- **`BR-22` (§8.2.4):** Mengubah narasi kondisi aktual agar menyatakan faktual bahwa `umpan_balik` hanya memiliki `status` (`baru`, `diproses`, `selesai`) tanpa kolom `catatan_admin` maupun `diperbarui_pada`, `ubah_status_admin(p_id, p_status)` hanya memperbarui `status`, dan tidak ada tabel `audit_admin` ataupun pencatatan keputusan admin (*missing requirement*). ID `BR-22` dan status `Missing` — `Proposed` dipertahankan utuh.
- **Analisis #15 (§8.3):** Mengoreksi penjelasan agar akurat sesuai `202612250001_admin.sql` dan selaras `DPPL.md` §3.3 (`2.8`), tanpa mengarang nama kolom baru pada skema saat ini.
- **§9 baris *Panel Administrasi*:** Mempertegas dalam kriteria penerimaan bahwa `ubah_status_admin` hanya memperbarui kolom `status`.

---

## 6. `DOC-R03-C` Resolution

**Status Resolusi:** **`RESOLVED`** *(pada `SKPL.md`; keputusan arsitektur `ADR-13` dan eksekusi *live* fallback tetap `NOT VERIFIED` / `DEFERRED`)*

### Bukti Aktual yang Diverifikasi
- Legenda `SKPL.md` §2 butir 3 dan §5 menetapkan label resmi `Implemented (Partial)`.
- `api/routers/tasks.py` hanya mendefinisikan `/tasks/parse` dan `/tasks/recommend`; **tidak ada** endpoint `/tasks/confirm`.
- `web/app/api/tasks/confirm/route.ts` meneruskan permintaan ke `FASTAPI_URL/tasks/confirm` yang mengembalikan `404`.
- `web/lib/tasks/confirm-tasks.ts` (baris 132–138) menyediakan fallback `{ kind: "fallback_local" }` pada HTTP `404`/`501`/`503`, dan `web/lib/stores/task-draft-store.ts` menindaklanjutinya melalui `useMatrixStore.addTask()`.
- `docs/decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md` berstatus `Proposed`.
- `traceability-matrix.md` (`v2.3.0`) mencatat `FR-TASK-13` sebagai `Partial / Needs Alignment` dengan status fallback *live* dan pemenuhan *acceptance criteria* penuh `UNVERIFIED`.

### Perubahan yang Dilakukan pada `SKPL.md`
- Mengubah kolom status `FR-TASK-13` pada §5 menjadi **`Implemented (Partial)`** sesuai legenda resmi SKPL (didukung catatan ringkas yang memisahkan status tiap komponen) serta menyelaraskan baris `Matriks Tugas Inti` pada §9.
- Memisahkan secara eksplisit dalam perilaku sistem dan *acceptance criteria*: (1) kode cadangan klien dan rute *proxy* Next.js tersedia; (2) endpoint FastAPI `POST /tasks/confirm` tidak tersedia (`404`); (3) jalur cadangan teruji secara *mock*/unit (`composer-task-mode.test.ts`); (4) persistensi nyata cadangan hingga Supabase *live* serta pemenuhan *acceptance criteria* penuh tetap **`UNVERIFIED`**; dan (5) `ADR-13` masih berstatus **`Proposed`**.

---

## 7. `DOC-R03-D` Resolution

**Status Resolusi:** **`RESOLVED`** *(pada `SKPL.md`; peluasan cakupan kode i18n dan penyelarasan redaksional opsional pada berkas lain `DEFERRED`)*

### Bukti Aktual yang Diverifikasi
Pemeriksaan `web/lib/i18n/translations.ts` dan pemindaian seluruh folder `web/app`, `web/components`, serta `web/lib` membuktikan:
- Kamus `TRANSLATIONS: Record<"id" | "en", TranslationDict>` hanya mendefinisikan **8** *namespace*: `nav`, `header`, `common`, `matrix`, `calendar`, `productivity`, `history`, dan `settings`.
- Penggunaannya terkonfirmasi hanya pada tepat **8** berkas komponen UI:
  1. `web/components/layout/sidebar-nav.tsx` (`nav`)
  2. `web/components/layout/app-header.tsx` (`header`)
  3. `web/components/matrix/matrix-toolbar.tsx` (`matrix`, `common`)
  4. `web/components/calendar/calendar-view.tsx` (`calendar`)
  5. `web/components/productivity/productivity-view.tsx` (`productivity`)
  6. `web/components/productivity/weekly-workload-card.tsx` (`productivity`)
  7. `web/components/history/activity-export-view.tsx` (`history`)
  8. `web/components/settings/settings-view.tsx` (`settings`)
- Halaman/rute lain pada `web/app/**/page.tsx` (`/ruang-paham`, `/mata-kuliah`, `/profile`, `/bantuan`, `/admin`, `/maintenance`, `/pengaturan/chat`, beranda `/`, serta `/login`, `/register`, `/forgot-password`, `/reset-password`), konstanta `MONTH_NAMES` dan `WEEKDAYS` dalam `calendar-view.tsx`, pesan *toast* Zustand, validasi Zod, serta pesan API/SQL tetap berbahasa Indonesia.

### Perubahan yang Dilakukan pada `SKPL.md`
- Merumuskan deskripsi dan *acceptance criteria* terukur untuk `FR-SET-04` (serta menyelaraskan `KD-18` dan §9 baris `Profil, Produktivitas...`) yang merinci `8` *namespace*, `8` berkas komponen UI terkait, pasangan bahasa `id` → `en`, dan batas eksplisit halaman/label yang belum tercakup, sambil mempertahankan ID `FR-SET-04` dan kesesuaian dengan status `Partial / Needs Alignment` pada RTM.

---

## 8. `DOC-R03-E` Resolution

**Status Resolusi:** **`RESOLVED`** *(pada `SKPL.md`; perbaikan keselarasan pesan toast di `ruang-paham-store.ts` `DEFERRED`)*

### Bukti Aktual yang Diverifikasi
Pemeriksaan `backend/supabase/migrations/202612260002_p1_features.sql` (baris 179–211), `web/lib/ai/client.ts` (baris 88–90), dan `web/lib/stores/ruang-paham-store.ts` (baris 987–997 dan 1211–1220) menunjukkan:
- **Kuota dokumen aktif (`10`):** Dihitung dari baris `public.dokumen` milik pengguna dengan `diarsipkan = false`; ditegakkan pada `BEFORE INSERT` oleh `periksa_kuota_dokumen()` dan saat pemulihan arsip (`BEFORE UPDATE OF diarsipkan`) oleh `periksa_arsip_dokumen()` (`dokumen_arsip_guard`) dengan exception SQLSTATE `P0001` `'QUOTA_EXCEEDED'`.
- **Kuota total dokumen (`30`):** Dihitung dari seluruh baris `public.dokumen` milik pengguna (`diarsipkan = false` maupun `diarsipkan = true`); ditegakkan pada `BEFORE INSERT` oleh `periksa_kuota_dokumen()` dengan exception SQLSTATE `P0001` `'ARCHIVE_QUOTA_EXCEEDED'`.
- **Arsip vs hapus:** Pengarsipan dokumen `READY` (`diarsipkan = true`) mengeluarkan dokumen dari hitungan `10` aktif sambil tetap dihitung dalam batas gabungan `30` total; mengarsipkan dokumen non-`READY` memicu `'ARCHIVE_REQUIRES_READY'`. Penghapusan permanen mengurangi kedua hitungan (`10` dan `30`).
- **Gap validasi frontend aktual:** Meskipun `mapDocumentErrorCode()` pada `web/lib/ai/client.ts` menyediakan pesan untuk `ARCHIVE_QUOTA_EXCEEDED` dan `ARCHIVE_REQUIRES_READY`, `ruang-paham-store.ts` menangkap `insertError.code === "P0001"` terlebih dahulu sehingga kegagalan batas `30` total saat unggah tetap menampilkan toast `"Batas maksimal 10 dokumen per akun telah tercapai."`, dan kegagalan `ARCHIVE_REQUIRES_READY` saat ubah arsip menyatu ke pesan penuh `10` dokumen aktif.

### Perubahan yang Dilakukan pada `SKPL.md`
- Menyelaraskan `BAT-09`, `FR-DOC-12`, `FR-DOC-14`, dan §9 baris `Dokumen dan Versioning` sehingga batas `10` aktif vs `30` gabungan total, efek pengarsipan vs penghapusan, nama *trigger*/kode SQL, serta kesenjangan pemetaan error UI `ruang-paham-store.ts` terdokumentasi tanpa tampak bertentangan. Angka `10` dan `30` dipertahankan sesuai migrasi aktual.

---

## 9. `DOC-R03-F` Resolution

**Status Resolusi:** **`RESOLVED`**

### Bukti Aktual yang Diverifikasi
Penyatuan login di `/login` → `/admin` beserta pencabutan pemicu logo `5x` telah tersedia pada kode sumber (`establishAdminSessionFromLogin` di `web/app/admin/actions.ts`, `web/components/auth/login-form.tsx`, `web/app/auth/callback/route.ts`, `web/proxy.ts`, `web/components/layout/sidebar-brand.tsx`), tercakup pada unit test (`actions.test.ts`, `admin.test.ts`, `proxy.test.ts`, `app-sidebar.test.tsx`), sementara UAT UI pada lingkungan *hosting* dengan `PAHAMIN_ADMIN_EMAIL` (`TC-LIVE-05`) tercatat `Pending Live Verification` pada `RELEASE_BASELINE.md` dan `traceability-matrix.md`.

### Perubahan yang Dilakukan pada `SKPL.md`
- Memecah §8.6 *Proposal Peningkatan Kemampuan Bisnis* menjadi subbagian **`6.1 Usulan Peningkatan Kemampuan Bisnis yang Belum Diimplementasikan`** (`P4-01` s.d. `P4-04`) dan **`6.2 Butir Proposal P4 yang Telah Diimplementasikan`** (`P4-05`).
- Mempertahankan ID `P4-05`, tujuan bisnis asalnya, daftar implementasi terverifikasi, serta status pengujian jujur (`Unit Tested`, panel `/admin` dasar `Live Verified v1.2.0`, UAT *hosting* `/login -> /admin` tetap `Pending Live Verification` — menghilangkan kalimat ambiguous *"Lokal Live Teruji"* tanpa bukti log terpisah).

---

## 10. `DOC-R10` Governance Resolution

**Status Resolusi:** **`PARTIALLY RESOLVED`** *(seluruh aspek pada `SKPL.md` berstatus **`RESOLVED`**; berkas di luar batas cakupan berstatus **`DEFERRED`**)*

### Penjelasan Kondisi Tata Kelola dan Perubahan `SKPL.md`
1. **Versi Dokumen vs Versi Aplikasi (`GOV-VER-001`):** Sesuai `GOV-VER-001` §2, perubahan substantif berupa penyelarasan §5/§9, pemodelan ulang kuota, klarifikasi ruang lingkup terukur `FR-SET-04`, koreksi skema `BR-22`, dan reklasifikasi `P4-05` menghasilkan inkremen *minor* dokumen SKPL dari `2.3.0` menjadi **`2.4.0`** bertanggal **`2026-12-29`**. Versi rilis aplikasi **tetap `v2.0.0`** dan tidak disamakan dengan versi dokumen.
2. **`Draft` vs `Approved`:** Status dokumen `SKPL.md` **tetap `Draft`**, dengan keterangan eksplisit bahwa persetujuan historis `SKPL v2.1.0` untuk rilis `v2.0.0` (yang tercatat di `RELEASE_BASELINE.md` pada `37d39cf`) tidak otomatis diperluas ke revisi konsolidasi pasca-baseline (`2.2.0`–`2.4.0`) tanpa peninjauan bersama dan tanda tangan penyetuju nyata.
3. **Sub-Header Konsolidasi dan Referensi §10:** Seluruh sub-header internal bagian yang sebelumnya tertinggal di `2.1.0` / `2026-12-27` (`REQ-SCP-001`, `REQ-FR-001`, `REQ-NFR-001`, `REQ-UC-001`, `REQ-BR-001`, `REQ-AC-001`) serta §1.1 diselaraskan sebagai bagian terkonsolidasi `SKPL.md v2.4.0` (`2026-12-29`) sambil menandai berkas modular terpisah di `docs/requirements/` (`v2.1.0`) sebagai rujukan tertinggal (*deferred*). Kalimat penutup §10 diperbaiki agar merujuk [traceability-matrix.md](../testing/traceability-matrix.md) sebagai SSOT RTM dan [DUPL.md](../testing/DUPL.md) §5 sebagai *snapshot* pengujian.
4. **Temuan `DEFERRED` pada Berkas Referensi di Luar Cakupan:**
   - [docs/design/api-contract.md](../design/api-contract.md) (`v2.1.0`, baris 1–10) belum memiliki baris `**Status:**` eksplisit sesuai standar `GOV-VER-001`.
   - [docs/audit/comprehensive-project-audit.md](comprehensive-project-audit.md) (`v1.0.0`, baris 1–12) juga belum memiliki baris `**Status:**` eksplisit.
   - Keduanya dicatat sebagai tindak lanjut terpisah dan tidak dimodifikasi pada revisi terkontrol ini.

---

## 11. Cross-Document Consistency

Pemeriksaan konsistensi setelah revisi dilakukan terhadap `DPPL.md` (`v2.3.0`), `traceability-matrix.md` (`v2.3.0`), `DUPL.md` (`v2.5.0`), `ADR-13` (`Proposed`), dan `RELEASE_BASELINE.md` (`v1.1.0`):

| Aspek Lintas Dokumen | Status Konsistensi terhadap `SKPL.md v2.4.0` | Catatan Verifikasi |
|---|---|---|
| **Himpunan `87 FR` dan `54 NFR`** | **Identik (`141/141`)** | `0` selisih ID antara `SKPL.md`, `traceability-matrix.md`, dan *snapshot* `DUPL.md` §5. |
| **Status dan Pembedaan Bukti `P2` (`FR-TASK-19, 20`, `FR-ACAD-03`, `FR-DOC-15`, `FR-PRIV-01, 02`)** | **Selaras** | `SKPL.md` (§5 dan §9), `traceability-matrix.md` (`2.3.0`), dan `DUPL.md` (`2.5.0`) sama-sama memisahkan migrasi/katalog skema historis `2026-12-27` dari UAT UI `Pending Live Verification` dan uji 2-akun 14 tabel (`TC-LIVE-01` `NOT RUN`). |
| **`FR-TASK-13` (`/tasks/confirm`)** | **Selaras** | `SKPL.md` (`Implemented (Partial)`), `traceability-matrix.md` (`Partial / Needs Alignment`), `DPPL.md`, dan `ADR-13` (`Proposed`) sama-sama mencatat fallback kode ada, FastAPI `/tasks/confirm` `404`, serta persistensi *live* `UNVERIFIED`. |
| **Skema `public.umpan_balik` (`BR-22` dan `ubah_status_admin`)** | **Selaras** | `SKPL.md` §8 (`BR-22` + #15) kini sejalan dengan `DPPL.md` §3.3 (`2.8`), baris `umpan_balik_admin`/`ubah_status_admin` §3.3 (`529–530`), dan `202612250001_admin.sql`. |
| **Cakupan `FR-SET-04`** | **Selaras** | Baik `SKPL.md` maupun `traceability-matrix.md` `v2.3.0` (baris `FR-SET-04`) menyebutkan **8 berkas UI** yang sama (`sidebar-nav`, `app-header`, `matrix-toolbar`, `calendar-view`, `productivity-view`, `weekly-workload-card`, `activity-export-view`, `settings-view`). |
| **Baseline Git dan SSOT RTM** | **Selaras** | Tag lokal `v2.0.0` (`c8a3011`), tag catatan `origin` (`37d39cf`), HEAD `main` audit (`f164186`), status `Draft` revisi terkini, dan posisi `traceability-matrix.md` sebagai SSOT selaras antar seluruh dokumen induk mutakhir. |
| **Perbedaan Teridentifikasi di Dokumen Referensi (Di Luar Cakupan)** | **`DEFERRED`** | (1) `DPPL.md` §5 masih memiliki temuan terbuka `DOC-R04` (`Logo 5x`, `13` tabel vs `14`, hitungan trigger/RPC); (2) `docs/requirements/*.md` (`6` berkas modular) masih di `v2.1.0`; (3) `DUPL.md` baris `12` masih memuat path lokal dan `DUPL_PahaMIn_v2.0.0.docx` masih terbuka (`DOC-R06`, `DOC-R08`); (4) beberapa ringkasan `FR-ACAD-04`, `FR-PROD-02`, `FR-PRIV-01` di `SKPL.md` menggunakan frasa `TC-LIVE-10` — selaras dengan RTM `v2.3.0`, sementara berkas `test-case.md` (`v2.1.0`) belum diperbarui (`DEFERRED`). |

---

## 12. Automated Validation Results

Validasi otomatis *read-only* dijalankan setelah suntingan terakhir pada [SKPL.md](../requirements/SKPL.md) menggunakan skrip pemeriksaan Python di direktori *scratch* artefak (tanpa mengubah file repositori dan tanpa menjalankan ulang *test suite* aplikasi):

| Kategori Validasi | Pemeriksaan yang Dijalankan | Hasil Terukur | Status |
|---|---|---|---|
| **A. Struktur** | Integritas heading markdown (`75` heading dari `#` s.d. `#####`), validitas jumlah kolom seluruh tabel markdown, validitas seluruh tautan relatif | `0` tabel rusak (*malformed*); `0` tautan relatif rusak | **PASS** |
| **B. Kelengkapan** | Jumlah ID unik `FR-*`, `NFR-*`, `BAT-01..09`, `ASM-01..05`, `BR-01..25`, `DT-01..06`, `STT-01..04`, `UC-01..22`, analisis #1..#15, `P4-01..05`, serta penyebutan eksplisit `KD-*` dan `DD-*` | `87 FR` unik (`100%`), `54 NFR` unik (`100%`), `9 BAT`, `5 ASM`, `25 BR` unik, `6 DT`, `4 STT`, `22 UC` (`UC-01..UC-22`), analisis `[1..15]`, `5 P4` (`P4-01..05`), `KD-01..18` dan `DD-01..12` tetap utuh | **PASS** |
| **C. Konsistensi Internal dan Editorial** | Sinkronisasi §5 vs §9, penghapusan klaim kolom `catatan_admin` pada skema, normalisasi `FR-TASK-13`, `P4-05` di luar §8.6.1, aturan `GOV-EDT-001` (`dan` naratif dan bebas path lokal) | `0` status `Implemented (v2.0.0...)` tidak seragam tersisa; `P4-05 in 6.1 unimplemented?: False`; `0` path lokal; `0` ` & ` naratif (`1` kemunculan tersisa hanyalah literal tombol UI `"Ekstrak Tugas & Jadwal"` di `UC-18`); penyebutan `catatan_admin` hanya untuk mencatat ketiadaannya | **PASS** |
| **D. Traceability** | Paritas himpunan ID `SKPL.md` vs `traceability-matrix.md` (`v2.3.0`) dan `0` pengangkatan status tanpa bukti baru | `SKPL - RTM = ∅`, `RTM - SKPL = ∅` (`141/141` cocok); `0` klaim *live verification* baru tanpa bukti | **PASS** |
| **E. Git dan Ruang Lingkup** | Pemeriksaan `git status --short` dan `git diff --numstat` sebelum dan sesudah revisi | Tetap `6` file *tracked* `M` (hanya `SKPL.md` yang disentuh); `9` entri *untracked* lama terjaga + `1` laporan baru | **PASS** |

---

## 13. Remaining Issues and Evidence Gaps

1. **`DEFERRED` — Berkas Modular Kebutuhan (`docs/requirements/*.md`, `v2.1.0`):** Berkas turunan (`system-scope.md`, `functional-requirements.md`, `non-functional-requirements.md`, `use-case-specification.md`, `business-rules.md`, `acceptance-criteria.md`) masih berada pada `v2.1.0` (`2026-12-27`), sehingga belum mencerminkan pemutakhiran `SKPL.md v2.4.0`.
2. **`DEFERRED` — Metadata `Status` pada `api-contract.md` dan `comprehensive-project-audit.md` (`DOC-R10`):** Kedua dokumen tersebut belum mencantumkan baris `**Status:**` sesuai `GOV-VER-001`.
3. **`DEFERRED` — Celah Implementasi Klien Kuota Dokumen (`web/lib/stores/ruang-paham-store.ts`):** Penangkap error PostgreSQL `P0001` masih menyamakan semua pesan error insert/arsip menjadi batas `10` dokumen tanpa membedakan `'ARCHIVE_QUOTA_EXCEEDED'` (`30` total) dan `'ARCHIVE_REQUIRES_READY'`.
4. **`NOT VERIFIED` — Eksekusi Pengujian *Live* dan UAT Terbuka (`DOC-R09`):** Uji isolasi dua akun pada `14` tabel (`TC-LIVE-01`), persistensi *live* cadangan `FR-TASK-13` serta penetapan `ADR-13` (`Proposed`), UAT antarmuka P1/P2 (`TC-LIVE-10` dan `TC-LIVE-06` versi PDF), *stopwatch* `hapus-akun-mandiri <= 10s` (`NFR-PRV-05`), UAT *hosting* `/login -> /admin` dan `/maintenance` (`TC-LIVE-05`), `pg_cron` 10 menit (`TC-LIVE-09`), Google OAuth (`TC-LIVE-07`), *audit* CVE `npm/pip-audit` (`NFR-SEC-15`), serta `axe-core` (`NFR-UX-06`) tetap terbuka.
5. **`DEFERRED` — Temuan Lain di Luar Cakupan (`DOC-R04`, `DOC-R05`, `DOC-R06`, `DOC-R07`, `DOC-R08`, `DOC-R10` Pengesahan Bersama):** Perbaikan internal `DPPL.md`, `DUPL_PahaMIn_v2.0.0.docx`, `MANUAL-PENGGUNA.md`, `DUPL.md` baris `12`, dan rapat pengesahan formal menuju status `Approved` tetap berada di luar lingkup revisi `SKPL.md` ini.

---

## 14. Files Changed

| Berkas | Operasi | Ringkasan Perubahan |
|---|---|---|
| [docs/requirements/SKPL.md](../requirements/SKPL.md) | Dimodifikasi (`2.3.0` → `2.4.0`) | Pembaruan *header*, riwayat revisi, §1.1, §2, sub-header bagian konsolidasi `REQ-*-001`, `BAT-09`, `KD-16`, `KD-18`, baris `FR-TASK-13,19,20`, `FR-ACAD-03,04`, `FR-DOC-12,14,15`, `FR-AI-02`, `FR-PROD-02`, `FR-SET-04`, `FR-PRIV-01,02`, `BR-22`, analisis #15, §8.6 (`P4-05`), §9 (`Acceptance Criteria` + `Gerbang D`), dan §10 |
| [docs/audit/DOC-SKPL-CONTROLLED-REVISION-001.md](DOC-SKPL-CONTROLLED-REVISION-001.md) | Dibuat baru (`1.0.0`) | Laporan resmi hasil revisi terkontrol tahap 2 pada `SKPL.md` |

---

## 15. Files Preserved

Seluruh berkas berikut dipastikan **tidak diubah**, **tidak ditimpa**, dan **tetap dipertahankan** selama proses revisi terkontrol:
- Berkas *tracked* yang sebelumnya sudah dimodifikasi pengguna: `docs/design/DPPL.md`, `docs/governance/RELEASE_BASELINE.md`, `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `docs/testing/DUPL.md`, dan `docs/testing/traceability-matrix.md`.
- Seluruh `9` entri *untracked* pra-revisi: `docs/INVENTARIS-DOKUMENTASI.md`, `docs/audit/DOC-CONSISTENCY-AUDIT-001.md`, `docs/audit/DOC-CONSISTENCY-REVISION-001.md`, `docs/audit/DOC-INDEPENDENT-REAUDIT-001.md`, `docs/audit/DOC-RTM-DUPL-CONTROLLED-REVISION-001.md`, `docs/audit/audit-findings-review.md`, `docs/audit/comprehensive-project-audit.md`, `docs/testing/DUPL_PahaMIn_v2.0.0.docx`, dan `docs/user-manual/`.
- Seluruh berkas di luar batas revisi (`docs/requirements/*.md` modular lainnya, `docs/design/*.md`, `docs/testing/test-case.md`, `docs/testing/test-plan.md`, `docs/decisions/**`, `web/**`, `api/**`, `backend/**`, dan konfigurasi aplikasi).

---

## 16. Final Verdict

**Verdict:** **`CONDITIONAL PASS`**

**Dasar Keputusan:**
1. Seluruh `6` sub-temuan `DOC-R03` (`DOC-R03-A` s.d. `DOC-R03-F`) serta bagian tata kelola `SKPL.md` pada `DOC-R10` telah diselesaikan secara substantif, jujur, dan terverifikasi terhadap kode sumber aktual, migrasi SQL, `DPPL.md`, `ADR-13`, `RELEASE_BASELINE.md`, dan `traceability-matrix.md` `v2.3.0`.
2. Seluruh pemeriksaan validasi otomatis (keutuhan `87 FR` dan `54 NFR`, `25 BR`, `22 UC`, `9 BAT`, `5 ASM`, `6 DT`, `4 STT`, `15` analisis, `5 P4`, `0` tautan/tabel rusak, dan kepatuhan batas Git) lulus penuh.
3. Penetapan **`CONDITIONAL PASS`** diberikan karena keabsahan akhir sebelum pengesahan `Approved` akademik masih bergantung pada tindak lanjut terbuka di luar cakupan tahap ini: sinkronisasi atau pengarsipan berkas modular `docs/requirements/*.md` (`v2.1.0`), penambahan metadata `Status` pada `api-contract.md` dan `comprehensive-project-audit.md`, pelaksanaan uji *live* terbuka (`TC-LIVE-01, 05, 06, 07, 08, 09, 10`) serta keputusan resmi `ADR-13`.
