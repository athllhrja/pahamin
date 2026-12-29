# Laporan Koreksi Terkontrol DOC-R11 — Penyelarasan Keterlacakan Uji PahaMIn

**ID Laporan:** `AUD-COR-DOC-R11-001`  
**Tanggal:** `2026-12-29`  
**Baseline Git:** Branch `main`, commit `f1641865fc9946b404d636727b74964e85f21675` *(tanpa `commit`, `tag`, `push`, atau `fetch`)*  
**Versi Aplikasi Target:** `v2.0.0` *(tidak diubah; dipisahkan dari versi dokumen sesuai `GOV-VER-001`)*  
**Objek Koreksi:** `SKPL.md` (`2.4.0` -> `2.4.1`), `traceability-matrix.md` (`2.3.0` -> `2.3.1`), `DUPL.md` (`2.5.0` -> `2.6.0`), dan `DOCUMENTATION-AUDIT-REGISTER.md` (`1.0.0` -> `1.1.0`)  
**Verdict Akhir:** **`RESOLVED`** *(khusus untuk ruang lingkup koreksi keterlacakan dokumen `DOC-R11`; tidak menyatakan kelulusan uji live atau menyelesaikan temuan Tahap 3 `DOC-R04` dan lanjutannya)*

---

## 1. Executive Summary

Koreksi terkontrol **`DOC-R11`** (*Test Traceability Alignment*) telah diselesaikan secara terbatas terhadap empat berkas dokumentasi yang diizinkan pada proyek PahaMIn untuk menutup temuan pasca-verifikasi independen Tahap 2 yang tercatat pada [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md):

1. **`DOC-R11-A` (`RESOLVED`):** Menghapus `TC-LIVE-06` dari kolom *Kasus Uji* aktif untuk `FR-TASK-19`, `FR-TASK-20`, dan `FR-PRIV-01` pada [`traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.3.1`) dan snapshot [`DUPL.md`](../testing/DUPL.md) §5 (`v2.6.0`), sambil mempertahankan referensi warisan `test-case.md v2.1.0` sebagai catatan historis berlabel `HISTORICAL REFERENCE — NOT COVERAGE` pada kolom status. Subpengujian versi PDF untuk `FR-DOC-15` pada `TC-LIVE-06` ditegaskan tetap **`NOT RUN`**.
2. **`DOC-R11-B` (`RESOLVED`):** Melengkapi prosedur UAT fitur produktivitas (`/produktivitas`) serta `WeeklyWorkloadCard` pada skenario `TC-LIVE-10` di [`DUPL.md`](../testing/DUPL.md) §3 (`v2.6.0`) berbasis kriteria penerimaan `SKPL` dan implementasi rujukan (`stats.ts`, `calendar.ts`) secara objektif, dengan tetap mempertahankan status eksekusi `TC-LIVE-10` sebagai **`NOT RUN`**.
3. **`DOC-R11-C` (`RESOLVED`):** Mencabut salah rujuk `TC-LIVE-10` dari `FR-PRIV-01`, §9 tabel ringkasan privasi, dan pengelompokan `FR-TASK-19/20` di `Gerbang D` pada [`SKPL.md`](../requirements/SKPL.md) (`v2.4.1`), serta menyelaraskan pemetaan `FR-ACAD-01..04` dan `FR-PROD-01..02` ke `TC-LIVE-10` (`NOT RUN`) dan memperjelas `FR-DOC-15` pada `TC-LIVE-06` tanpa menaikkan status kelulusan.
4. **Sinkronisasi serta Pembaruan Register (`RESOLVED`):** Snapshot `DUPL.md` §5 identik `141/141` kebutuhan (`87 FR` + `54 NFR`) terhadap `traceability-matrix.md v2.3.1`, hitungan status §1 tetap tepat (`40 + 4 = 44` `Live Verified/+ Live`, `37` `Unit Tested`, `5` `Partial`, `1` `Configured`; serta `11/23/5/7/6/2` NFR), dan [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) diperbarui ke `v1.1.0` (`DOC-R11`, `DOC-R02`, `DOC-R03`, dan `DOC-R03-A` menjadi `RESOLVED`).

Seluruh perubahan dokumen tidak menaikkan status uji yang belum dieksekusi, tidak menjalankan ulang *test suite* aplikasi, serta tidak mengubah kode sumber, migrasi SQL, `DPPL.md`, `DUPL_PahaMIn_v2.0.0.docx`, `test-case.md`, maupun perubahan pengguna lain.

---

## 2. Initial Git State

Sebelum melakukan pengeditan apa pun, kondisi Git awal dicatat secara lengkap pada baseline berikut:

- **Branch aktif:** `main`
- **Commit `HEAD`:** `f1641865fc9946b404d636727b74964e85f21675`
- **Staged files:** `0` berkas (`git diff --cached --name-only` kosong)
- **Modified tracked files (`6` berkas pra-ada yang dipertahankan):**
  1. `docs/design/DPPL.md` *(tidak disentuh — di luar cakupan `DOC-R11`)*
  2. `docs/governance/RELEASE_BASELINE.md` *(tidak disentuh)*
  3. `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md` *(tidak disentuh)*
  4. `docs/requirements/SKPL.md` *(dalam cakupan `DOC-R11`)*
  5. `docs/testing/DUPL.md` *(dalam cakupan `DOC-R11`)*
  6. `docs/testing/traceability-matrix.md` *(dalam cakupan `DOC-R11`)*
- **Untracked files pra-koreksi (`10` entri sebelum inisialisasi register; `11` entri saat audit register tersedia di `git status --short`):**
  - `docs/INVENTARIS-DOKUMENTASI.md`
  - `docs/audit/DOC-CONSISTENCY-AUDIT-001.md`
  - `docs/audit/DOC-CONSISTENCY-REVISION-001.md`
  - `docs/audit/DOC-INDEPENDENT-REAUDIT-001.md`
  - `docs/audit/DOC-RTM-DUPL-CONTROLLED-REVISION-001.md`
  - `docs/audit/DOC-SKPL-CONTROLLED-REVISION-001.md`
  - `docs/audit/DOCUMENTATION-AUDIT-REGISTER.md` *(dalam cakupan `DOC-R11` untuk pembaruan `v1.1.0`)*
  - `docs/audit/audit-findings-review.md`
  - `docs/audit/comprehensive-project-audit.md`
  - `docs/testing/DUPL_PahaMIn_v2.0.0.docx`
  - `docs/user-manual/` (`MANUAL-PENGGUNA.md` beserta 8 berkas gambar PNG di `docs/user-manual/assets/`)

Working tree sebelumnya **tidak** bersih karena memuat perubahan terkontrol tahap sebelumnya dan berkas *untracked* milik pengguna; seluruh berkas di luar cakupan `DOC-R11` dijaga tetap utuh.

---

## 3. DOC-R11-A Resolution

### A. Akar Masalah Pra-Koreksi
- Dalam [`DUPL.md`](../testing/DUPL.md) §3 baris `TC-LIVE-06`, cakupan uji didefinisikan secara sempit untuk dokumen P2 dan penghapusan akun (`FR-PRIV-02, FR-DOC-15, NFR-PRV-05`), sedangkan skenario akademik dan kalender dipisahkan ke `TC-LIVE-10`.
- Sebaliknya, [`test-case.md`](../testing/test-case.md) `v2.1.0` (`READ-ONLY`) memuat pemetaan warisan di mana migrasi `202612260003_p2_features.sql` dikaitkan dengan `TC-LIVE-06`, sehingga pada RTM `v2.3.0` dan snapshot `DUPL.md` `v2.5.0` §5, `FR-TASK-19`, `FR-TASK-20`, dan `FR-PRIV-01` masih membawa `TC-LIVE-06` di kolom kasus uji aktif meskipun `TC-LIVE-06` tidak menguji ketiganya.

### B. Perubahan yang Dilakukan
1. **`docs/testing/traceability-matrix.md` (`v2.3.0` -> `v2.3.1`):**
   - [`FR-TASK-19`](../testing/traceability-matrix.md#L76): menghapus `TC-LIVE-06` dari kolom *Kasus Uji dan Berkas Uji Riil*; menggantinya dengan catatan eksplisit `*(belum ada cakupan TC-LIVE-* aktif di DUPL.md §3)*`; memindahkan jejak `test-case.md v2.1.0` ke kolom status dengan label **`HISTORICAL REFERENCE — NOT COVERAGE`**.
   - [`FR-TASK-20`](../testing/traceability-matrix.md#L77): menerapkan koreksi yang identik pada kolom *Kasus Uji dan Berkas Uji Riil* dan menyertakan label **`HISTORICAL REFERENCE — NOT COVERAGE`** di kolom status.
   - [`FR-PRIV-01`](../testing/traceability-matrix.md#L143): menghapus `TC-LIVE-06` dari kolom *Kasus Uji dan Berkas Uji Riil* serta memindahkan jejak lama migrasi `202612260003` ke kolom status berlabel **`HISTORICAL REFERENCE — NOT COVERAGE`**.
   - [`FR-DOC-15`](../testing/traceability-matrix.md#L106): mempertahankan `TC-LIVE-06` sebagai pemetaan rencana uji P2 dokumen yang relevan, namun menegaskan bahwa subpengujian versi PDF masih **`NOT RUN`** dan catatan eksekusi `TC-LIVE-06` yang tercatat hanya hapus akun `FR-PRIV-02`.
2. **`docs/testing/DUPL.md` (`v2.5.0` -> `v2.6.0`):**
   - Menyelaraskan catatan pada baris `TC-LIVE-06` di §3 (`baris 102`) agar menegaskan bahwa hanya `FR-PRIV-02` (`hapus-akun-mandiri` 0-sisa) yang memiliki catatan eksekusi historis, sedangkan subtes versi PDF (`FR-DOC-15`) dan stopwatch (`NFR-PRV-05`) tetap `NOT RUN`, serta `TC-LIVE-06` bukan bukti *live* untuk fitur akademik/kalender/prasyarat.
   - Menyinkronkan baris `FR-TASK-19` (`baris 203`), `FR-TASK-20` (`baris 204`), `FR-DOC-15` (`baris 233`), dan `FR-PRIV-01` (`baris 270`) pada §5 identik dengan RTM `v2.3.1`.

### C. Hasil Verifikasi `DOC-R11-A`
- Nol kemunculan `TC-LIVE-06` atau `TC-LIVE-10` pada kolom *Kasus Uji* aktif `FR-TASK-19`, `FR-TASK-20`, dan `FR-PRIV-01` baik di RTM maupun `DUPL` §5.
- Riwayat `test-case.md v2.1.0` tetap terlacak tanpa klaim cakupan *live*, dan tidak ada berkas `test-case.md` yang diubah.

---

## 4. DOC-R11-B Resolution

### A. Verifikasi Kriteria dan Implementasi Rujukan
Untuk menyusun prosedur uji objektif `FR-PROD-01` dan `FR-PROD-02` pada `TC-LIVE-10` tanpa mengarang perilaku, pemeriksaan sumber (*read-only*) dilakukan atas:
- [`web/lib/productivity/stats.ts`](../../web/lib/productivity/stats.ts) (`computeProductivitySummary`): mengelompokkan tugas selesai (`statusTugas === 'DONE'` atau `selesai`) menjadi `onTime` vs `late` berdasarkan pembandingan tanggal WIB `doneWibDate <= task.tenggat` (`getJakartaIsoDateFromTimestamp` untuk `selesaiPada ?? diperbaruiPada`), menghitung `onTimePercentage`, `activeOverdue`, dan distribusi 4 kuadran (`DO`, `DECIDE`, `DELEGATE`, `DELETE`).
- [`web/lib/schemas/calendar.ts`](../../web/lib/schemas/calendar.ts) (`computeWeeklyWorkload`): membangun jendela 7 hari WIB `[startIso..addDaysToIso(startIso, 6)]`, **hanya** menghitung tugas berstatus aktif (`TODO` atau `IN_PROGRESS`) sehingga tugas `DONE` dan `ARCHIVED` dikecualikan, menjumlahkan `estimasiMenit`, serta menetapkan `overloadWarning` apabila `totalEstimatedMinutes >= 1200` atau (`nearExamWarning && activeTasksInWindow >= 3`).
- [`web/components/productivity/productivity-view.tsx`](../../web/components/productivity/productivity-view.tsx), [`weekly-workload-card.tsx`](../../web/components/productivity/weekly-workload-card.tsx), dan [`web/app/produktivitas/page.tsx`](../../web/app/produktivitas/page.tsx): merender komponen rekap produktivitas dan `WeeklyWorkloadCard` di rute `/produktivitas`.

### B. Perubahan yang Dilakukan pada `DUPL.md` §3 (`TC-LIVE-10`)
Pada [`DUPL.md`](../testing/DUPL.md) baris `106` (`TC-LIVE-10`), kolom berikut disempurnakan tanpa mengubah status **`NOT RUN`**:
- **Tujuan dan Data Masukan:** Memastikan cakupan eksplisit CRUD `/mata-kuliah`, CRUD agenda dan penanda kepadatan `DT-06` pada `/kalender`, data tugas batas hari WIB (`23:55` vs `00:05 WIB`), tugas `ARCHIVED`, serta tugas aktif 7 hari dengan `estimasi_menit` (termasuk kondisi total `>= 1200` menit dan kedekatan UTS/UAS `>= 3` tugas aktif).
- **Langkah Pengujian (`1..5`):** Menambahkan langkah eksplisit membuka `/produktivitas`, memverifikasi klasifikasi tepat waktu vs terlambat berdasar zona `Asia/Jakarta` (WIB) serta distribusi 4 kuadran, memverifikasi `WeeklyWorkloadCard` (pengecualian `DONE`/`ARCHIVED`, total menit, dan peringatan *overload*), lalu mengubah status atau `estimasi_menit` dan memuat ulang `/produktivitas` serta `/kalender` untuk menguji konsistensi.
- **Hasil yang Diharapkan dan Catatan:** Menetapkan kriteria terukur per langkah dan menambahkan catatan bahwa penyempurnaan prosedur hanya melengkapi kesiapan uji dan **status tetap `NOT RUN`**.
- **RTM dan Snapshot §5 (`FR-PROD-01`, `FR-PROD-02`):** Diperbarui pada RTM baris `131–132` dan `DUPL` §5 baris `258–259` untuk merujuk prosedur `/produktivitas` dan `WeeklyWorkloadCard` pada `TC-LIVE-10` dengan status tetap **`NOT RUN`** (`Unit Tested`).

### C. Keterbatasan
Perubahan ini hanya memperbaiki kelengkapan skenario uji tertulis (`MANUAL_TEST`). Tidak ada bukti eksekusi browser *live* untuk `/mata-kuliah`, `/kalender`, maupun `/produktivitas`.

---

## 5. DOC-R11-C Resolution

Perbaikan konsistensi referensi `TC-LIVE-06` dan `TC-LIVE-10` dilakukan pada [`SKPL.md`](../requirements/SKPL.md) (`2.4.0` -> `2.4.1`) pada lokasi tepat berikut:

1. **§5 `FR-TASK-19` (`baris 267`) dan `FR-TASK-20` (`baris 268`):** Menegaskan bahwa keduanya belum memiliki cakupan `TC-LIVE-*` aktif di `DUPL.md` §3 dan rujukan historis `test-case.md` bukan bukti uji *live* (`Pending Live Verification`).
2. **§5 `FR-ACAD-03` (`baris 278`) dan `FR-ACAD-04` (`baris 279`):** Tetap menautkan `TC-LIVE-10` berstatus `NOT RUN` / `Pending Live Verification`.
3. **§5 `FR-DOC-15` (`baris 301`):** Menjelaskan bahwa meskipun struktur skema historis `202612260003` dicatat pada `2026-12-27`, uji transaksi Storage dan subpengujian versi PDF pada `TC-LIVE-06` tetap **`NOT RUN`** (`Pending Live Verification`), sedangkan catatan hasil `TC-LIVE-06` yang tersedia hanya `FR-PRIV-02`.
4. **§5 `FR-PROD-01` (`baris 338`) dan `FR-PROD-02` (`baris 339`):** Diselaraskan ke `TC-LIVE-10` (`NOT RUN`), dengan penegasan khusus pada `FR-PROD-02` bahwa penyempurnaan prosedur uji di `DUPL.md` §3 tidak membuktikan kelulusan UAT.
5. **§5 `FR-PRIV-01` (`baris 350`):** Salah rujuk ke `TC-LIVE-10` dicabut total; ditegaskan bahwa UAT UI *live* `/riwayat-aktivitas` belum memiliki cakupan `TC-LIVE-*` aktif di `DUPL.md` §3 dan rujukan historis `test-case.md` pada `TC-LIVE-06` bukan cakupan uji aktif `FR-PRIV-01`.
6. **§9 Ringkasan Penerimaan dan `Gerbang D` (`baris 800, 802, 814`):**
   - Baris *Dokumen dan Versioning (`baris 800`)* memisahkan status `FR-DOC-15` PDF-versioning `NOT RUN` pada `TC-LIVE-06` dari bukti `FR-PRIV-02`.
   - Baris *Profil, Produktivitas, Pengaturan, dan Privasi (`baris 802`)* mencabut tautan keliru `FR-PRIV-01` ke `TC-LIVE-10`, mengaitkan UAT `/produktivitas` (`FR-PROD-01..02`) secara tepat ke `TC-LIVE-10` (`NOT RUN`), dan menyatakan `FR-PRIV-01` belum memiliki cakupan `TC-LIVE-*` aktif.
   - `Gerbang D` (`baris 814`) tidak lagi mengelompokkan `FR-TASK-19/20` bersama `FR-ACAD-01..04` di bawah `TC-LIVE-10`; hanya `FR-ACAD-01..04` dan `FR-PROD-01..02` yang merujuk `TC-LIVE-10` (`NOT RUN`), `FR-DOC-15` pada `TC-LIVE-06` (`NOT RUN`), serta `FR-TASK-19/20` dan `FR-PRIV-01` dicatat eksplisit belum memiliki cakupan `TC-LIVE-*` aktif.

---

## 6. SKPL-RTM-DUPL Consistency

### A. Versi Dokumen (`GOV-VER-001`)
| Dokumen | Versi Sebelum | Versi Sesudah | Tipe Inkremen | Status Metadata | Aplikasi Target |
|---|---:|---:|---|---|---|
| [`SKPL.md`](../requirements/SKPL.md) | `2.4.0` | `2.4.1` | `PATCH` | `Draft` *(koreksi `DOC-R11-C`; tanpa klaim *Approved* baru)* | `v2.0.0` |
| [`traceability-matrix.md`](../testing/traceability-matrix.md) | `2.3.0` | `2.3.1` | `PATCH` | `Draft` *(koreksi `DOC-R11-A/B`; SSOT aktif)* | `v2.0.0` |
| [`DUPL.md`](../testing/DUPL.md) | `2.5.0` | `2.6.0` | `MINOR` | `Draft` *(penambahan prosedur `/produktivitas` `TC-LIVE-10` + sinkron snapshot `2.3.1`)* | `v2.0.0` |
| [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) | `1.0.0` | `1.1.0` | `MINOR` | `Draft` *(pemutakhiran `DOC-R11`, `DOC-R02`, `DOC-R03-A`, `EV-21`)* | `v2.0.0` |

### B. Kesetaraan Himpunan ID dan Snapshot `141/141`
- **Jumlah FR:** tepat **`87` unik** pada `SKPL.md`, `traceability-matrix.md`, dan `DUPL.md` §5 (`0` duplikat, `0` hilang).
- **Jumlah NFR:** tepat **`54` unik** pada `SKPL.md`, `traceability-matrix.md`, dan `DUPL.md` §5 (`0` duplikat, `0` hilang).
- **Perbandingan Baris RTM vs Snapshot DUPL §5:** **`141/141` identik per kolom** (`0` perbedaan pada seluruh 87 FR dan 54 NFR), serta tabel ringkasan RTM §1 dan DUPL §5.1.1 identik baris demi baris.
- **Label Uji Warisan Non-Atomik:** `TC-NODE-02..14`, `TC-API-*`, `DUPL-01_01`, `DUPL-21`, `DUPL-UX-06`, `QA-S1-03`, dan `QA-S2-API` dipertahankan utuh beserta catatan keterbatasannya pada RTM §1 tanpa mengarang skenario fiktif.

---

## 7. Test Coverage and Status Validation

Ringkasan kategori status verifikasi pada `traceability-matrix.md v2.3.1` §1 dan `DUPL.md v2.6.0` §5.1.1 tetap terjaga sepenuhnya selaras dengan perhitungan baris aktual:

- **FR (`87`):** `Live Verified` = **`40`**, `+ Live` = **`4`** *(total gabungan = **`44`**)*, `Unit Tested` = **`37`**, `Partial / Needs Alignment` = **`5`**, `Configured` = **`1`**.
- **NFR (`54`):** `Live Verified` = **`11`**, `Unit Tested` = **`23`**, `Partial / Needs Alignment` = **`5`**, `Inspected` = **`7`**, `Pending Live Verification` = **`6`**, `Blocked / Not Implemented` = **`2`**.

Pemetaan aktif `TC-LIVE-01..10` antara `DUPL.md` §3 dan RTM aktif pascakoreksi tercatat konsisten tanpa kenaikan status apa pun:

| ID Uji | Status Aktual di `DUPL.md` §3 | Cakupan di `DUPL.md` §3 | Pemetaan Aktif di RTM `v2.3.1` |
|---|---|---|---|
| `TC-LIVE-01` | `PASS historis (6 tabel); NOT RUN (14 tabel)` | `NFR-SEC-01,08; FR-AUTH-*, FR-DOC-*` | `FR-DOC-09`, `FR-PROF-03`, `NFR-SEC-01`, `NFR-SEC-03`, `NFR-SEC-08`, `NFR-PRV-02` |
| `TC-LIVE-02` | `PASS historis saja` | `FR-CHAT-*, NFR-SEC-11, NFR-REL-06` | `FR-CHAT-01,04,07,09`, `NFR-SEC-11`, `NFR-REL-06`, `NFR-PRV-02` |
| `TC-LIVE-03` | `PASS historis v1.0.0; tidak direproduksi pada revisi ini` | `NFR-PERF-01..04` | `FR-SUM-01,04`, `FR-CHAT-01`, `NFR-PERF-01..04` |
| `TC-LIVE-04` | `UNVERIFIED untuk rute P1/P2` | `NFR-UX-01..05` | `FR-UI-01`, `NFR-UX-01..05` |
| `TC-LIVE-05` | `PARTIAL; subtes hosting NOT RUN` | `FR-ADM-01..04, NFR-SEC-05` | `FR-ADM-01..04`, `NFR-SEC-05` |
| `TC-LIVE-06` | `PARTIAL; P2/stopwatch NOT RUN` | `FR-PRIV-02, FR-DOC-15, NFR-PRV-05` | `FR-DOC-15`, `FR-PRIV-02`, `NFR-PRV-05` *(tanpa `FR-TASK-19/20`, `FR-PRIV-01`)* |
| `TC-LIVE-07` | `NOT RUN` | `FR-AUTH-02` | `FR-AUTH-02` |
| `TC-LIVE-08` | `NOT RUN` | `NFR-PERF-05..07, NFR-REL-06` | `FR-TASK-14`, `FR-AI-01`, `NFR-PERF-05..07`, `NFR-REL-06` |
| `TC-LIVE-09` | `BLOCKED audit dependency; NOT RUN lainnya` | `NFR-SEC-15, NFR-NET-01..03, NFR-UX-02,06, NFR-REL-03` | `NFR-SEC-15`, `NFR-NET-01..03`, `NFR-UX-02,06`, `NFR-REL-03` |
| `TC-LIVE-10` | `NOT RUN` | `FR-ACAD-01..04, FR-PROD-01..02` | `FR-ACAD-01..04`, `FR-PROD-01..02` |

**Penegasan kejujuran pengujian:** Koreksi ini tidak menjalankan ulang *unit test suite* (`vitest`, `pytest`, `node --test`) maupun skenario UAT `TC-LIVE-*`. Status `NOT RUN`, `UNVERIFIED`, `BLOCKED`, dan `PASS historis` tetap dipertahankan apa adanya.

---

## 8. Audit Register Update

[`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) diperbarui secara terbatas dari **`1.0.0`** menjadi **`1.1.0`**:
- **§2 (`Audit Baseline`):** Diperbarui ke versi dokumen hasil koreksi (`SKPL.md 2.4.1`, `traceability-matrix.md 2.3.1`, `DUPL.md 2.6.0`) dan memperjelas pencatatan *working tree* pra-koreksi.
- **§5 (`Master Findings Register`):** Mengubah status `DOC-R02`, `DOC-R03`, `DOC-R03-A`, dan `DOC-R11` dari `OPEN` menjadi **`RESOLVED`** berdasarkan keterpenuhan keselarasan dokumentasi tanpa mengklaim kelulusan *live*; seluruh temuan lain di luar cakupan (`DOC-C01..C06`, `DOC-R01`, `DOC-R03-B..F`, `DOC-R04..R10`) dipertahankan tanpa modifikasi sepihak.
- **§5.1 (`Rincian Subtemuan DOC-R11`):** Mendokumentasikan `DOC-R11-A`, `DOC-R11-B`, dan `DOC-R11-C` sebagai rincian subtemuan di bawah induk `DOC-R11` (bukan ID temuan independen baru) beserta keterbatasan eksekusi *live* masing-masing.
- **§6 (`Evidence Register`):** Memperbarui `EV-10`, `EV-11`, `EV-14`, dan `EV-15` ke baseline pascakoreksi serta menambahkan **`EV-21`** (`AUTOMATED_TEST` — pemeriksaan statis `validate_doc_r11.py`).
- **§10 (`Next Audit Queue`) dan §11 (`Audit History`):** Menandai Prioritas 1 `DOC-R11` selesai pada `2026-12-29` dan mencatat riwayat `Controlled Correction DOC-R11` di §11.

---

## 9. Automated Validation Results

Validasi statis pascakoreksi dijalankan melalui skrip pemeriksaan read-only (`validate_doc_r11.py`) atas empat berkas yang dimodifikasi, dengan rincian pemeriksaan berikut:

1. **Integritas ID dan Jumlah (`87 FR` + `54 NFR`):** Ditemukan tepat `87` FR unik dan `54` NFR unik pada `SKPL.md`, `traceability-matrix.md`, dan `DUPL.md` §5 (`0` duplikasi, `0` ID hilang, himpunan ID identik antardokumen).
2. **Paritas RTM `v2.3.1` vs `DUPL.md v2.6.0` §5:** Hasil perbandingan sel demi sel menunjukkan **`0` perbedaan (`141/141` baris identik)** dan kesesuaian identik tabel ringkasan RTM §1 dengan `DUPL` §5.1.1.
3. **Verifikasi Aritmetika Kategori Status RTM:** Perhitungan ulang langsung dari baris aktual menghasilkan `{'Live Verified': 40, '+ Live': 4, 'Unit Tested': 37, 'Partial': 5, 'Configured': 1}` (`87 FR`) dan `{'Live Verified': 11, 'Unit Tested': 23, 'Partial': 5, 'Inspected': 7, 'Pending Live': 6, 'Blocked / Not Implemented': 2}` (`54 NFR`).
4. **Kepatuhan `DOC-R11-A/B/C`:** Terverifikasi bahwa `FR-TASK-19`, `FR-TASK-20`, dan `FR-PRIV-01` bebas dari `TC-LIVE-06`/`TC-LIVE-10` pada kolom aktif serta memuat `HISTORICAL REFERENCE — NOT COVERAGE` di kolom status; `TC-LIVE-10` di `DUPL` §3 memuat `/mata-kuliah`, `/kalender`, `/produktivitas`, `WeeklyWorkloadCard`, `WIB`, `DONE`, `ARCHIVED`, `1200`, dan tetap berstatus `NOT RUN`; dan `SKPL.md` bebas dari salah rujuk `TC-LIVE-10` maupun klaim `TC-LIVE-06` aktif pada ketiga ID tersebut.
5. **Struktur Tabel, Tautan, dan Kebijakan Editorial (`GOV-EDT-001`):** `0` tabel Markdown rusak (termasuk penanganan *escaped pipe* `\|` pada `NFR-REL-03`), `0` pelanggaran tanda `&` naratif di luar blok kode/kutipan UI, `0` path lokal Windows pada teks baru maupun pada `SKPL.md`/`traceability-matrix.md`/`DOCUMENTATION-AUDIT-REGISTER.md` *(satu path warisan pra-ada di `DUPL.md` §0 baris `12` ke berkas template di `Downloads` dicatat sebagai pengecualian pra-ada dari audit `DOC-C05`)*, dan pemeriksaan ulang penuh pascapembuatan laporan ini mengonfirmasi `0` tautan relatif patah (`0 failures`).

---

## 10. Files Changed

Hanya berkas dalam cakupan resmi `DOC-R11` yang dibuat atau diperbarui:

1. **Diubah — [`docs/requirements/SKPL.md`](../requirements/SKPL.md):** versi `2.4.0` -> `2.4.1` (`DOC-R11-C`, koreksi rujukan `TC-LIVE-06/10` pada §5, §9, dan `Gerbang D`).
2. **Diubah — [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md):** versi `2.3.0` -> `2.3.1` (`DOC-R11-A/B`, pencabutan `TC-LIVE-06` aktif dari `FR-TASK-19/20` dan `FR-PRIV-01`, label `HISTORICAL REFERENCE — NOT COVERAGE`, penegasan subtes PDF `FR-DOC-15` `NOT RUN`, serta penyelarasan `FR-PROD-01/02` ke `TC-LIVE-10`).
3. **Diubah — [`docs/testing/DUPL.md`](../testing/DUPL.md):** versi `2.5.0` -> `2.6.0` (`DOC-R11-B`, penambahan prosedur uji `/produktivitas` pada `TC-LIVE-10` dengan status `NOT RUN`, pemurnian catatan `TC-LIVE-06`, serta sinkronisasi penuh snapshot §5 terhadap RTM `v2.3.1`).
4. **Diubah — [`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md):** versi `1.0.0` -> `1.1.0` (pembaruan `DOC-R02`, `DOC-R03`, `DOC-R03-A`, `DOC-R11` + subtemuan §5.1, `EV-10/11/14/15`, `EV-21`, §10, dan §11).
5. **Dibuat — [`docs/audit/DOC-R11-CONTROLLED-CORRECTION-001.md`](DOC-R11-CONTROLLED-CORRECTION-001.md):** laporan koreksi terkontrol ini.

---

## 11. Files Preserved

Seluruh artefak di luar empat berkas target dan satu berkas laporan baru dipertahankan tidak tersentuh, termasuk seluruh modifikasi pengguna yang sudah ada:

- **Berkas `modified` pengguna yang dipertahankan utuh:** `docs/design/DPPL.md`, `docs/governance/RELEASE_BASELINE.md`, `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md`.
- **Dokumen uji dan QA lain (`READ-ONLY`):** `docs/testing/test-case.md`, `docs/testing/test-plan.md`, `docs/testing/DUPL_PahaMIn_v2.0.0.docx`, serta arsip `SUPERSEDED` `docs/qa/RTM_PahaMIn.md`.
- **Dokumen modular, manual, dan laporan audit sebelumnya (`READ-ONLY`):** `docs/requirements/*.md` selain `SKPL.md`, seluruh berkas `docs/design/` (`DPPL.md` beserta modifikasi awal pengguna tetap dipertahankan), `docs/user-manual/MANUAL-PENGGUNA.md` beserta 8 aset PNG, `docs/INVENTARIS-DOKUMENTASI.md`, serta seluruh berkas laporan audit sebelumnya di `docs/audit/`.
- **Kode sumber, basis data, dan ADR (`READ-ONLY`):** seluruh `web/`, `api/`, `backend/supabase/migrations/`, berkas unit test, konfigurasi runtime/CI, dan `docs/decisions/architecture-decision-records/*`.
- **Keamanan Git:** tidak ada `git reset`, `clean`, `stash`, `checkout`, `restore`, `commit`, `tag`, `push`, maupun `fetch`.

---

## 12. Remaining Issues

Meskipun seluruh butir koreksi `DOC-R11` telah selesai pada tataran keterlacakan dokumentasi, keterbatasan dan pekerjaan terbuka di luar cakupan `DOC-R11` tetap tercatat pada register:

1. **Pengujian *Live* dan UAT yang Tetap `NOT RUN` / `UNVERIFIED` / `BLOCKED` (`DOC-C01`, `DOC-C04`, `DOC-R09`):**
   - Seluruh skenario `TC-LIVE-01..10` belum dieksekusi ulang pada rilis `v2.0.0` / `HEAD main`: `TC-LIVE-10` (`/mata-kuliah`, `/kalender`, `/produktivitas` termasuk `FR-ACAD-01..04` dan `FR-PROD-01..02`), subtes versi PDF `FR-DOC-15` dan stopwatch `<= 10s` `NFR-PRV-05` pada `TC-LIVE-06`, uji isolasi 2 akun pada 14 tabel (`TC-LIVE-01`), Google OAuth (`TC-LIVE-07`), benchmark browser 100 tugas/5 PDF (`TC-LIVE-08`), *cron* 10 menit / audit dependensi `npm/pip-audit` / `axe-core` (`TC-LIVE-09`), serta hosting `/login -> /admin` dan `/maintenance` (`TC-LIVE-05`).
   - `FR-TASK-19`, `FR-TASK-20`, dan `FR-PRIV-01` saat ini berstatus `Pending Live Verification` dan belum memiliki definisi kasus uji `TC-LIVE-*` aktif pada `DUPL.md` §3; penyusunan skenario UAT baru bagi ketiganya menjadi tindak lanjut terpisah di luar cakupan `DOC-R11`.
2. **Tahap Konsolidasi Dokumentasi Berikutnya (Di Luar Cakupan `DOC-R11`):**
   - **`DOC-R04`:** Revisi terkontrol Tahap 3 atas `DPPL.md` (termasuk status/kontrak `POST /tasks/confirm` `DOC-C03` yang masih `OPEN`, sinkronisasi rujukan tabel `14`, dan selaras dengan `ADR-13`).
   - **`DOC-R05` dan `DOC-R06`:** Penyelarasan berkas modular `docs/requirements/*.md`, `docs/design/*.md`, dan pemecahan atomik label non-atomik/warisan di `test-case.md` (`TC-NODE-02..14`, `TC-API-*`, `DUPL-01_01`, `DUPL-21`, `DUPL-UX-06`, `QA-S1-03`, `QA-S2-API`).
   - **`DOC-R07`, `DOC-C05`, `DOC-R10`:** Audit `MANUAL-PENGGUNA.md`, regenerasi serta verifikasi visual menyeluruh `DUPL_PahaMIn_v2.0.0.docx` agar setara `DUPL.md v2.6.0`, dan penambahan metadata `Status` yang hilang pada berkas dukungan (`api-contract.md`, dll.).
   - **Perbaikan Kode Tertunda (`DEFERRED`):** Pemetaan error `P0001` (`ARCHIVE_QUOTA_EXCEEDED`/`ARCHIVE_REQUIRES_READY`) pada `ruang-paham-store.ts` serta peluasan i18n `FR-SET-04` di kode aplikasi.

---

## 13. Final Verdict

**Verdict untuk Koreksi Terkontrol `DOC-R11`:** **`RESOLVED`**

Seluruh tiga subtemuan `DOC-R11` (`DOC-R11-A`, `DOC-R11-B`, dan `DOC-R11-C`) beserta ketergantungannya pada keterlacakan dokumen (`DOC-R02`, `DOC-R03-A`) telah dikoreksi secara tuntas, divalidasi secara otomatis (`0` ketidaksesuaian `141/141` RTM–DUPL, `87 FR` + `54 NFR` utuh, `0` tautan atau tabel rusak), dan direkam pada [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) `v1.1.0` tanpa mengubah status `NOT RUN` maupun menyentuh berkas di luar ruang lingkup. Penilaian eksekusi *runtime* dan pekerjaan revisi Tahap 3 (`DPPL.md`) tetap dibedakan secara jujur sebagai bagian di luar koreksi ini.
