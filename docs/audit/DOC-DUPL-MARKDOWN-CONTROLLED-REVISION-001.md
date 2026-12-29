# Laporan Revisi Terkendali Tahap 4A — DUPL Markdown Only

**ID Laporan:** `DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001`  
**Tanggal:** `2026-12-29`  
**Peran Pelaksana:** Senior QA Engineer, Software Test Documentation Auditor, dan Technical Documentation Specialist  
**Objek Utama Revisi:** [`docs/testing/DUPL.md`](../testing/DUPL.md) (`2.6.0` -> `2.6.1`, `Status: Draft`)  
**Berkas Kendali Diperbarui:** [`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`1.3.3` -> `1.3.4`)  
**Versi Aplikasi:** PahaMIn `v2.0.0` *(tetap terpisah dari versi dokumen sesuai `GOV-VER-001`)*  
**Verdict Revisi:** **`CORRECTED — PENDING INDEPENDENT RE-VERIFICATION`**

---

## 1. Executive Summary

Revisi terkontrol **Tahap 4A** dilakukan secara terbatas pada dokumen induk [`docs/testing/DUPL.md`](../testing/DUPL.md) (`2.6.0` -> `2.6.1`, `Draft`) beserta pembaruan terukur pada [`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`1.3.3` -> `1.3.4`) tanpa menyentuh [`DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) (dijadwalkan ke Tahap 4B), [`SKPL.md`](../requirements/SKPL.md), [`DPPL.md`](../design/DPPL.md), [`traceability-matrix.md`](../testing/traceability-matrix.md), dokumen modular, kode sumber, migrasi SQL, maupun *test files*.

Ringkasan capaian utama Tahap 4A:
1. Menghapus path absolut komputer pengembang dari §0 serta memindahkan catatan revisi `v2.3.0` ke subbagian arsip `§6.1` dan menghapus duplikasi paragraf berulang (`DOC-R08` -> `RESOLVED-UNVERIFIED`).
2. Memisahkan secara tegas `209/209` (`2026-12-27`, `45` berkas historis), `212` definisi uji statis pada *working tree* terkini (`+3` kasus baru pada suntingan paralel pengguna yang belum dijalankan = `NOT RUN`), serta klaim Word `214/214` (`api/tests/test_get_owned_document_paths.py` tidak tersedia di repositori = `UNVERIFIED / Source Claim`), dan menyusun tabel ringkasan statistik non-ganda `§1.2`.
3. Membakukan terminologi status (`PASS`, `FAIL`, `PARTIAL`, `NOT RUN`, `UNVERIFIED`, `BLOCKED`) di §1–§4, memisahkan *unit/mock*, konfigurasi SQL, laporan historis, dan uji *runtime/live*, serta melengkapi detail skenario, lingkungan, dan batas klaim pada `TC-LIVE-01..10`.
4. Melengkapi skenario negatif `FR-ACAD-01..03`, hapus/filter lintas modul, batas tanggal tenggat acuan `H` (`23:55`/`00:05 WIB`), dan metrik `activeOverdue` pada `TC-LIVE-10` dengan status tetap **`NOT RUN`** (`VER-R11-02` -> `RESOLVED-UNVERIFIED`).
5. Menyinkronkan catatan `FR-TASK-13; DUPL-TEMP-01` terhadap [`DPPL.md`](../design/DPPL.md) `v2.4.2` *(yang masih menunggu verifikasi ulang independen)* dan [`ADR-13`](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md) (`Proposed`), serta menambahkan `§4.1 Matriks keterbatasan bukti pengujian (DOC-R09)` untuk seluruh 9 area uji terbuka (`DOC-R09` dan `DOC-C03` tetap `OPEN`).
6. Mempertahankan paritas **141/141 requirement** (`87 FR` + `54 NFR`) identik terhadap [`traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.3.1` SSOT) sambil menegaskan pembedaan *No Active Test Coverage* / *Pending Test Definition* serta *Historical Reference — Not Active Coverage* pada `§5.1.1`.

Sesuai aturan kendali mutu, status akhir Tahap 4A bukan persetujuan final maupun penutupan penuh temuan: perubahan ini berstatus **`CORRECTED — PENDING INDEPENDENT RE-VERIFICATION`**.

---

## 2. Baseline Dokumen dan Git

| Komponen | Nilai Sebelum Tahap 4A | Nilai Sesudah Tahap 4A | Catatan Kontrol |
|---|---|---|---|
| **Branch dan `HEAD`** | `main` @ `f1641865fc9946b404d636727b74964e85f21675` | `main` @ `f1641865fc9946b404d636727b74964e85f21675` | Tidak ada commit, tag, reset, atau *fetch*. |
| **Tag Lokal `v2.0.0`** | Objek `b47b6269...` -> `c8a3011e3b527819b2b79b4af002d799e31db103` | Tetap | `RELEASE_BASELINE.md` mencatat `origin` `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`. |
| **`DUPL.md`** | `2.6.0` (`Draft`) | **`2.6.1`** (`Draft`) | Diubah sesuai scope Tahap 4A. |
| **`DOCUMENTATION-AUDIT-REGISTER.md`** | `1.3.3` (`Draft`) | **`1.3.4`** (`Draft`) | Diperbarui hanya untuk temuan dan bukti terdampak Tahap 4A. |
| **`SKPL.md`** | `2.4.1` (`Draft`) | `2.4.1` (`Draft`) | Read-only, tidak diubah. |
| **`DPPL.md`** | `2.4.2` (`Draft`) | `2.4.2` (`Draft`) | Read-only, pasca-Tahap 3.2 menunggu verifikasi independen. |
| **`traceability-matrix.md`** | `2.3.1` (`Draft`, SSOT) | `2.3.1` (`Draft`, SSOT) | Read-only, tidak diubah. |
| **`DUPL_PahaMIn_v2.0.0.docx`** | `2.4.0` (`Draft`) | `2.4.0` (`Draft`) | Tidak diubah (ditunda ke Tahap 4B). |
| **Dokumen Modular dan Pendukung** | `docs/requirements/*.md` (`v2.1.0`), `docs/design/*.md` (`v2.1.0`), `test-plan.md` (`v2.1.0`), `test-case.md` (`v2.1.0`), `MANUAL-PENGGUNA.md` | Tetap | Read-only (`DOC-R05`/`DOC-R07` tetap `OPEN`). |

---

## 3. Daftar File yang Berubah

| Berkas | Aksi | Ringkasan Perubahan |
|---|---|---|
| [`docs/testing/DUPL.md`](../testing/DUPL.md) | Dimodifikasi (`2.6.0` -> `2.6.1`) | Pembersihan path lokal (`§0`) dan arsip `§6.1` (`DOC-R08`); pemisahan `209/209` vs `212` statis vs `214/214`; pembakuan status §1–§4 dan penambahan `§1.2`; penyelarasan tepat `37` berkas Vitest dan `TC-LIVE-01..10`; pelengkapan prosedur `TC-LIVE-10` (`VER-R11-02`, tetap `NOT RUN`); penyelarasan `FR-TASK-13; DUPL-TEMP-01` dengan `DPPL v2.4.2`; penambahan matriks `§4.1` (`DOC-R09`); penegasan label non-aktif dan historis pada `§5.1.1`. |
| [`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) | Dimodifikasi (`1.3.3` -> `1.3.4`) | Pembaruan `§2`, `§5` (`DOC-R08` & `VER-R11-02` -> `RESOLVED-UNVERIFIED`, pembaruan referensi `DOC-R01`, `DOC-R02`, `DOC-R05`, `DOC-R09`, `DOC-C03`, `DOC-C04`, `DOC-R11`), `§6 EV-29`, `§9`, `§10`, `§11`, dan `§13`. |
| [`docs/audit/DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md`](DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md) | Dibuat baru | Laporan lengkap revisi terkontrol Tahap 4A. |

Seluruh berkas lain (`DUPL_PahaMIn_v2.0.0.docx`, `SKPL.md`, `DPPL.md`, `traceability-matrix.md`, `test-case.md`, `test-plan.md`, `docs/requirements/*.md`, `docs/design/*.md`, `web/`, `api/`, migrasi SQL, dan test) **tidak dimodifikasi**.

---

## 4. Temuan DOC-R01

- **Kondisi sebelumnya:** Hitungan baris `141` requirement (`44/37/5/1` FR; `11/23/5/7/6/2` NFR) antara `traceability-matrix.md v2.3.1` dan `DUPL.md §5` sudah seimbang secara aritmetika pada Tahap 1, namun `DUPL.md` §1 belum memiliki tabel rekapitulasi ringkas statistik tiap bagian (`§2`, `§3`, `§4`, `§5`) yang mencegah penghitungan ganda.
- **Bukti aktual:** Pemeriksaan statis Python membuktikan `SKPL.md`, `traceability-matrix.md`, dan `DUPL.md §5` memuat tepat `87 FR` dan `54 NFR` (`141` unik, `0` duplikat dalam `§5`, `0` selisih baris) serta hitungan status `§5.1.1` konsisten penuh.
- **Perubahan yang dilakukan:** Menambahkan `§1.2 Ringkasan statistik dokumen uji terkini (tanpa penghitungan ganda)` dan menyelaraskan jumlah baris `§2` (`15`), `§3` (`10`), `§4` (`12`), dan `§5` (`141`), sambil mempertahankan utuh `§5.1.2`–`§5.1.3`.
- **Status sesudah revisi:** `RESOLVED` pada cakupan aritmetika `RTM <-> DUPL §5`; aspek agregat unit/system lanjutan tetap dikendalikan terpisah pada `DOC-C04` (`OPEN`).
- **Keterbatasan yang masih ada:** `DUPL.md v2.6.1 §1.2` masih menunggu verifikasi independen, sementara sinkronisasi ke [`DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) (`DOC-C05`/`DOC-R06`) dijadwalkan di Tahap 4B.

---

## 5. Temuan DOC-R02

- **Kondisi sebelumnya:** Pemetaan `TC-LIVE-01..10` di RTM sudah diselaraskan pada `v2.3.1` (`DOC-R11`), tetapi tabel `§3` di `DUPL.md` belum merinci pemisahan kondisi awal, lingkungan, tanggal acuan, serta pembuktian historis vs runtime secara seragam pada seluruh 10 baris.
- **Bukti aktual:** Inspeksi langsung `docs/testing/DUPL.md §3`, `docs/testing/test-case.md v2.1.0`, dan `docs/qa/sprint-3-rencana-uat-keamanan.md` mengonfirmasi `TC-LIVE-01,02,03` memiliki komponen historis `v1.0.0` (`QA-S3-01..06`), `TC-LIVE-05,06` parsial (`2026-12-27`), sedangkan `TC-LIVE-07,08,10` serta subtes `TC-LIVE-01` (14 tabel) dan `TC-LIVE-09` tetap `NOT RUN`/`BLOCKED`.
- **Perubahan yang dilakukan:** Memutakhirkan kolom *Kondisi Awal, Lingkungan, dan Tanggal Acuan*, *Hasil Pengamatan*, *Status*, dan *Catatan* seluruh `TC-LIVE-01..10` secara jujur dan tegas agar tidak ada hasil historis atau *mock* yang dibaca sebagai lulus *live* pada `main` / `v2.0.0`.
- **Status sesudah revisi:** `RESOLVED-UNVERIFIED` (`RTM v2.3.1 <-> DUPL v2.6.1` selaras; perubahan `DUPL v2.6.1 §3` menunggu verifikasi independen).
- **Keterbatasan yang masih ada:** [`test-case.md`](../testing/test-case.md) (`v2.1.0`) tetap belum diselaraskan (`DOC-R05` `OPEN`), dan sebagian besar uji `TC-LIVE-*` belum dieksekusi (`DOC-R09` `OPEN`).

---

## 6. Temuan DOC-R08

- **Kondisi sebelumnya:** Baris 12 `DUPL.md` masih memuat path lokal absolut Windows dari mesin pengembang (`Downloads`), serta blok akhir `§6` memuat ringkasan verifikasi `v2.3.0` seolah dokumen aktif dan menduplikasi subjudul `Sinkronisasi dan pemeriksaan status` dengan path lokal `C:` di dalamnya.
- **Bukti aktual:** Pencarian regex atas `DUPL.md` sebelumnya mendapati path absolut Windows serta referensi `Downloads` tersebut.
- **Perubahan yang dilakukan:** Menghapus path lokal Windows dan kata referensi direktori lokal eksternal dari §0 dan §6, memindahkan jejak catatan `v2.3.0` ke subbagian berlabel eksplisit `### 6.1 Arsip catatan revisi historis (v2.3.0 — Dipertahankan sebagai Jejak Audit DOCX)`, menghapus paragraf duplikat, membakukan versi ke `2.6.1`, serta memastikan seluruh path memakai path relatif repositori.
- **Status sesudah revisi:** **`RESOLVED-UNVERIFIED`** (dibersihkan secara dokumentasi di `DUPL.md v2.6.1`; menunggu verifikasi independen).
- **Keterbatasan yang masih ada:** Pengeluaran jejak lokal pada berkas DOCX [`DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) (`core.xml` / isi tabel) masih terbuka untuk Tahap 4B (`DOC-R06`).

---

## 7. Temuan DOC-R09

- **Kondisi sebelumnya:** `DUPL.md` §4 memang mencatat pekerjaan terbuka, tetapi belum memuat matriks terstruktur yang merinci alasan ketiadaan bukti, bukti parsial terkini, dampak risiko, dan langkah uji penutup bagi seluruh area yang belum diuji *live* / alat.
- **Bukti aktual:** Pemeriksaan `web/package.json` (`axe-core` tidak terpasang), `.github/workflows/ci.yml` (`npm audit` dan `pip-audit` absen), dan log historis mengonfirmasi 9 area pengujian *live* / keamanan / beban / aksesibilitas belum terbukti lulus pada *baseline* saat ini.
- **Perubahan yang dilakukan:** Memperluas `§4` menjadi `12` butir terbuka (termasuk menambahkan butir eksplisit `FR-ACAD-01..04, FR-PROD-01..02` / `TC-LIVE-10` dan `NFR-PERF-02` *cold start*) dan menyusun **`### 4.1 Matriks keterbatasan bukti pengujian (DOC-R09)`** yang mencakup lengkap 9 bidang wajib (isolasi 14 tabel, Google OAuth, hosting `/admin`/`/maintenance`, benchmark 100 tugas/5 PDF + cold start, WCAG/`axe-core`, CVE `npm/pip audit`, `pg_cron`/LAN, *fallback* `FR-TASK-13`, dan `TC-LIVE-10`).
- **Status sesudah revisi:** **`OPEN`** (keterbatasan sudah terdokumentasi penuh, namun eksekusi aktual tetap belum dijalankan).
- **Keterbatasan yang masih ada:** Seluruh 9 area tetap berstatus `NOT RUN`, `UNVERIFIED`, `PARTIAL`, atau `BLOCKED` hingga dijalankan pada target lingkungan yang valid.

---

## 8. Temuan DOC-R05

- **Kondisi sebelumnya:** Rujukan silang dokumen di `DUPL.md` perlu membedakan secara konsisten dokumen induk aktif dari berkas modular maupun turunan versi `v2.1.0`.
- **Bukti aktual:** Inspeksi header mengonfirmasi dokumen induk (`SKPL 2.4.1`, `DPPL 2.4.2` [menunggu verifikasi independen], `RTM 2.3.1`, `DUPL 2.6.1`), sementara `docs/requirements/*.md`, `docs/design/*.md`, `test-plan.md`, dan `test-case.md` masih berada di `v2.1.0` dan [`DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) di `v2.4.0`.
- **Perubahan yang dilakukan:** Menyatakan eksplisit pada metadata §0 dan §5.1 `DUPL.md v2.6.1` daftar dokumen induk aktif serta memberi penanda status belum disinkronkan (`DOC-R05`) pada `test-plan.md`, `test-case.md`, DOCX `v2.4.0`, dan dokumen modular `v2.1.0` tanpa mengedit berkas modular atau historis.
- **Status sesudah revisi:** **`OPEN`** (sinkronisasi dokumen modular dan turunan lintas repositori tetap berada di luar cakupan Tahap 4A).
- **Keterbatasan yang masih ada:** Penutupan `DOC-R05` memerlukan tahap penyelarasan atau pengarsipan terkendali terhadap seluruh berkas `v2.1.0` dan `MANUAL-PENGGUNA.md`.

---

## 9. Temuan DOC-C03

- **Kondisi sebelumnya:** Catatan `FR-TASK-13; DUPL-TEMP-01` di `DUPL.md §4` belum mencerminkan detail perilaku kode *fallback* yang telah terdokumentasi di `DPPL.md v2.4.2` (Tahap 3.2) sekaligus batasan bahwa `DPPL v2.4.2` belum diverifikasi ulang secara independen.
- **Bukti aktual:** `DPPL.md v2.4.2` §3.4 sub 2.9, [`ADR-13`](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md) (`Proposed`), serta `DOCUMENTATION-AUDIT-REGISTER.md` `EV-05`, `EV-06`, dan `VER-DPPL-005` mendokumentasikan bahwa FastAPI `/tasks/confirm` belum tersedia (`404`), *fallback* klien `useTaskDraftStore.confirmDraft() -> useMatrixStore.addTask()` tersedia dengan skenario *mock* `composer-task-mode.test.ts` (tidak dijalankan ulang), `loop` tidak berhenti saat item gagal (*partial save*), `syncTaskLinks()` dilewati bila `failedItems.length > 0` dan kembalian `false`-nya diabaikan, `catch`/`cancelConfirming()` menjaga seluruh `draftTasks`, dan `idempotencyKey` tidak dipakai di jalur *fallback*.
- **Perubahan yang dilakukan:** Memutakhirkan `§4` baris `FR-TASK-13; DUPL-TEMP-01` dan `§4.1` agar menyatakan secara transparan: (1) `/tasks/confirm` `404`; (2) *fallback* dan unit test tersedia; (3) status eksekusi *live fallback* tetap **`UNVERIFIED` / `NOT RUN`**; (4) `FR-TASK-13` berstatus `Implemented (Partial)`; (5) `ADR-13` tetap **`Proposed`**; dan (6) perincian keterbatasan `confirmDraft()` mengikuti `DPPL.md v2.4.2` dengan catatan eksplisit *masih menunggu verifikasi independen*.
- **Status sesudah revisi:** **`OPEN`** (tidak boleh ditutup sebelum keputusan `ADR-13` dan pembuktian *live*).
- **Keterbatasan yang masih ada:** Tidak ada eksekusi konfirmasi tugas *live* ke Supabase, keputusan final `ADR-13` belum ada, dan koreksi `VER-DPPL-005` di `DPPL v2.4.2` masih menunggu verifikasi independen.

---

## 10. Temuan VER-R11-02

- **Kondisi sebelumnya:** Skenario `TC-LIVE-10` pada `DUPL.md v2.6.0 §3` telah mencantumkan alur `/produktivitas` (`WeeklyWorkloadCard`, batas `23:55`/`00:05 WIB`), tetapi belum merinci kasus negatif `FR-ACAD-01..03`, hapus dan filter lintas modul, metrik **`activeOverdue`**, serta tanggal tenggat acuan **`H`**.
- **Bukti aktual:** Pembacaan langsung `web/lib/productivity/stats.ts`, `web/lib/schemas/calendar.ts`, `web/lib/schemas/academic.ts`, `web/lib/stores/academic-store.ts`, dan `web/components/productivity/productivity-view.tsx` memastikan perilaku yang wajib diuji mencakup input negatif (`nama`/`judul` kosong, `tanggalSelesai <= tanggalMulai`, duplikat mata kuliah `23505`, `selesaiPada < mulaiPada`), hapus/filter lintas modul (`semesterId` / `7d`/`30d`/`all`), `activeOverdue` (`TODO`/`IN_PROGRESS` dengan `tenggat < todayWib`), dan anchor tenggat `H` (`H 23:55 WIB` vs `(H+1) 00:05 WIB`).
- **Perubahan yang dilakukan:** Memperluas kolom *Data Masukan*, *Langkah Pengujian*, *Hasil yang Diharapkan*, *Bukti*, dan *Catatan* pada baris `TC-LIVE-10` di `DUPL.md v2.6.1 §3` dengan seluruh skenario tersebut sambil menegaskan status tetap **`NOT RUN`** dan perubahan hanya menutup celah prosedur dokumentasi.
- **Status sesudah revisi:** **`RESOLVED-UNVERIFIED`** (prosedur pada `DUPL v2.6.1 §3` sudah dilengkapi; menunggu verifikasi independen, sinkronisasi `test-case.md` `DOC-R05`, dan eksekusi *live* `DOC-R09`).
- **Keterbatasan yang masih ada:** Prosedur `TC-LIVE-10` sama sekali belum dijalankan pada *browser* / DB *live* dan tidak dapat membuktikan kelulusan `FR-ACAD-01..04` maupun `FR-PROD-01..02`.

---

## 11. Hasil Rekonsiliasi 141 Requirement

Pemeriksaan deterministik lintas [`SKPL.md`](../requirements/SKPL.md) (`v2.4.1`), [`traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.3.1`), dan `DUPL.md §5` (`v2.6.1`) menghasilkan:
1. Total tepat **`87` FR** unik + **`54` NFR** unik = **`141` requirement unik** (`0` ID hilang, `0` ID ganda pada `§5`, `0` token `FR-*`/`NFR-*` tak dikenal di `DUPL.md`).
2. Paritas **141/141 baris identik** antara SSOT [`traceability-matrix.md`](../testing/traceability-matrix.md) §2–§3 dan snapshot `DUPL.md §5.1.2`–`§5.1.3`.
3. Distribusi status tetap konsisten penuh dengan `§5.1.1`:
   - **FR (`87`):** `44` `Live Verified`/`+ Live`, `37` `Unit Tested`, `5` `Partial / Needs Alignment`, `1` `Configured` (`FR-AUTH-06`).
   - **NFR (`54`):** `11` `Live Verified`, `23` `Unit Tested`, `5` `Partial / Needs Alignment`, `7` `Inspected`, `6` `Pending Live Verification`, `2` `Blocked / Not Implemented` (`NFR-SEC-15`, `NFR-UX-06`).
4. Pengantar `§5.1.1` membedakan secara eksplisit requirement yang belum memiliki skenario `TC-LIVE-*` aktif (`FR-TASK-19`, `FR-TASK-20`, `FR-PRIV-01` berlabel `HISTORICAL REFERENCE — NOT COVERAGE`; `FR-AUTH-06`; `7` NFR `Inspected`; serta `NFR-SEC-15`/`NFR-UX-06`) serta label non-atomik historis (`DUPL-01`, `DUPL-01_01`, `DUPL-21`, `DUPL-UX-06`, `QA-S1-03`, `QA-S2-API`) agar tidak dianggap sebagai eksekusi aktif `v2.0.0`.

---

## 12. Hasil Audit Seluruh TC-LIVE-01..10

| ID Pengujian | Requirement Terkait (`DUPL §3`) | Status Sebelum & Sesudah | Pemisahan Bukti dan Celah Utama |
|---|---|---|---|
| `TC-LIVE-01` | `NFR-SEC-01,08`; `FR-AUTH-*`, `FR-DOC-*` | `PARTIAL`: `PASS historis` (`6` tabel `v1.0.0`); `NOT RUN` (`14` tabel `v2.0.0`) | Katalog `14/14 rls=true` dan `11` migrasi DDL adalah konfigurasi, bukan uji transaksi isolasi dua akun `14` tabel. |
| `TC-LIVE-02` | `FR-CHAT-*`, `NFR-SEC-11`, `NFR-REL-06` | `PASS historis` (`v1.0.0` Ollama saja); `NOT RUN` pada `main` & Cloud Gemini | `QA-S3-02/03` hanya berlaku untuk `v1.0.0` Ollama sebelum perubahan P0/Gemini. |
| `TC-LIVE-03` | `NFR-PERF-01,03,04` (*warm*); `NFR-PERF-02` terpisah | `PASS historis` (`v1.0.0` *warm*); `NFR-PERF-02` (*cold start*) `NOT RUN` | Pengukuran *warm* (`QA-S3-04`: median chat `3.519s`, P95 `4.001s`, PDF `6.929s`, summary `24.227s`/cache `0.591s`) tidak mencakup *cold start*; pengulangan PDF/summary, batas waktu, dan rumus P95 tidak lengkap. |
| `TC-LIVE-04` | `NFR-UX-01..05` | `UNVERIFIED` rute `P1/P2`, Edge/Firefox, & WCAG (`PASS historis` 5 rute awal) | `QA-S3-06` hanya meliputi `5` rute awal; `axe-core` tidak terpasang; kode/unit *mock* bukan audit WCAG *live*. |
| `TC-LIVE-05` | `FR-ADM-01..04`, `NFR-SEC-05` | `PARTIAL`: panel dasar `2026-12-27`; subtes *hosting* & `/maintenance` `NOT RUN` | Unit `TC-WEB-ADM` (`20/20` *mock*) dan panel dasar `2026-12-27` tidak membuktikan redirect `/login -> /admin` dan `/maintenance` di *hosting*. |
| `TC-LIVE-06` | `FR-PRIV-02`, `FR-DOC-15`, `NFR-PRV-05` | `PARTIAL`: `FR-PRIV-02` 0-sisa (`2026-12-27`); versi PDF & stopwatch `NOT RUN` | Hanya mencakup dokumen P2 & hapus akun; rujukan lama `FR-TASK-19,20` dan `FR-PRIV-01` bukan cakupan aktif. |
| `TC-LIVE-07` | `FR-AUTH-02` | `NOT RUN` | Ketersediaan kode PKCE/klien bukan bukti runtime OAuth Google. |
| `TC-LIVE-08` | `NFR-PERF-05..07`, `NFR-REL-06` *(terkait `FR-DOC-*`, `FR-AI-01..02`, `FR-TASK-14`)* | `NOT RUN` | `TC-NODE-11` & `TC-API-04..06` adalah unit/*mock*, bukan beban browser `100` tugas dan akurasi korpus `5` PDF nyata. |
| `TC-LIVE-09` | `NFR-SEC-15`, `NFR-NET-01..03`, `NFR-UX-02,06`, `NFR-REL-03` | `BLOCKED` (`NFR-SEC-15`, `NFR-UX-06`); `NOT RUN` (`NFR-NET-*`, `UX-02`, `REL-03`) | Ketidaktersediaan `npm/pip-audit` luring & `axe-core` dipisah tegas dari probe port LAN, WCAG manual, serta transisi `pg_cron` (`> 10m`). |
| `TC-LIVE-10` | `FR-ACAD-01..04`, `FR-PROD-01..02` | `NOT RUN` | Prosedur diperluas (`VER-R11-02`: negatif `FR-ACAD-01..03`, hapus/filter, anchor `H` `23:55`/`00:05 WIB`, `activeOverdue`, `WeeklyWorkloadCard`, `F5`), namun belum dijalankan. |

---

## 13. Statistik Pengujian

Rekonsiliasi penuh berdasarkan pembacaan statis langsung atas berkas uji repositori (tanpa mengeksekusi ulang *test runner*):

| Sumber / Kategori | Berkas Riil | Historis (`2026-12-27`) | Statis *Working Tree* Terkini | Klaim Word (`2026-12-28`) | Status dan Batas |
|---|---:|---:|---:|---:|---|
| Python `unittest` (`api/tests/`) | `7` berkas | `46/46` (`PASS historis`) | `46` `def test_` | `51/51` (`UNVERIFIED`) | `api/tests/test_get_owned_document_paths.py` (+`5` kasus) **tidak ada** di repositori (`UNVERIFIED / Source Claim`). |
| Node `--test` (`web/tests/ruang-paham.test.mjs`) | `1` berkas | `14/14` (`PASS historis`) | `14` `test()` | `14/14` | `14` blok uji pada satu berkas; konsisten. |
| Vitest Frontend (`web/` — `7` grup `TC-WEB-*`) | `37` berkas | `149/149` (`PASS historis`) | `152` `it/test(` | `149/149` | `HEAD` `149` (`11+53+4+38+11+12+20`); `+3` definisi `it()` paralel pengguna (`chat-workspace +1`, `ruang-paham-a11y +1`, `ruang-paham-store +1`) berada pada `TC-WEB-RAG` (`38` -> `41`) dengan status **`NOT RUN`**. |
| **Total Otomatis** | **`45` berkas** | **`209/209` (`2026-12-27`)** | **`212` definisi statis** | **`214/214` (Ditolak sebagai `PASS`)** | Tiga himpunan angka dipisahkan eksplisit; `0` eksekusi ulang pada Tahap 4A. |

Rekapitulasi statistik unik internal `DUPL.md v2.6.1` (tanpa penghitungan ganda):
- **`§2` Suite Otomatis (`15` baris unik):** `15` `PASS historis` (`2026-12-27`, `mock`/lokal), `0` dijalankan ulang, `+3` kasus baru pada *working tree* (`TC-WEB-RAG`) berstatus `NOT RUN`, serta `1` klaim sumber tambahan `214/214` berstatus `UNVERIFIED`.
- **`§3` Sistem / Live (`10` skenario unik `TC-LIVE-01..10`):** `0` `PASS` penuh *baseline* `v2.0.0`; `2` `PASS historis` saja (`TC-LIVE-02,03`, dengan `NFR-PERF-02` terpisah `NOT RUN`); `3` `PARTIAL` (`TC-LIVE-01,05,06`); `1` `UNVERIFIED` (`TC-LIVE-04`); `3` `NOT RUN` penuh (`TC-LIVE-07,08,10`); `1` campuran `BLOCKED`/`NOT RUN` (`TC-LIVE-09`); `0` `FAIL`.
- **`§4` Pekerjaan Terbuka (`12` butir unik):** `6` `NOT RUN`, `3` `PARTIAL`, `2` `BLOCKED / NOT RUN`, dan `1` `Known limitation + UNVERIFIED live` (`FR-TASK-13; DUPL-TEMP-01`), diikuti `§4.1` matriks `9` area keterbatasan bukti (`DOC-R09`).
- **`§5` Snapshot RTM (`141` requirement unik):** `87 FR` + `54 NFR` sesuai distribusi §11 di atas.

---

## 14. Validasi ID, Path, dan Link

Pemeriksaan deterministik *inline Python* setelah penyuntingan `DUPL.md` dan `DOCUMENTATION-AUDIT-REGISTER.md` (dan verifikasi ulang lintas ketiga berkas sasaran pada akhir revisi):
- `SKPL.md v2.4.1` vs `traceability-matrix.md v2.3.1` vs `DUPL.md v2.6.1 §5`: tepat `87 FR` + `54 NFR` = `141` unik, `0` duplikat di `§5`, `0` perbedaan baris `RTM vs DUPL §5`, `0` token `FR-*`/`NFR-*` tak dikenal di seluruh `DUPL.md`.
- Validasi tabel dan struktur Markdown pada `DUPL.md`: `H1 = 1`, `unclosed code fences = False`, `table_errs = []`, `broken_links = []`, `win_paths = []`, `bare_amp = []`.
- Validasi path repositori pada `DUPL.md`: `82/83` path rujukan eksplisit terverifikasi eksis di repositori, sedangkan tepat `1` path yang tidak ada adalah `api/tests/test_get_owned_document_paths.py` (yang memang secara eksplisit dicatat *tidak tersedia* untuk mendokumentasikan klaim `214/214`).
- Pengelompokan tepat `37` berkas Vitest terverifikasi terhadap [`test-case.md`](../testing/test-case.md) `§1.3` (`3+9+2+8+4+5+6 = 37` berkas, `11+53+4+38+11+12+20 = 149` pada `HEAD`, `41` statis untuk `TC-WEB-RAG` di *working tree*).

---

## 15. Pembaruan Register

[`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) dimutakhirkan dari **`1.3.3` -> `1.3.4`**:
- Menambahkan entri bukti **`EV-29`** pada `§6`.
- Memperbarui status **`DOC-R08`** (`OPEN` -> **`RESOLVED-UNVERIFIED`**) dan **`VER-R11-02`** (`OPEN` -> **`RESOLVED-UNVERIFIED`**) karena perbaikan telah diterapkan pada `DUPL.md v2.6.1` dan menunggu verifikasi independen.
- Memperbarui lokasi/catatan `EV-29` pada `DOC-R01` (`RESOLVED`), `DOC-R02` (`RESOLVED-UNVERIFIED`), `DOC-R05` (`OPEN`), `DOC-R09` (`OPEN`), `DOC-C03` (`OPEN`), `DOC-C04` (`OPEN`), dan `DOC-R11` (`RESOLVED-UNVERIFIED`) tanpa menutup temuan mana pun secara sepihak.
- Mempertahankan temuan di luar cakupan Tahap 4A (termasuk `VER-DPPL-005` `OPEN`, `VER-DPPL-002..004`/`RV-001..003` `RESOLVED-UNVERIFIED`, `DOC-R03*`, `DOC-R06`, `DOC-R07`, `DOC-R10`, `DOC-C01`, `DOC-C02`, `DOC-C05`, `DOC-C06`) tanpa perubahan status.
- Total `35` temuan master pada `§5` pasca-`1.3.4`: **`13 OPEN`**, **`9 RESOLVED`**, dan **`13 RESOLVED-UNVERIFIED`**, serta `29` entri bukti (`EV-01..EV-29`) pada `§6`.

---

## 16. Temuan yang Belum Terselesaikan

1. **`OPEN` (`13` temuan):** `DOC-C01`, `DOC-C02`, `DOC-C03` (`FR-TASK-13` / `ADR-13` `Proposed` / *live fallback* `UNVERIFIED`), `DOC-C04` (`test-case.md` ditambah DOCX `Tabel 26` belum selaras), `DOC-C05` dan `DOC-R06` (DOCX Tahap 4B serta QA visual 19 hal), `DOC-C06` (`MANUAL-PENGGUNA.md` tautan RTM), `DOC-R05` (berkas modular serta `test-plan`/`test-case` `v2.1.0`), `DOC-R07` (Manual Pengguna), `DOC-R09` (`9` area uji terbuka *live* / audit dependensi / `axe-core`), `DOC-R10` (header `Status` pelengkap serta status `Draft` vs `Approved`), `VER-R11-03` (lokasi skrip eksternal terdahulu), serta `VER-DPPL-005` (koreksi `DPPL v2.4.2` menunggu verifikasi independen).
2. **`RESOLVED-UNVERIFIED` (`13` temuan):** `DOC-R02`, `DOC-R03`, `DOC-R03-A`, `DOC-R04`, `DOC-R08`, `DOC-R11`, `VER-R11-02`, serta `VER-DPPL-002..004` dan `VER-DPPL-RV-001..003` (semuanya menunggu verifikasi independen atas `DPPL v2.4.2` / `DUPL v2.6.1`, penyelarasan modular `DOC-R05`, atau pembuktian *live* `DOC-R09`).

---

## 17. Keterbatasan Bukti

1. **Tidak ada eksekusi suite uji aplikasi atau UAT *live*:** Angka `209/209` adalah laporan historis `2026-12-27`, `+3` definisi `it()` baru milik pengguna berstatus `NOT RUN`, klaim `214/214` berstatus `UNVERIFIED`, dan seluruh `TC-LIVE-01..10` tetap pada status nyatanya (`PARTIAL`/`PASS historis`/`UNVERIFIED`/`NOT RUN`/`BLOCKED`).
2. **Kebergantungan pada `DPPL.md v2.4.2`:** Perincian keterbatasan *fallback* `FR-TASK-13` pada `DUPL.md §4` merujuk `DPPL.md v2.4.2` hasil Koreksi Tahap 3.2 yang sendiri masih menunggu verifikasi ulang independen.
3. **Skrip validasi inline (`VER-R11-03`):** Validasi Tahap 4A dijalankan melalui pemeriksaan *inline Python* *read-only* tanpa menambah skrip permanen ke repositori.
4. **Cakupan *single-master*:** [`DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) (`DOCX`), [`test-case.md`](../testing/test-case.md), dan [`test-plan.md`](../testing/test-plan.md) belum diselaraskan pada tahap ini.

---

## 18. Git Safety Report

- Branch aktif: `main`; `HEAD`: `f1641865fc9946b404d636727b74964e85f21675`.
- *Staged changes*: **`0`** berkas (`git diff --cached --name-only` kosong).
- Seluruh perubahan pengguna paralel di `web/` (`15` berkas `modified` di `web/components/ruang-paham/*`, `web/lib/stores/ruang-paham-store.ts`, `web/lib/stores/__tests__/ruang-paham-store.test.ts` beserta `5` entri `untracked` di `web/`) **tetap utuh 100% tanpa disentuh**.
- Berkas terlarang (`DUPL_PahaMIn_v2.0.0.docx`, `SKPL.md`, `DPPL.md`, `traceability-matrix.md`, `test-case.md`, `test-plan.md`, `MANUAL-PENGGUNA.md`, berkas modular, source code, migrasi SQL, ADR, dan test files) tidak dimodifikasi pada Tahap 4A.
- Tidak satu pun perintah Git terlarang (`reset`, `clean`, `stash`, `checkout`, `restore`, `commit`, `tag`, `push`, `fetch`) dijalankan.

---

## 19. Rekomendasi Tahap 4B

1. **Sinkronkan [`DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) dengan `DUPL.md v2.6.1` (`DOC-R06`, `DOC-C05`, `DOC-C04`):**
   - Perbaiki sampul `Table[1]` (versi dokumen vs versi aplikasi `v2.0.0`), properti XML `core.xml` (hilangkan `creator`/path pribadi), penomoran caption 30 tabel vs daftar `Tabel 1..28`, serta isi `Tabel 26` / Bab 2.1–2.3 agar memisahkan `209/209` historis dari klaim `214/214` dan menandai `[X] diterima` hanya pada alur yang memiliki bukti sah.
   - Selaraskan snapshot tabel serta daftar skenario `TC-LIVE-01..10` (termasuk perluasan `TC-LIVE-10` dan `§4.1`) ke isi DOCX tanpa memalsukan bukti baru, lalu ekspor PDF dan lakukan inspeksi visual menyeluruh 19 halaman.
2. **Jadwalkan Verifikasi Independen Terarah:** Jalankan pemeriksaan independen (`LEVEL 2`) atas `DPPL.md v2.4.2` (`VER-DPPL-005`, `VER-DPPL-RV-001..003`) dan `DUPL.md v2.6.1` (`DOC-R02`, `DOC-R08`, `DOC-C03`, `VER-R11-02`) sebelum memasuki Tahap 5 (konsolidasi `test-case.md` / dokumen modular `DOC-R05` serta `MANUAL-PENGGUNA.md` `DOC-R07`, dan eksekusi pengujian *live* `DOC-R09`).
