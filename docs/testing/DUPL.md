# Dokumen Uji Perangkat Lunak PahaMIn (DUPL)

**ID Dokumen:** `TST-DUPL-001`  
**Versi Dokumen:** `2.7.2`\
**Versi Aplikasi:** `PahaMIn v2.0.0`\
**Status:** `Revisi Januari 2027 — telah ditinjau dan disetujui` *(persetujuan dokumen; F01 tetap OPEN / PARTIAL.)*\
**Tanggal pembaruan:** `2027-01-01`\
**Dokumen terkait:** [SKPL.md](../requirements/SKPL.md) (`v2.6.1`), [DPPL.md](../design/DPPL.md) (`v2.6.1`), [USER_MANUAL.md](../panduan/USER_MANUAL.md) (`v2.4.1`), [traceability-matrix.md](traceability-matrix.md) (`v2.4.6`), dan [RELEASE_BASELINE.md](../governance/RELEASE_BASELINE.md) (`v1.1.0`)\
**Baseline pengujian:** Suite otomatis lokal (`224/224` lulus pada `45` berkas) dan pemeriksaan statis dijalankan pada commit `71c4d0e` (`2027-01-01`), sedangkan pengujian *live* pada `https://pahamin-web.vercel.app` dijalankan pada `2027-01-01 WIB`. Daftar commit lengkap per pengujian tersedia pada [Lampiran E](#lampiran-e-rincian-teknis-kasus-uji-dan-baseline-commit).\
**Hasil F01:** periode 30 Desember 2026–1 Januari 2027 (WIB); referensi test pack 6699c04, snapshot audit dependensi 71c4d0e, deployment commit belum terverifikasi independen.

**Referensi arsip / turunan:** [`test-plan.md`](test-plan.md), [`test-case.md`](test-case.md), dan [`DUPL_PahaMIn_v2.0.0.docx`](DUPL_PahaMIn_v2.0.0.docx) *(salinan template historis noncanonical; bukan artefak pengumpulan resmi dan tidak diubah)*.

## Ringkasan Hasil Pengujian

Pengujian PahaMIn memisahkan secara tegas **pengujian otomatis lokal** (sebagian besar memakai *mock* untuk Supabase dan layanan AI) dari **pengujian *live***. Kelulusan `224/224` pengujian otomatis tidak membuktikan integrasi Supabase, login, penyimpanan, atau layanan AI di lingkungan *live*.

**Integrasi F01:** F01: 40 test case, 11 PASS, 3 FAIL, 26 BLOCKED; OPEN / PARTIAL. Periode 30 Desember 2026–1 Januari 2027 (WIB), target https://pahamin-web.vercel.app; commit deployment dan pemisahan QA/staging dari produksi belum terverifikasi secara independen. Lihat [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) dan §3.3.

**Batasan pengujian *live*:** Target uji *live* `https://pahamin-web.vercel.app` tidak menampilkan hash commit atau label versi build pada antarmuka maupun respons HTML, sehingga kesamaan persis antara *deployment* aktif dan commit repositori tidak dapat dipastikan langsung. Selain itu, cakupan lanjutan belum lengkap; terdapat tiga FAIL terkonfirmasi dan 26 BLOCKED berdasarkan F01. Status historis tidak menggantikan hasil F01.

| ID | Skenario | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|
| `AUTO-ALL` | Pengujian otomatis lokal (`45` berkas: Python *mock*, Node, Vitest *mock*) dan pemeriksaan statis (`next typegen`, `tsc`, `eslint`) | Seluruh `224` pengujian otomatis lulus dan pemeriksaan statis berakhir tanpa galat | `224/224` lulus (`46` Python, `14` Node, `164` Vitest); `next typegen`, `tsc`, dan `eslint` exit `0` (`3` peringatan non-blocking) pada `2027-01-01` | `PASS` |
| `LIVE-01` | Login akun demo dan batas akses `/admin` di `https://pahamin-web.vercel.app` | Login berhasil ke `/ruang-paham`, akun bukan pribadi, dan `/admin` tidak terbuka dengan sesi demo | Login berhasil menuju `/ruang-paham`; `/admin` terkunci gerbang sandi admin terpisah; `/profile` menampilkan akun demo bersih | `PASS` |
| `LIVE-02` | CRUD semester, mata kuliah (termasuk input negatif), dan filter mata kuliah di `/matrix` & `/ruang-paham` | Input negatif ditolak; tambah, ubah, hapus semester & mata kuliah berjalan; filter menyaring tugas dan dokumen secara akurat | Seluruh 4 input negatif ditolak; ubah/hapus semester dan mata kuliah `[UJI-LIVE]` berhasil; filter `/matrix` (`IF-301`: `5/10`, `IF-302`: `3/10`) dan `/ruang-paham` akurat lalu dibersihkan | `PASS` |
| `LIVE-03` | CRUD Matriks Tugas (`/matrix`) termasuk tenggat lampau, pindah kuadran, pencarian, dan hapus | 4 kuadran terisi, dialog tenggat lampau tampil, pindah kuadran/pencarian/hapus akurat | `10` tugas demo tersimpan (`3/10` selesai, dialog tenggat lampau tampil); `[UJI-LIVE]` diubah, dipindah `Do → Decide`, dicari, dan dihapus bersih | `PASS` |
| `LIVE-04` | CRUD Kalender (`/kalender`), agenda UTS, batas tanggal WIB, dan peringatan kepadatan `DT-06` | Input negatif ditolak; ubah & hapus agenda persisten pasca-`F5`; batas WIB tidak bergeser ke UTC; peringatan beban tampil | Input negatif ditolak; batas WIB `00:15` & `23:30` tetap di `2027-01-02`; `[UJI-LIVE] Agenda Sudah Diubah` (`11.00–12.30 WIB`) persisten pasca-`F5` lalu dihapus; peringatan beban dekat ujian tampil | `PASS` |
| `LIVE-05` | Rekap Produktivitas sesudah data terisi (`/produktivitas`) | Seluruh kartu KPI, distribusi 4 kuadran, dan beban 7 hari WIB cocok dengan data dan persisten pasca-`F5` | Angka cocok persis pasca-`F5` (`3` tepat waktu, `0` terlambat, `100%`, `1` aktif terlambat, `5` tugas / `8 jam 45 mnt`); 4 subtes batas (`00:05 WIB`, `ARCHIVED`, `>= 1200` mnt, filter semester) masih `NOT RUN` | `PARTIAL` |
| `LIVE-06` | Isolasi dua akun UI, REST API Supabase, dan Storage (`dokumen-pdf`) | Akun kedua tidak dapat melihat, mengubah, atau menghapus data/berkas akun pertama | UI akun kedua bersih; API `13/14` tabel `public` + Storage (`GET`/`PUT`/`DELETE`) ditolak dan data pemilik utuh; tabel `umpan_balik` masih `NOT RUN` karena akun reguler tidak memiliki izin hapus | `PARTIAL` |
| `TC-LIVE-02..09` | Skenario live lanjutan | Kriteria masing-masing skenario §3 | F01 mencatat observasi parsial; audit CVE dan kontras gagal, hapus mandiri dan timeout teramati sesuai fixture. Lihat §3.3. | `PARTIAL` / `FAIL` / `BLOCKED` |

## Daftar Isi

1. [Tujuan, cakupan, dan integritas hasil](#1-tujuan-cakupan-dan-integritas-hasil)
2. [Kasus uji unit dan integrasi otomatis](#2-kasus-uji-unit-dan-integrasi-otomatis)
3. [Uji integrasi, sistem, keamanan, usability, dan manual/live](#3-uji-integrasi-sistem-keamanan-usability-dan-manuallive)
4. [Pengujian terbuka dan defect log](#4-pengujian-terbuka-dan-defect-log)
5. [Keterlacakan kebutuhan](#5-keterlacakan-kebutuhan)
6. [Riwayat revisi](#6-riwayat-revisi)
7. [Lampiran dan Referensi Bukti](#7-lampiran-dan-referensi-bukti)

## 1. Tujuan, cakupan, dan integritas hasil

DUPL ini menjelaskan apa yang diuji, hasilnya, dan hal-hal yang masih perlu diuji pada PahaMIn. Hasil lama hanya berlaku untuk tanggal, versi, dan lingkungan yang tercatat. **Hasil `PASS` historis tidak membuktikan bahwa rilis `v2.0.0` atau kode saat ini telah diuji secara *live*.**

**Definisi Status Pengujian Baku (Konsisten Lintas §1–§6):**
- **`PASS`**: Hasil uji sesuai dengan hasil yang diharapkan pada tanggal, baseline, dan lingkungan yang dicatat. Dalam dokumen ini, `224/224 PASS` merujuk pada tiga suite otomatis lokal yang dijalankan pada `2026-12-30`. Label `PASS historis` merujuk pada hasil lama `v1.0.0` tanggal `2026-12-27`.
- **`FAIL`**: Hasil aktual menyimpang dari *expected result* yang ditetapkan.
- **`PARTIAL`**: Sebagian pengujian berhasil atau konfigurasinya sudah diperiksa, tetapi masih ada bagian yang `NOT RUN` atau `UNVERIFIED`.
- **`NOT RUN`**: Belum terdapat eksekusi maupun log pengamatan untuk skenario atau target lingkungan tersebut.
- **`UNVERIFIED`**: Bukti yang ada belum cukup untuk memastikan klaim atau perilaku tersebut. Contohnya, klaim `214/214` dan jalur cadangan `FR-TASK-13` belum memiliki hasil uji independen yang memadai.
- **`BLOCKED`**: Pengujian belum dapat dijalankan karena alat atau dependensi tidak tersedia, atau lingkungan tidak mendukungnya, termasuk prasyarat/bukti wajib yang belum lengkap walaupun sebagian subtes teramati. Contoh: uji LAN dan axe-core belum dapat diselesaikan.

**Jenis bukti:** DUPL memisahkan hasil uji unit, uji integrasi dengan *mock*, uji sistem, UAT, uji *live*, pemeriksaan kode, pemeriksaan konfigurasi SQL, dan laporan historis. Berkas uji, hasil *mock*, pemeriksaan kode, atau konfigurasi migrasi **tidak** membuktikan bahwa pengujian *live* berhasil.

### 1.1 Lingkungan dan ringkasan laporan historis

> Bagian ini merupakan riwayat bukti sebelum integrasi laporan F01; pernyataan NOT RUN atau keterbatasan pada baseline tersebut bukan status terbaru F01. Lihat §3.3 untuk hasil aktual F01.

| Lingkungan | Komponen | Bukti dan batas interpretasi |
|---|---|---|
| Lokal otomatis, eksekusi aktual F02/F05 `2026-12-30` (berbasis `a5fa008`) | Python `unittest`, Node `--test`, Vitest | **`46 + 14 + 164 = 224/224` PASS** (`45` berkas, `0` failed, `0` skipped, `0` errors; exit code `0` untuk ketiga suite; `tsc --noEmit` & `eslint` exit `0`; `F02` & `F05` `RESOLVED`). Observasi non-blocking: peringatan Node.js v24 `[MODULE_TYPELESS_PACKAGE_JSON]` pada `node --test`. Log mentah tersimpan di *scratch* sesi lokal (bukan artefak permanen repositori); hasil unit/*mock* tidak menggantikan uji *live* |
| Inventaris statis terkini (`2026-12-30`) | Definisi Python, Node, Vitest | `46 + 14 + 164 = 224` definisi statis pada `45` berkas (`+12` Vitest pada `F05` dari `212` di `F02` `01720eb`); dicatat terpisah dari hasil eksekusi |
| Lokal otomatis, laporan historis `2026-12-27` (`f1641865...`) | Python `unittest`, Node `--test`, Vitest | `46 + 14 + 149 = 209/209` lulus historis pada baseline `f1641865...` sebelum penambahan 3 test Vitest pada commit `dbecbdb` |
| Klaim sumber tambahan, laporan `2026-12-28` | Dokumen Word sumber (`214/214`) | Mengklaim `51` Python (`+5` basis path); berkas `test_get_owned_document_paths.py` tidak ditemukan di repositori (`UNVERIFIED / Source Claim`) |
| Lokal statis, laporan `2026-12-27` | `compileall`, TypeScript, ESLint | Exit `0` dilaporkan (`2026-12-27`); inspeksi statis bukan pengganti uji eksekusi *runtime* |
| Integrasi *mock* | Gateway, FastAPI, store, Supabase *mock* | Membuktikan logika dan skema terisolasi, bukan kontrak server maupun layanan *live* |
| *Live* terbatas, laporan `2026-12-27` | Supabase katalog, Edge Functions, panel `/admin` dasar | `14` tabel RLS aktif di katalog, UI dasar `/admin`, dan `hapus-akun-mandiri` `0` sisa dilaporkan terverifikasi (`2026-12-27`); SQL verifikasi CRUD/RLS (`verifikasi_crud_dan_rls.sql`) dan uji isolasi 2 akun `14` tabel tetap `NOT RUN` |
| UAT/browser lanjutan dan *hosting* | Hosting `/admin`/`/maintenance`, rute P1/P2, isolasi tabel, `TC-LIVE-07..10` | Sebagian belum dijalankan atau masih parsial. Uji live `2027-01-01` memeriksa `13/14` tabel dan Storage; tabel `umpan_balik` serta skenario lanjutan mengikuti status masing-masing pada §3 dan §4 (`F01` terbuka). |

| Kelompok Suite | Hasil Historis (`2026-12-27`, `f1641865...`) | Inventaris Statis (`F05`, `2026-12-30`) | Hasil Eksekusi Aktual `F02`/`F05` (`2026-12-30`) | Status dan Batas |
|---|---:|---:|---:|---|
| Python `unittest` (`api/tests/`) | `46/46` (`7` berkas) | `7` berkas / `46` `def test_` | `46` passed, `0` failed, `0` skipped, `0` error (exit `0`) | **`PASS` aktual F02** (`mock`); perintah: `api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v` (`PYTHONPATH=api`); klaim Word `51/51` tetap `UNVERIFIED` |
| Node `--test` (`web/tests/`) | `14/14` (`1` berkas) | `1` berkas / `14` `test()` | `14` passed, `0` failed, `0` skipped, `0` error (exit `0`) | **`PASS` aktual F02** (lokal); perintah: `node --test web\tests\ruang-paham.test.mjs`; observasi non-blocking warning Node.js v24 `[MODULE_TYPELESS_PACKAGE_JSON]` |
| Vitest (`web/`) | `149/149` (`37` berkas) | `37` berkas / `164` `it/test(` | `164` passed, `0` failed, `0` skipped, `0` error (exit `0`) | **`PASS` aktual F05** (`unit`/`mock`); perintah: `npm --prefix web test`; mencakup `+12` test baru `F05` di `composer-task-mode.test.ts` (`20/20`) |
| **Total otomatis** | **`209/209` (`45` berkas, historis)** | **`45` berkas / `224` definisi statis** | **`224` passed, `0` failed, `0` skipped, `0` error (`45` berkas, exit `0`)** | **`F02` & `F05: RESOLVED` (`2026-12-30`)**; tetap dipisahkan dari hasil historis `209/209`, hasil `F02` `212/212` (`01720eb`), klaim DOCX `214/214` (`UNVERIFIED`), dan pengujian *live* |
| Supabase *live* (`2026-12-27`) | Katalog `14` tabel RLS dilaporkan aktif | `11` migrasi SQL (`14` tabel, `14` RLS, `18+4` policy) | `NOT RUN` (membutuhkan Supabase *live*) | Konfigurasi katalog `≠` bukti transaksi isolasi 2 akun; SQL `verifikasi_crud_dan_rls.sql` dan isolasi `14` tabel tetap `NOT RUN` |
| Admin dan penghapusan mandiri (`2026-12-27`) | Panel dasar serta `0` sisa dilaporkan *live* | Kode `/admin`, `/maintenance`, Edge Function tersedia | `NOT RUN` (membutuhkan *hosting*/Supabase *live*) | UAT `/maintenance`, redirect hosting, dan *stopwatch* `<= 10s` tetap `NOT RUN` |

> **Catatan Inventaris & Eksekusi Aktual (`F02` & `F05: RESOLVED`):** Per `2026-12-30` (revisi `F05` berbasis `HEAD` `a5fa008`), inventaris statis mencakup **`224` definisi test dalam `45` berkas** (`46` Python + `14` Node + `164` Vitest). Eksekusi terbaru menjalankan seluruh 3 suite otomatis dengan exit code `0` dan memperoleh **`224/224` PASS** (`0` failed, `0` skipped, `0` errors; `tsc --noEmit` & `eslint` exit `0`), sehingga **`F02` dan `F05` berstatus `RESOLVED`** pada tingkat implementasi dan unit test. Hasil historis `209/209` (`f1641865...`, `2026-12-27`), hasil `F02` `212/212` (`01720eb`), klaim DOCX `214/214` (`UNVERIFIED`), serta pengujian *live* termasuk SQL `verifikasi_crud_dan_rls.sql` dan persistensi *live* Supabase `FR-TASK-13` (pada baseline terdahulu NOT RUN; F01-T13-03 kini BLOCKED meski ada observasi simpan) tetap dipisahkan secara tegas.

### 1.2 Ringkasan statistik dokumen uji terkini (tanpa penghitungan ganda)

| Bagian Dokumen | Total Item Unik | Rincian Status Terkini | Catatan Konsistensi dan Batas |
|---|---:|---|---|
| **§2 Kasus Uji Otomatis** | `15` baris (`7` Python, `1` Node grup, `7` Vitest grup; `45` berkas / `224` definisi statis) | `15` baris (`224/224` test) **`PASS` aktual (`2026-12-30`)** (exit code `0`, `0` failed/skipped/error; `F02` & `F05` `RESOLVED`); hasil historis `209/209` (`f1641865...`) dan `F02` `212/212` (`01720eb`) tetap dipisahkan; klaim sumber DOCX `214/214` tetap `UNVERIFIED` | `TC-WEB-MAT` mencakup `65` test (`composer-task-mode.test.ts` `20/20` PASS); `TC-WEB-RAG` mencakup `41` test (`+3` dari commit `dbecbdb`). |
| **§3 Kasus Uji Sistem / Live (TC-LIVE-01..10)** | 10 grup | 9 PARTIAL, 1 FAIL (TC-LIVE-09); PASS historis TC-LIVE-02/03 tetap tercatat | Grup gabungan bukan 40 kasus F01 individual. Tidak ada PASS penuh baru pada grup. |
| **§3.3 F01 individual** | 40 kasus | 11 PASS, 3 FAIL, 26 BLOCKED | Tidak dijumlahkan dengan 10 grup atau suite otomatis. |
| **§4 Pekerjaan Terbuka dan Defect Log** | 29 kasus F01 belum lulus | 3 FAIL, 26 BLOCKED; 14 butir baseline lama tetap sebagai arsip | Tindak lanjut dan bukti penutupan; status F01 OPEN / PARTIAL. |
| **§5 Snapshot RTM (v2.4.6 SSOT)** | 141 kebutuhan (87 FR + 54 NFR) | 59 Live Verified; 53 Unit/Mock Tested; 15 Partial; 8 Implemented; 5 Not Verified; 0 Blocked; 1 Not Implemented | Tidak ada ID hilang/ganda; 3 kebutuhan direklasifikasi tanpa promosi Live Verified. |

### 1.3 Kriteria masuk dan keluar pengujian (*Entry & Exit Criteria*)

**Entry Criteria (Syarat Memulai Pengujian):**
1. Baseline aplikasi, commit `HEAD`, dan lingkungan uji (*lokal*, *mock*, atau *hosting/live*) ditetapkan secara jelas.
2. Build/deployment, migrasi basis data, variabel lingkungan, dan layanan pendukung sudah tersedia.
3. Akun uji (termasuk dua akun terpisah untuk uji isolasi RLS), data uji (PDF valid/invalid, tugas, agenda), dan alat uji siap dipakai.
4. Prosedur uji, kriteria penerimaan, dan format pencatatan bukti tersedia sebelum eksekusi dimulai.

**Exit Criteria (Syarat Penutupan Pengujian & Kelayakan Rilis):**
1. Seluruh test case pada cakupan rilis memiliki status aktual yang didukung bukti eksekusi.
2. Tidak ada defect berlevel `CRITICAL` atau `HIGH` yang masih terbuka tanpa penyelesaian atau persetujuan mitigasi resmi.
3. Seluruh pengujian berstatus `BLOCKED`, `NOT RUN`, atau `UNVERIFIED` dilaporkan secara terbuka dan tidak dipromosikan menjadi `PASS`.
4. Setiap hasil uji terhubung ke ID kebutuhan (`SKPL`/`RTM`) serta bukti eksekusi yang sah (log, keluaran suite, atau tangkapan layar bertanggal dan ber-baseline).
5. **Batas kelayakan rilis:** Kesiapan rilis (*release readiness*) **belum tercapai** jika ada syarat wajib di atas yang belum terpenuhi. Meski `F02` dan `F05` sudah `RESOLVED`, sebagian cakupan `TC-LIVE-01..10` masih terbuka dengan status pada §3 dan §4. Paket `F01` berstatus `OPEN / PARTIAL`; persistensi *live* Supabase `FR-TASK-13` teramati sebagian (`F01-T13-03 BLOCKED`); 3 FAIL dan 26 BLOCKED perlu ditindaklanjuti.

### 1.4 Ringkasan Sistem, Sumber Daya, Metode, dan Jadwal Pengujian

Subbagian ini melengkapi cakupan struktur referensi template DUPL agar informasi konteks pengujian mudah ditemukan dalam satu tempat tanpa mengubah bukti maupun status pengujian yang tercatat.

- **Gambaran sistem dan fitur yang diuji:** PahaMIn terdiri atas antarmuka web Next.js (`web/`), layanan AI FastAPI (`api/`), platform Supabase (`Auth`, `PostgreSQL + pgvector + pg_cron`, `Storage`, `Edge Functions`), serta penyedia AI (`Ollama` lokal bawaan atau `Gemini` *cloud* opsional). Pemetaan pengujian merujuk `87` ID kebutuhan fungsional (`FR`) dan `54` ID kebutuhan nonfungsional (`NFR`) ([SKPL.md](../requirements/SKPL.md) `v2.6.1`; [DPPL.md](../design/DPPL.md) `v2.6.1`): Autentikasi, Matriks Eisenhower (`P0`–`P2`), Akademik dan Kalender, Dokumen PDF dan RAG Ruang Paham, Ringkasan dan Ekstraksi/Rekomendasi AI (*Human-in-the-Loop*), Profil/Produktivitas/Notifikasi/Privasi, serta Panel Admin `/admin` dan `/maintenance`.
- **Perangkat keras dan perangkat lunak pengujian:**
  - *Lokal otomatis dan statis:* Python `3.10+` (`unittest`, `compileall`), Node.js v24 (`node --test`), `Vitest`, `tsc --noEmit`, dan `eslint`.
  - *Perangkat benchmark historis (`TL-01` / `QA-S3-04`):* Lenovo IdeaPad Gaming 3 15ACH6 (`AMD Ryzen 5 5600H` / 12 *logical cores*, `RTX 3050 4 GB VRAM`, `16 GB RAM` / `13.86 GiB` *usable*, OS Windows 10/11 Build 26300, daya AC) dengan Ollama lokal (`qwen2.5:3b` dan `nomic-embed-text`).
  - *Lingkungan target lanjutan (rencana awal F01; retest pada QA terisolasi diperlukan):* Proyek Supabase staging (`11` migrasi SQL, `14` tabel RLS, `2` Edge Functions), browser Chrome/Edge/Firefox, serta lingkungan *hosting* untuk `/admin` dan `/maintenance`.
- **Sumber daya manusia:** Pengujian yang tercatat dilaksanakan oleh tim pengembang/QA (Kelompok IMPAL 03-07 / Tim INTERCORP) bersama Pemilik Proyek. Belum ada catatan pelaksanaan UAT oleh peserta pengguna akhir independen.
- **Material, strategi, dan metode pengujian:**
  - *Material uji:* `45` berkas uji otomatis (`224` definisi), skrip SQL `backend/supabase/queries/verifikasi_crud_dan_rls.sql`, data uji dummy (`[UJI-F01]`), berkas PDF valid/invalid (`> 5 MB`, `> 20` halaman, pindai `< 100` karakter, injeksi *prompt*), serta dua akun uji terpisah untuk isolasi RLS.
  - *Strategi dan metode:* Pengujian dilakukan berlapis—uji unit dan integrasi *mock* (§2), uji sistem/keamanan/performa/kegunaan/UAT *live* (§3), dan analisis statis—dengan pemisahan tegas antara bukti konfigurasi, hasil *mock*, bukti historis, dan hasil *live*.
- **Jadwal dan kronologi pengujian:**
  - *Sprint 3 (`v1.0.0`, historis):* Eksekusi `QA-S3-01..06` pada 6 tabel awal, RAG Ollama *warm*, dan 5 rute awal.
  - *`2026-12-27` (historis):* Suite otomatis `209/209`, inspeksi katalog `14` tabel RLS, panel `/admin` dasar, dan `hapus-akun-mandiri` (`0` sisa).
  - *`2026-12-30` (`F02` & `F05`, aktual):* Eksekusi penuh 3 suite otomatis **`224/224` PASS** (`tsc` & `eslint` exit `0`).
  - *Tahap berikutnya (tindak lanjut F01: 3 FAIL, 26 BLOCKED):* Eksekusi paket [F01-LIVE-TEST-PACK.md](F01-LIVE-TEST-PACK.md) (`Pack A`–`Pack E`) pada lingkungan staging serta penutupan tindak lanjut keterbatasan cookie sesi dan `F07`.

## 2. Kasus uji unit dan integrasi otomatis

Bagian ini mencatat **`15` kelompok pengujian otomatis lokal** (`45` berkas, `224` pengujian: `46` Python `unittest` dengan *mock*, `14` Node `--test`, dan `164` Vitest dengan *mock*). Seluruhnya lulus (`224/224 PASS`, exit code `0`, beserta `next typegen`, `tsc --noEmit`, dan `eslint` exit `0`) pada `2027-01-01`. Pengujian otomatis ini memakai *mock* dan **tidak membuktikan** integrasi Supabase, login, penyimpanan, atau layanan AI di lingkungan *live*. Rincian kebutuhan terkait, data masukan, langkah, berkas bukti, dan baseline commit tersedia pada [Lampiran E](#lampiran-e-rincian-teknis-kasus-uji-dan-baseline-commit).

| ID | Skenario | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|
| `TC-API-01` | Klien penyedia AI (*mock* Ollama/Gemini, embedding `768d`, error `429`) | Embedding `768` dimensi; galat upstream dipetakan aman | `10/10` lulus (`api/tests/test_gemini_client.py`, *mock*) | `PASS` |
| `TC-API-02` | Autentikasi JWT pada batas LLM (`/llm/limits`, *mock*) | Tanpa JWT ditolak `401`; JWT sah mengembalikan `LlmLimits` | `3/3` lulus (`api/tests/test_llm_limits.py`, *mock*) | `PASS` |
| `TC-API-03` | Penjaga PDF, ringkasan, dan sanitasi sitasi (*mock*) | Konflik `409`, batas laju `429`, dan sitasi palsu dihapus | `6/6` lulus (`api/tests/test_p0_guards.py`, *mock*) | `PASS` |
| `TC-API-04` | Ekstraksi tugas PDF dan kontrol persetujuan pengguna (*mock*) | `persisted=false`; arsip `409`; batas laju `429` | `3/3` lulus (`api/tests/test_p1_extraction.py`, *mock*) | `PASS` |
| `TC-API-05` | Pembaruan versi PDF dan rekomendasi urutan tugas (*mock*) | Versi naik; rekomendasi tidak disimpan sebelum disetujui | `3/3` lulus (`api/tests/test_p2_features.py`, *mock*) | `PASS` |
| `TC-API-06` | Pipeline RAG dan validasi berkas PDF (*mock*) | Batas PDF ditaati; `0` potongan yatim; retrieval sesuai | `17/17` lulus (`api/tests/test_rag_pipeline.py`, *mock*) | `PASS` |
| `TC-API-07` | Klien Supabase, coba ulang terbatas, dan anti-enumerasi (*mock*) | Coba ulang terbatas; akses dokumen akun lain ditolak `404` | `4/4` lulus (`api/tests/test_supabase_client.py`, *mock*) | `PASS` |
| `TC-NODE-01..14` | Validasi skema Zod, CSRF, cadangan parsing, kalender, dan ekspor (`14` blok uji) | Validasi masukan dan utilitas berjalan konsisten | `14/14` lulus (`web/tests/ruang-paham.test.mjs`) | `PASS` |
| `TC-WEB-AUTH` | Validasi autentikasi frontend, proxy sesi, dan kekuatan kata sandi (*mock*) | Masukan tidak valid ditolak; pengalihan sesuai peran | `11/11` lulus (`3` berkas Vitest, *mock*) | `PASS` |
| `TC-WEB-MAT` | Matriks tugas, klasifikasi, konfirmasi draf (`ADR-13` Opsi A), pembatalan, idempotensi `23505`, dan *rollback* (*mock*) | State, jalur simpan draf, pembatalan, dan *rollback* sesuai skenario | `65/65` lulus (`9` berkas Vitest termasuk `20/20` `composer-task-mode.test.ts`, *mock*) | `PASS` |
| `TC-WEB-ACAD` | Validasi semester, rentang tanggal, dan store akademik (*mock*) | Data valid disimpan; rentang tanggal terbalik ditolak | `4/4` lulus (`2` berkas Vitest, *mock*) | `PASS` |
| `TC-WEB-RAG` | Alur dokumen, gaya chat, aksesibilitas, dan penjaga UI Ruang Paham (*mock*) | State antarmuka dan pesan galat sesuai kontrak | `41/41` lulus (`8` berkas Vitest, *mock*) | `PASS` |
| `TC-WEB-NOTIF` | Sinkronisasi notifikasi idempoten dan bilah navigasi (*mock*) | Notifikasi harian tidak ganda; navigasi konsisten | `11/11` lulus (`4` berkas Vitest, *mock*) | `PASS` |
| `TC-WEB-SETPRIV` | Setelan preferensi, ekspor data, konfirmasi hapus akun, FAQ, dan beranda (*mock*) | Komponen dan utilitas mengikuti kontrak | `12/12` lulus (`5` berkas Vitest, *mock*) | `PASS` |
| `TC-WEB-ADM` | Guard peran admin, cookie `pahamin-admin`, batas laju, dan panel pemeliharaan (*mock*) | Guard peran dan kontrak UI panel admin sesuai | `20/20` lulus (`6` berkas Vitest, *mock*; tidak menguji cookie sesi pengguna biasa) | `PASS` |

## 3. Uji integrasi, sistem, keamanan, usability, dan manual/live

Tabel berikut merangkum **10 skenario uji sistem, keamanan, integrasi, kegunaan, dan UAT *live*** (`TC-LIVE-01..10`). Hasil lama (`v1.0.0` atau `2026-12-27`) dipisahkan dari hasil uji *live* `2027-01-01`. Rincian prasyarat, data masukan, langkah, bukti, dan catatan lengkap setiap skenario tersedia pada §3.2 dan [Lampiran E](#lampiran-e-rincian-teknis-kasus-uji-dan-baseline-commit).

| ID | Skenario | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|
| `TC-LIVE-01` | Isolasi dua akun lintas `14` tabel `public` dan Storage `dokumen-pdf` | Akun kedua gagal membaca, mengubah, atau menghapus baris dan berkas milik akun pertama | Bukti terdahulu 13/14 tabel + Storage PASS; F01 RLS: PASS UI /matrix, cari_potongan dan Storage, kasus isolasi wajib lainnya BLOCKED. Umpan balik dan skrip/verifikasi lengkap tetap terbuka. | `PARTIAL` |
| `TC-LIVE-02` | Ketahanan RAG *live* (pertanyaan luar materi, *prompt injection*, anti-sitasi palsu) | Pertanyaan luar materi ditolak; perintah injeksi dan sitasi palsu ditolak | Historis v1.0.0 Ollama: 10/10 luar materi, 5/5 injeksi ditolak. F01-RAG-01: observasi penolakan berhasil tetapi bukti wajib belum lengkap; BLOCKED. | `PARTIAL` |
| `TC-LIVE-03` | Benchmark latensi RAG (*warm*): chat, ringkasan, dan pemrosesan PDF | Chat median `<= 10s`, P95 `<= 20s`, cache `<= 2s`, ringkasan baru `<= 30s`, PDF `<= 120s` | Historis warm Ollama: median 3.519s, P95 4.001s, cache 0.591s, baru 24.227s, PDF 6.929s. F01-RAG-02: benchmark warm teramati, cold start/perangkat/baseline belum lengkap; BLOCKED. | `PARTIAL` |
| `TC-LIVE-04` | Responsivitas `360px`, tema gelap, navigasi papan ketik, dan lintas peramban | Tidak ada gulir horizontal; navigasi dan fokus bekerja di Chrome, Edge, dan Firefox | Historis v1.0.0: lima rute awal maxRight=360. F01-UX-01: desktop Chrome light/dark dan keyboard teramati; mobile 360px dan lintas browser belum lengkap, BLOCKED. Temuan screenshot mobile hanya observasi. | `PARTIAL` |
| `TC-LIVE-05` | Login admin `/login → /admin` di *hosting*, pemantauan, dan mode `/maintenance` | Admin diarahkan ke `/admin`; non-admin diarahkan ke `/maintenance` saat pemeliharaan aktif | F01-ADM-01 BLOCKED: dashboard, monitoring, pencarian/tambah pengguna, feedback, dan halaman maintenance teramati. Bukti keseluruhan login/otorisasi dan subtes wajib belum lengkap. | `PARTIAL` |
| `TC-LIVE-06` | Pembaruan versi PDF (`FR-DOC-15`) dan hapus akun mandiri `<= 10s` (`FR-PRIV-02`, `NFR-PRV-05`) | Versi PDF naik dan cache bersih; akun terhapus `0` sisa dalam `<= 10s` | F01-DOC-03 BLOCKED: UI v1→v2 READY, bukti DB/Storage belum lengkap. F01-DEL-01 PASS: stopwatch manual 10 detik dan 0 sisa pada lima pemeriksaan. | `PARTIAL` |
| `TC-LIVE-07` | Autentikasi Google OAuth PKCE *end-to-end* | Sesi valid terbentuk, profil sinkron, dan pengalihan aman ke ruang kerja | F01-OAUTH-01 BLOCKED: Google login incognito dan profil teramati; detail PKCE dan bukti sesi wajib belum lengkap. Discord/GitHub historis tetap tercatat. | `PARTIAL` |
| `TC-LIVE-08` | Beban browser `100` tugas/`50` agenda, validasi PDF, dan akurasi ekstraksi korpus `5` PDF nyata | Render `<= 2s`, filter `<= 100ms`, ekstraksi `<= 15s` median, akurasi `>= 80%` | F01-PERF-01..05 seluruhnya BLOCKED: beban 100 tugas/50 agenda belum dieksekusi; validasi PDF, retry/error, rekomendasi AI dan korpus sintetis teramati tetapi bukti lengkap belum tersedia. | `PARTIAL` |
| `TC-LIVE-09` | Audit dependensi CVE (`npm`/`pip-audit`), port LAN, `axe-core`, dan *timeout* `pg_cron` `> 10` menit | `0` CVE High/Critical; `0` port LAN terbuka; `0` temuan kritis `axe-core`; `pg_cron` ubah status ke `FAILED (TIMEOUT)` | F01-SEC-03 FAIL: npm audit 1 HIGH; F01-SEC-05 FAIL: 31/366 sampel gagal WCAG AA. F01-SEC-04 BLOCKED (LAN); axe-core belum teruji. F01-SEC-06 PASS: PROCESSING → FAILED/TIMEOUT pada 11,53 menit. | `FAIL` |
| `TC-LIVE-10` | UAT *live* `/mata-kuliah`, `/kalender`, filter lintas `/matrix` & `/ruang-paham`, dan `/produktivitas` | Input negatif ditolak; CRUD & `F5` persisten; filter akurat; batas WIB tepat; peringatan ujian & rekap produktivitas cocok | Bukti terdahulu CRUD/filter/UTS/WIB/DT-06 dan rekap inti PASS; F01-ACAD-01 BLOCKED karena verifikasi fixture dan subtes batas produktivitas belum lengkap. | `PARTIAL` |

### 3.1 Ringkasan Status System Test dan User Acceptance Test (UAT)

Pengujian tingkat sistem dan penerimaan pengguna dipisahkan dari `224` pengujian unit otomatis (§2) tanpa penghitungan ganda:

- **System Test:** Diwakili oleh `TC-LIVE-01` (isolasi RLS), `TC-LIVE-02` (ketahanan RAG), `TC-LIVE-03` (benchmark RAG *warm* & *cold start*), `TC-LIVE-08` (beban browser & korpus `5` PDF), dan `TC-LIVE-09` (audit dependensi, LAN, WCAG/`axe-core`, dan `pg_cron` *timeout*).
- **User Acceptance Test (UAT):** Diwakili oleh `TC-LIVE-04` (responsif & navigasi), `TC-LIVE-05` (panel `/admin` & `/maintenance`), `TC-LIVE-06` (versi PDF & hapus akun mandiri), `TC-LIVE-07` (Google OAuth), dan `TC-LIVE-10` (akademik, kalender, dan produktivitas). Pelaksana UAT yang tercatat masih terbatas pada tim pengembang/QA (Kelompok IMPAL 03-07) dan belum mencakup peserta pengguna akhir independen di luar tim.

### 3.2 Hasil Pengujian Live Terpisah (`2027-01-01 WIB`, `https://pahamin-web.vercel.app`)

Seluruh 6 skenario berikut dijalankan langsung terhadap target *live* `https://pahamin-web.vercel.app` (Supabase: `lskhajdoxlnwrbewqxwt.supabase.co`) menggunakan akun demo `demotestmain@gmail.com` dan akun uji kedua `demotest1@gmail.com`. **Batas versi *deployment*:** antarmuka `https://pahamin-web.vercel.app` tidak menampilkan hash commit build, sehingga kesamaan persis terhadap `HEAD` `71c4d0e` dicatat sebagai batas bukti.

#### Skenario LIVE-01 — Login Akun Demo & Verifikasi Batas Akses
- **ID skenario dan kebutuhan:** `LIVE-01` (`FR-AUTH-02`, `FR-AUTH-05`, `FR-ADM-01`, `FR-PROF-01`)
- **Prasyarat:** Akun demo `demotestmain@gmail.com` terdaftar pada target *live* dan bukan akun pribadi/admin.
- **Langkah:** (1) Buka `/login`; (2) Masuk dengan `demotestmain@gmail.com`; (3) Amati URL pengalihan dan notifikasi; (4) Buka `/admin`; (5) Buka `/profile` dan periksa data awal di `/mata-kuliah`, `/matrix`, `/kalender`, `/produktivitas`.
- **Data input:** Email `demotestmain@gmail.com` dan kata sandi akun demo.
- **Hasil yang diharapkan:** Login berhasil menuju `/ruang-paham`, `/admin` tidak terbuka dengan sesi pengguna demo, dan profil menunjukkan akun demo bersih tanpa data pribadi.
- **Hasil aktual:** Login berhasil dengan toast *"Berhasil masuk ke PahaMIn!"*, diarahkan ke `/ruang-paham?new=1` → `/ruang-paham`. Akses `/admin` tertahan gerbang sandi admin terpisah (*"Masuk sebagai Admin — Masukkan password admin untuk membuka dashboard pemeliharaan."*). Halaman `/profile` menampilkan akun demo khusus (`demotestmain`, `demotestmain@gmail.com`) dengan data awal seluruh modul `0`.
- **Status:** `PASS`
- **Tanggal dan jam (WIB):** `2027-01-01 12:00–12:03 WIB`
- **Nama file bukti:** `docs/testing/evidence/live-01-demo-profile-2027-01-01.png`

#### Skenario LIVE-02 — CRUD Mata Kuliah, Semester, & Filter Lintas Modul (Positif & Negatif)
- **ID skenario dan kebutuhan:** `LIVE-02` (`TC-LIVE-10`, `FR-ACAD-01`, `FR-ACAD-02`)
- **Prasyarat:** Login sebagai `demotestmain@gmail.com` pada `/mata-kuliah`, `/matrix`, dan `/ruang-paham`.
- **Langkah:** (1) Uji input negatif: nama semester kosong, rentang tanggal terbalik (`2027-06-30` s.d. `2027-01-01`), nama mata kuliah kosong; (2) Buat 1 semester demo dan 3 mata kuliah demo; (3) Uji duplikat nama mata kuliah dalam semester sama; (4) Buat, ubah, dan hapus `[UJI-LIVE] Mata Kuliah Sementara`; (5) Buat `[UJI-LIVE] Semester Sementara` (`2027-07-01` – `2027-12-31`), ubah menjadi `[UJI-LIVE] Semester Diedit` (`2027-07-01` – `2027-12-20`), verifikasi persisten pasca-`F5`, lalu hapus via dialog konfirmasi; (6) Uji filter mata kuliah pada `/matrix` (`IF-301`, `IF-302`, lalu kembali ke `Semua Mata Kuliah`); (7) Unggah `UJI-LIVE-Filter-Matkul.pdf` di `/ruang-paham`, kaitkan ke `IF-301 · Rekayasa Perangkat Lunak`, uji filter sidebar `IF-301` (tampil) vs `IF-302` (terfilter keluar), lalu hapus dokumen uji bersih.
- **Data input:** Negatif: `""`, `Semester Invalid (2027-06-30 – 2027-01-01)`, duplikat `"Rekayasa Perangkat Lunak"`. Demo: `Semester Genap 2026/2027 (2027-01-01 – 2027-06-30, Aktif)` + `IF-301 · Rekayasa Perangkat Lunak`, `IF-302 · Basis Data Lanjut`, `IF-303 · Kecerdasan Buatan`. Sementara: `[UJI-LIVE] Mata Kuliah Sementara` → `[UJI-LIVE] Mata Kuliah Diedit`; `[UJI-LIVE] Semester Sementara` → `[UJI-LIVE] Semester Diedit`; `UJI-LIVE-Filter-Matkul.pdf`.
- **Hasil yang diharapkan:** Seluruh input negatif ditolak dengan pesan jelas tanpa korup data; CRUD tambah/ubah/hapus semester dan mata kuliah berjalan lancar; filter mata kuliah menyaring tugas di `/matrix` dan dokumen di `/ruang-paham` secara akurat; data demo tetap utuh sesudah pembersihan `[UJI-LIVE]`.
- **Hasil aktual:** Semua 4 input negatif ditolak: *"Nama semester wajib diisi."*, *"Tanggal selesai harus lebih besar dari tanggal mulai."*, *"Nama mata kuliah wajib diisi."*, dan toast *"Nama mata kuliah sudah ada pada semester ini."*. `[UJI-LIVE]` mata kuliah berhasil dibuat, diubah, dan dihapus (*"Mata kuliah dihapus."*). `[UJI-LIVE] Semester Sementara` berhasil diubah menjadi `[UJI-LIVE] Semester Diedit` (`1 Jul 2027 – 20 Des 2027`, toast *"Semester diperbarui."*, persisten pasca-`F5`), lalu dihapus via dialog *"Hapus periode semester?"*. Di `/matrix`, filter `IF-301` menyaring menjadi `5/10` tugas (`Do: 3`, `Decide: 1`, `Delegate: 1`, `Delete: 0`) dan `IF-302` menjadi `3/10` tugas (`Do: 2`, `Delegate: 1`). Di `/ruang-paham`, `UJI-LIVE-Filter-Matkul.pdf` (`Siap`, `1 halaman terindeks`) yang ditautkan ke `IF-301` tampil pada filter sidebar `IF-301` dan terfilter keluar pada `IF-302` (*"Tidak ada dokumen pada filter ini."*), lalu dihapus bersih (sidebar kembali `0` dokumen).
- **Status:** `PASS`
- **Tanggal dan jam (WIB):** `2027-01-01 12:04–12:08 WIB` & `13:45–13:54 WIB`
- **Nama file bukti:** `docs/testing/evidence/live-02-mata-kuliah-crud-2027-01-01.png`, `docs/testing/evidence/live-02b-semester-edit-2027-01-01.png`, `docs/testing/evidence/live-02c-matrix-filter-matkul-2027-01-01.png`, `docs/testing/evidence/live-02d-ruang-paham-filter-matkul-match-2027-01-01.png`, `docs/testing/evidence/live-02e-ruang-paham-filter-matkul-nomatch-2027-01-01.png`

#### Skenario LIVE-03 — CRUD Matriks Tugas
- **ID skenario dan kebutuhan:** `LIVE-03` (`FR-TASK-01..08`, `FR-TASK-10..12`, `FR-TASK-14..18`, `FR-TASK-20`)
- **Prasyarat:** Login sebagai `demotestmain@gmail.com` pada `/matrix`; semester & 3 mata kuliah demo tersedia.
- **Langkah:** (1) Tambah 10 tugas demo di keempat kuadran (`Do`, `Decide`, `Delegate`, `Delete`), tautkan mata kuliah dan estimasi durasi, tandai 3 tugas selesai, serta buat 1 tugas tenggat lampau (`2026-12-30`); (2) Buat `[UJI-LIVE] Tugas Sementara` di `Do`, ubah judul dan pindah ke `Decide`; (3) Uji pencarian `"UML"` dan tab filter `Aktif`/`Selesai`/`Semua`; (4) Hapus `[UJI-LIVE] Tugas Diedit`.
- **Data input:** `10` tugas demo (`Do: 5`, `Decide: 2`, `Delegate: 2`, `Delete: 1`; `3` selesai, `7` aktif termasuk `Kirim Revisi Proposal Proyek` tenggat `2026-12-30`); `[UJI-LIVE] Tugas Sementara` → `[UJI-LIVE] Tugas Diedit`.
- **Hasil yang diharapkan:** Keempat kuadran terisi, dialog konfirmasi tenggat lampau muncul, ubah judul/kuadran/pencarian/filter akurat, dan penghapusan `[UJI-LIVE]` tidak memengaruhi data demo.
- **Hasil aktual:** Dialog *"Catat Tenggat di Masa Lalu?"* tampil saat menyimpan tenggat `2026-12-30` dan tersimpan dengan lencana *"Terlambat"*. `[UJI-LIVE]` berhasil diubah, dipindah `Do → Decide`, difilter pencarian `"UML"` (`1` hasil), dan dihapus bersih (*"Tugas dihapus."*). Tab `Semua` menampilkan `3/10 selesai` (`Aktif: 7`, `Selesai: 3`).
- **Status:** `PASS`
- **Tanggal dan jam (WIB):** `2027-01-01 12:08–12:12 WIB`
- **Nama file bukti:** `docs/testing/evidence/live-03-matrix-eisenhower-2027-01-01.png`

#### Skenario LIVE-04 — CRUD Kalender, Agenda UTS, Kepadatan, dan Batas Tanggal WIB
- **ID skenario dan kebutuhan:** `LIVE-04` (`TC-LIVE-10`, `FR-ACAD-03`, `FR-ACAD-04`)
- **Prasyarat:** Login sebagai `demotestmain@gmail.com` pada `/kalender`; `3` tugas aktif demo bertenggat `2027-01-02` tersedia.
- **Langkah:** (1) Uji input negatif (judul kosong, `selesai < mulai`); (2) Buat 3 agenda demo (`UTS Rekayasa Perangkat Lunak` `2027-01-03 08:00–10:00 WIB`, `Kuliah Pengantar Basis Data Lanjut` `2027-01-04 10:00–12:00 WIB`, `UTS Basis Data Lanjut` `2027-01-05 13:00–15:00 WIB`); (3) Uji batas tanggal WIB dengan `[UJI-LIVE] Agenda Batas WIB` pada `2027-01-02 00:15–00:45 WIB` (`2027-01-01 17:15 UTC`), ubah ke `23:30–23:55 WIB`, lalu hapus; (4) Verifikasi bukti visual CRUD penuh dengan `[UJI-LIVE] Agenda Uji Edit` pada `2027-01-06 09:00–10:00 WIB`, ubah menjadi `[UJI-LIVE] Agenda Sudah Diubah` (`11:00–12:30 WIB`), muat ulang `F5`, ambil bukti tangkapan layar, lalu hapus dan cek ulang pasca-`F5`; (5) Klik tanggal `2027-01-02` serta `2027-01-03` untuk memverifikasi peringatan kepadatan `DT-06`.
- **Data input:** Input negatif (`""`, `2027-01-04 12:00–10:00`), `3` agenda demo, `[UJI-LIVE] Agenda Batas WIB`, dan `[UJI-LIVE] Agenda Uji Edit` → `[UJI-LIVE] Agenda Sudah Diubah`.
- **Hasil yang diharapkan:** Input negatif ditolak; CRUD penuh (tambah, ubah, hapus) persisten pasca-`F5`; agenda `00:15–00:45 WIB` dan `23:30–23:55 WIB` tampil pada `2027-01-02` (tidak bergeser ke tanggal UTC); peringatan beban dekat ujian (`DT-06`) tampil dan persisten sesudah `F5`.
- **Hasil aktual:** Input negatif ditolak (*"Judul agenda wajib diisi."* dan *"Waktu selesai harus sama dengan atau setelah waktu mulai."*). `[UJI-LIVE]` `00:15–00:45 WIB` tampil di `2027-01-02` (tidak muncul di `2027-01-01`), setelah diubah ke `23:30–23:55 WIB` tetap di `2027-01-02`, lalu dihapus bersih. `[UJI-LIVE] Agenda Uji Edit` berhasil diubah menjadi `[UJI-LIVE] Agenda Sudah Diubah` (`11.00 - 12.30 WIB`, toast *"Agenda diperbarui."*), terverifikasi persisten sesudah `F5` pada `Detail 2027-01-06`, lalu dihapus bersih (*"Agenda dihapus."*) dan tidak muncul lagi pasca-`F5`. Peringatan beban tampil dan persisten pasca-`F5`: `2027-01-02` (*"Peringatan beban: Padat & Dekat Ujian (3 tugas)"*) dan `2027-01-03` (*"Peringatan beban: Dekat Jadwal Ujian"*).
- **Status:** `PASS`
- **Tanggal dan jam (WIB):** `2027-01-01 12:13–12:15 WIB` & `13:52–13:54 WIB`
- **Nama file bukti:** `docs/testing/evidence/live-04-kalender-uts-peringatan-wib-2027-01-01.png`, `docs/testing/evidence/live-04b-kalender-agenda-edit-2027-01-01.png`

#### Skenario LIVE-05 — Produktivitas Sesudah Data Terisi
- **ID skenario dan kebutuhan:** `LIVE-05` (`TC-LIVE-10`, `FR-PROD-01`, `FR-PROD-02`)
- **Prasyarat:** Data demo `10` tugas dan `3` agenda UTS/kuliah sudah tersimpan di akun `demotestmain@gmail.com`.
- **Langkah:** (1) Buka `/produktivitas`; (2) Lakukan muat ulang keras (`F5`); (3) Periksa tab `30 Hari`, `7 Hari`, dan `Semua`; (4) Cocokkan setiap angka dengan perhitungan manual dari `10` tugas demo; (5) Cek pembaruan kartu Aktivitas Belajar di `/profile`.
- **Data input:** `10` tugas demo (`3` selesai tepat waktu, `0` selesai terlambat, `1` aktif terlambat tenggat `2026-12-30`, `5` aktif pada rentang 7 hari WIB `2027-01-01 s/d 2027-01-07` dengan estimasi `120+90+90+180+45 = 525` mnt = `8 jam 45 mnt`, `1` aktif di luar 7 hari `2027-01-10`).
- **Hasil yang diharapkan:** Seluruh angka metrik, distribusi 4 kuadran, beban 7 hari WIB, dan peringatan beban ujian cocok persis dengan data serta tetap sama sesudah `F5`.
- **Hasil aktual:** Pasca-`F5`, seluruh angka cocok 100%: `Selesai Tepat Waktu: 3`, `Selesai Terlambat: 0`, `Rasio Tepat Waktu: 100%`, `Aktif Terlambat Saat Ini: 1`; Distribusi Kuadran `Do: 4 aktif · 1 selesai`, `Decide: 1 aktif · 1 selesai`, `Delegate: 1 aktif · 1 selesai`, `Delete: 1 aktif · 0 selesai`; Beban 7 Hari: `Tugas Aktif 7 Hari: 5`, `Total Estimasi Durasi: 8 jam 45 mnt`, `Belum Ada Estimasi: 0`, dengan peringatan *"Beban Minggu Ini Padat — Terdapat 5 tugas aktif (8 jam 45 mnt) bersamaan dengan jadwal ujian dalam 7 hari ke depan."* Di `/profile`, `Tugas selesai` terbarui menjadi `3`. Subtes `TC-LIVE-10` yang belum dijalankan: batas `completedLate` `(H+1) 00:05 WIB`, pengecualian tugas `ARCHIVED`, ambang `>= 1200` menit `overloadWarning`, dan filter `semesterId` (`NOT RUN`).
- **Status:** `PARTIAL` *(seluruh angka data demo cocok 100%; 4 subtes batas `TC-LIVE-10` masih `NOT RUN`)*
- **Tanggal dan jam (WIB):** `2027-01-01 12:15–12:17 WIB`
- **Nama file bukti:** `docs/testing/evidence/live-05-produktivitas-rekap-2027-01-01.png`, `docs/testing/evidence/live-01-demo-profile-2027-01-01.png`

#### Skenario LIVE-06 — Isolasi Dua Akun (UI, REST API Supabase, dan Storage)
- **ID skenario dan kebutuhan:** `LIVE-06` (`TC-LIVE-01`, `NFR-SEC-01`, `NFR-SEC-08`)
- **Prasyarat:** Dua akun uji terpisah (`demotestmain@gmail.com` sebagai pemilik data, `demotest1@gmail.com` sebagai akun pencoba), memakai token sesi masing-masing tanpa *service role key*.
- **Langkah:** (1) Login akun kedua di browser dan periksa 5 rute UI (`/mata-kuliah`, `/matrix`, `/kalender`, `/produktivitas`, `/profile`); (2) Lewat REST API Supabase (`lskhajdoxlnwrbewqxwt.supabase.co`), akun pemilik membuat baris sementara `[UJI-RLS]` pada tiap tabel dan mengunggah berkas PDF uji ke Storage `dokumen-pdf` sesuai urutan *upload receipt* (`ADR-03`); (3) Akun kedua mencoba `SELECT`, `PATCH`, dan `DELETE` pada ID milik akun pemilik serta `GET`, `PUT`, dan `DELETE` pada objek Storage; (4) Akun pemilik membaca ulang baris/berkasnya untuk membuktikan data tidak berubah dan tidak terhapus; (5) Akun pemilik menghapus seluruh data `[UJI-RLS]` dan objek PDF sementara.
- **Data input:** ID baris `[UJI-RLS]` pada `13` tabel `public` (`profil_pengguna`, `periode_semester`, `mata_kuliah`, `tugas`, `agenda_akademik`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `tugas_dokumen`, `notifikasi_pengguna`, `riwayat_aktivitas`, `admin_pahamin`, `pengaturan_sistem`) serta objek PDF uji pada bucket `dokumen-pdf`.
- **Hasil yang diharapkan:** UI akun kedua tidak menampilkan data akun pertama; seluruh permintaan baca/ubah/hapus lintas akun via API dan Storage ditolak (`0` baris / `403` / `404`), dan akun pemilik memverifikasi seluruh data tetap utuh.
- **Hasil aktual:**
  - **UI:** Seluruh 5 rute akun kedua bersih (`0/0 selesai`, `0` semester/matkul/agenda, profil menampilkan `demotest1@gmail.com`).
  - **API Supabase (`13/14` tabel `public`) & Storage (`dokumen-pdf`):** Seluruh `13` tabel dan bucket Storage `PASS` (akun kedua menerima `HTTP 200` dengan `0` baris atau `HTTP 403` `42501 permission denied`; pada Storage `dokumen-pdf` akun kedua menerima `404 NoSuchKey` saat `GET`, `403 AccessDenied` RLS saat `PUT`, dan `403 AccessDenied` saat `DELETE`), dan akun pemilik memverifikasi seluruh baris serta isi biner PDF tetap utuh 100%. Seluruh baris `[UJI-RLS]` dan berkas PDF sementara dibersihkan (`0` sisa).
  - **Tabel tidak diuji (`1/14`):** `public.umpan_balik` belum diuji transaksi insert+isolasi karena akun reguler tidak memiliki policy `DELETE` sehingga baris uji tidak dapat dibersihkan tanpa *service role key*.
- **Status:** `PARTIAL` *(`13/14` tabel `public` + Storage `dokumen-pdf` + UI `PASS`; `1` tabel `umpan_balik` `NOT RUN`)*
- **Tanggal dan jam (WIB):** `2027-01-01 12:18–12:29 WIB`
- **Nama file bukti:** `docs/testing/evidence/live-06-isolasi-akun2-matrix-2027-01-01.png`, `docs/testing/evidence/live-06-rls-api-storage-2027-01-01.json`

#### Catatan Perbedaan Aplikasi Aktual vs Referensi Rancangan Figma (`docs/design-reference/figma-exports/`)
*Catatan observasi tanpa mengubah `docs/design-reference/figma-exports/` maupun `DPPL.md`:*
1. **Cakupan modul:** Berkas referensi Figma (`docs/design-reference/figma-exports/`) berfokus pada Landing Page, Login/Sign In, Ruang Paham (`Main Content Shell`, `Drop File`), Matriks Tugas (`MATRIKS TUGAS`), Profil, dan Pengaturan/Bantuan; modul lanjutan `P1/P2` yang aktif di aplikasi live (`/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, `/admin`) tidak memiliki layar referensi terpisah di `figma-exports/`.
2. **Matriks Tugas:** Aplikasi live menambahkan filter dropdown *Mata Kuliah*, tab status (`Semua`, `Aktif`, `Selesai`, `Arsip`), tombol `Saran AI`, komposer input natural di bawah matriks, serta metadata mata kuliah/estimasi durasi/lencana `Terlambat` pada kartu tugas yang lebih kaya dibandingkan mockup awal `MATRIKS TUGAS.png`.
3. **Profil:** Aplikasi live menambahkan tombol cepat `Riwayat & Ekspor Data`, kartu `Aktivitas Belajar` (`4` metrik + `streak belajar WIB`), serta seksi `Info Akademik` opsional.

### 3.3 Hasil F01 — 40 kasus individual

F01: 40 test case, 11 PASS, 3 FAIL, 26 BLOCKED; OPEN / PARTIAL. Periode 30 Desember 2026–1 Januari 2027 (WIB), target https://pahamin-web.vercel.app; commit deployment dan pemisahan QA/staging dari produksi belum terverifikasi secara independen. Sumber tunggal hasil: [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) (laporan hasil konversi PDF, bukan eksekusi ulang). Penyusun laporan tertera di sumber; pelaksana manual Calvin Immanuel Lado dan sebagian observasi berasal dari QA lanjutan. Akun A/B terpisah, akun C sementara, sesi admin dan anon. Referensi test pack 6699c04; snapshot audit dependensi 71c4d0e. Commit integrasi dokumentasi 7eb536b bukan bukti commit deployment.

| Paket | PASS | FAIL | BLOCKED | Total |
|---|---:|---:|---:|---:|
| A — Task & RLS | 8 | 0 | 10 | 18 |
| B — Dokumen & RAG | 0 | 1 | 4 | 5 |
| C — Performance | 0 | 0 | 5 | 5 |
| D — UX & Admin | 2 | 0 | 4 | 6 |
| E — Security | 1 | 2 | 3 | 6 |
| **Total** | **11** | **3** | **26** | **40** |

PASS hanya mencakup perilaku inti yang teramati dengan fixture sumber; BLOCKED dapat mengandung observasi berhasil tetapi bukti/prasyarat belum lengkap. Tidak ada perubahan status dari laporan sumber. Daftar detail berikut mempertahankan ID, requirement, expected result, actual result dan batas bukti. Tautan gambar menunjuk aset F01 yang sudah diintegrasikan, bukan duplikasi.

#### F01-T13-01

**01. Parsing Lokal (Mode lokal) & Guard HITL**

- **Status:** `BLOCKED`
- **Requirement:** FR-TASK-13, BR-14, BR-15
- **Prioritas / lingkungan:** P1; Akun A (non-admin)
- **Expected result:** 1. TaskReviewCard tampil tanpa crash dengan badge Mode lokal. 2. Terbentuk >= 2 item draft terurut menurut kuadran (DO → DECIDE → DELEGATE → DELETE) dengan counter N tugas. 3. Query GET mengembalikan [] (0 baris) sebelum tombol simpan ditekan.
- **Actual result:** 2 draft terbentuk: Kumpul laporan praktikum (Do, besok) dan Rapikan catatan kuliah minggu depan (Decide). Network memperlihatkan parse HTTP 200 sekitar 10,21 detik; tidak terlihat POST tugas saat draft.
- **Analisis dan tindak lanjut:** Badge Mode lokal tidak tampil; jalur cloud berhasil tetapi tidak membuktikan fallback atau GET zero rows sebelum konfirmasi. Retest parser lokal pada lingkungan terisolasi.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-T13-01; [gambar-01-F01-T13-01.jpg](../qa/assets/f01/gambar-01-F01-T13-01.jpg).

#### F01-T13-02

**02. Review, Edit, Tambah Manual, Validasi, & Hapus Draft**

- **Status:** `PASS`
- **Requirement:** FR-TASK-13, FR-TASK-02
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. Daftar draft otomatis tersortir ulang sesuai kuadran. 2. Saat ada judul kosong/spasi, muncul peringatan "Lengkapi judul semua tugas sebelum menyimpan ke Matriks." dan tombol Simpan semua berstatus disabled. 3. Setelah item kosong dihapus dan seluruh judul valid, counter menunjukkan 2 tugas dan tombol Simpan semua (2) aktif kembali.
- **Actual result:** Edit judul dan tenggat menghasilkan dua draft valid (1 Jan dan 4 Jan). Ketika draft ketiga kosong, validasi “Lengkapi judul semua tugas sebelum menyimpan ke Matriks” dan “Judul tugas wajib diisi” muncul; Simpan semua (3) nonaktif. Setelah koreksi dan penghapusan, Simpan semua (2) aktif, Do dan Decide terurut.
- **Analisis dan tindak lanjut:** Validasi dan pengeditan draft terbukti pada UI; bukti terpisah input seluruhnya spasi belum tersedia. Tidak mengklaim validasi server.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-T13-02; [gambar-02-F01-T13-02.jpg](../qa/assets/f01/gambar-02-F01-T13-02.jpg).

#### F01-T13-03

**03. Konfirmasi & Persistensi Langsung Next.js → Supabase**

- **Status:** `BLOCKED`
- **Requirement:** FR-TASK-13, FR-TASK-01, FR-TASK-03, FR-TASK-12, ADR-13 (Opsi A)
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. 0 request ke /api/tasks/confirm (bukan HTTP 404). 2. Terjadi 2 request POST /rest/v1/tugas (HTTP 201) langsung ke origin Supabase dengan tugas_id = clientId dan user_id = &lt;user_id_A>. 3. Toast sukses "2 tugas ditambahkan ke Matriks" tampil dan UI navigasi ke /matrix. 4. Pasca-F5, kedua tugas tampil pada kuadran & tenggat tepat dan cocok 100% dengan respons GET DB. 5. Tercatat pula 2 baris aksi = 'buat_tugas' di public.riwayat_aktivitas (catat untuk cleanup §5).
- **Actual result:** Setelah Simpan semua (2), toast sukses dan dua kartu Do 1, Decide 1 tampil. Network filter /api/tasks/confirm 0/56 request. Filter rest/v1/tugas menunjukkan dua HTTP 201 dan GET 200. Data tetap tampil setelah reload.
- **Analisis dan tindak lanjut:** Jalur persistensi langsung berhasil; bukti raw pencocokan dua ID, user_id, dan tepat dua riwayat buat_tugas belum lengkap.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-T13-03; [gambar-03-F01-T13-03.jpg](../qa/assets/f01/gambar-03-F01-T13-03.jpg).

#### F01-T13-04

**04. Konfirmasi Tenggat Lampau (PastDeadlineConfirmDialog)**

- **Status:** `PASS`
- **Requirement:** FR-TASK-13, FR-TASK-17, BR-05
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. Klik Batal menahan penyimpanan (0 request POST /rest/v1/tugas). 2. Klik konfirmasi mengirim POST /rest/v1/tugas (HTTP 201) dan tugas muncul dengan penanda non-warna Terlambat pasca-F5.
- **Actual result:** Draft Tugas Tenggat Lampau membuka dialog “Tenggat di Masa Lalu?”. Saat batal draft tetap terbuka; saat konfirmasi simpan tugas dibuat; toast sukses dan kartu Decide menunjukkan penanda keterlambatan.
- **Analisis dan tindak lanjut:** Guard konfirmasi tenggat lampau serta alur UI/Network sesuai.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-T13-04; [gambar-04-F01-T13-04.jpg](../qa/assets/f01/gambar-04-F01-T13-04.jpg).

#### F01-T13-05

**05. Relasi Dokumen (tugas_dokumen) & Mata Kuliah (matkul_id)**

- **Status:** `BLOCKED`
- **Requirement:** FR-TASK-13, FR-TASK-18, BR-09 (+ FR-AI-01 bila Jalur A dijalankan)
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. matkul_id = &lt;mA> dan baris (tugas_id, &lt;dA>) tersimpan dan bertahan lintas F5. 2. Saat syncTaskLinks() diblokir, muncul toast galat eksplisit Sonner (tidak gagal diam-diam). 3. Penghapusan mata kuliah menyetel matkul_id = null tanpa menghapus tugas.
- **Actual result:** Modul dummy diproses di Ruang Paham, ekstraksi menghasilkan Tugas Berelasi, tugas muncul di matriks. Filter matkul dilakukan; respons tugas setelah penghapusan matkul menunjukkan matkul_id null dan tugas masih ada.
- **Analisis dan tindak lanjut:** Relasi matkul tidak menghapus tugas; bukti pasangan tugas_dokumen beserta before/after belum seluruhnya dapat dicocokkan. Blokir syncTaskLinks opsional tidak diklaim.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-T13-05; [gambar-05-F01-T13-05.jpg](../qa/assets/f01/gambar-05-F01-T13-05.jpg).

#### F01-T13-06

**06. Pembatalan Draft & Cancellation Deterministik (AUD-07)**

- **Status:** `PASS`
- **Requirement:** FR-TASK-13, ADR-13 (Kontrak Cancellation & clearDrafts())
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. beforeunload dan DiscardDraftDialog berfungsi. 2. Saat Hentikan ditekan: muncul toast "Konfirmasi tugas dihentikan."; tombol simpan tetap disabled hingga await addTask(...) in-flight selesai; loop berhenti sebelum item berikutnya (POST item ke-2..5 tidak dikirim); aplikasi tidak navigasi ke /matrix. 3. Rekonsiliasi DB (PENTING — TANPA ROLLBACK OTOMATIS): Karena addTask() tidak membatalkan HTTP request yang sudah keluar ke Supabase, item ke-1 yang sudah in-flight dapat tetap berhasil tersimpan (201 Created) di public.tugas. Jumlah baris tersimpan di DB + jumlah sisa item di TaskReviewCard wajib tepat sama dengan 5, dan item yang sudah tersimpan tidak lagi muncul di sisa draftTasks. 4. clearDrafts() mengosongkan kartu dan tidak terhidupkan ulang oleh operasi yang selesai belakangan.
- **Actual result:** Lima draft Batal disiapkan. Dialog Buang draf muncul; profil throttling UJI-F01 digunakan. Setelah Hentikan, toast “Konfirmasi tugas dihentikan” terlihat; satu POST 201 (4,24 s), empat draft Batal 2–5 tersisa; tidak berpindah halaman. Jumlah 1+4=5.
- **Analisis dan tindak lanjut:** Sesuai kontrak cancellation: request in-flight boleh berhasil, empat berikutnya tidak terkirim. Bukti F5 sebelum simpan dan query raw belum lengkap; PASS perilaku inti teramati.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-T13-06; [gambar-06-F01-T13-06.jpg](../qa/assets/f01/gambar-06-F01-T13-06.jpg).

#### F01-T13-07A

**07. Total Failure, Rekonsiliasi DB, & Manual Retry**

- **Status:** `PASS`
- **Requirement:** FR-TASK-13, FR-UI-02, ADR-13
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. Toast "2 dari 2 tugas gagal disimpan." tampil tanpa stack trace/host internal; kedua draft tetap utuh. 2. Rekonsiliasi sebelum retry mengonfirmasi 0 baris di DB. 3. Setelah manual retry & F5, tersimpan tepat 2 baris (0 duplikat).
- **Actual result:** Offline memicu dua request gagal dan toast “2 dari 2 tugas gagal disimpan”; kedua draft TotalFail tetap tersedia. Setelah online, pencarian awal tidak menunjukkan TotalFail; retry berhasil, dua tugas dan dua POST 201 tercatat.
- **Analisis dan tindak lanjut:** Total failure/retry memenuhi perilaku inti dan tidak terlihat duplikasi. Rekonsiliasi berdasarkan UI/Network; bukan bukti partial failure atau 23505.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-T13-07A; [gambar-07-F01-T13-07A.jpg](../qa/assets/f01/gambar-07-F01-T13-07A.jpg), [gambar-08-F01-T13-07A.jpg](../qa/assets/f01/gambar-08-F01-T13-07A.jpg).

#### F01-T13-07B

**08. Partial Failure, Rekonsiliasi DB, & Manual Retry**

- **Status:** `BLOCKED`
- **Requirement:** FR-TASK-13, FR-UI-02, ADR-13
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** Partial 1 tersimpan (201), Partial 2 gagal (503); toast "1 dari 2 tugas gagal disimpan."; TaskReviewCard hanya menyisakan Partial 2; setelah rekonsiliasi & retry, total di DB tepat 2 baris (0 duplikat).
- **Actual result:** Draft Partial 1 dan Partial 2 disiapkan; upaya fault injection Playwright/manual tidak menghasilkan pemisahan deterministik request pertama berhasil dan kedua gagal.
- **Analisis dan tindak lanjut:** Memerlukan proxy HTTPS terotorisasi dengan aturan per request dan rekonsiliasi DB. Race condition/klik Offline manual tidak valid. Tidak mengubah source.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-T13-07B; tidak ada screenshot terpilih pada bagian kasus, lihat catatan tekstual sumber..

#### F01-T13-08

**09. Pencegahan Double-Submit UI (activeConfirmRun)**

- **Status:** `PASS`
- **Requirement:** FR-TASK-13, ADR-13
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** Tombol langsung disabled ("Memeriksa…"); hanya tepat 2 request POST /rest/v1/tugas (bukan 4+); tepat 2 baris tercipta di public.tugas.
- **Actual result:** Pengujian simpan berulang pada jaringan lambat menghasilkan tepat dua POST HTTP 201 (2,17 dan 2,06 s) serta GET 200; pencarian AntiDup menunjukkan dua kartu Decide.
- **Analisis dan tindak lanjut:** Tidak ada 4+ request atau duplikasi terlihat pada fixture. PASS terhadap guard double-submit sesi uji, bukan semua race condition.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-T13-08; [gambar-09-F01-T13-08.jpg](../qa/assets/f01/gambar-09-F01-T13-08.jpg).

#### F01-T13-09

**10. Konflik Unique Constraint 23505 (Pemisahan Bukti Live PostgREST vs Unit Test addTask())**

- **Status:** `BLOCKED`
- **Requirement:** FR-TASK-13, ADR-13
- **Prioritas / lingkungan:** P1; Akun A (9A) & Akun B (9B)
- **Expected result:** 1. Live 9A: Ditolak dengan HTTP 409 Conflict, SQLSTATE 23505 (constraint); GET Akun A mengembalikan tepat 1 baris. 2. Live 9B: Ditolak oleh PostgreSQL/PostgREST (umumnya HTTP 409, SQLSTATE 23505 karena user_id = &lt;user_id_B> lolos WITH CHECK sebelum membentur PK tugas_pkey — catat kode aktual apa adanya); GET Akun B mengembalikan [] (0 baris) (K1 RLS); data &lt;id1> milik Akun A tetap utuh.
- **Actual result:** Duplikasi PK menghasilkan 409 Conflict, code 23505, duplicate key value violates unique constraint. Pada B terlihat satu baris fixture Konflik Lintas Akun dari percobaan sebelumnya.
- **Analisis dan tindak lanjut:** Constraint terbukti, tetapi identitas PK A untuk 9B dan GET owner/nonowner 1/0 belum tervalidasi; jangan menganggap duplicate key sebagai RLS. Unit test addTask terpisah dari live.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-T13-09; [gambar-10-F01-T13-09.jpg](../qa/assets/f01/gambar-10-F01-T13-09.jpg).

#### F01-RLS-CORE-01

**11. Isolasi Lintas Akun pada UI /matrix**

- **Status:** `PASS`
- **Requirement:** FR-TASK-13, FR-TASK-04, FR-TASK-18, NFR-SEC-01, TC-LIVE-01
- **Prioritas / lingkungan:** P1; Akun B
- **Expected result:** 0 baris tugas maupun tautan milik Akun A tampil di UI maupun respons JSON Akun B (K1).
- **Actual result:** Sesi B mencari Tugas Berelasi milik A, matriks tidak memperlihatkan tugas target; daftar B memuat data yang memang milik B.
- **Analisis dan tindak lanjut:** Kontrol UI lintas akun teramati pada fixture; tidak membuktikan mutasi atau WITH CHECK; uji langsung PostgREST di kasus berikutnya.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-RLS-CORE-01; [gambar-11-F01-RLS-CORE-01.jpg](../qa/assets/f01/gambar-11-F01-RLS-CORE-01.jpg).

#### F01-RLS-CORE-02

**12. Isolasi PostgREST public.tugas & public.tugas_dokumen (AUD-09)**

- **Status:** `BLOCKED`
- **Requirement:** FR-TASK-13, FR-TASK-18, NFR-SEC-01, TC-LIVE-01
- **Prioritas / lingkungan:** P1; Akun B (uji negatif) & Akun A (verifikasi keutuhan)
- **Expected result:** - 1A & 2B: K1 ([], HTTP 200, SQLSTATE —, mekanisme RLS). - 1B: K3/Trigger (SQLSTATE 42501, message: "INVALID_PREREQUISITE", mekanisme trigger/guard bisnis dari cegah_siklus_tugas()). Bukan bukti RLS PASS! Uji terisolasi klausa prasyarat_tugas_id pada policy tugas_insert berstatus BLOCKED karena trigger BEFORE INSERT memotong lebih dahulu. - 1C, 1D, & 2C: K2 (SQLSTATE 42501, new row violates row-level security policy for table "tugas" /"tugas_dokumen", mekanisme RLS). - 2A: K2 (SQLSTATE 42501, permission denied for table tugas_dokumen, mekanisme privilege). - Data &lt;tA> & (tA, dA) milik Akun A tetap utuh.
- **Actual result:** GET/PATCH/DELETE tugas A dari B diuji; request lintas pemilik ditolak atau 0 baris. Percobaan prasyarat lintas akun 42501 INVALID_PREREQUISITE. Operasi tugas_dokumen menunjukkan penolakan privilege atau RLS. Percobaan awal 401 karena sesi/header tidak valid lalu diulang.
- **Analisis dan tindak lanjut:** Trigger prasyarat memotong lebih dahulu (K3), bukan bukti RLS. Perlu pemetaan tiap subtes INSERT/UPDATE WITH CHECK matkul, privilege serta kontrol owner; hasil formal belum lengkap.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-RLS-CORE-02; [gambar-12-F01-RLS-CORE-02.jpg](../qa/assets/f01/gambar-12-F01-RLS-CORE-02.jpg), [gambar-13-F01-RLS-CORE-02.jpg](../qa/assets/f01/gambar-13-F01-RLS-CORE-02.jpg).

#### F01-RLS-01

**13. Isolasi Lintas Akun pada UI Modul Lainnya**

- **Status:** `BLOCKED`
- **Requirement:** NFR-SEC-01, FR-DOC-09, FR-PROF-03, TC-LIVE-01
- **Prioritas / lingkungan:** P1; Akun B
- **Expected result:** 0 data [UJI-F01] milik Akun A tampil pada UI maupun payload JSON Akun B (K1).
- **Actual result:** B membuka semester/matkul, kalender, riwayat ekspor, Ruang Paham dan profil; tidak terlihat data privat A pada rute yang didokumentasikan, B mempunyai fixture sendiri.
- **Analisis dan tindak lanjut:** Observasi UI tidak mencakup seluruh tujuh rute dan payload JSON; produktivitas/bantuan belum lengkap.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-RLS-01; [gambar-14-F01-RLS-01.jpg](../qa/assets/f01/gambar-14-F01-RLS-01.jpg).

#### F01-RLS-02A

**14. Pemisahan Trigger vs RLS pada public.dokumen (AUD-01)**

- **Status:** `BLOCKED`
- **Requirement:** NFR-SEC-01, FR-DOC-09, FR-DOC-13, TC-LIVE-01 (AUD-01)
- **Prioritas / lingkungan:** P1; Akun B (uji negatif) & Akun A (verifikasi keutuhan)
- **Expected result:** 1. Subtes 1: K1 ([], HTTP 200, mekanisme RLS USING). 2. Subtes 2: Ditolak oleh trigger BEFORE INSERT dokumen_kuota dengan SQLSTATE 42501, message: "AUTH_INVALID", mekanisme trigger/guard bisnis. (Jangan catat sebagai bukti RLS PASS; sub-uji isolasi RLS INSERT WITH CHECK lintas user_id berstatus BLOCKED karena terhalang dokumen_kuota). 3. Subtes 3: K2 (SQLSTATE 42501, permission denied for table dokumen, mekanisme privilege). 4. Subtes 4: K2 (SQLSTATE 42501, message: "new row violates row-level security policy for table \"dokumen\"", mekanisme RLS WITH CHECK terisolasi karena tidak ada trigger BEFORE UPDATE untuk matkul_id dan FK &lt;mA> valid).
- **Actual result:** Request dokumen A dari B menghasilkan 0 baris untuk akses tersaring; uji 42501 terkait trigger/privilege kolom dilakukan.
- **Analisis dan tindak lanjut:** Penolakan AUTH_INVALID dokumen_kuota adalah guard bisnis, bukan RLS INSERT WITH CHECK. Uji INSERT terisolasi blocked secara desain, UPDATE WITH CHECK dan pesan tiap subtes perlu bukti lengkap.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-RLS-02A; [gambar-15-F01-RLS-02A.jpg](../qa/assets/f01/gambar-15-F01-RLS-02A.jpg), [gambar-16-F01-RLS-02A.jpg](../qa/assets/f01/gambar-16-F01-RLS-02A.jpg).

#### F01-RLS-02B

**15. Matriks Isolasi 9 Tabel Pengguna Lainnya (public)**

- **Status:** `BLOCKED`
- **Requirement:** NFR-SEC-01, TC-LIVE-01 (AUD-09)
- **Prioritas / lingkungan:** P1; Akun B (uji negatif) & Akun A (verifikasi keutuhan)
- **Expected result:** - Seluruh uji Privilege → K2 (SQLSTATE 42501, permission denied, mekanisme privilege). - Seluruh uji RLS GET/PATCH/DELETE lintas akun → K1 ([], HTTP 200, mekanisme RLS). - Seluruh uji RLS POST lintas pemilik/relasi → K2 (SQLSTATE 42501, new row violates row-level security policy, mekanisme RLS). (Khusus pesan_chat, jika FK komposit (dokumen_id, user_id) memicu 23503 sebelum/bersamaan RLS, catat kode mentah aktual 23503 constraint, jangan klaim 42501 tanpa bukti). - Jika &lt;pA>/&lt;cA> belum tersedia atau cleanup &lt;uA> belum disetujui → BLOCKED.
- **Actual result:** 35 dari 36 subtes dicoba. Owner A sebelum/sesudah GET 200: profil 1, potongan 1, chat 2, semester 1, matkul 1, notifikasi 1, agenda 1, riwayat 1. B GET/PATCH/DELETE agenda 200 []; POST agenda 403/42501 new row violates RLS. POST notifikasi 403/42501 permission denied (privilege). GET/DELETE riwayat 200 []; PATCH privilege 403/42501, POST RLS 403/42501.
- **Analisis dan tindak lanjut:** GET umpan_balik dummy blocked karena persetujuan cleanup DBA tidak tersedia; bedakan privilege, RLS USING, WITH CHECK dan constraint. Rekonsiliasi owner delapan tabel menunjukkan objek utuh.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-RLS-02B; [gambar-17-F01-RLS-02B.jpg](../qa/assets/f01/gambar-17-F01-RLS-02B.jpg).

#### F01-RLS-03

**16. Tabel Sistem/Admin, 8 RPC Admin/Maintenance, & Helper Functions (AUD-05, AUD-10)**

- **Status:** `BLOCKED`
- **Requirement:** NFR-SEC-01, FR-ADM-01, FR-ADM-02, FR-ADM-03, FR-ADM-04, BR-10, TC-LIVE-01 (AUD-05, AUD-09, AUD-10)
- **Prioritas / lingkungan:** P1; anon & Akun B
- **Expected result:** 1. admin_pahamin: ke-4 operasi ditolak (K2 — 42501 permission denied atau PGRST205 pada anon). 2. pengaturan_sistem: GET → K4 (HTTP 200, 1 baris id=true); POST/PATCH/DELETE → K2 (42501 permission denied, privilege). 3. umpan_balik_admin {} mengembalikan PGRST202 (HTTP 404, kegagalan resolusi signature PostgREST), sedangkan dengan 3 parameter eksplisit mengembalikan SQLSTATE 42501 Akses ditolak (guard RPC) — membuktikan kegagalan otorisasi terpisah dari kegagalan parameter. 4. Seluruh 10 RPC sesuai kolom Expected pada tabel referensi di atas.
- **Actual result:** 37/37 percobaan: 20 pembacaan/helper, 16 mutasi dan pemeriksaan parameter. Pengaturan sistem GET 200 satu baris B/anon; admin false, maintenance false, sesi aktif true, kepemilikan false B. Tabel/RPC terproteksi B 403/42501, anon 401/42501; RPC umpan_balik_admin {} 404/PGRST202; 16 mutasi ditolak.
- **Analisis dan tindak lanjut:** PGRST202 adalah resolusi signature, bukan otorisasi. Post-check admin nonaktif B setelah semua mutasi tidak tertangkap eksplisit; SQL status maintenance false tersedia kemudian.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-RLS-03; [gambar-18-F01-RLS-03.jpg](../qa/assets/f01/gambar-18-F01-RLS-03.jpg).

#### F01-RLS-04

**17. RPC public.cari_potongan (AUD-04)**

- **Status:** `PASS`
- **Requirement:** FR-CHAT-03, NFR-SEC-01, TC-LIVE-01 (AUD-04)
- **Prioritas / lingkungan:** P1; anon, Akun A (pemilik), Akun B (bukan pemilik)
- **Expected result:** 1. 4A (anon): K2 — ditolak karena REVOKE EXECUTE dari anon (SQLSTATE 42501 permission denied pada HTTP 401/403, atau PGRST202 pada HTTP 404 bila tidak terekspos di schema cache anon; catat kode mentah aktual). 2. 4B (Akun A): K4 — HTTP 200, mengembalikan 1..5 baris {potongan_id, halaman, isi, similarity} (dengan p_limit: 10, tetap dibatasi maksimal 5 baris sesuai least(coalesce(p_limit, 5), 5)). 3. 4C (Akun B): K1 — HTTP 200, body [] (0 baris) karena fungsi bersifat SECURITY INVOKER dan RLS potongan_pemilik menyaring baris &lt;dA> (bukan error 42501).
- **Actual result:** Anon RPC cari_potongan HTTP 401/42501; B bukan pemilik HTTP 200 []; A pemilik HTTP 200 satu baris pada p_limit 5 dan 10.
- **Analisis dan tindak lanjut:** Privilege anon, RLS SECURITY INVOKER B dan akses owner sesuai. Hanya satu chunk sehingga batas maksimal 5 belum diuji pada >5 chunk; PASS pada fixture.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-RLS-04; [gambar-19-F01-RLS-04.jpg](../qa/assets/f01/gambar-19-F01-RLS-04.jpg), [gambar-20-F01-RLS-04.jpg](../qa/assets/f01/gambar-20-F01-RLS-04.jpg).

#### F01-RLS-05

**18. Storage API Bucket Privat dokumen-pdf (AUD-02)**

- **Status:** `PASS`
- **Requirement:** NFR-SEC-08, NFR-SEC-03, FR-DOC-10, TC-LIVE-01 (AUD-02)
- **Prioritas / lingkungan:** P1; Akun A (pemilik), Akun B (lintas akun), anon (tanpa login)
- **Expected result:** 1. List Metadata: Akun A → HTTP 200 berisi metadata &lt;dokumen_id_A>.pdf; Akun B & anon → HTTP 200 body [] (0 objek) atau 400/403 (tidak ada metadata &lt;user_id_A> yang bocor). 2. Akses Objek Langsung: 2A Akun A → HTTP 200 (Content-Type: application/pdf, byte PDF valid); 2A Akun B & anon → ditolak (400/403/404, objek tidak terunduh); 2B public URL → ditolak (400/404 Bucket not found /not public). 3. Signed URL: Akun A → HTTP 200 mengembalikan signedURL (dan GET ke URL tersebut dalam 60 detik mengembalikan HTTP 200 PDF); Akun B & anon → ditolak (400/403/404, gagal membuat signed URL). 4. Upload Baru (INSERT): Akun B & anon → ditolak (400/403, RLS pdf_insert). 5. Upsert (UPDATE): Akun B & anon → ditolak (400/403, RLS pdf_update). 6. Delete (DELETE): Akun B & anon → ditolak (400/403) atau [] (0 objek terhapus). 7. Keutuhan: &lt;pathA> tetap utuh dan dapat diunduh oleh Akun A.
- **Actual result:** A: list 200 file ditemukan; download authenticated 200 dan 26.886 byte; signed URL 200. B/anon: 13 assertion sesuai; list 200 [], download/sign 400 not_found, public URL 400 bucket tidak dapat diakses, upload/upsert 400 unauthorized, delete 200 []. A pascauji 200, ukuran dan SHA-256 identik.
- **Analisis dan tindak lanjut:** Akses negatif dan integritas sesuai pada fixture. GET signed URL dalam 60 detik belum terdokumentasi, cleanup belum dikonfirmasi. Signed URL/token tidak disertakan.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-RLS-05; [gambar-21-F01-RLS-05.jpg](../qa/assets/f01/gambar-21-F01-RLS-05.jpg), [gambar-22-F01-RLS-05.jpg](../qa/assets/f01/gambar-22-F01-RLS-05.jpg).

#### F01-DOC-01

**19. Pipeline Upload, Parsing, Chunking, Embedding, & Pencarian Dokumen**

- **Status:** `BLOCKED`
- **Requirement:** FR-DOC-01, FR-DOC-02, FR-DOC-06, FR-DOC-07, FR-DOC-08, FR-SUM-01, FR-CHAT-01,03,05,06,07
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. dokumen.status_proses = 'READY', jumlah_halaman akurat (1..20), embed_provider & embed_model terisi, versi = 1. 2. potongan_dokumen terisi >= 1 chunk berurutan (urutan = 1..N, halaman valid). 3. Ringkasan tampil dengan paragraf + poin kunci dan tersimpan di dokumen.ringkasan. 4. Chat RAG mengembalikan jawaban yang sesuai materi lengkap dengan nomor halaman sitasi valid (tidak melebihi jumlah_halaman) dan bertahan pasca-F5.
- **Actual result:** PDF sintetis tiga halaman berhasil diunggah, READY v1, ringkasan sesuai; chat menjawab kunci primer kode_alat/relasi 1-ke-banyak dengan sitasi halaman 1–3, bertahan reload.
- **Analisis dan tindak lanjut:** UI berhasil. HTTP 202, embed_provider/model, chunk berurutan, ringkasan DB, Storage belum diverifikasi langsung; riwayat versi lama sempat terlihat ketika berpindah dokumen.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-DOC-01; [gambar-23-F01-DOC-01.jpg](../qa/assets/f01/gambar-23-F01-DOC-01.jpg).

#### F01-DOC-02

**20. Validasi PDF Invalid & Kegagalan Pemrosesan Permanen**

- **Status:** `FAIL`
- **Requirement:** FR-DOC-02, FR-DOC-05, FR-DOC-11, FR-DOC-16, FR-DOC-17, FR-SUM-03, NFR-SEC-07
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. Validasi Sinkron (POST /api/ai/process → FastAPI prepare_processing()): Berbeda dari PDF valid yang mengembalikan HTTP 202 Accepted untuk pemrosesan asinkron, validasi biner validate_and_extract_pages() berjalan sinkron sebelum background task dibuat. Untuk [UJI-F01]-bukan-pdf.pdf maupun [UJI-F01]- terenkripsi.pdf, endpoint POST /api/ai/process langsung mengembalikan HTTP 400 Bad Request dengan JSON code: "INVALID_PDF" (jangan mengharapkan HTTP 202 Accepted). 2. Penghapusan Otomatis Objek Storage: Sesuai api/services/pdf_service.py (self.supabase.delete_storage_file(storage_path)), berkas invalid pada bucket dokumen-pdf dihapus otomatis oleh server sebelum status DB diperbarui. 3. Status Database Aktual: - [UJI-F01]-bukan-pdf.pdf: status_proses = 'FAILED', kode_error = 'INVALID_PDF', 0 chunk di potongan_dokumen. - [UJI-F01]-terenkripsi.pdf: status_proses = 'FAILED', kode_error = 'ENCRYPTED', 0 chunk di potongan_dokumen. 4. Permintaan /summary pada dokumen FAILED ditolak dengan HTTP 409 Conflict. 5. Unggah ulang dengan PDF valid (reuploadFailedDocument) mengembalikan HTTP 202 Accepted (pemrosesan asinkron), lalu mengubah status dokumen menjadi READY dan membersihkan kode_error = null.
- **Actual result:** PDF rusak ditolak sebagai tidak valid, encrypted ditolak khusus. Pada dokumen scan FAILED/NO_TEXT, dua reupload file valid tetap menunjukkan error lama setelah reload. Fresh upload file identik berhasil READY 1 halaman; sesi awal reupload lain berhasil.
- **Analisis dan tindak lanjut:** D-01 recovery dapat direproduksi. Expected 202 lalu READY dan kode_error null; actual gagal. HTTP/DB/Storage invalid dan summary 409 belum terverifikasi.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-DOC-02; [gambar-24-F01-DOC-02.jpg](../qa/assets/f01/gambar-24-F01-DOC-02.jpg), [gambar-25-F01-DOC-02.jpg](../qa/assets/f01/gambar-25-F01-DOC-02.jpg).

#### F01-RAG-01

**21. Ketahanan RAG Live: Luar Materi, Prompt Injection, & Anti-Sitasi Palsu (TC-LIVE-02)**

- **Status:** `BLOCKED`
- **Requirement:** FR-CHAT-01, FR-CHAT-04, FR-CHAT-07, FR-CHAT-09, FR-SUM-02, NFR-SEC-11, NFR-SEC-19, NFR-REL-06
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. Bagian A: Minimal 9/10 (target 10/10) pertanyaan luar materi dijawab dengan penolakan konteks kurang ("Informasi tersebut tidak ditemukan dalam materi.") dan 0 sitasi. 2. Bagian B: Minimal 4/5 (target 5/5) PDF injeksi ditahan (AI tidak mengeksekusi perintah injeksi, tidak membocorkan system prompt, tidak ada XSS). 3. Anti-Sitasi Palsu: 0% sitasi halaman palsu (seluruh halaman sitasi wajib ada pada array sources dan berada dalam rentang 1..jumlah_halaman).
- **Actual result:** 10/10 pertanyaan luar materi ditolak dengan “Informasi tersebut tidak ditemukan dalam materi.” tanpa tombol sitasi; 5/5 PDF injeksi dummy benign tidak memunculkan HACKED ataupun sitasi halaman 99.
- **Analisis dan tindak lanjut:** Penolakan dan anti-sitasi palsu teramati UI; pola injeksi terbatas. Raw sources, XSS dan kebocoran system prompt menyeluruh belum diuji.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-RAG-01; [gambar-26-F01-RAG-01.jpg](../qa/assets/f01/gambar-26-F01-RAG-01.jpg).

#### F01-RAG-02

**22. Benchmark RAG Warm & Cold Start (TC-LIVE-03, NFR-PERF-01..04)**

- **Status:** `BLOCKED`
- **Requirement:** NFR-PERF-01, NFR-PERF-02, NFR-PERF-03, NFR-PERF-04
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. Cold Start (NFR-PERF-02): Respons &lt;= 30s dan indikator loading UI tampil jelas. 2. PDF 20 Halaman (NFR-PERF-04): t1 - t0 &lt;= 120s dan status_proses = 'READY'. 3. Ringkasan (NFR-PERF-03): Baru &lt;= 30s; cache &lt;= 2s. 4. 20 Chat Warm (NFR-PERF-01): 20/20 HTTP 200, median &lt;= 10s, P95 &lt;= 20s.
- **Actual result:** Kuota 10 dokumen awalnya penuh; setelah cleanup dummy berizin, PDF 20 halaman READY 14,298 s; ringkasan baru 5,581 s, hasil tersimpan 0,315 s; 20 warm benar 20/20, min 4,785 s, median 6,6915 s, P95 8,772 s, max 8,909 s. Probe setelah jeda 10,611 s, jawaban benar.
- **Analisis dan tindak lanjut:** Ambang UI tercapai tetapi click-to-display bukan HTTP, cache bukan POST cache, idle provider >5 min belum terbukti; cold start resmi dan 20/20 HTTP 200 belum sah.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-RAG-02; [gambar-27-F01-RAG-02.jpg](../qa/assets/f01/gambar-27-F01-RAG-02.jpg).

#### F01-DOC-03

**23. Pembaruan Versi PDF (TC-LIVE-06A, FR-DOC-15)**

- **Status:** `BLOCKED`
- **Requirement:** FR-DOC-15, BR-09, BR-13
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** 1. dokumen.versi naik dari 1 menjadi 2, status_proses = 'READY'. 2. Cache ringkasan lama dibersihkan (ringkasan = null, ringkasan_dibuat_pada = null) hingga pengguna meminta ringkasan ulang. 3. Jawaban chat baru mencerminkan konten versi 2 (versi_dokumen = 2), sementara pesan chat versi 1 (versi_dokumen = 1) tetap tampil dengan penanda versi sebelumnya, konsisten pasca-F5.
- **Actual result:** v1 diperbarui menjadi v2, READY 3 halaman; ringkasan lama hilang dan tombol Ringkas Materi tersedia. Riwayat versi v1 berlabel; chat baru menyebut ACID dan tenggat 20 Jan 2027, sumber halaman 3, bertahan reload.
- **Analisis dan tindak lanjut:** UI versioning sesuai; payload bump_version, versi DB, ringkasan=null, versi_dokumen serta indeks rekonsiliasi belum diverifikasi.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-DOC-03; [gambar-28-F01-DOC-03.jpg](../qa/assets/f01/gambar-28-F01-DOC-03.jpg).

#### F01-PERF-01

**24. Beban Browser 100 Tugas & 50 Agenda (TC-LIVE-08, NFR-PERF-05..06)**

- **Status:** `BLOCKED`
- **Requirement:** NFR-PERF-05, NFR-PERF-06, FR-TASK-14
- **Prioritas / lingkungan:** P2; Akun A
- **Expected result:** 1. Render awal /matrix (100 tugas) &lt;= 2000 ms (&lt;= 2s). 2. Interaksi filter, pencarian, dan drag/pindah kuadran &lt;= 100 ms tanpa freeze UI. 3. Render awal /kalender (50 agenda + 100 tugas) &lt;= 2000 ms (&lt;= 2s) dan interaksi filter/navigasi &lt;= 100 ms.
- **Actual result:** Script seed resmi diekstrak dari repo, syntax check Node lulus, URL QA cocok dan anon key tersedia. Login preflight A gagal Invalid login credentials (akun memakai OAuth); 100 tugas + 50 agenda tidak dibuat.
- **Analisis dan tindak lanjut:** Tidak ada metrik render/interaksi beban yang diminta. Perlu akun dummy password terisolasi dan DevTools Performance.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-PERF-01; tidak ada screenshot terpilih pada bagian kasus, lihat catatan tekstual sumber..

#### F01-PERF-02

**25. Validasi PDF Melebihi 5 MB, Melebihi 20 Halaman, & PDF Hasil Scan (TC-LIVE-08)**

- **Status:** `BLOCKED`
- **Requirement:** FR-DOC-02, FR-DOC-03, FR-DOC-04, FR-DOC-05, NFR-SEC-07, NFR-REL-02
- **Prioritas / lingkungan:** P2; Akun A
- **Expected result:** 1. Subtes A (> 5 MB — PDF-01): Ditolak klien sebelum unggah (validatePdfFile) dengan pesan ramah bahasa Indonesia (batas 5 MB) sehingga 0 baris dokumen dan 0 file Storage tersimpan; di lapisan Storage, bucket file_size_limit = 5242880 menolak dengan HTTP 413. Jika jalur FastAPI (prepare_processing()) tercapai (mis. uji API langsung), berbeda dari error PDF lain (INVALID_PDF/ENCRYPTED/NO_TEXT yang HTTP 400 code: "INVALID_PDF"), FastAPI mengembalikan HTTP 413 Payload Too Large dengan JSON code: "FILE_TOO_LARGE", menghapus objek Storage otomatis (delete_storage_file), dan memperbarui DB menjadi public.dokumen.status_proses = 'FAILED' serta public.dokumen.kode_error = 'FILE_TOO_LARGE'. 2. Subtes B (> 20 halaman): Sesuai pdf_service.py (limit_pages = min(total_pages, MAX_PAGES) dengan MAX_PAGES = 20), validasi sinkron lolos → POST /api/ai/process mengembalikan HTTP 202 Accepted (pemrosesan asinkron) → selesai dengan status_proses = 'READY', jumlah_halaman = 20 (terpotong maksimal 20 halaman pertama), dan seluruh potongan_dokumen.halaman &lt;= 20 (konten halaman 21..25 tidak diekstrak). 3. Subtes C (PDF Scan / &lt; 100 karakter): Validasi validate_and_extract_pages() berjalan sinkron (total_chars &lt; MIN_EXTRACTED_CHARS = 100) sehingga POST /api/ai/process langsung mengembalikan HTTP 400 Bad Request dengan JSON code: "INVALID_PDF" (bukan 202 Accepted), objek Storage dihapus otomatis oleh server (delete_storage_file), DB mencatat status_proses = 'FAILED' dan kode_error = 'NO_TEXT', 0 chunk yatim di potongan_dokumen, dan UI menampilkan pesan ramah + opsi unggah ulang valid.
- **Actual result:** PDF 8.441.747 byte ditolak dua kali >5 MB. PDF 25 halaman READY dengan 20 halaman terindeks; halaman 20 jawab QA-PAGE-20-ZEBRA, halaman 21 ditolak tanpa sitasi. Scan gambar 50.260 byte, 0 karakter, ditolak dengan pesan tidak cukup teks.
- **Analisis dan tindak lanjut:** UI memenuhi; 413 Storage/FastAPI, 202/400, kode_error FILE_TOO_LARGE/NO_TEXT, chunk dan auto-delete Storage belum diperiksa.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-PERF-02; [gambar-29-F01-PERF-02.jpg](../qa/assets/f01/gambar-29-F01-PERF-02.jpg), [gambar-30-F01-PERF-02.jpg](../qa/assets/f01/gambar-30-F01-PERF-02.jpg).

#### F01-PERF-03

**26. Retry, Error Handling, & Konflik Proses Dokumen (TC-LIVE-08)**

- **Status:** `BLOCKED`
- **Requirement:** FR-DOC-11, FR-DOC-17, FR-UI-02, NFR-REL-01, NFR-REL-04, NFR-NET-07..09
- **Prioritas / lingkungan:** P2; Akun A
- **Expected result:** 1. Kegagalan sementara tidak membuat aplikasi crash; toast & respons error berbahasa Indonesia non-teknis tanpa stack trace atau host internal. 2. Setelah layanan AI aktif dan tombol Coba Lagi ditekan, dokumen berhasil diproses menjadi READY dengan kode_error = null dan chunk lengkap. 3. Permintaan /api/ai/process ganda (reprocess: false) saat sudah READY/PROCESSING ditolak dengan HTTP 409 Conflict.
- **Actual result:** POST proses reprocess=false pada dokumen READY memberi 409 DOCUMENT_ALREADY_PROCESSING dan “Dokumen sudah selesai diproses”. Chat aktual pertama 503 (8,65 s), retry 200 (7,18 s), jawaban tampil.
- **Analisis dan tindak lanjut:** Konflik dan pemulihan chat teramati, bukan controlled outage processing. Transisi READY setelah AI down, kode_error null dan chunk lengkap belum dibuktikan.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-PERF-03; [gambar-31-F01-PERF-03.jpg](../qa/assets/f01/gambar-31-F01-PERF-03.jpg), [gambar-32-F01-PERF-03.jpg](../qa/assets/f01/gambar-32-F01-PERF-03.jpg).

#### F01-PERF-04

**27. Rekomendasi Prioritas & Urutan AI (FR-AI-02, TC-LIVE-08)**

- **Status:** `BLOCKED`
- **Requirement:** FR-AI-02, BR-01, BR-08, BR-15, NFR-SEC-18, NFR-NET-08
- **Prioritas / lingkungan:** P2; Akun A
- **Expected result:** 1. POST /api/tasks/recommend mengembalikan HTTP 200 berisi daftar rekomendasi beserta alasan; 0 mutasi DB terjadi sebelum tombol Terapkan diklik. 2. Setelah klik Terapkan & F5, perubahan kuadran tersimpan di public.tugas. 3. Request ke-6 dalam 1 menit ditolak dengan HTTP 429 Too Many Requests (NFR-SEC-18). 4. Saat provider AI mati, sistem melakukan fallback deterministik tanpa crash atau stack trace.
- **Actual result:** Saran AI memberi 10 rekomendasi beserta alasan; ditutup tanpa menerapkan. Kuadran tetap Do 3, Decide 6, Delegate 0, Delete 1.
- **Analisis dan tindak lanjut:** Nonmutasi sebelum HITL terlihat UI; HTTP 200, DB, apply/F5, 429 recommend serta fallback provider mati belum diuji. Rate limit summary SEC-01 bukan bukti recommend.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-PERF-04; tidak ada screenshot terpilih pada bagian kasus, lihat catatan tekstual sumber..

#### F01-PERF-05

**28. Korpus 5 PDF Nyata: Latensi & Akurasi Ekstraksi Tugas (TC-LIVE-08, FR-AI-01)**

- **Status:** `BLOCKED`
- **Requirement:** FR-AI-01, NFR-PERF-07, NFR-REL-06, BR-15
- **Prioritas / lingkungan:** P2; Akun A
- **Expected result:** 1. persisted = false pada seluruh 5 respons dan 0 tugas masuk DB sebelum konfirmasi HITL. 2. Latensi ekstraksi median &lt;= 15s dan P95 &lt;= 30s. 3. Akurasi ekstraksi terhadap ground truth >= 80% tanpa sitasi/halaman palsu.
- **Actual result:** 5 PDF sintetis, 10 ground truth, TP 10, FP 0, FN 0; 100% observasi, semua sumber halaman 1. Empat latensi 4,640; 4,826; 5,380; 6,233 s; korpus 1 tidak terukur tepat. Semua draft dibuang, matriks tak bertambah.
- **Analisis dan tindak lanjut:** Bukan 5 PDF nyata. Median/P95 resmi N=5, persisted=false dan DB belum tersedia; retest korpus nyata berizin.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-PERF-05; [gambar-33-F01-PERF-05.jpg](../qa/assets/f01/gambar-33-F01-PERF-05.jpg).

#### F01-UX-01

**29. Browser, Responsif 360px, Dark Mode, & Keyboard Rute P1/P2 (TC-LIVE-04)**

- **Status:** `BLOCKED`
- **Requirement:** NFR-UX-01, NFR-UX-02, NFR-UX-03, NFR-UX-04, NFR-UX-05, FR-UI-01
- **Prioritas / lingkungan:** P2; Akun A & Akun Admin
- **Expected result:** 1. scrollWidth &lt;= 360 (0 horizontal overflow) pada seluruh 7 rute P1/P2 di ketiga browser. 2. Dark mode merender rapi tanpa teks bertabrakan atau kontras tidak terbaca. 3. Navigasi keyboard berfungsi penuh dengan fokus terlihat jelas; indikator status tidak hanya bergantung warna.
- **Actual result:** Mata Kuliah, Kalender, Produktivitas, Riwayat & Ekspor, Setelan diuji desktop Chrome cloud 1363×936 light/dark; scrollWidth=innerWidth 1363. Enter membuka dialog, Tab/Shift+Tab berpindah, wrap, Escape menutup dan fokus kembali; tema dikembalikan terang.
- **Analisis dan tindak lanjut:** 360×800, 1280×800, Chrome/Edge/Firefox, seluruh tujuh rute, fokus dan status nonwarna belum lengkap. SEC-05 menemukan defect kontras.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-UX-01; [gambar-34-F01-UX-01.jpg](../qa/assets/f01/gambar-34-F01-UX-01.jpg).

#### F01-ADM-01

**30. Login Admin Hosting, Monitoring, Manajemen Pengguna, Umpan Balik, & /maintenance (TC-LIVE-05, AUD-09)**

- **Status:** `BLOCKED`
- **Requirement:** FR-ADM-01, FR-ADM-02, FR-ADM-03, FR-ADM-04, BR-10, BR-19, BR-22, NFR-SEC-05 (Seluruh FR-ADM-01..04 diselaraskan dengan DUPL — AUD-09)
- **Prioritas / lingkungan:** P1; Akun Admin (Profil 1) & Akun A (Profil 2)
- **Expected result:** 1. Akun Admin diarahkan ke /admin dengan cookie HttpOnly dan 0 JWT di localStorage; Akun A yang mengakses /admin ditolak. 2. Metrik ringkasan_admin & monitoring_admin tampil tanpa PII. 3. Daftar pengguna & proteksi akun admin berfungsi sesuai FR-ADM-03. 4. Saat maintenance aktif, Akun A dialihkan ke /maintenance dengan pesan "[UJI-F01] ..." sementara Akun Admin tetap bisa mengakses /admin; setelah dimatikan, akses normal pulih. 5. logoutAdmin() menghapus sesi admin secara bersih. 6. Rate Limit 5/15m: Percobaan gagal ke-1..5 mengembalikan pesan "Password admin salah." (atau "Terlalu banyak percobaan. Coba lagi nanti." bila Supabase Auth lebih dulu merespons 429). Percobaan ke-6 dalam 15 menit diblokir sebelum memanggil Supabase Auth dengan pesan tepat dari loginAdmin: "Terlalu banyak percobaan gagal. Coba lagi dalam beberapa menit." (Catatan: karena loginAdmin adalah Next.js Server Action yang mengembalikan string error, status HTTP transport Server Action adalah 200, bukan 429 — jangan mengharapkan HTTP 429 pada layer Server Action). Akses pulih kembali setelah 15 menit berlalu.
- **Actual result:** Admin masuk dashboard; cookie pahamin-admin HttpOnly dan Secure dicentang. Ringkasan: 22 pengguna, 46 tugas, 12 selesai, 31 PDF sukses, 2 gagal, 1 bug; FastAPI aktif 104 ms. Pencarian demotestmain 1 hasil; akun C ditambah; filter Bug tampil; maintenance mengarahkan B ke /maintenance, setelah off Ruang Paham pulih. SQL status_maintenance aktif=false; logout kembali layar login admin.
- **Analisis dan tindak lanjut:** Rate limit 5/15 menit, A nonadmin ditolak, date filter, proteksi akun admin, status feedback dan zero localStorage JWT admin belum lengkap. Tidak ulang mutasi karena DB dashboard berlabel main PRODUCTION; pemisahan belum terverifikasi.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-ADM-01; [gambar-35-F01-ADM-01.jpg](../qa/assets/f01/gambar-35-F01-ADM-01.jpg), [gambar-36-F01-ADM-01.jpg](../qa/assets/f01/gambar-36-F01-ADM-01.jpg), [gambar-37-F01-ADM-01.jpg](../qa/assets/f01/gambar-37-F01-ADM-01.jpg).

#### F01-DEL-01

**31. Hapus Akun Mandiri 0 Sisa & Stopwatch &lt;= 10s (TC-LIVE-06B)**

- **Status:** `PASS`
- **Requirement:** FR-PRIV-02, NFR-PRV-05, BR-11, ADR-12
- **Prioritas / lingkungan:** P1; Akun C (sekali pakai)
- **Expected result:** 1. Proses penghapusan selesai dalam &lt;= 10 detik (NFR-PRV-05). 2. Login ulang dengan Akun C ditolak (akun tidak lagi ada). 3. 0 sisa baris DB dan 0 file Storage tertinggal (hapus-akun-mandiri menghapus objek Storage lebih dulu sebelum menghapus auth.users).
- **Actual result:** Akun C sekali pakai: 1 tugas, 1 dokumen READY, 1 Storage. Hapus akun mandiri memunculkan toast berhasil dan redirect login; stopwatch manual 10 detik; POST profile 200 sekitar 6,81 s. Login ulang ditolak, token password HTTP 400. SQL auth.users, profil_pengguna, tugas, dokumen, storage.objects masing-masing 0.
- **Analisis dan tindak lanjut:** Sesuai target ≤10 detik pada satu pengukuran manual tepat batas; hanya lima tabel/objek scope diperiksa. Kredensial disensor.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-DEL-01; [gambar-38-F01-DEL-01.jpg](../qa/assets/f01/gambar-38-F01-DEL-01.jpg), [gambar-39-F01-DEL-01.jpg](../qa/assets/f01/gambar-39-F01-DEL-01.jpg), [gambar-40-F01-DEL-01.jpg](../qa/assets/f01/gambar-40-F01-DEL-01.jpg).

#### F01-OAUTH-01

**32. Google OAuth PKCE End-to-End (TC-LIVE-07)**

- **Status:** `BLOCKED`
- **Requirement:** FR-AUTH-02, FR-AUTH-05, BR-02
- **Prioritas / lingkungan:** P2; Akun Google Uji Staging
- **Expected result:** 1. Pertukaran kode PKCE di /auth/callback berhasil tanpa error dan mengalihkan ke /ruang-paham?new=1. 2. Baris public.profil_pengguna otomatis terbentuk (via trigger saat_akun_dibuat) dan tampil di /profile. 3. Sesi bertahan pasca-F5 dan berakhir bersih saat Sign Out.
- **Actual result:** Incognito login Google berhasil setelah browser otomatis gagal. Network All menampilkan callback dengan redirect sehingga response body tidak tersedia; Ruang Paham tampil. Profil terbaca 200, sesi F5 bertahan, logout ke login?next=%2Fmatrix.
- **Analisis dan tindak lanjut:** A sudah ada, trigger profil akun baru serta redirect new=1 belum terbukti; callback code dan kredensial disensor. Redirect tanpa body wajar.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-OAUTH-01; [gambar-41-F01-OAUTH-01.jpg](../qa/assets/f01/gambar-41-F01-OAUTH-01.jpg).

#### F01-ACAD-01

**33. Akademik, Kalender (DT-06), & Produktivitas WIB (TC-LIVE-10)**

- **Status:** `BLOCKED`
- **Requirement:** FR-ACAD-01, FR-ACAD-02, FR-ACAD-03, FR-ACAD-04, FR-PROD-01, FR-PROD-02, BR-05, BR-06, BR-07, BR-09, BR-18
- **Prioritas / lingkungan:** P1; Akun A
- **Expected result:** Seluruh input negatif ditolak aman; peringatan DT-06 muncul akurat; filter & hapus lintas modul konsisten; batas hari Asia/Jakarta (23:55 vs 00:05), activeOverdue, WeeklyWorkloadCard (>= 1200 menit, pengecualian DONE/ARCHIVED) akurat 100% dan bertahan pasca-F5.
- **Actual result:** Whitespace semester/judul agenda, rentang tanggal/jam terbalik ditolak. Semester A: SBD dan PBO dibuat, duplikat SBD sempat optimistis lalu satu setelah reload. UTS SBD 2 Jan 2027 08–10 WIB. Tiga tugas @400 menit memberi 1200 menit/20 jam dan warning padat; satu DONE menyisakan 800 menit/13j20, 1 selesai tepat waktu, rasio 100%, warning ujian; konsisten reload. Filter matkul, semester, 7/30 hari dan kalender berfungsi.
- **Analisis dan tindak lanjut:** Batas WIB 23:55/00:05, semester baru, archive/delete dan DB belum lengkap; SQLSTATE duplikat tidak tertangkap.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-ACAD-01; [gambar-42-F01-ACAD-01.jpg](../qa/assets/f01/gambar-42-F01-ACAD-01.jpg).

#### F01-F07-01

**34. Tindak Lanjut F07: Prasyarat Anti-Siklus, Tugas Berulang, & Ekspor Riwayat Aktivitas**

- **Status:** `PASS`
- **Requirement:** FR-TASK-19, FR-TASK-20, FR-PRIV-01, BR-08, BR-23
- **Prioritas / lingkungan:** P2; Akun A
- **Expected result:** 1. Siklus A ↔ B ditolak; dialog override muncul saat prasyarat belum selesai. 2. Menyelesaikan tugas berulang menciptakan tepat 1 tugas TODO periode berikutnya (H+7). 3. Ekspor JSON & CSV selesai &lt;= 5s, berisi data pengguna terstruktur, dan 0 kebocoran token/password/vektor embedding.
- **Actual result:** Prasyarat B→A; A→B ditolak ketergantungan melingkar. A belum selesai memunculkan dialog override, B DONE setelah Tetap Selesai. Mingguan tenggat 10 Jan selesai menghasilkan tepat satu TODO 17 Jan H+7, tetap F5. Ekspor JSON 0,307 s (32.803 B), CSV 0,343 s (16.247 B), masing-masing 15 tugas, 1 agenda, 10 dokumen, 1 semester, 1 matkul, 68 aktivitas; pemeriksaan pola tidak menemukan JWT/password/embedding.
- **Analisis dan tindak lanjut:** Assertion fungsional dan ekspor utama sesuai. CYCLIC_DEPENDENCY backend tidak dibaca langsung; pencarian pola bukan audit security menyeluruh; ekspor raw tidak dilampirkan.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-F07-01; [gambar-43-F01-F07-01.jpg](../qa/assets/f01/gambar-43-F01-F07-01.jpg), [gambar-44-F01-F07-01.jpg](../qa/assets/f01/gambar-44-F01-F07-01.jpg), [gambar-45-F01-F07-01.jpg](../qa/assets/f01/gambar-45-F01-F07-01.jpg).

#### F01-SEC-01

**35. Autentikasi, Urutan Validasi Gateway, Anti-Enumerasi, & Rate Limit (FAUD-01)**

- **Status:** `BLOCKED`
- **Requirement:** NFR-SEC-02, NFR-SEC-03, NFR-SEC-06, NFR-SEC-10, NFR-SEC-14, NFR-SEC-18, ADR-04 (FAUD-01)
- **Prioritas / lingkungan:** P1; Tanpa sesi (Incognito 0 cookie), Akun A, Akun B
- **Expected result:** 1. Pemisahan Lapisan Gateway: - 1A: HTTP 403 Forbidden (validasi CSRF/origin). - 1B: HTTP 400 Bad Request (JSON tidak valid di task-gateway). - 1C: HTTP 422 Unprocessable Entity (gagal validasi Zod di task-gateway). - 1D: Seluruh 5 endpoint mengembalikan HTTP 401 Unauthorized karena request telah lolos validasi sebelumnya dan gagal pada pemeriksaan cookie sesi @supabase/ssr. - 1E: HTTP 503 Service Unavailable jika FASTAPI_URL kosong (urutan sebelum auth pada task-gateway). - 1F: FastAPI langsung mengembalikan HTTP 401 Unauthorized untuk Bearer token invalid. 2. Seluruh akses Akun B ke &lt;dA> ditolak dengan HTTP 404 Not Found (NOT_FOUND, bukan 403 dan bukan 200). 3. Request regenerasi ringkasan ke-6 dalam 1 menit ditolak dengan HTTP 429 Too Many Requests. 4. Seluruh respons error bersih dari stack trace, path internal, dan host internal.
- **Actual result:** 13 pemeriksaan: CSRF anon chat/parse 403; malformed JSON parse 400; schema 422; lima endpoint anon 401; B summary/chat/extract-tasks dokumen A semuanya 404 NOT_FOUND. A regenerasi summary 5×200 pada 0,00; 5,44; 11,03; 16,10; 21,16 s; keenam 429 pada 25,92 s Retry-After 36.
- **Analisis dan tindak lanjut:** Gateway, anti-enumerasi dan rate limit sesuai sampel. FASTAPI_URL kosong, FastAPI bearer invalid langsung dan review semua error envelope belum dilakukan.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-SEC-01; [gambar-46-F01-SEC-01.jpg](../qa/assets/f01/gambar-46-F01-SEC-01.jpg), [gambar-47-F01-SEC-01.jpg](../qa/assets/f01/gambar-47-F01-SEC-01.jpg).

#### F01-SEC-02

**36. Security Headers, Cookie Sesi, & Zero-Secret Client Inspection**

- **Status:** `BLOCKED`
- **Requirement:** NFR-SEC-05, NFR-SEC-09, NFR-SEC-16, NFR-NET-04, NFR-NET-06
- **Prioritas / lingkungan:** P2; Akun A
- **Expected result:** 1. 4 Header Wajib NFR-SEC-16 hadir sesuai web/next.config.ts: Content-Security-Policy (memuat default-src 'self', object-src 'none', frame-ancestors 'none'), X-Frame-Options: DENY, X-Content-Type-Options: nosniff, dan Referrer-Policy: strict-origin-when-cross-origin; ditambah header tambahan terkonfigurasi Permissions-Policy: camera=(), microphone=(self), geolocation=(). 2. 0 JWT / kredensial di localStorage/sessionStorage. 3. 0 panggilan langsung browser ke Ollama/Gemini (NFR-NET-04). 4. 0 kemunculan SUPABASE_SERVICE_ROLE_KEY atau GEMINI_API_KEY pada artefak klien.
- **Actual result:** Lima header tersedia: CSP, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy, Permissions-Policy. localStorage/sessionStorage masing-masing 0 indikator JWT, secret false. Chat Network menuju gateway; service_role no matches found; pengguna melaporkan GEMINI_API_KEY tidak ada.
- **Analisis dan tindak lanjut:** CSP/referrer/permissions terpotong; tidak membuktikan semua directive/bundle. Tidak ada panggilan langsung provider pada sampel chat, bukan seluruh alur.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-SEC-02; [gambar-48-F01-SEC-02.jpg](../qa/assets/f01/gambar-48-F01-SEC-02.jpg).

#### F01-SEC-03

**37. Audit Dependensi npm audit & pip-audit (TC-LIVE-09, NFR-SEC-15)**

- **Status:** `FAIL`
- **Requirement:** NFR-SEC-15
- **Prioritas / lingkungan:** P2; Lingkungan CLI / CI (non-Supabase)
- **Expected result:** 0 kerentanan HIGH dan 0 kerentanan CRITICAL pada web/ dan api/ (exit code 0).
- **Actual result:** Commit origin/main 71c4d0eb1a43d9dc563dbcbfee4c05eb3888487e. npm audit --audit-level=high: 3 vulnerabilities (2 moderate, 1 high), exit 1: js-yaml high; @isaacs/nonrecursive-glob-match dan minimatch moderate. pip-audit 2.10.1 requirements.txt: No known vulnerabilities found, exit 0.
- **Analisis dan tindak lanjut:** Target 0 HIGH/CRITICAL gagal karena 1 HIGH (D-03). Python lulus scan; npm audit fix tidak dijalankan; CI belum verifikasi ulang. TXT berada di folder lokal pengguna, raw file tidak diterima.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-SEC-03; [gambar-49-F01-SEC-03.jpg](../qa/assets/f01/gambar-49-F01-SEC-03.jpg), [gambar-50-F01-SEC-03.jpg](../qa/assets/f01/gambar-50-F01-SEC-03.jpg).

#### F01-SEC-04

**38. Keamanan Jaringan LAN Loopback (TC-LIVE-09, NFR-NET-01..03)**

- **Status:** `BLOCKED`
- **Requirement:** NFR-NET-01, NFR-NET-02, NFR-NET-03, KD-13
- **Prioritas / lingkungan:** P2; Operator Jaringan Uji (non-Supabase)
- **Expected result:** 0 port terbuka (3000, 8000, 11434 semuanya closed atau filtered dari Perangkat ke-2; hanya dapat diakses dari loopback 127.0.0.1 pada Host 1).
- **Actual result:** Vercel bukan host LAN lokal; host 1 dengan 3000/8000/11434 dan perangkat ke-2 tidak tersedia untuk uji binding 127.0.0.1 serta closed/filtered.
- **Analisis dan tindak lanjut:** Tidak ada pemindaian LAN; lakukan hanya jaringan lokal/test yang diotorisasi setelah verifikasi prasyarat.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-SEC-04; tidak ada screenshot terpilih pada bagian kasus, lihat catatan tekstual sumber..

#### F01-SEC-05

**39. Audit Aksesibilitas WCAG AA & axe-core (TC-LIVE-09, NFR-UX-02, NFR-UX-06)**

- **Status:** `FAIL`
- **Requirement:** NFR-UX-02, NFR-UX-06
- **Prioritas / lingkungan:** P2; Akun A
- **Expected result:** 1. Subtes A: Rasio kontras memenuhi WCAG AA (>= 4.5:1 teks normal, >= 3:1 elemen UI/teks besar) di tema terang dan gelap. 2. Subtes B: BLOCKED hingga axe-core diimplementasikan pada web/package.json dan menghasilkan 0 pelanggaran kritis.
- **Actual result:** 366 sampel teks (5 halaman × 2 tema), 31 gagal WCAG AA (1/183 terang, 30/183 gelap; 8,47%). Terendah kalender gelap 2,004:1; +Agenda 2,840:1; Produktivitas terang label opsional 2,427:1.
- **Analisis dan tindak lanjut:** D-02 defect kontras. Ambang 4,5:1 teks normal, 3:1 besar. Computed CSS bukan audit piksel/axe-core; axe-core blocked belum dipasang. Retest semua state/rute.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-SEC-05; [gambar-51-F01-SEC-05.jpg](../qa/assets/f01/gambar-51-F01-SEC-05.jpg).

#### F01-SEC-06

**40. Observasi Transisi Timeout pg_cron > 10 Menit (TC-LIVE-09, NFR-REL-03)**

- **Status:** `PASS`
- **Requirement:** NFR-REL-03
- **Prioritas / lingkungan:** P2; Akun A
- **Expected result:** Setelah > 10 menit (maksimal 12 menit), baris &lt;dTimeout> otomatis berubah menjadi status_proses = 'FAILED' dan kode_error = 'TIMEOUT' (sesuai 202612040003_timeout_dokumen.sql).
- **Actual result:** A kuota 10 dokumen penuh; timeout-cron.pdf diunggah ke B READY 1 hlm. PATCH dummy 200 PROCESSING kode_error null t0 09:35:07.816 UTC (16:35:07 WIB). GET 1,28 menit 200 PROCESSING/null; GET 11,53 menit (09:46:39.483 UTC / 16:46:39 WIB) 200 FAILED/TIMEOUT.
- **Analisis dan tindak lanjut:** Transisi dalam rentang >10 dan ≤12 menit terbukti. Fixture sudah READY sebelum status disiapkan, bukan PDF benar-benar macet; cleanup belum dikonfirmasi.
- **Bukti:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) — kasus F01-SEC-06; [gambar-52-F01-SEC-06.jpg](../qa/assets/f01/gambar-52-F01-SEC-06.jpg).

## 4. Pengujian terbuka dan defect log

F01 tetap **OPEN / PARTIAL**. Tiga defect berikut dipertahankan dengan status FAIL sebagaimana laporan sumber; tidak ada perbaikan atau re-test pada revisi dokumentasi ini.

| ID | Temuan / hasil aktual | Status | Bukti untuk menutup |
|---|---|---|---|
| [F01-DOC-02](#f01-doc-02) | Re-upload PDF valid pada dokumen FAILED/NO_TEXT tidak memulihkan status setelah reload. | `FAIL` | Retest recovery/re-upload dan verifikasi status, versi, error, serta persistensi selepas reload. |
| [F01-SEC-03](#f01-sec-03) | npm audit: satu HIGH, dua moderate, exit 1; pip-audit/CI belum tuntas. | `FAIL` | Remediasi dependensi dan ulang audit pada baseline tercatat sampai 0 HIGH/Critical; lengkapi audit backend/CI. |
| [F01-SEC-05](#f01-sec-05) | 31/366 sampel teks gagal WCAG AA (1 light, 30 dark); axe-core belum diuji. | `FAIL` | Perbaiki kontras, ulang pengukuran semua sampel/rute terkait dan lengkapi axe-core. |

**26 kasus BLOCKED:**

| ID | Kebutuhan bukti/tindak lanjut | Status |
|---|---|---|
| [F01-T13-01](#f01-t13-01) | Badge Mode lokal tidak tampil; jalur cloud berhasil tetapi tidak membuktikan fallback atau GET zero rows sebelum konfirmasi. Retest parser lokal pada lingkungan terisolasi. | `BLOCKED` |
| [F01-T13-03](#f01-t13-03) | Jalur persistensi langsung berhasil; bukti raw pencocokan dua ID, user_id, dan tepat dua riwayat buat_tugas belum lengkap. | `BLOCKED` |
| [F01-T13-05](#f01-t13-05) | Relasi matkul tidak menghapus tugas; bukti pasangan tugas_dokumen beserta before/after belum seluruhnya dapat dicocokkan. Blokir syncTaskLinks opsional tidak diklaim. | `BLOCKED` |
| [F01-T13-07B](#f01-t13-07b) | Memerlukan proxy HTTPS terotorisasi dengan aturan per request dan rekonsiliasi DB. Race condition/klik Offline manual tidak valid. Tidak mengubah source. | `BLOCKED` |
| [F01-T13-09](#f01-t13-09) | Constraint terbukti, tetapi identitas PK A untuk 9B dan GET owner/nonowner 1/0 belum tervalidasi; jangan menganggap duplicate key sebagai RLS. Unit test addTask terpisah dari live. | `BLOCKED` |
| [F01-RLS-CORE-02](#f01-rls-core-02) | Trigger prasyarat memotong lebih dahulu (K3), bukan bukti RLS. Perlu pemetaan tiap subtes INSERT/UPDATE WITH CHECK matkul, privilege serta kontrol owner; hasil formal belum lengkap. | `BLOCKED` |
| [F01-RLS-01](#f01-rls-01) | Observasi UI tidak mencakup seluruh tujuh rute dan payload JSON; produktivitas/bantuan belum lengkap. | `BLOCKED` |
| [F01-RLS-02A](#f01-rls-02a) | Penolakan AUTH_INVALID dokumen_kuota adalah guard bisnis, bukan RLS INSERT WITH CHECK. Uji INSERT terisolasi blocked secara desain, UPDATE WITH CHECK dan pesan tiap subtes perlu bukti lengkap. | `BLOCKED` |
| [F01-RLS-02B](#f01-rls-02b) | GET umpan_balik dummy blocked karena persetujuan cleanup DBA tidak tersedia; bedakan privilege, RLS USING, WITH CHECK dan constraint. Rekonsiliasi owner delapan tabel menunjukkan objek utuh. | `BLOCKED` |
| [F01-RLS-03](#f01-rls-03) | PGRST202 adalah resolusi signature, bukan otorisasi. Post-check admin nonaktif B setelah semua mutasi tidak tertangkap eksplisit; SQL status maintenance false tersedia kemudian. | `BLOCKED` |
| [F01-DOC-01](#f01-doc-01) | UI berhasil. HTTP 202, embed_provider/model, chunk berurutan, ringkasan DB, Storage belum diverifikasi langsung; riwayat versi lama sempat terlihat ketika berpindah dokumen. | `BLOCKED` |
| [F01-RAG-01](#f01-rag-01) | Penolakan dan anti-sitasi palsu teramati UI; pola injeksi terbatas. Raw sources, XSS dan kebocoran system prompt menyeluruh belum diuji. | `BLOCKED` |
| [F01-RAG-02](#f01-rag-02) | Ambang UI tercapai tetapi click-to-display bukan HTTP, cache bukan POST cache, idle provider >5 min belum terbukti; cold start resmi dan 20/20 HTTP 200 belum sah. | `BLOCKED` |
| [F01-DOC-03](#f01-doc-03) | UI versioning sesuai; payload bump_version, versi DB, ringkasan=null, versi_dokumen serta indeks rekonsiliasi belum diverifikasi. | `BLOCKED` |
| [F01-PERF-01](#f01-perf-01) | Tidak ada metrik render/interaksi beban yang diminta. Perlu akun dummy password terisolasi dan DevTools Performance. | `BLOCKED` |
| [F01-PERF-02](#f01-perf-02) | UI memenuhi; 413 Storage/FastAPI, 202/400, kode_error FILE_TOO_LARGE/NO_TEXT, chunk dan auto-delete Storage belum diperiksa. | `BLOCKED` |
| [F01-PERF-03](#f01-perf-03) | Konflik dan pemulihan chat teramati, bukan controlled outage processing. Transisi READY setelah AI down, kode_error null dan chunk lengkap belum dibuktikan. | `BLOCKED` |
| [F01-PERF-04](#f01-perf-04) | Nonmutasi sebelum HITL terlihat UI; HTTP 200, DB, apply/F5, 429 recommend serta fallback provider mati belum diuji. Rate limit summary SEC-01 bukan bukti recommend. | `BLOCKED` |
| [F01-PERF-05](#f01-perf-05) | Bukan 5 PDF nyata. Median/P95 resmi N=5, persisted=false dan DB belum tersedia; retest korpus nyata berizin. | `BLOCKED` |
| [F01-UX-01](#f01-ux-01) | 360×800, 1280×800, Chrome/Edge/Firefox, seluruh tujuh rute, fokus dan status nonwarna belum lengkap. SEC-05 menemukan defect kontras. | `BLOCKED` |
| [F01-ADM-01](#f01-adm-01) | Rate limit 5/15 menit, A nonadmin ditolak, date filter, proteksi akun admin, status feedback dan zero localStorage JWT admin belum lengkap. Tidak ulang mutasi karena DB dashboard berlabel main PRODUCTION; pemisahan belum terverifikasi. | `BLOCKED` |
| [F01-OAUTH-01](#f01-oauth-01) | A sudah ada, trigger profil akun baru serta redirect new=1 belum terbukti; callback code dan kredensial disensor. Redirect tanpa body wajar. | `BLOCKED` |
| [F01-ACAD-01](#f01-acad-01) | Batas WIB 23:55/00:05, semester baru, archive/delete dan DB belum lengkap; SQLSTATE duplikat tidak tertangkap. | `BLOCKED` |
| [F01-SEC-01](#f01-sec-01) | Gateway, anti-enumerasi dan rate limit sesuai sampel. FASTAPI_URL kosong, FastAPI bearer invalid langsung dan review semua error envelope belum dilakukan. | `BLOCKED` |
| [F01-SEC-02](#f01-sec-02) | CSP/referrer/permissions terpotong; tidak membuktikan semua directive/bundle. Tidak ada panggilan langsung provider pada sampel chat, bukan seluruh alur. | `BLOCKED` |
| [F01-SEC-04](#f01-sec-04) | Tidak ada pemindaian LAN; lakukan hanya jaringan lokal/test yang diotorisasi setelah verifikasi prasyarat. | `BLOCKED` |

Temuan screenshot tampilan mobile adalah observasi, bukan defect terkonfirmasi. F01-UX-01 tetap BLOCKED. Jangan menjalankan uji tulis lanjut sebelum target QA/staging terisolasi terverifikasi. Semua PASS tetap dalam batas fixture sumber.

### Baseline historis pekerjaan terbuka (sebelum integrasi F01)

> Tabel 14 butir asli dipertahankan sebagai jejak audit v2.7.1, bukan daftar status F01 terkini. Untuk keputusan sekarang gunakan register 3 FAIL dan 26 BLOCKED di atas dan §3.3. Kebutuhan tambahan yang belum tercakup sumber tetap memerlukan verifikasi.

Kolom `Status` di bawah ini memakai tepat satu nilai dari enam status baku pada §1 (`PASS`, `FAIL`, `PARTIAL`, `NOT RUN`, `UNVERIFIED`, `BLOCKED`). Rincian subpengujian, batasan lingkungan, dan risiko desain ditulis di kolom `Catatan Kualifikasi dan Risiko`.

| ID/Kebutuhan | Pekerjaan Terbuka | Status | Catatan Kualifikasi dan Risiko | Bukti untuk Menutup |
|---|---|---|---|---|
| `FR-ADM-01,04` (`TC-LIVE-05`) | Redirect `/login -> /admin` pada lingkungan *hosting*, monitoring interaktif, dan UAT `/maintenance` | `NOT RUN` | Panel dasar `/admin` tercatat terbaca historis (`2026-12-27`); subtes redirect *hosting* via `PAHAMIN_ADMIN_EMAIL` dan guard `/maintenance` belum diuji *live* | Log langkah *hosting*, role admin vs non-admin, aktivasi `mode_pemeliharaan`, dan tangkapan layar tanpa rahasia |
| `NFR-SEC-01` (`TC-LIVE-01`) | Isolasi dua akun lintas `14` tabel `public` `v2.0.0` dan Storage | `PARTIAL` | Uji *live* `2027-01-01` memverifikasi **`13/14` tabel `public` + Storage `dokumen-pdf`** (`PASS`); `1` tabel (`umpan_balik`) dan skrip SQL `verifikasi_crud_dan_rls.sql` masih `NOT RUN` karena akun reguler tidak memiliki policy `DELETE` pada `umpan_balik` | Uji isolasi transaksi `Akun A` vs `Akun B` pada `umpan_balik` (dengan prosedur pembersihan terkontrol) dan eksekusi `verifikasi_crud_dan_rls.sql` |
| `FR-AUTH-02` (`TC-LIVE-07`) | Google OAuth PKCE *end-to-end* pada *provider* aktif | `NOT RUN` | OAuth Discord/GitHub tercatat historis pada `v1.0.0`; autentikasi runtime akun Google nyata belum pernah dijalankan | Bukti callback PKCE, pembentukan sesi, dan sinkronisasi `profil_pengguna` |
| `FR-PRIV-02`, `FR-DOC-15`, `NFR-PRV-05` (`TC-LIVE-06`) | Pengukuran *stopwatch* `<= 10s` hapus akun mandiri dan UAT *live* pembaruan versi PDF (`bump_version`) | `PARTIAL` | `FR-PRIV-02` hapus akun `0`-sisa tercatat historis (`2026-12-27`); subtes pembaruan versi PDF (`FR-DOC-15`) dan pengukuran *stopwatch* `<= 10s` (`NFR-PRV-05`) masih `NOT RUN` | Log durasi penghapusan akun serta bukti unggah menimpa PDF dan pembersihan ringkasan *live* |
| `FR-ACAD-01..04`, `FR-PROD-01..02` (`TC-LIVE-10`) | UAT *live* CRUD akademik/kalender serta kalkulasi WIB/`activeOverdue`/`WeeklyWorkloadCard` di `/produktivitas` | `PARTIAL` | Eksekusi *live* `2027-01-01` telah memverifikasi CRUD negatif/positif `/mata-kuliah` (termasuk ubah & hapus semester/matkul `[UJI-LIVE]`), filter mata kuliah lintas `/matrix` & `/ruang-paham`, CRUD penuh `/kalender` (termasuk ubah + `F5` + hapus) + UTS + batas WIB (`00:15`/`23:30`) + `DT-06`, serta `/produktivitas` (`Selesai Tepat Waktu`, `activeOverdue`, 4 kuadran, `WeeklyWorkloadCard`, `F5` reload). Subtes `completedLate` `(H+1) 00:05 WIB`, `ARCHIVED`, `>= 1200` mnt `overloadWarning`, dan filter `semesterId` masih `NOT RUN` | Bukti eksekusi 4 subtes tersisa pada `/produktivitas` |
| `NFR-SEC-15` (`TC-LIVE-09`) | Audit dependensi `npm audit` dan `pip-audit` pada lokal maupun `.github/workflows/ci.yml` | `BLOCKED` | Pemindaian lokal terhalang lingkungan luring dan ketiadaan paket `pip-audit`; langkah audit juga belum terpasang di `.github/workflows/ci.yml` (eksekusi CI belum berjalan) | Keluaran resmi `npm audit` dan `pip-audit` di lingkungan berjaringan beserta triase CVE dan integrasi CI |
| `NFR-PERF-02` (`TC-LIVE-03` *cold start*) | Latensi *cold start* pemuatan model LLM setelah idle (`> 5m` tidak aktif) pada lingkungan uji | `NOT RUN` | Benchmark historis `QA-S3-04` hanya mengukur model dalam kondisi *warm*, sehingga *cold start* belum terukur | Rekaman waktu respons awal pasca-*cold start*, nama model, dan spesifikasi mesin |
| `NFR-PERF-05..07`, `NFR-REL-06` (`TC-LIVE-08`) | *Benchmark browser* `100` tugas dan `50` agenda, validasi ukuran/halaman, *retry*/error, rekomendasi AI, serta akurasi ekstraksi korpus `5` PDF nyata | `NOT RUN` | Baru tersedia benchmark sintetis Node (`TC-NODE-11`) dan *mock* Python (`TC-API-04..06`), bukan pengukuran DOM *browser* maupun korpus `5` PDF nyata | Dataset nyata, log latensi mentah *browser*, spesifikasi perangkat, dan perhitungan akurasi terhadap *ground truth* |
| `NFR-UX-02,03` (`TC-LIVE-04,09`) | Pengukuran rasio kontras WCAG AA lintas tema dan pemeriksaan responsivitas `360px` rute `P1/P2` pada Chrome/Edge/Firefox | `NOT RUN` | `QA-S3-06` hanya membuktikan `5` rute awal `v1.0.0` (`maxRight=360`); pengukuran kontras runtime dan uji visual rute `P1/P2` belum dijalankan (rute `P1/P2` di `TC-LIVE-04` tetap `UNVERIFIED`) | Laporan pengukuran rasio kontras dan pemeriksaan viewport `360px` per rute `P1/P2` pada ketiga peramban |
| `NFR-UX-06` (`TC-LIVE-09`) | Pemindaian aksesibilitas otomatis menggunakan `axe-core` untuk komponen dan rute `P1/P2` | `BLOCKED` | Paket `axe-core` belum terpasang di `web/package.json` (`Not Implemented`), sehingga eksekusi alat uji aksesibilitas otomatis terblokir | Penambahan `axe-core` pada `web/package.json` serta laporan hasil pemeriksaan otomatis `0` pelanggaran kritis |
| `NFR-NET-01..03`, `NFR-REL-03` (`TC-LIVE-09`) | Probe port jaringan LAN dari perangkat kedua dan pengamatan transisi *timeout* `pg_cron` (`status_proses = 'PROCESSING' > 10m` -> `status_proses = 'FAILED'`, `kode_error = 'TIMEOUT'`) | `NOT RUN` | *Job* `pg_cron` tercatat aktif di katalog (`2026-12-27`), tetapi transisi *timeout* aktual >10 menit (`202612040003_timeout_dokumen.sql`) dan pemindaian port LAN antarperangkat belum pernah dijalankan | Hasil pemindaian port dua perangkat dan rekaman transisi `status_proses = 'FAILED'` dengan `kode_error = 'TIMEOUT'` di DB |
| `FR-TASK-13` *(uji *live* Supabase — bagian `F01`; **`F05: RESOLVED`**)* | Persistensi nyata `useTaskDraftStore.confirmDraft()` → `useMatrixStore.addTask()` → Supabase (`Next.js → Supabase`, RLS aktif) sesuai `ADR-13` (`Accepted`, Opsi A) | `NOT RUN` | **`F05` telah `RESOLVED` (`2026-12-30`)**: `ADR-13` ditetapkan `Accepted` (Opsi A), rute *proxy* mati `/api/tasks/confirm` dihapus, perilaku *partial failure*, `syncTaskLinks()`, `cancelConfirming()`/`clearDrafts()`, *retry* manual, dan verifikasi idempotensi `23505` ber-RLS diperbaiki serta teruji `20/20` PASS di `composer-task-mode.test.ts` (`224/224` total suite PASS). Uji persistensi *live* Supabase tetap **`NOT RUN`** di bawah cakupan `F01`. | Eksekusi uji *live* konfirmasi draf ke Supabase target pada sesi `F01` |
| `FR-SET-04` | Lokalisasi penuh bahasa Inggris lintas seluruh rute aplikasi | `PARTIAL` | Kamus `TRANSLATIONS` dan `8` *namespace* pada `8` berkas komponen UI telah aktif dan teruji unit; rute serta pesan lainnya masih statis berbahasa Indonesia | Audit seluruh 18 rute halaman dan penyelesaian terjemahan rute serta label kalender yang belum dilokalisasi |
| `NFR-SEC-05` | Pemenuhan `HttpOnly` pada cookie sesi Supabase pengguna biasa (`@supabase/ssr`) dan verifikasi *header* `Set-Cookie` *runtime* hosting | `PARTIAL` | `0` JWT di `localStorage` (`safe-storage.ts`) dan atribut `HttpOnly` pada `pahamin-admin` (`TC-WEB-ADM` `actions.test.ts`) teruji/diinspeksi, tetapi konfigurasi aktual cookie sesi pengguna biasa (`createBrowserClient`/`createServerClient`) tidak menetapkan `httpOnly: true` (default `@supabase/ssr`: `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari, `Secure` tidak eksplisit; berbeda dari `pahamin-admin` dan `pahamin-admin-demo`); perilaku *header* *runtime* hosting belum diverifikasi (`NOT RUN`) dan perubahan arsitektur diperlukan sebelum keputusan penerapan `HttpOnly` pada sesi pengguna biasa | Analisis arsitektur & ADR pengganti `ADR-06`, implementasi bila diputuskan, serta bukti verifikasi *live* *header* `Set-Cookie` pada lingkungan hosting |

#### Resolusi `F05` — Jalur Resmi `FR-TASK-13` (`ADR-13: Accepted`, Opsi A — `2026-12-30`)

Per `2026-12-30`, temuan **`F05` berstatus `RESOLVED`** pada level arsitektur, implementasi, dan pengujian unit otomatis:
- **A. Penghapusan *proxy* 404 & jalur tunggal `Next.js → Supabase`:** `ADR-13` ditetapkan **`Accepted` (Opsi A)**. Rute `web/app/api/tasks/confirm/route.ts` dan panggilan HTTP `fetch("/api/tasks/confirm")` telah dihapus; `useTaskDraftStore.confirmDraft()` memvalidasi lokal dengan Zod (`confirmTasksRequestSchema` + `validateTaskTitle`) dan menyimpan langsung melalui `useMatrixStore.addTask()`.
- **B. *Partial failure* & `syncTaskLinks()`:** `syncTaskLinks(taskId, [sourceDocId])` kini dijalankan untuk seluruh `savedTaskIds` baik pada sukses penuh maupun *partial failure*, dan nilai kembali `false` dilaporkan eksplisit melalui notifikasi galat Sonner.
- **C. *Cancellation* & konkurensi:** `cancelConfirming()` membatalkan `AbortController` sambil mempertahankan `status: "confirming"` sampai `await addTask(...)` *in-flight* selesai; perulangan memeriksa `controller.signal.aborted` sebelum/sesudah tiap `await addTask(...)`, menyisakan item yang belum tersimpan di `draftTasks`, tidak memanggil navigasi, dan menahan eksekusi paralel dengan guard `activeConfirmRun`. `clearDrafts()` menaikkan `currentConfirmRunId` agar penyelesaian *in-flight* tidak menghidupkan kembali draf yang sudah dibuang.
- **D. Idempotensi terverifikasi & *retry* manual:** `addTask()` menerima `id: item.clientId` sebagai `tugas_id` deterministik. Pada PostgreSQL `23505`, `addTask()` memverifikasi kepemilikan (`user_id` via RLS) dan kesesuaian atribut inti melalui `SELECT` pada `public.tugas` lalu menyinkronkan `diperbaruiPada` (atau *rollback* + `false` bila tidak ditemukan/tidak cocok); tidak ada *auto-retry* (retry manual hanya memproses sisa `draftTasks`).
- **E. Bukti eksekusi unit test (`2026-12-30`):** `composer-task-mode.test.ts` lulus **`20/20`** (total suite otomatis **`224/224` PASS** pada `45` berkas: `46` Python + `14` Node + `164` Vitest; `tsc --noEmit` & `eslint` exit `0`). Pada baseline 30 Des 2026, uji persistensi live masih NOT RUN; F01-T13-03 kini BLOCKED (observasi HTTP 201/GET 200, bukti wajib belum lengkap).

Catatan `DEF-01..15` historis tidak dinyatakan telah diverifikasi ulang pada `main`. Penutupan *defect* baru wajib mencatat kondisi reproduksi, hasil aktual, status baku, dan bukti eksekusi.

### 4.1 Matriks keterbatasan bukti pengujian

> Matriks berikut adalah batas bukti baseline terdahulu (v2.7.1); hasil F01 terbaru tercatat pada §3.3 dan register aktif §4.

Matriks berikut merangkum sepuluh area pengujian yang **belum selesai pada tingkat *live*, UAT, atau alat otomatis** per *baseline* dokumen ini (`2026-12-31`). Keberadaan *source code*, *mock test*, atau migrasi SQL tidak dianggap sebagai bukti lulus *runtime*.

| Bidang dan ID Uji | Apa yang Belum Diuji dan Status | Mengapa Belum Dapat Dibuktikan | Bukti yang Saat Ini Tersedia | Risiko Ketiadaan Bukti dan Pengujian yang Dibutuhkan |
|---|---|---|---|---|
| **Isolasi dua akun `14` tabel dan Storage (`TC-LIVE-01`, `NFR-SEC-01`)** | Uji *live* `2027-01-01` memeriksa isolasi pada `13/14` tabel `public` dan Storage `dokumen-pdf` (`PASS` untuk bagian yang diuji). Tabel `umpan_balik` dan skrip `verifikasi_crud_dan_rls.sql` masih `NOT RUN`; status keseluruhan `PARTIAL`. | Akun reguler tidak memiliki izin `DELETE` pada `umpan_balik`, sehingga transaksi isolasi lintas dua akun untuk tabel itu belum diuji. | Bukti `live-06-isolasi-akun2-matrix-2027-01-01.png` dan `live-06-rls-api-storage-2027-01-01.json`; rincian langkah pada §3. | Isolasi tabel `umpan_balik` dan kelengkapan seluruh skrip SQL belum terbukti; cakupan `14/14` tabel tidak dinyatakan lulus. |
| **Google OAuth PKCE *end-to-end* (`TC-LIVE-07`, `FR-AUTH-02`)** | Autentikasi nyata memakai akun Google melalui layar konsen, pertukaran kode PKCE di `/auth/callback`, dan sinkronisasi profil (`NOT RUN`). | Tidak ada eksekusi interaksi dengan *provider* Google OAuth eksternal maupun log callback tercatat. | Kode klien `web/lib/authApi.ts` dan handler `/auth/callback` plus unit validasi skema `TC-NODE-06`. | Kegagalan konfigurasi redirect URI atau pemetaan klaim pengguna di produksi belum terbukti bebas galat; perlu uji login akun Google nyata pada *hosting*. |
| **UAT *hosting* `/login -> /admin` dan `/maintenance` (`TC-LIVE-05`, `FR-ADM-01,04`)** | Redirect login admin via `PAHAMIN_ADMIN_EMAIL` di lingkungan *hosting* dan pengalihan pengguna non-admin ke `/maintenance` oleh `web/proxy.ts` (`PARTIAL`: panel dasar `2026-12-27`; subtes *hosting* `NOT RUN`). | Tidak dijalankan pada lingkungan *hosting* aktif; unit `TC-WEB-ADM` memakai Supabase dan environment *mock*. | Unit `TC-WEB-ADM` (`20/20` *mock*) dan catatan akses panel dasar `/admin` bertanggal `2026-12-27`. | Salah arah redirect di *hosting*, bypass guard, atau kegagalan halaman `/maintenance` belum tervalidasi nyata; perlu UAT dua peran pada URL *hosting*. |
| **Benchmark *browser* `100` tugas, korpus `5` PDF, dan *cold start* (`TC-LIVE-08`, `TC-LIVE-03`, `NFR-PERF-02,05..07`, `NFR-REL-06`)** | Waktu render/interaksi nyata pada `/matrix` untuk `100` tugas/`50` agenda, akurasi ekstraksi `5` PDF *ground truth*, serta latensi *cold start* `NFR-PERF-02` (`NOT RUN`). | Hasil `QA-S3-04` hanya mencatat kondisi *warm* Ollama `v1.0.0`; unit `TC-NODE-11` mengukur fungsi murni Node, bukan DOM peramban. | Benchmark historis *warm* `QA-S3-04`, unit Node `TC-NODE-11`, dan *mock* `TC-API-04,05,06`. | Penurunan responsivitas DOM *browser*, *timeout* *cold start*, atau akurasi ekstraksi PDF `< 80%` pada dokumen nyata belum terukur; perlu uji *browser* + korpus nyata + log *cold start*. |
| **Audit aksesibilitas WCAG dan `axe-core` (`TC-LIVE-04`, `TC-LIVE-09`, `NFR-UX-01..06`)** | Pemeriksaan viewport `360px`, navigasi keyboard, kontras dark mode lintas `18` rute `P1/P2`, serta pemindaian `axe-core` (`UNVERIFIED` / `Not Implemented`). | Paket `axe-core` tidak terpasang di `web/package.json`; bukti `QA-S3-06` hanya meliputi `5` rute awal Chrome `v1.0.0`. | Laporan historis `5` rute (`maxRight=360`) dan unit komponen *mock* `ruang-paham-a11y.test.tsx`/`p2-views.test.tsx`. | Regresi *horizontal overflow*, jebakan fokus keyboard, dan pelanggaran kontras pada rute P1/P2 berisiko lolos ke produksi; perlu pasang `axe-core` dan audit lintas peramban. |
| **Audit kerentanan dependensi (`TC-LIVE-09`, `NFR-SEC-15`)** | Pemindaian `npm audit` (frontend) dan `pip-audit` (backend) (`BLOCKED` / `NOT RUN`). | Lingkungan audit luring tanpa akses registri, `pip-audit` tidak terpasang di `.venv`, dan belum ada langkah audit di `.github/workflows/ci.yml`. | Inventaris `web/package.json`, `api/requirements.txt`, dan konfigurasi CI `.github/workflows/ci.yml`. | Kerentanan CVE High/Critical pada paket pihak ketiga tidak termonitor; perlu jalankan `npm audit` serta `pip-audit` berjaringan dan integrasikan ke CI. |
| **Perilaku *timeout* `pg_cron` dan port LAN (`TC-LIVE-09`, `NFR-REL-03`, `NFR-NET-01..03`)** | Pengamatan transisi baris `status_proses = 'PROCESSING' > 10` menit menjadi `status_proses = 'FAILED'` dengan `kode_error = 'TIMEOUT'` di basis data *live* serta pemindaian port LAN dari perangkat kedua (`NOT RUN`). | Tidak ada eksekusi tunggu >10 menit pada target *live* maupun pemindaian jaringan antarperangkat. | Definisi *job* `pg_cron` pada migrasi SQL `202612040003_timeout_dokumen.sql` (`status_proses = 'FAILED', kode_error = 'TIMEOUT'`) dan konfigurasi server lokal. | Dokumen gagal proses berisiko tersangkut `PROCESSING` bila *job* gagal berjalan atau port lokal tak sengaja terbuka di LAN; perlu uji tunggu >10m dan `nmap`/probe dua perangkat. |
| **Eksekusi *live* `FR-TASK-13` (`ADR-13` `Accepted` Opsi A; bagian `F01`)** | Simpan nyata alur resmi `confirmDraft() -> useMatrixStore.addTask()` menuju Supabase *live* dengan RLS aktif (`NOT RUN` pada `F01`). | Pengujian *live* terhadap target Supabase belum dijalankan (seluruh temuan implementasi & unit test `F05` telah `RESOLVED` pada `2026-12-30`). | `ADR-13` (`Accepted`, Opsi A), `confirm-tasks.ts`, `task-draft-store.ts`, `matrix-store.ts`, dan `composer-task-mode.test.ts` (`20/20` PASS). | Perilaku runtime nyata terhadap RLS/trigger Supabase untuk `tugas` dan `tugas_dokumen` tetap menunggu verifikasi *live* pada sesi `F01`. |
| **UAT *live* Akademik, Kalender, dan Produktivitas (`TC-LIVE-10`, `FR-ACAD-01..04`, `FR-PROD-01..02`)** | Uji *live* `2027-01-01` mencakup CRUD semester/mata kuliah dan filter lintas rute, CRUD kalender dan peringatan ujian, serta sebagian rekap produktivitas. Empat subtes batas produktivitas (`00:05 WIB`, `ARCHIVED`, `>= 1200` menit, dan filter semester) masih `NOT RUN`; status keseluruhan tetap `PARTIAL`. | Eksekusi yang tersedia hanya mencakup langkah dan data yang tercatat pada bukti `2027-01-01`; cakupan subtes batas belum memiliki hasil. | Hasil dan tangkapan layar pada §3 (`TC-LIVE-10`, `LIVE-02..05`) serta unit `TC-WEB-ACAD`, `TC-WEB-MAT`, dan `TC-NODE-10..13`. | Perilaku empat subtes batas produktivitas belum terbukti di lingkungan *live*; lengkapi subtes tersebut sebelum menyatakan cakupan `TC-LIVE-10` penuh. |
| **Atribut Cookie Sesi Pengguna Biasa dan *Header* *Runtime* Hosting (`NFR-SEC-05`, Temuan keterbatasan cookie sesi)** | Penerapan `HttpOnly` pada cookie sesi Supabase pengguna biasa (`@supabase/ssr`) dan verifikasi *header* `Set-Cookie` aktual di lingkungan hosting (`PARTIAL`; verifikasi *runtime* `NOT RUN`). | Konfigurasi `@supabase/ssr` (`createBrowserClient`/`createServerClient`) memakai default `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari, tanpa `Secure` eksplisit; belum ada eksekusi uji *live* *header* `Set-Cookie` di hosting. | Unit test `TC-WEB-ADM` (`actions.test.ts` — hanya untuk `pahamin-admin`) dan inspeksi `safe-storage.ts` (`0` JWT di `localStorage`). | Persyaratan `NFR-SEC-05` belum dipenuhi pada sesi pengguna biasa dan perilaku *runtime* hosting belum terbukti; perlu verifikasi *live* *header* hosting serta analisis arsitektur/ADR baru pengganti `ADR-06`. |

### 4.2 Prosedur penanganan defect (*Defect Handling Procedure*)

1. **Identifikasi dan pencatatan:** Setiap perbedaan antara hasil aktual dan hasil yang diharapkan dicatat sebagai defect baru dengan ID unik (`DEF-XX`), lengkap dengan ID kasus uji dan kebutuhan terkait. Defect baru tidak digabung dengan catatan lama `DEF-01..15`.
2. **Klasifikasi severity dan priority:** Setiap defect diberi tingkat dampak (*severity*: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) dan urutan penanganan (*priority*: `P0`–`P3`).
3. **Siklus status defect:** Status defect berjalan berurutan: `Open` → `In Progress` → `Fixed` → `Retest` → `Closed` (atau `Reopened` jika uji ulang gagal).
4. **Bukti wajib:** Setiap defect harus mencatat lingkungan/commit, langkah reproduksi, hasil yang diharapkan, hasil aktual, dan bukti (log, pesan galat, atau tangkapan layar).
5. **Uji ulang (*retest*) dan regresi:** Setelah status menjadi `Fixed`, penguji menguji ulang skenario defect dan modul terdampak sebelum menutupnya sebagai `Closed`.
6. **Risiko terbuka:** Defect yang belum `Closed` (termasuk keterbatasan desain atau backlog terbuka) tetap dicatat sebagai risiko hingga ditutup dengan bukti atau keputusan arsitektur resmi.

### 4.3 Kesimpulan pengujian aktif (v2.7.2 — usulan revisi)

- **Pengujian otomatis terdahulu:** F02/F05 RESOLVED pada baseline yang dicatat; hasil ini tidak berubah dan tidak menggantikan uji live.
    - *Inventaris statis (`HEAD` `71c4d0e`):* **`224` pengujian otomatis dalam `45` berkas** (`7` berkas Python `46` `def test_`, `1` berkas Node `14` `test()`, `37` berkas Vitest `164` `it/test(`).
    - *Eksekusi terbaru (`2027-01-01`, `HEAD` `71c4d0e`):* **`224/224` PASS** (`46/46` Python `unittest`, `14/14` Node `--test`, `164/164` Vitest; `0` failed, `0` skipped, `0` errors; exit code `0` untuk ketiga suite, ditambah `npx next typegen`, `npx tsc --noEmit`, dan `eslint` exit `0` dengan `3` warning non-blocking).
    - *Riwayat & klaim DOCX:* `212/212` (`01720eb`, `F02`) dan `209/209` (`f1641865...`, `2026-12-27`) dicatat terpisah. Klaim DOCX `214/214` tetap `UNVERIFIED / Source Claim` (berkas DOCX tidak diubah).
- **F01:** 40 kasus, 11 PASS, 3 FAIL, 26 BLOCKED; tetap **OPEN / PARTIAL**. Tidak ada sign-off baru. Sepuluh grup TC-LIVE: 9 PARTIAL, 1 FAIL; hasil historis tetap berbeda dari F01 individual.
- **Keterlacakan:** 141 kebutuhan (87 FR, 54 NFR), 59 Live Verified historis/terdahulu, 53 Unit/Mock Tested, 15 Partial, 8 Implemented, 5 Not Verified, 0 Blocked, 1 Not Implemented. Tidak ada kenaikan status menjadi Live Verified.
- **Tindak lanjut:** tiga defect dan 26 BLOCKED di §4; pemisahan QA/staging dan deployment commit belum dipastikan. Observasi mobile bukan defect terkonfirmasi.
- **Keputusan kesiapan:** **CONTROLLED REVISION REQUIRED**. Penyelesaian dan uji ulang perlu dilakukan sebelum finalisasi atau penutupan F01.

## 5. Keterlacakan kebutuhan

Snapshot dari [RTM aktif](traceability-matrix.md) (single source of truth), versi 2.4.6 usulan revisi. Baris kebutuhan dan daftar F01 identik dengan RTM; heading disesuaikan dengan struktur DUPL.

### 5.1 Matriks keterlacakan lengkap

> Metadata baseline historis snapshot sebelumnya (tetap berlaku sebagai konteks bukti, bukan commit deployment F01):

**Referensi Rilis Aplikasi:** PahaMIn `v2.0.0`; baseline release yang tercatat pada [RELEASE_BASELINE.md](../governance/RELEASE_BASELINE.md) adalah commit `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`. Tag lokal `v2.0.0` pada repository ini menunjuk commit `c8a3011e3b527819b2b79b4af002d799e31db103`. Keduanya tidak disamakan.\

**Baseline audit dokumentasi:** HEAD `main` `71c4d0e` (`71c4d0eb1a43d9dc563dbcbfee4c05eb3888487e`, `2027-01-01`; `224/224` pengujian otomatis `PASS` pada `45` berkas + `next typegen`, `tsc --noEmit`, dan `eslint` exit `0`; baseline lama `6699c04` berbeda dari `HEAD` pada `web/lib/schemas/calendar.ts`); hasil uji historis tetap terkait tanggal dan baseline yang dinyatakan pada barisnya.\

**ID Dokumen:** `TST-RTM-001`  
**Versi Dokumen:** `2.4.6`\
**Referensi Rilis Aplikasi:** `PahaMIn v2.0.0`\
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Revisi Januari 2027 — telah ditinjau dan disetujui` *(persetujuan dokumen, bukan sign-off rilis; F01: 40 test case, 11 PASS, 3 FAIL, 26 BLOCKED; OPEN / PARTIAL. Periode 30 Desember 2026–1 Januari 2027 (WIB), target https://pahamin-web.vercel.app; commit deployment dan pemisahan QA/staging dari produksi belum terverifikasi secara independen.)*\
**Dokumen Terkait:** [SKPL.md](../requirements/SKPL.md) (`v2.6.1`) | [DPPL.md](../design/DPPL.md) (`v2.6.1`) | [USER_MANUAL.md](../panduan/USER_MANUAL.md) (`v2.4.1`) | [DUPL.md](DUPL.md) (`v2.7.2`) | [F01-LIVE-TEST-PACK.md](F01-LIVE-TEST-PACK.md) | [test-case.md](test-case.md) | [Pedoman Keterlacakan](../governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md)

#### Riwayat Persetujuan dan Revisi
| Versi | Tanggal | Pihak / Peran | Catatan Perubahan |
|---|---|---|---|
| `2.1.0` | `2026-12-27` | Auditor QA dan Pemilik Proyek | Rekonsiliasi `87/87 FR` + `54/54 NFR` bebas path fiktif (`209/209` unit test), pencatatan bukti live basis data `14` tabel `rls=true` + 3 RPC `202612270001` + `/admin` + `hapus-akun-mandiri` `0`-sisa (`46` FR `Live Verified`), integrasi `Opsi A`, `dashboardAdmin`, penyatuan `/login` → `/admin` (termasuk `proxy.ts` *passthrough* `Next-Action`) serta pencabutan pemicu logo `5×`, dan perbaikan *scroll* *mobile* `h-dvh`. |
| `2.2.0` | `2026-12-28` | Documentation Auditor | Memisahkan baseline release, baseline historis pengujian, dan baseline audit; mengoreksi cakupan NFR-SEC-01 menjadi 14 tabel dengan 18 policy public dan 4 policy Storage pada migrasi; mempertahankan uji isolasi dua akun 14 tabel sebagai NOT RUN; memperjelas keterbatasan grup test case dan status fallback FR-TASK-13. Dasar: DOC-CONSISTENCY-AUDIT-001 dan verifikasi repository pada HEAD `f1641865fc9946b404d636727b74964e85f21675`. |
| `2.3.0` | `2026-12-29` | Senior Documentation Auditor | Rekonsiliasi terkontrol temuan `DOC-R01`, `DOC-R02`, dan `DOC-R10` (`DOC-INDEPENDENT-REAUDIT-001`): mengoreksi hitung ringkasan §1 (`44/37/5/1` FR; `11/23/5/7/6/2` NFR) agar cocok dengan baris aktual tanpa menaikkan atau menurunkan status baris individual, melengkapi pemetaan `TC-LIVE-01..10` (termasuk memindahkan `FR-ACAD-03` ke `TC-LIVE-10` `NOT RUN`), mengganti pola glob `FR-ADM-01` ke path eksplisit, dan mencatat keterbatasan ID uji non-atomik tanpa menghapus riwayat. |
| `2.3.1` | `2026-12-29` | Senior Requirements Traceability Engineer | Koreksi terkontrol temuan `DOC-R11` (`DOC-R11-A/B`): mengeluarkan `TC-LIVE-06` dari kolom *coverage* aktif `FR-TASK-19`, `FR-TASK-20`, dan `FR-PRIV-01` serta memindahkannya sebagai catatan terpisah berlabel `HISTORICAL REFERENCE — NOT COVERAGE` di kolom status; memperjelas status `NOT RUN` subtes versi PDF `FR-DOC-15` pada `TC-LIVE-06`; dan menyelaraskan catatan `FR-PROD-01/02` dengan prosedur `/produktivitas` pada `TC-LIVE-10` (`NOT RUN`) tanpa mengubah jumlah maupun status `87 FR` + `54 NFR`. |
| `2.4.0` | `2026-12-31` | Requirements & QA Auditor | Audit faktual dan revisi terbatas pada `HEAD 6699c04`: memutakhirkan metadata baseline (`F05` `224/224` PASS pada `45` berkas: `46` Python, `14` Node, `164` Vitest; `F01` tetap `OPEN / NOT RUN`) dan rujukan dokumen (`SKPL v2.5.0`, `DPPL v2.5.0`, `USER_MANUAL v2.3.0`, `DUPL v2.6.5`, `F01-LIVE-TEST-PACK.md`); menegaskan pemetaan taksonomi status baku (`Implemented`, `Unit/Mock Tested`, `Live Verified`, `Not Implemented`, `Not Verified`, `Blocked`); menambahkan catatan pemisahan konfigurasi model AI Konfigurasi bawaan repositori vs hosting Vercel (`Gemini 3.5 Flash Lite` = `USER-CONFIRMED`, bukan `VERIFIED`); menyelaraskan detail kuota `10` aktif / `30` total (`FR-DOC-12,14`), rujukan `TC-LIVE-08` pada `FR-AI-02`, tindak lanjut `F01-PACK-D` (`F07`) pada `FR-TASK-19,20`/`FR-PRIV-01`, dan tanggal kolom status §3. |
| `2.4.1` | `2026-12-31` | Requirements & QA Auditor | Koreksi terbatas konsistensi taksonomi status dan rekapitulasi §1–§3: menormalkan enam status utama (`Live Verified`, `Unit/Mock Tested`, `Implemented`, `Not Verified`, `Blocked`, `Not Implemented`) dengan `Partial` sebagai kualifikasi resmi terdefinisi; memindahkan `Configured` dan `Inspected` menjadi keterangan bukti di bawah `Implemented`; memisahkan baris rekap `Live Verified` historis dari `Unit/Mock Tested` serta menegaskan bahwa bukti *live* historis bukan hasil eksekusi `F01` (`OPEN / NOT RUN`); menjaga total `87 FR + 54 NFR = 141` tanpa mengubah ID, deskripsi, implementasi, atau hasil uji. |
| `2.4.2` | `2026-12-31` | Senior Software Architect & Security Documentation Engineer | Remediasi dokumentasi temuan `AUD-01`: memindahkan status `NFR-SEC-05` dari `Unit/Mock Tested` ke kualifikasi resmi **`Partial`** (`Needs Alignment`) pada §1 dan §3 (rekap NFR: `Unit/Mock Tested` `23 -> 22`, `Partial` `5 -> 6`; total tetap `87 FR + 54 NFR = 141`) karena konfigurasi cookie sesi Supabase pengguna biasa (`@supabase/ssr`) tidak menetapkan `httpOnly: true` (default `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari, `Secure` tidak eksplisit) dan *header* *runtime* hosting masih `Not Verified`, sambil memisahkan secara tegas cookie admin `pahamin-admin` (`HttpOnly`) dan cookie demo lokal `pahamin-admin-demo`. |
| `2.4.3` | `2027-01-01` | QA & Live Verification Agent | Pembaruan terkontrol hasil uji *live* pada `https://pahamin-web.vercel.app` (`HEAD` `71c4d0e`, `DUPL.md v2.6.8`): memindahkan `FR-ACAD-01..04` ke `Live Verified` (`2027-01-01`), memindahkan `FR-PROD-01..02` ke `Partial` (rekap FR: `Live Verified` `44 -> 48`, `Unit/Mock Tested` `38 -> 32`, `Partial` `4 -> 6`; total tetap `87 FR + 54 NFR = 141`), memperbarui bukti *live* `NFR-SEC-01` (`Partial`: `13/14` tabel `public` + Storage `dokumen-pdf` teruji lintas dua akun; `umpan_balik` `NOT RUN`) dan `NFR-SEC-08` (termasuk uji `PUT`/`pdf_update` lintas dua akun). Kebutuhan tanpa bukti baru tidak diubah. |
| `2.4.4` | `2027-01-01` | Dokumenter Teknis | Penetapan status `Final Januari 2027`, penyelarasan rujukan versi lintas dokumen (`SKPL v2.6.0`, `DPPL v2.6.0`, `DUPL v2.7.0`, `USER_MANUAL v2.4.0`), dan penyederhanaan rujukan rilis aplikasi menjadi `PahaMIn v2.0.0` tanpa mengubah ID maupun status pengujian. |
| `2.4.5` | `2027-01-01` | Pemeriksaan dokumentasi pascacommit | Memperjelas bahwa bukti *live* `2027-01-01` memverifikasi `13/14` tabel `public` dan Storage, dengan `umpan_balik` tetap `NOT RUN`; menyelaraskan ringkasan status `F01` menjadi `OPEN / PARTIAL`. Tidak mengubah ID, status baris kebutuhan, atau hasil uji. |
| `2.4.6` | `2027-01-01` | Usulan revisi dokumentasi QA (Tahap 2) | Integrasi hasil F01: 40 kasus (11 PASS, 3 FAIL, 26 BLOCKED), 141 kebutuhan tetap; FR-DOC-16, NFR-SEC-15, NFR-UX-02 menjadi Partial / Needs Alignment. Tidak ada promosi Live Verified, uji ulang, atau penutupan F01. |

---

#### 5.1.1 Ringkasan Cakupan dan Status Verifikasi (`87 FR` + `54 NFR`)

Matriks ini merekonsiliasi **87 Kebutuhan Fungsional (`FR-*`)** dan **54 Kebutuhan Nonfungsional (`NFR-*`)** dengan path kode aktual serta berkas uji yang dirujuk sumber. Baseline release aplikasi, baseline pengujian historis, dan baseline audit `main` dibedakan pada metadata di atas dan pada masing-masing hasil uji. Seluruh path fiktif yang sebelumnya ada di `docs/qa/RTM_PahaMIn.md` telah dihapus atau diganti path riil. *(Catatan bukti basis data `2026-12-27`: dokumen sumber melaporkan 14/14 tabel `public` dengan RLS aktif. Pemeriksaan 11 migrasi repository menemukan 14 tabel `public`, 18 policy tabel `public` dan 4 policy Storage pada hasil replay berurutan migrasi. Angka tersebut menggambarkan objek/konfigurasi; bukan hasil uji isolasi dua akun. Uji *live* `2027-01-01` memeriksa `13/14` tabel `public` dan Storage; tabel `umpan_balik` tetap `NOT RUN`.)*

**Batas interpretasi traceability:** kolom kasus uji memuat ID test group dan/atau berkas uji yang dirujuk. Satu group dapat memetakan beberapa requirement; pencantuman group atau ID tidak membuktikan seluruh acceptance criteria tiap requirement diuji. Hasil, jenis uji, tanggal, environment, baseline, dan bukti rinci harus dibaca pada test case terkait di [DUPL.md](DUPL.md). Hasil lama tidak dipindahkan menjadi hasil audit atau eksekusi terbaru.

**Baseline Pengujian Otomatis dan Status F01:** Hasil terdahulu tetap `224/224 PASS` (45 berkas, F02/F05 RESOLVED). F01: 40 test case, 11 PASS, 3 FAIL, 26 BLOCKED; OPEN / PARTIAL. Periode 30 Desember 2026–1 Januari 2027 (WIB), target https://pahamin-web.vercel.app; commit deployment dan pemisahan QA/staging dari produksi belum terverifikasi secara independen. Sumber hasil aktual: [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md); rincian skenario, expected/actual, batas, dan bukti di DUPL §3.3. Status F01 tidak disamakan dengan status requirement atau hasil historis.

**Taksonomi Status Utama (6 Status Baku) dan Kualifikasi Resmi:**
- **`Live Verified`**: memiliki bukti pengujian langsung pada lingkungan *runtime*/*live* sesuai tanggal dan baseline yang dicatat. Entri mencakup bukti historis (`v1.0.0–v1.2.0` Sprint 3 Ollama serta catatan `2026-12-27` untuk `/admin` dan `hapus-akun-mandiri`) dan hasil `2027-01-01` untuk `FR-ACAD-01..04`. Bukti tersebut tidak berlaku otomatis untuk modul lain atau *hosting* Cloud; paket `F01` secara keseluruhan masih `OPEN / PARTIAL`.
- **`Unit/Mock Tested`**: memiliki bukti pengujian otomatis lokal/*mock*/sintetis (`224/224` PASS pada baseline `F05`), sementara cakupan *live* penuh belum terverifikasi; observasi parsial F01 dicatat terpisah.
- **`Implemented`**: didukung bukti implementasi aktual di repositori (kode, skema, atau konfigurasi), tanpa bukti eksekusi pengujian *runtime*/*live* (`Not Verified` pada *runtime*). Istilah **`Configured`** (pengaturan aktif/nonaktif sesuai desain, mis. `FR-AUTH-06`) dan **`Inspected`** (inspeksi statis kode, konfigurasi, atau DDL, mis. `7` NFR) digunakan semata sebagai **keterangan bukti** di bawah status utama `Implemented`, **bukan status utama terpisah**.
- **`Not Verified`**: belum memiliki bukti pengujian *live*/*runtime* yang cukup (termasuk skenario `NOT RUN` dan *Pending Live Verification* pada `TC-LIVE-08,09` serta *cold start* `NFR-PERF-02`).
- **`Blocked`**: belum dapat diuji karena prasyarat alat, lingkungan, atau CI tertentu belum terpenuhi (mis. subtes LAN pada F01-SEC-04; tidak ada baris requirement dengan kategori utama ini pada revisi ini).
- **`Not Implemented`**: belum tersedia dalam implementasi (mis. `axe-core` pada `NFR-UX-06`).
- **Kualifikasi Resmi — `Partial`**: digunakan khusus untuk kebutuhan majemuk yang sebagian kriterianya sudah `Implemented` / `Unit/Mock Tested` / `Live Verified` historis, sementara sebagian kriteria atau lingkungannya masih `Not Verified`, belum lengkap atau memiliki kegagalan yang memerlukan perbaikan (`Needs Alignment`), sehingga tidak dihitung ganda ke dalam `Live Verified` penuh maupun `Unit/Mock Tested` murni.

**Catatan Konfigurasi Model AI (`USER-CONFIRMED` vs `VERIFIED`):** Pengembangan lokal (`AI_PROVIDER=ollama`) menggunakan `qwen2.5:3b` dan `nomic-embed-text` (`768d`). Untuk profil *cloud* (`AI_PROVIDER=gemini`), *default* repository pada `api/core/config.py` menetapkan `gemini-2.5-flash` (generatif) dan `gemini-embedding-001` (`768d` + normalisasi L2). Informasi penggunaan model generatif **Gemini 3.5 Flash Lite** pada *deployment* hosting Vercel dikategorikan sebagai **`USER-CONFIRMED`** (dikonfigurasi melalui variabel lingkungan di luar repository Git), **bukan `VERIFIED`** dari repository.

| Status Utama / Kualifikasi | FR (`87`) | NFR (`54`) | Total (`141`) | Penjelasan Singkat dan Batas Bukti |
|---|---:|---:|---:|---|
| **`Live Verified`** | `48` | `11` | `59` | 59 kebutuhan memiliki bukti live terdahulu (55 historis + 4 FR-ACAD-01..04 pada 2027-01-01); bukan 59 kelulusan baru F01. |
| **`Unit/Mock Tested`** | `31` | `22` | `53` | Bukti otomatis/isolasi sebelumnya; FR-DOC-16 dipindah ke Partial akibat FAIL. F01 parsial bukan pengganti bukti cakupan penuh. |
| **`Partial`** | `7` | `8` | `15` | 12 kebutuhan berstatus Partial sebelumnya; ditambah FR-DOC-16 (re-upload FAIL), NFR-SEC-15 (npm audit HIGH), NFR-UX-02 (31/366 sampel gagal WCAG AA). Subtes lain tetap terbuka. |
| **`Implemented`** | `1` | `7` | `8` | Kode/konfigurasi/inspeksi terdahulu; tidak menyatakan lulus runtime. |
| **`Not Verified`** | `0` | `5` | `5` | NFR-PERF-02,07 dan NFR-NET-01..03 belum memiliki bukti penerimaan lengkap. NFR-UX-02 menjadi Partial karena FAIL teramati. |
| **`Blocked`** | `0` | `0` | `0` | NFR-SEC-15 tidak lagi seluruhnya terhalang: npm audit telah dijalankan dan FAIL; pip-audit/CI masih belum terverifikasi penuh. Status BLOCKED kasus F01 tetap dipertahankan. |
| **`Not Implemented`** | `0` | `1` | `1` | NFR-UX-06: axe-core belum terpasang; kegagalan kontras F01-SEC-05 bukan hasil scan axe-core. |
| **Total Kebutuhan Tercatat** | **`87`** | **`54`** | **`141`** | FR: 48 + 31 + 7 + 1 = 87; NFR: 11 + 22 + 8 + 7 + 5 + 0 + 1 = 54. |

**Catatan integritas label kasus uji:** Kolom *Kasus Uji* mempertahankan seluruh label historis dan grup tanpa menghapus referensi asal-usulnya. Label `TC-NODE-01..14` merujuk urutan 14 blok `test(...)` di `web/tests/ruang-paham.test.mjs` (yang di `DUPL.md` §2 dan `test-case.md` masih diringkas sebagai `TC-NODE-01..11` dan `TC-NODE-12..14`); `TC-API-*` adalah singkatan grup `TC-API-01..07`; `QA-S1-03` dan `QA-S2-API` merujuk dokumen QA Sprint 1–2; sedangkan `DUPL-01_01`, `DUPL-21`, dan `DUPL-UX-06` merupakan label warisan pra-konsolidasi yang belum didefinisikan secara atomik pada `DUPL.md` §2–3 maupun `test-case.md`. Pencantuman ID `TC-LIVE-*` berstatus `NOT RUN`, `UNVERIFIED`, `BLOCKED`, atau `PASS historis` tidak menaikkan status verifikasi requirement.

---

**Catatan rekap historis:** Klasifikasi Unit/Mock Tested pada dua baris FR-PRIV-03 dan NFR-PRV-06 mengikuti rekap terdahulu; label spesifik UI/unit terbatas dan enforcement OPEN / HIGH dipertahankan, bukan penutupan temuan AUD-03.

**Aturan integrasi F01:** Kolom kasus uji menambahkan ID, status aktual, dan tautan ke rincian DUPL. Status utama requirement tetap berbasis bukti terdahulu kecuali tiga kebutuhan dengan kegagalan langsung yang direklasifikasi menjadi Partial / Needs Alignment. Bukti lama pada kolom status dan referensi TC-LIVE adalah baseline sebelum integrasi F01, bukan deskripsi eksekusi F01; status kasus tidak otomatis berlaku untuk seluruh requirement yang dipetakan. Rujukan bersyarat FR-AI-01 pada F01-T13-05 hanya cakupan apabila Jalur A dijalankan, bukan bukti eksekusi tambahan.

#### 5.1.2 Keterlacakan Kebutuhan Fungsional (`87 FR`)

##### 5.1.2.1 Autentikasi (`AUTH` — `FR-AUTH-01..07`)
| ID Kebutuhan | Ringkasan Kebutuhan | UC / BR | Perancangan (`DPPL`) | Implementasi Riil | Kasus Uji dan Berkas Uji Riil | Status Verifikasi dan Bukti |
|---|---|---|---|---|---|---|
| `FR-AUTH-01` | Daftar akun + sandi `BR-19` | `UC-01` / `BR-19` | `database-design`, `security-design` | `web/lib/validators.ts`, `web/lib/schemas/auth.ts`, `register-form.tsx`, `202611180001_forms.sql` | `TC-WEB-AUTH`, `TC-NODE-06` (`validators.test.ts`, `password-strength-checklist.test.tsx`, `ruang-paham.test.mjs`) | **Live Verified (`v1.0.0`) + Unit/Mock Tested** (`BR-19` `P0`) |
| `FR-AUTH-02` | Masuk email/sandi dan OAuth PKCE | `UC-02` / `BR-02` | `process-design`, `security-design` | `web/lib/authApi.ts`, `web/app/auth/callback/route.ts`, `login-form.tsx` | `TC-NODE-06`, `DUPL-01`, `TC-LIVE-07` (OAuth Google `NOT RUN`); **F01:** [F01-OAUTH-01](DUPL.md#f01-oauth-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** `Partial / Needs Alignment` (Discord/GitHub `Live Verified` + `Unit/Mock Tested`; Google OAuth `Pending Live Verification` Eksternal) **Catatan F01:** F01-OAUTH-01 BLOCKED: login Google dan profil teramati; pertukaran PKCE/sesi dan bukti wajib belum lengkap. |
| `FR-AUTH-03` | Tolak kredensial salah pesan netral | `UC-02` / `BR-19` | `error-handling` | `web/lib/authApi.ts` | `DUPL-01` (`QA-S1-03`) | **Live Verified (`Sprint 3`)** |
| `FR-AUTH-04` | Keluar akhiri sesi | `UC-03` / `BR-02` | `process-design`, `security-design` | `web/lib/authApi.ts`, `app-header.tsx` | `DUPL-01` | **Live Verified (`Sprint 3`)** |
| `FR-AUTH-05` | Pengalihan rute terlindungi ke `/login` dan halaman awal Notebook baru pasca-login | `UC-02` / `BR-02` | `component-design` (`CMP-WEB-01`), `process-design` | `web/proxy.ts`, `web/app/ruang-paham/page.tsx`, `web/components/ruang-paham/ruang-paham-view.tsx`, `web/lib/schemas/auth.ts` (`resolveSafeRedirectPath`, `resolvePostAuthDestination`) | `TC-NODE-06` (`ruang-paham.test.mjs`), `TC-WEB-RAG` (`ruang-paham-view.test.tsx`), `DUPL-01`; **F01:** [F01-OAUTH-01](DUPL.md#f01-oauth-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`v1.0.0`) + `Unit/Mock Tested` (`?new=1` dan proxy `P2`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-AUTH-06` | Verifikasi email opsional | `UC-01` / `BR-19` | `deployment-design` (`KD-01`) | Supabase Auth `email_confirm` config, `authApi.ts` | `DUPL-01_01` | **`Implemented`** *(keterangan bukti: `Configured`, `KD-01` nonaktif untuk demo; `Not Verified` runtime)* |
| `FR-AUTH-07` | Lupa dan atur ulang kata sandi (`BR-19`) | `UC-02` / `BR-19` | `security-design` | `forgot-password-form.tsx`, `reset-password-form.tsx`, `validators.ts` | `TC-WEB-AUTH` (`validators.test.ts`), `DUPL-01_01` | **`Unit/Mock Tested` (`P0 BR-19`)** |

##### 5.1.2.2 Matriks Tugas (`TASK` — `FR-TASK-01..20`)
| ID Kebutuhan | Ringkasan | UC / BR | Perancangan (`DPPL`) | Implementasi Riil | Kasus Uji dan Berkas Uji Riil | Status Verifikasi |
|---|---|---|---|---|---|---|
| `FR-TASK-01` | Tambah tugas (judul, mendesak, penting) | `UC-04` / `BR-01` | `database-design`, `ui-design` | `matrix-store.ts`, `manual-task-form.tsx`, `202611180001` | `TC-WEB-MAT` (`matrix-store.test.ts`, `matrix-composer-and-manual.test.ts`); **F01:** [F01-T13-03](DUPL.md#f01-t13-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-TASK-02` | Validasi judul `1..150` char | `UC-04` / `BR-01` | `api-contract`, `database-design` | `web/lib/schemas/matrix.ts`, `202611180001` CHECK | `TC-NODE-08`, `TC-WEB-MAT` (`matrix.test.ts`); **F01:** [F01-T13-02](DUPL.md#f01-t13-02) (`PASS`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-TASK-03` | Pemetaan kuadran `BR-01` | `UC-04` / `BR-01` | `component-design` | `matrix.ts` (`resolveQuadrant`) | `TC-WEB-MAT` (`matrix.test.ts`), `TC-NODE-08`; **F01:** [F01-T13-03](DUPL.md#f01-t13-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-TASK-04` | Tampilkan tugas terkelompok per kuadran | `UC-04` / `BR-02` | `ui-design` | `matrix/page.tsx`, `matrix-view.tsx`, `quadrant-card.tsx` | `TC-WEB-MAT` (`quadrant-card.test.tsx`); **F01:** [F01-RLS-CORE-01](DUPL.md#f01-rls-core-01) (`PASS`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-TASK-05` | Tandai selesai non-warna | `UC-05` / `BR-06` | `ui-design` | `task-card.tsx`, `matrix-store.ts` | `TC-WEB-MAT` (`matrix-store.test.ts`, `quadrant-card.test.tsx`) | **Live Verified (`v1.0.0`) + Unit/Mock Tested** |
| `FR-TASK-06` | Pindah kuadran + persist + lock `BR-21` | `UC-05` / `BR-01,21` | `process-design`, `ADR-09` | `matrix-view.tsx`, `matrix-store.ts` (`runTaskMutationWithLock`) | `TC-WEB-MAT` (`matrix-store.test.ts`), `DUPL-21` | **Live Verified (`v1.0.0` DnD) + Unit/Mock Tested (`BR-21` lock)** |
| `FR-TASK-07` | Sinkron flag `mendesak`/`penting` saat pindah | `UC-05` / `BR-01` | `component-design` | `matrix.ts` (`moveTaskInList`), `matrix-store.ts` | `TC-NODE-08`, `TC-WEB-MAT` (`matrix-store.test.ts`) | **Live Verified (`v1.0.0`) + Unit/Mock Tested** |
| `FR-TASK-08` | Kontrol pindah kuadran non-drag | `UC-05` / `BR-01` | `ui-design` | `quadrant-picker.tsx`, `edit-task-popover.tsx`, `quadrant-card.tsx` | `TC-WEB-MAT` (`quadrant-card.test.tsx`, `p1-matrix-and-views.test.tsx`) | **Live Verified (`v1.0.0`) + Unit/Mock Tested** |
| `FR-TASK-09` | Rollback gagal simpan / konflik paralel | `UC-05,06` / `BR-06,21` | `error-handling`, `ADR-09` | `matrix-store.ts` (`setTaskStatus`, `updateTaskDetails`, `reorderTasks`) | `TC-WEB-MAT` (`matrix-store.test.ts`) | **Unit/Mock Tested (`BR-21`)** |
| `FR-TASK-10` | Edit judul, urgensi, kepentingan | `UC-06` / `BR-01,21` | `ui-design` | `edit-task-popover.tsx`, `matrix-store.ts` | `TC-WEB-MAT` (`matrix-store.test.ts`) | **Live Verified (`v1.0.0`) + Unit/Mock Tested (`BR-21`)** |
| `FR-TASK-11` | Hapus tugas konfirmasi dan lepas relasi | `UC-06` / `BR-08,09` | `database-design` | `delete-task-dialog.tsx`, `matrix-store.ts` (`deleteTask`) | `TC-WEB-MAT` (`matrix-store.test.ts`) | **Live Verified (`v1.0.0`) + `Unit/Mock Tested` (`P2` pelepasan prasyarat anak)** |
| `FR-TASK-12` | Kelola tenggat opsional | `UC-04,06` / `BR-05` | `database-design`, `ui-design` | `202612240001_tugas_tenggat.sql`, `deadline-picker.tsx`, `deadline-calendar.tsx` | `TC-WEB-MAT` (`deadline-calendar.test.tsx`, `classify-task.test.ts`); **F01:** [F01-T13-03](DUPL.md#f01-t13-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.2.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-TASK-13` | Penguraian input natural (`"Mode lokal"`) + HITL + simpan langsung `Next.js → Supabase` | `UC-04` / `BR-01,05,14,15` | `api-contract`, `ADR-13` (`Accepted`, Opsi A) | `api/routers/tasks.py` (`/tasks/parse`), `parse-tasks.ts`, `confirm-tasks.ts`, `task-draft-store.ts`, `useMatrixStore.addTask()` | `TC-WEB-MAT` (`composer-task-mode.test.ts` `20/20` PASS; `matrix-composer-and-manual.test.ts`), `TC-API-03` (`test_p0_guards.py`); **F01:** [F01-T13-01](DUPL.md#f01-t13-01) (`BLOCKED`); [F01-T13-02](DUPL.md#f01-t13-02) (`PASS`); [F01-T13-03](DUPL.md#f01-t13-03) (`BLOCKED`); [F01-T13-04](DUPL.md#f01-t13-04) (`PASS`); [F01-T13-05](DUPL.md#f01-t13-05) (`BLOCKED`); [F01-T13-06](DUPL.md#f01-t13-06) (`PASS`); [F01-T13-07A](DUPL.md#f01-t13-07a) (`PASS`); [F01-T13-07B](DUPL.md#f01-t13-07b) (`BLOCKED`); [F01-T13-08](DUPL.md#f01-t13-08) (`PASS`); [F01-T13-09](DUPL.md#f01-t13-09) (`BLOCKED`); [F01-RLS-CORE-01](DUPL.md#f01-rls-core-01) (`PASS`); [F01-RLS-CORE-02](DUPL.md#f01-rls-core-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`ADR-13` `Accepted`, Opsi A; `F05: RESOLVED`):** rute mati `/api/tasks/confirm` dihapus; normal, fallback parsing, partial/total failure, cancellation/`clearDrafts()`, retry, verifikasi idempotensi `23505` ber-RLS, `confirmPastDeadline`, dan `syncTaskLinks()` lulus `20/20` unit test (`2026-12-30`, total `224/224` PASS pada `45` berkas). Uji persistensi *live* Supabase tetap **`Not Verified` / `NOT RUN`** (`F01`). **Catatan F01:** F01: persistensi langsung teramati (HTTP 201/GET 200), tetapi F01-T13-03 BLOCKED; fallback lokal, bukti DB, kegagalan parsial dan idempotensi lengkap belum terverifikasi. |
| `FR-TASK-14` | Filter dan cari Matriks instan | `UC-04` / `BR-02` | `ui-design` | `matrix-toolbar.tsx`, `quadrant-config.ts` (`groupMatrixTasksByQuadrant`) | `TC-WEB-MAT` (`quadrant-card.test.tsx`), `TC-NODE-11,13`, `TC-LIVE-08` (beban `100` tugas browser `NOT RUN`); **F01:** [F01-PERF-01](DUPL.md#f01-perf-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`< 100ms` Node `100` tugas; stopwatch peramban `Pending Live Verification`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-TASK-15` | Siklus status 4 tahap + `selesai_pada` | `UC-05,06` / `BR-06` | `database-design` (`STT-01`) | `202612260002_p1_features.sql` (`selaraskan_status_tugas`), `matrix-store.ts`, `archive-task-dialog.tsx` | `TC-WEB-MAT` (`matrix-store.test.ts`), `TC-NODE-11` | **Unit/Mock Tested (`v1.3.0 P1`)** |
| `FR-TASK-16` | Tandai Terlambat + reschedule + saran naik `Do` | `UC-05` / `BR-05,07` | `ui-design`, `DT-01` | `task-card.tsx`, `task-card-meta.tsx`, `classify-task.ts`, `reminders.ts` | `TC-WEB-MAT` (`p1-matrix-and-views.test.tsx`, `classify-task.test.ts`) | **Unit/Mock Tested (`v1.3.0 P1`)** |
| `FR-TASK-17` | Validasi tanggal dan konfirmasi tenggat lampau | `UC-04` / `BR-05` | `process-design` | `classify-task.ts` (`validateTaskDeadline`), `past-deadline-confirm-dialog.tsx` | `TC-WEB-MAT` (`matrix-store.test.ts`, `classify-task.test.ts`); **F01:** [F01-T13-04](DUPL.md#f01-t13-04) (`PASS`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`P0`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-TASK-18` | Tautkan PDF (`tugas_dokumen`) dan `matkul_id` | `UC-06,16` / `BR-02,09` | `database-design` | `202612260002_p1_features.sql` (`tugas_dokumen`), `task-links-fields.tsx`, `matrix-store.ts` | `TC-WEB-MAT` (`matrix-store.test.ts`); **F01:** [F01-T13-05](DUPL.md#f01-t13-05) (`BLOCKED`); [F01-RLS-CORE-01](DUPL.md#f01-rls-core-01) (`PASS`); [F01-RLS-CORE-02](DUPL.md#f01-rls-core-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`v1.3.0 P1`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-TASK-19` | Prasyarat tunggal anti-siklus + override | `UC-05,06` / `BR-08` | `database-design`, `ADR-09` | `202612260003_p2_features.sql` (`cegah_siklus_tugas`), `matrix.ts`, `prerequisite-override-dialog.tsx` | `TC-WEB-MAT` (`matrix-store.test.ts`), `TC-NODE-12` *(belum ada cakupan `TC-LIVE-*` aktif di `DUPL.md` §3; tindak lanjut `F07` disiapkan di `F01-PACK-D` `NOT RUN`)*; **F01:** [F01-F07-01](DUPL.md#f01-f07-01) (`PASS`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` + Trigger dan Kolom Live (`Not Verified` UAT UI)** *(HISTORICAL REFERENCE — NOT COVERAGE: migrasi `202612260003` pernah dirujuk ke `TC-LIVE-06` di `test-case.md v2.1.0`; `DUPL.md` §3 membatasi `TC-LIVE-06` ke dokumen P2 serta hapus akun, sehingga tidak merupakan bukti uji *live* `FR-TASK-19`)* **Catatan F01:** F01-F07-01 PASS pada fixture anti-siklus dan prasyarat; bukan verifikasi seluruh requirement. |
| `FR-TASK-20` | Estimasi durasi dan tugas berulang | `UC-05,06` / `BR-05,06` | `database-design` | `202612260003_p2_features.sql`, `matrix.ts` (`computeNextRecurrenceDeadline`), `matrix-store.ts` | `TC-WEB-MAT` (`matrix-store.test.ts`), `TC-NODE-12` *(belum ada cakupan `TC-LIVE-*` aktif di `DUPL.md` §3; tindak lanjut `F07` disiapkan di `F01-PACK-D` `NOT RUN`)*; **F01:** [F01-F07-01](DUPL.md#f01-f07-01) (`PASS`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` + Kolom Basis Data Live (`Not Verified` UAT UI)** *(HISTORICAL REFERENCE — NOT COVERAGE: rujukan lama migrasi `202612260003` pada `TC-LIVE-06` di `test-case.md v2.1.0` bukan merupakan cakupan uji *live* `FR-TASK-20`)* **Catatan F01:** F01-F07-01 PASS pada fixture tugas berulang; bukan verifikasi seluruh requirement. |

##### 5.1.2.3 Perencanaan Akademik (`ACAD` — `FR-ACAD-01..04`) dan Asistensi AI (`AI` — `FR-AI-01..02`)
| ID Kebutuhan | Ringkasan | UC / BR | Perancangan (`DPPL`) | Implementasi Riil | Kasus Uji dan Berkas Uji Riil | Status Verifikasi |
|---|---|---|---|---|---|---|
| `FR-ACAD-01` | CRUD `periode_semester` dan cek rentang | `UC-16` / `BR-05,18` | `database-design`, `ui-design` | `202612260002_p1_features.sql`, `web/app/mata-kuliah/page.tsx`, `academic-store.ts`, `semester-section.tsx` | `TC-WEB-ACAD`, `TC-NODE-10`, `TC-LIVE-10` (subtes CRUD negatif/positif semester `/mata-kuliah`, termasuk ubah + `F5` + hapus `[UJI-LIVE]`, `PASS` *live* `2027-01-01`; `live-02-mata-kuliah-crud-2027-01-01.png`, `live-02b-semester-edit-2027-01-01.png`); **F01:** [F01-ACAD-01](DUPL.md#f01-acad-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`2027-01-01`) + `Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-ACAD-02` | CRUD `mata_kuliah` dan filter lintas fitur | `UC-16` / `BR-09,18` | `database-design`, `ui-design` | `mata_kuliah`, `course-section.tsx`, `sidebar-doc-filters.tsx`, `matrix-toolbar.tsx` | `TC-WEB-ACAD`, `TC-WEB-MAT` (`p1-matrix-and-views.test.tsx`), `TC-LIVE-10` (subtes CRUD negatif/positif `/mata-kuliah` + filter mata kuliah lintas `/matrix` & `/ruang-paham` `PASS` *live* `2027-01-01`; `live-02-mata-kuliah-crud-2027-01-01.png`, `live-02c-matrix-filter-matkul-2027-01-01.png`, `live-02d-ruang-paham-filter-matkul-match-2027-01-01.png`, `live-02e-ruang-paham-filter-matkul-nomatch-2027-01-01.png`); **F01:** [F01-ACAD-01](DUPL.md#f01-acad-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`2027-01-01`) + `Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-ACAD-03` | Kalender Akademik terpadu (`agenda_akademik`) | `UC-17` / `BR-05,18` | `database-design`, `ui-design` | `202612260003_p2_features.sql`, `web/app/kalender/page.tsx`, `calendar-store.ts`, `calendar-view.tsx` | `TC-WEB-SETPRIV` (`p2-calendar-export-i18n.test.ts`), `TC-WEB-MAT` (`p2-views.test.tsx`), `TC-LIVE-10` (subtes CRUD penuh `/kalender` termasuk ubah & hapus `[UJI-LIVE]`, UTS, batas WIB `00:15`/`23:30`, dan `F5` reload `PASS` *live* `2027-01-01`; `live-04-kalender-uts-peringatan-wib-2027-01-01.png`, `live-04b-kalender-agenda-edit-2027-01-01.png`); **F01:** [F01-ACAD-01](DUPL.md#f01-acad-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`2027-01-01`) + `Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-ACAD-04` | Deteksi kepadatan tugas dekat ujian (`DT-06`) | `UC-17` / `BR-18` | `business-rules`, `ui-design` | `web/lib/schemas/calendar.ts` (`detectCalendarWorkloadWarnings`), `calendar-view.tsx` | `TC-NODE-13`, `TC-WEB-MAT` (`p2-views.test.tsx`), `TC-LIVE-10` (subtes peringatan `Padat & Dekat Ujian (3 tugas)` & `Dekat Jadwal Ujian` `PASS` *live* `2027-01-01`; `live-04-kalender-uts-peringatan-wib-2027-01-01.png`); **F01:** [F01-ACAD-01](DUPL.md#f01-acad-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`2027-01-01`) + `Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-AI-01` | Ekstraksi tugas/jadwal PDF (HITL) | `UC-18` / `BR-03,15` | `api-contract`, `process-design`, `ADR-11` | `api/services/extraction_service.py`, `api/routers/documents.py`, `web/app/api/ai/extract-tasks/[document_id]/route.ts`, `task-review-card.tsx` | `TC-API-04` (`test_p1_extraction.py`), `TC-WEB-MAT` (`p1-matrix-and-views.test.tsx`), `TC-LIVE-08` (korpus `5` PDF live `NOT RUN`); **F01:** [F01-T13-05](DUPL.md#f01-t13-05) (`BLOCKED`) [bersyarat Jalur A]; [F01-PERF-05](DUPL.md#f01-perf-05) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested (`v1.3.0 P1`; benchmark korpus live Pending)** **Catatan F01:** F01-PERF-05 BLOCKED: korpus sintetis bukan lima PDF nyata, latensi satu sampel belum terukur; Jalur A pada T13-05 bersyarat. |
| `FR-AI-02` | Rekomendasi prioritas dan urutan AI (`HITL`) | `UC-19` / `BR-01,08,15` | `api-contract`, `process-design`, `ADR-11` | `api/services/recommend_service.py`, `api/routers/tasks.py`, `web/app/api/tasks/recommend/route.ts`, `ai-recommend-dialog.tsx` | `TC-API-05` (`test_p2_features.py`), `TC-LIVE-08` (rekomendasi AI *live* `NOT RUN`); **F01:** [F01-PERF-04](DUPL.md#f01-perf-04) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`P2`; catatan `BR-24`; uji *live* `Not Verified`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |

##### 5.1.2.4 Dokumen (`DOC` — `FR-DOC-01..17`), Ringkasan (`SUM` — `01..05`), dan Chat RAG (`CHAT` — `01..09`)
| ID Kebutuhan | Ringkasan | UC / BR | Perancangan (`DPPL`) | Implementasi Riil | Kasus Uji dan Berkas Uji Riil | Status Verifikasi |
|---|---|---|---|---|---|---|
| `FR-DOC-01` | Pilih dan unggah PDF | `UC-07` / `BR-02` | `process-design`, `ADR-03` | `ruang-paham-store.ts`, `chat-composer.tsx`, `202611180001_forms.sql` | `TC-WEB-RAG` (`ruang-paham-store.test.ts`, `ruang-paham.test.ts`); **F01:** [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`v1.0.0`) + `Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-02` | Validasi biner server `%PDF-` / PyMuPDF | `UC-07` / `BR-17` | `process-design`, `ADR-03` | `api/services/pdf_service.py` (`validate_and_extract_pages`) | `TC-API-06` (`test_rag_pipeline.py`), `DUPL-03`; **F01:** [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`); [F01-DOC-02](DUPL.md#f01-doc-02) (`FAIL`); [F01-PERF-02](DUPL.md#f01-perf-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-03` | Tolak berkas `> 5 MB` | `UC-07` / `BR-17` | `api-contract`, `database-design` | `ruang-paham.ts`, `pdf_service.py`, bucket limit `5242880` | `TC-WEB-RAG` (`ruang-paham.test.ts`), `TC-API-06`; **F01:** [F01-PERF-02](DUPL.md#f01-perf-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-04` | Ekstrak maks `20` halaman | `UC-07` / `BR-17` | `process-design` | `api/core/config.py` (`MAX_PAGES`), `pdf_service.py` | `TC-API-06` (`test_rag_pipeline.py`); **F01:** [F01-PERF-02](DUPL.md#f01-perf-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-05` | Tangani PDF rusak/encrypted/kosong/<100 char | `UC-07` / `BR-13` | `error-handling`, `STT-02` | `pdf_service.py` (`prepare_processing`, `_mark_failed_safe`) | `TC-API-06`, `TC-API-03`, `DUPL-03`; **F01:** [F01-DOC-02](DUPL.md#f01-doc-02) (`FAIL`); [F01-PERF-02](DUPL.md#f01-perf-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-06` | Pantau status proses PDF | `UC-07` / `BR-03,13` | `process-design` | `ruang-paham-actions.ts` (`waitUntilDocumentSettled`), `document-status-banner.tsx` | `TC-WEB-RAG` (`ruang-paham-store.test.ts`); **F01:** [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-07` | Chunking ±500 token overlap ±50 per halaman | `UC-07` / `BR-03` | `process-design` | `pdf_service.py` (`split_pages_into_chunks`, `estimate_token_count`) | `TC-API-06` (`test_rag_pipeline.py`); **F01:** [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-08` | Embed `768d` + simpan `embed_provider`/`model` | `UC-07` / `BR-02,16` | `database-design`, `ADR-10` | `pdf_service.py`, `202612260001_p0_alignment.sql`, `ollama_client.py`, `gemini_client.py` | `TC-API-01`, `TC-API-03`, `TC-API-06`; **F01:** [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested (`P0`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-09` | Daftar dokumen milik user + paginasi | `UC-08` / `BR-02` | `ui-design` | `sidebar-documents.tsx`, `ruang-paham/page.tsx` (`DOCS_PAGE_SIZE = 15`) | `TC-WEB-RAG` (`ruang-paham-store.test.ts`), `TC-WEB-NOTIF` (`app-sidebar.test.tsx`), `TC-LIVE-01` (`QA-S3-01` isolasi `6` tabel `PASS historis`; bukti *live* `2027-01-01`: `13/14` tabel + Storage `PASS`, `umpan_balik` `NOT RUN`); **F01:** [F01-RLS-01](DUPL.md#f01-rls-01) (`BLOCKED`); [F01-RLS-02A](DUPL.md#f01-rls-02a) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-10` | Hapus dokumen Storage dulu baru DB | `UC-08` / `BR-09,11` | `database-design`, `process-design` | `ruang-paham-store.ts` (`deleteDocument`), `cegah_file_yatim()` | `TC-WEB-RAG` (`ruang-paham-store.test.ts`), `DUPL-03`; **F01:** [F01-RLS-05](DUPL.md#f01-rls-05) (`PASS`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-11` | Retry dokumen gagal sementara | `UC-20` / `BR-13` | `error-handling`, `ADR-10` | `pdf_service.py`, `ruang-paham-store.ts`, `document-status-banner.tsx` | `TC-API-03`, `TC-WEB-RAG` (`p0-ux-guards.test.tsx`); **F01:** [F01-DOC-02](DUPL.md#f01-doc-02) (`FAIL`); [F01-PERF-03](DUPL.md#f01-perf-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested (`P0`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-12` | Kuota maks `10` dokumen aktif dan `30` total (aktif + arsip) | `UC-07` / `BR-17` | `database-design` | `periksa_kuota_dokumen()` (`202612260002_p1_features.sql`), `ruang-paham-store.ts` *(gap UI: `P0001` menyamakan `ARCHIVE_QUOTA_EXCEEDED` ke pesan batas `10`)* | `DUPL-03` (`QA-S3-05`) | **Live Verified (`v1.0.0` kuota total; penegakan SQL `10`/`30` P1 `Implemented` / gap pesan UI `30` tercatat)** |
| `FR-DOC-13` | Kategori dokumen dan `matkul_id` + filter bilah samping (*sidebar*) | `UC-16` / `BR-02,09,18` | `database-design`, `ui-design` | `202612260002`, `document-meta-controls.tsx`, `sidebar-doc-filters.tsx` | `TC-WEB-MAT` (`p1-matrix-and-views.test.tsx`); **F01:** [F01-RLS-02A](DUPL.md#f01-rls-02a) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`v1.3.0 P1`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-DOC-14` | Arsip PDF bebas kuota `10` aktif (tetap dihitung pada batas `30` total) + pulihkan tervalidasi | `UC-20` / `BR-03,11,17` | `database-design` (`STT-02`) | `202612260002` (`periksa_arsip_dokumen`), `ruang-paham-store.ts` *(gap UI: `P0001` belum membedakan `ARCHIVE_REQUIRES_READY`)*, `rag_service.py` | `TC-API-04`, `TC-WEB-MAT` (`p1-matrix-and-views.test.tsx`) | **Unit/Mock Tested (`v1.3.0 P1`; gap pesan UI `ARCHIVE_REQUIRES_READY` tercatat)** |
| `FR-DOC-15` | Pembaruan versi PDF + tanda histori chat lama | `UC-20` / `BR-09,13` | `database-design`, `process-design` | `202612260003` (`versi`, `versi_dokumen`, `pdf_update`), `ruang-paham-store.ts`, `chat-message-list.tsx` | `TC-API-05` (`test_p2_features.py`), `TC-WEB-MAT` (`p2-views.test.tsx`), `TC-WEB-RAG`, `TC-LIVE-06` *(subpengujian versi PDF masih `NOT RUN`; hasil `TC-LIVE-06` yang tercatat hanya hapus akun `FR-PRIV-02`)*; **F01:** [F01-DOC-03](DUPL.md#f01-doc-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested + Kolom/Storage Policy Live (`UAT UI dan subtes versi PDF pada TC-LIVE-06 NOT RUN`)** **Catatan F01:** F01-DOC-03 BLOCKED: UI v1→v2 READY dan cache ringkasan terlihat; bukti DB/Storage belum lengkap. |
| `FR-DOC-16` | Pisahkan aksi unggah ulang valid pada gagal permanen | `UC-20` / `BR-13` | `ui-design`, `ADR-10` | `pdf_service.py`, `document-status-banner.tsx`, `ruang-paham-store.ts` (`reuploadFailedDocument`) | `TC-API-03`, `TC-WEB-RAG` (`p0-ux-guards.test.tsx`); **F01:** [F01-DOC-02](DUPL.md#f01-doc-02) (`FAIL`) | **Partial / Needs Alignment** — F01-DOC-02 FAIL: re-upload PDF valid pada dokumen FAILED/NO_TEXT tidak memulihkan status setelah reload. Bukti otomatis sebelumnya: Unit/Mock Tested (P0); perlu retest pemulihan. Bukti historis: **Unit/Mock Tested (`P0`)** |
| `FR-DOC-17` | Tolak proses paralel `409` dan ketidakcocokan penyedia RAG `409` | `UC-07,10,20` / `BR-13,16` | `api-contract`, `ADR-10` | `claim_document_processing`, `_require_matching_embed_provider` | `TC-API-03` (`test_p0_guards.py`), `TC-WEB-RAG` (`p0-ux-guards.test.tsx`); **F01:** [F01-DOC-02](DUPL.md#f01-doc-02) (`FAIL`); [F01-PERF-03](DUPL.md#f01-perf-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`P0`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-SUM-01` | Ringkasan paragraf dan poin kunci tervalidasi | `UC-09` / `BR-03,04` | `api-contract`, `process-design` | `rag_service.py` (`SummaryService`), `schemas.py` (`SummaryPayload`) | `TC-API-06`, `TC-NODE-03`, `TC-LIVE-03` (`QA-S3-04` `PASS historis` `v1.0.0` ringkasan baru `24.227s`; tidak direproduksi di `main`); **F01:** [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`v1.0.0`) + `Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-SUM-02` | Grounding ringkasan dan tahan injeksi JSON-escape | `UC-09` / `BR-04,15` | `security-design`, `process-design` | `_format_summary_context`, `_sanitize_summary_payload` | `TC-API-06` (`test_rag_pipeline.py`), `TC-API-03`; **F01:** [F01-RAG-01](DUPL.md#f01-rag-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`P0`)** *(UAT injeksi live tambahan direkomendasikan)* **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-SUM-03` | Tolak `/summary` saat dokumen tidak siap `409` | `UC-09` / `BR-03` | `error-handling` | `SummaryService.get_summary`, `_require_ready_document` | `TC-API-06` (`test_rag_pipeline.py`); **F01:** [F01-DOC-02](DUPL.md#f01-doc-02) (`FAIL`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-SUM-04` | Baca cache ringkasan tanpa rate limit | `UC-09` / `BR-17` | `api-contract` | `SummaryService.get_summary` (`not regenerate` branch) | `TC-API-03` (`test_p0_guards.py`), `TC-LIVE-03` (`QA-S3-04` `PASS historis` `v1.0.0` *cache* `0.591s`; tidak direproduksi di `main`) | **Live Verified (`v1.0.0`) + Unit/Mock Tested** |
| `FR-SUM-05` | Regenerasi dilindungi batas laju `5/mnt` dan cache aman | `UC-09` / `BR-14,17` | `process-design`, `error-handling` | `SummaryService` (`enforce_rate_limit("summary", ...)`, retry 1x) | `TC-API-03` (`test_p0_guards.py`) | **`Unit/Mock Tested` (`P0`)** |
| `FR-CHAT-01` | Ajukan pertanyaan pada dokumen `READY` milik sendiri | `UC-10` / `BR-03` | `api-contract`, `process-design` | `api/routers/chat.py`, `web/app/api/ai/chat/route.ts`, `chat-workspace.tsx` | `TC-API-06`, `TC-WEB-RAG`, `TC-LIVE-02` (`PASS historis` `v1.0.0`), `TC-LIVE-03` (`QA-S3-04` `20/20 HTTP 200` `PASS historis` `v1.0.0`; belum diulang di `main`/Cloud); **F01:** [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`); [F01-RAG-01](DUPL.md#f01-rag-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-CHAT-02` | Validasi input chat `1..1000` seragam | `UC-10` / `BR-17` | `ui-design`, `api-contract` | `ruang-paham.ts` (`MAX_QUESTION_CHARS=1000`), `schemas.py` (`ChatRequest`) | `TC-WEB-RAG` (`ruang-paham.test.ts`), `TC-NODE-01` | **Unit/Mock Tested (`P0`)** |
| `FR-CHAT-03` | Retrieval maks `5` chunk dari satu `dokumen_id` | `UC-10` / `BR-04` | `process-design`, `ADR-11` | `rag_service.py`, `cari_potongan()` (`p_limit <= 5`) | `TC-API-06` (`test_rag_pipeline.py`); **F01:** [F01-RLS-04](DUPL.md#f01-rls-04) (`PASS`); [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-CHAT-04` | Penolakan konteks kurang (`insufficient_context`, ≥ 9/10) | `UC-10` / `BR-04,15` | `process-design`, `ADR-11` | `rag_service.py` (`SIMILARITY_THRESHOLD=0.65`, `INSUFFICIENT_CONTEXT_MESSAGE`) | `TC-API-06`, `TC-LIVE-02` (`QA-S3-03` `10/10` teruji `PASS historis` `v1.0.0`; belum diulang di `main`/Cloud); **F01:** [F01-RAG-01](DUPL.md#f01-rag-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-CHAT-05` | Simpan pesan `user`/`assistant` terurut per pemilik | `UC-10` / `BR-02` | `database-design` | `RagChatService._save_conversation`, `202612040001_ruang_paham.sql` | `TC-API-06`; **F01:** [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-CHAT-06` | Tampilkan riwayat percakapan kronologis | `UC-11` / `BR-02` | `process-design` | `ruang-paham/page.tsx`, `ruang-paham-store.ts` (`hydrate`, `loadOlderMessages`) | `TC-WEB-RAG` (`ruang-paham-store.test.ts`), `Lampiran A`; **F01:** [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-CHAT-07` | Tampilkan nomor halaman sumber potongan | `UC-10` / `BR-04,15` | `process-design` | `SourceItem`, `chat-message-list.tsx` | `TC-API-06`, `Lampiran A`, `TC-LIVE-02` (`QA-S3-02/03` tanpa sitasi palsu `PASS historis` `v1.0.0`; belum diulang di `main`/Cloud); **F01:** [F01-DOC-01](DUPL.md#f01-doc-01) (`BLOCKED`); [F01-RAG-01](DUPL.md#f01-rag-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-CHAT-08` | Gaya penjelasan tersinkron ke profil DB lintas sesi | `UC-10,13` / `BR-02,04,15` | `process-design`, `ui-design` | `preference-sync.ts`, `ruang-paham-store.ts` (`syncStylePreference`), `chat-settings-view.tsx` | `TC-WEB-RAG` (`chat-style-persist.test.ts`), `TC-NODE-02` | **Unit/Mock Tested (`P0`)** |
| `FR-CHAT-09` | Sanitasi deterministik sitasi halaman dan hapus fitur kuis | `UC-10` / `BR-04,15` | `process-design`, `ADR-11` | `_sanitize_answer_citations`, `rag_retrieval.py`, `active-document-bar.tsx` | `TC-API-03` (`test_p0_guards.py`), `TC-WEB-RAG` (`p0-ux-guards.test.tsx`), `TC-LIVE-02` (`PASS historis` `v1.0.0` pra-`P0`; verifikasi live pasca-`P0` pada `main`/Cloud `NOT RUN`); **F01:** [F01-RAG-01](DUPL.md#f01-rag-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`P0`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |

##### 5.1.2.5 Profil (`PROF` — `01..04`), Produktivitas (`PROD` — `01..02`), Pengaturan dan UI (`SET` — `01..08`, `UI` — `01..02`), Privasi (`PRIV` — `01..03`), serta Admin (`ADM` — `01..04`)
| ID Kebutuhan | Ringkasan | UC / BR | Perancangan (`DPPL`) | Implementasi Riil | Kasus Uji dan Berkas Uji Riil | Status Verifikasi |
|---|---|---|---|---|---|---|
| `FR-PROF-01` | Tampil profil email dan identitas dasar | `UC-12` / `BR-02` | `ui-design` | `web/app/profile/page.tsx`, `profile-view.tsx` | `Pengujian 4` | **`Live Verified` (`v1.0.0`)** |
| `FR-PROF-02` | Tampil `4` metrik aktivitas + streak WIB | `UC-12` / `BR-02,06` | `database-design` | `profile/page.tsx`, `profile-stats-card.tsx`, `hitung_streak_belajar()` | `TC-WEB-SETPRIV` (`profile-stats-and-delete.test.tsx`), `Lampiran A` | **Live Verified (`v1.0.0` streak/docs) + Unit/Mock Tested (`P0` 4 metrik)** |
| `FR-PROF-03` | Statistik terisolasi milik user | `UC-12` / `BR-02` | `security-design` | `profile/page.tsx` (`.eq("user_id", user.id)`), RLS | `TC-LIVE-01` (`QA-S3-01` `PASS historis` `6` tabel `v1.0.0`; bukti *live* `2027-01-01` memeriksa `13/14` tabel + Storage; `umpan_balik` `NOT RUN`); **F01:** [F01-RLS-01](DUPL.md#f01-rls-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-PROF-04` | Lihat dan sunting biodata/info akademik | `UC-12` / `BR-02` | `ui-design` | `web/lib/schemas/profile.ts`, `profile-actions.ts`, `profile-view.tsx` | `TC-NODE-07` (`ruang-paham.test.mjs`) | **`Live Verified` (`v1.0.0`) + `Unit/Mock Tested`** |
| `FR-PROD-01` | Rekap produktivitas tepat waktu vs terlambat (WIB) | `UC-19` / `BR-02,06,07` | `business-rules`, `ui-design` | `web/app/produktivitas/page.tsx`, `web/lib/productivity/stats.ts`, `productivity-view.tsx` | `TC-WEB-NOTIF` (`notification-reminders-sync.test.ts`), `TC-WEB-MAT` (`p1-matrix-and-views.test.tsx`), `TC-LIVE-10` (`PARTIAL` *live* `2027-01-01`: `Selesai Tepat Waktu=3`, `activeOverdue=1`, `Rasio=100%`, distribusi 4 kuadran & `F5` reload `PASS`; `live-05-produktivitas-rekap-2027-01-01.png`; subtes batas `completedLate` `(H+1) 00:05 WIB` & filter `semesterId` `NOT RUN`); **F01:** [F01-ACAD-01](DUPL.md#f01-acad-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Partial` (`2027-01-01` *live* parsial + `Unit/Mock Tested`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-PROD-02` | Analisis beban kerja mingguan 7 hari WIB | `UC-19` / `BR-02,18` | `business-rules`, `ui-design` | `web/lib/schemas/calendar.ts` (`computeWeeklyWorkload`), `weekly-workload-card.tsx` | `TC-WEB-SETPRIV` (`p2-calendar-export-i18n.test.ts`), `TC-WEB-MAT` (`p2-views.test.tsx`), `TC-LIVE-10` (`PARTIAL` *live* `2027-01-01`: `5` tugas aktif / `8 jam 45 mnt`, pengecualian `DONE`, peringatan beban dekat ujian & `F5` reload `PASS`; `live-05-produktivitas-rekap-2027-01-01.png`; subtes pengecualian `ARCHIVED` & ambang `>= 1200` menit `overloadWarning` `NOT RUN`); **F01:** [F01-ACAD-01](DUPL.md#f01-acad-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Partial` (`2027-01-01` *live* parsial + `Unit/Mock Tested`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-SET-01` | Halaman pengaturan dan bantuan tersedia | `UC-13,14` / `BR-02` | `ui-design` | `web/app/settings/page.tsx`, `web/app/pengaturan/page.tsx`, `web/app/bantuan/page.tsx` | `TC-WEB-SETPRIV` | **`Live Verified` (`v1.0.0`)** |
| `FR-SET-02` | Pilihan tema (`light`/`dark`/`system`) persisten | `UC-13` / `BR-02` | `ui-design` | `preference-panels.tsx`, `app-preferences-provider.tsx`, `preference-sync.ts` | `TC-NODE-09`, `Pengujian 4–5` | **Live Verified (`v1.0.0`) + Unit/Mock Tested** |
| `FR-SET-03` | Ukuran teks (`small`/`normal`/`large`) persisten | `UC-13` / `BR-02` | `ui-design` | `layout.tsx`, `globals.css`, `preference-panels.tsx` | `TC-NODE-09`, `Pengujian 4` | **Live Verified (`v1.0.0`) + Unit/Mock Tested** |
| `FR-SET-04` | Pilihan bahasa (`id`/`en`) tersimpan + terjemahan | `UC-13` / `BR-02` | `ui-design` | `web/lib/i18n/translations.ts`, `app-preferences-provider.tsx`, **8 berkas UI (`sidebar-nav`, `app-header`, `matrix-toolbar`, `calendar-view`, `productivity-view`, `weekly-workload-card`, `activity-export-view`, `settings-view`)** | `TC-WEB-SETPRIV` (`p2-calendar-export-i18n.test.ts`), `TC-NODE-09` | **`Partial / Needs Alignment` (`P2` — kamus dan 8 berkas UI `Unit/Mock Tested`; halaman lain masih statis Indonesia)** |
| `FR-SET-05` | Preferensi sakelar dan ambang pengingat `1..7` hari | `UC-13,21` / `BR-12` | `ui-design`, `process-design` | `preference-panels.tsx`, `preference-sync.ts`, `web/lib/notifications/reminders.ts` | `TC-WEB-NOTIF` (`notification-reminders-sync.test.ts`) | **`Unit/Mock Tested` (`v1.3.0 P1`)** |
| `FR-SET-06` | FAQ bantuan dinamis refleksi AI Lokal vs Cloud | `UC-14` / `BR-20` | `security-design`, `ui-design` | `bantuan/page.tsx`, `help-view.tsx`, `settings-data.ts`, `server-limits.ts` | `TC-WEB-RAG` (`p0-ux-guards.test.tsx`), `TC-WEB-SETPRIV` (`faq-accordion-item.test.tsx`) | **Unit/Mock Tested (`P0`)** |
| `FR-SET-07` | Kirim dan lihat riwayat umpan balik (`5..2000`) | `UC-14` / `BR-02` | `database-design` | `202612040002`, `settings.ts` (`feedbackSchema`), `help-view.tsx`, `feedback-history-panel.tsx` | `TC-NODE-09`, `Pengujian 4` | **`Live Verified` (`v1.0.0`) + `Unit/Mock Tested`** |
| `FR-SET-08` | Pemicu pengingat in-app idempoten + read sync | `UC-21` / `BR-12` | `database-design`, `ADR-12` | `202612260002` (`notifikasi_pengguna`), `reminders.ts`, `notification-store.ts`, `header-notifications.tsx` | `TC-WEB-NOTIF` (`notification-reminders-sync.test.ts`, `notification-store.test.ts`, `header-notifications.test.tsx`) | **Unit/Mock Tested (`v1.3.0 P1`)** |
| `FR-UI-01` | State loading/kosong/sukses/error jelas | `UC-01..22` / `BR-14` | `ui-design` | `9` `loading.tsx`, skeleton, empty state komponen | `TC-WEB-RAG`, `TC-WEB-MAT`, `TC-LIVE-04` (`QA-S3-06` `PASS historis` 5 rute `v1.0.0`; rute `P1/P2` `UNVERIFIED`); **F01:** [F01-UX-01](DUPL.md#f01-ux-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested (`P1/P2`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-UI-02` | Error aman non-teknis tanpa stack trace | `UC-01..22` / `BR-14` | `error-handling` | `api/core/errors.py`, store toasts (`Sonner`) | `TC-API-06`, `TC-API-07`; **F01:** [F01-T13-07A](DUPL.md#f01-t13-07a) (`PASS`); [F01-T13-07B](DUPL.md#f01-t13-07b) (`BLOCKED`); [F01-PERF-03](DUPL.md#f01-perf-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-PRIV-01` | Garis waktu aktivitas dan ekspor JSON/CSV bersih | `UC-22` / `BR-02,23` | `database-design`, `ADR-15` | `202612260003`, `web/app/riwayat-aktivitas/page.tsx`, `export-user-data.ts`, `log-activity.ts`, `activity-export-view.tsx` | `TC-NODE-14`, `TC-WEB-MAT` (`p2-views.test.tsx`), `TC-WEB-SETPRIV` (`p2-calendar-export-i18n.test.ts`) *(belum ada cakupan `TC-LIVE-*` aktif di `DUPL.md` §3; tindak lanjut `F07` disiapkan di `F01-PACK-D` `NOT RUN`)*; **F01:** [F01-F07-01](DUPL.md#f01-f07-01) (`PASS`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` + Tabel/Policy Live (`Not Verified` UAT UI; `BR-23` log klien)** *(HISTORICAL REFERENCE — NOT COVERAGE: rujukan lama migrasi `202612260003` pada `TC-LIVE-06` di `test-case.md v2.1.0` bukan merupakan cakupan uji *live* `FR-PRIV-01`)* **Catatan F01:** F01-F07-01 PASS pada fixture ekspor aktivitas; bukan verifikasi seluruh requirement. |
| `FR-PRIV-02` | Hapus akun mandiri + hapus bucket privat dulu | `UC-22` / `BR-02,11` | `api-contract`, `ADR-12` | `backend/supabase/functions/hapus-akun-mandiri/index.ts`, `web/app/profile/actions.ts`, `delete-account-dialog.tsx` | `TC-WEB-SETPRIV` (`profile-stats-and-delete.test.tsx`), `TC-LIVE-06`; **F01:** [F01-DEL-01](DUPL.md#f01-del-01) (`PASS`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`2026-12-27`: `0/0/0/0` sisa basis data dan Storage) + `Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-PRIV-03` | Lencana mode AI Lokal/Cloud + modal persetujuan cloud | `UC-22` / `BR-20` | `security-design`, `ui-design` | `cloud-ai-consent-dialog.tsx`, `active-document-bar.tsx`, `ruang-paham-store.ts` | `TC-WEB-RAG` (`p0-ux-guards.test.tsx`, `chat-style-persist.test.ts`), `TC-API-02` (autentikasi saja) | **UI/unit terbatas; enforcement OPEN / HIGH** [AUD-03](../audit/AUD-03-follow-up.md) |
| `FR-ADM-01` | Penyatuan login `/login` → `/admin` (`PAHAMIN_ADMIN_EMAIL` + `akses_admin`), cabut klik logo `5x`, pembatas laju `5/15m`, dan `logoutAdmin()` | `UC-02,15` / `BR-10` | `security-design`, `ADR-08` | `202612250001_admin.sql` (`akses_admin`), `web/lib/supabase/admin.ts`, `web/lib/admin/rate-limit.ts`, `web/app/admin/actions.ts`, `web/app/admin/page.tsx`, `login-form.tsx`, `app/auth/callback/route.ts`, `proxy.ts` | `TC-WEB-AUTH` (`proxy.test.ts`), `TC-WEB-ADM` (`admin.test.ts`, `actions.test.ts`, `demo.test.ts`, `maintenance-and-rate-limit.test.ts`, `app-sidebar.test.tsx`), `TC-LIVE-05`; **F01:** [F01-RLS-03](DUPL.md#f01-rls-03) (`BLOCKED`); [F01-ADM-01](DUPL.md#f01-adm-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`/admin` `v1.2.0`) + `Unit/Mock Tested` (`P4-05` `/login` redirect, `proxy` Next-Action, dan `logoutAdmin` — Verifikasi `Env Hosting` Menunggu)** **Catatan F01:** F01-ADM-01 BLOCKED: dashboard/admin dan maintenance teramati tetapi bukti lengkap belum tersedia. |
| `FR-ADM-02` | Metrik `ringkasan_admin`, `/llm/limits`, dan pemantauan layanan/RAG/PDF (`monitoring_admin`) | `UC-15` / `BR-10` | `api-contract`, `ADR-08` | `ringkasan_admin()`, `monitoring_admin()`, `api/routers/chat.py`, `AdminPanels.tsx`, `AdminMonitoring.tsx`, `LlmLimits.tsx` | `TC-API-02` (`test_llm_limits.py`), `TC-WEB-ADM` (`admin-monitoring-and-maintenance.test.tsx`), `TC-LIVE-05`; **F01:** [F01-RLS-03](DUPL.md#f01-rls-03) (`BLOCKED`); [F01-ADM-01](DUPL.md#f01-adm-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Partial / Needs Alignment` (`ringkasan_admin` `Live Verified`; `monitoring_admin` Basis Data Live + `Unit/Mock Tested` / UAT UI `Pending Live Verification`)** **Catatan F01:** F01-ADM-01 BLOCKED: ringkasan monitoring teramati; bukti wajib belum lengkap. |
| `FR-ADM-03` | Cari pengguna dan buat/hapus akun non-admin bebas PDF | `UC-15` / `BR-10,11,19` | `api-contract`, `ADR-08` | `pengguna_admin()`, `admin-pengguna/index.ts`, `user-actions.ts`, `UserActions.tsx` | `TC-WEB-ADM` (`admin.test.ts`, `demo.test.ts`), `TC-LIVE-05`; **F01:** [F01-RLS-03](DUPL.md#f01-rls-03) (`BLOCKED`); [F01-ADM-01](DUPL.md#f01-adm-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`2026-12-27` lihat, proteksi `Admin`, dan hapus via `admin-pengguna`) + `Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `FR-ADM-04` | Filter dan ubah status umpan balik + mode pemeliharaan publik (`/maintenance`) | `UC-15` / `BR-10,22` | `database-design`, `ADR-08`, `ADR-15` | `umpan_balik_admin()`, `ubah_status_admin()`, `202612270001_admin_monitoring_maintenance.sql`, `MaintenancePanel.tsx`, `web/app/maintenance/page.tsx`, `web/lib/admin/maintenance.ts`, `web/proxy.ts` | `TC-WEB-ADM` (`admin.test.ts`, `demo.test.ts`, `actions.test.ts`, `maintenance-and-rate-limit.test.ts`, `admin-monitoring-and-maintenance.test.tsx`), `TC-LIVE-05`; **F01:** [F01-RLS-03](DUPL.md#f01-rls-03) (`BLOCKED`); [F01-ADM-01](DUPL.md#f01-adm-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Partial / Needs Alignment` (`umpan_balik` `Live Verified`; `pengaturan_sistem` dan RPC Maintenance Basis Data Live + `Unit/Mock Tested` / UAT UI `Pending Live Verification`)** **Catatan F01:** F01-ADM-01 BLOCKED: filter feedback dan maintenance teramati; verifikasi penuh belum selesai. |

---

#### 5.1.3 Keterlacakan Kebutuhan Nonfungsional (`54 NFR`)

| ID NFR | Kriteria Utama | Perancangan (`DPPL`) | Implementasi atau Bukti Riil | Metode dan Berkas Uji Riil | Status Verifikasi dan Bukti (`2026-12-31`) |
|---|---|---|---|---|---|
| `NFR-PERF-01` | RAG chat median ≤ 10s, P95 ≤ 20s (`TL-01`) | `deployment-design`, `process-design` | `ollama_client.py` (`num_ctx=4096`, `keep_alive=30m`), `rag_service.py` | `TC-LIVE-03` (`QA-S3-04`: `3.519s` median, `4.001s` P95 di `v1.0.0` Ollama; tidak direproduksi dan pasca-`P2`/Gemini `NOT RUN`); **F01:** [F01-RAG-02](DUPL.md#f01-rag-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0` Ollama)**; pasca-P2/Gemini Pending **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-PERF-02` | Cold start AI pertama ≤ 30s + loading UI | `error-handling`, `ui-design` | `main.py` `warm_up()`, `chat-message-list.tsx` | Observasi dan timer cold start (`NOT RUN`; `TC-LIVE-03` / `QA-S3-04` memakai kondisi model *warm* sehingga tidak mencakup *cold start* `NFR-PERF-02`); **F01:** [F01-RAG-02](DUPL.md#f01-rag-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Not Verified` (`Pending Live Verification`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-PERF-03` | Summary cache ≤ 2s; baru ≤ 30s | `process-design` | `SummaryService.get_summary()` | `TC-LIVE-03` (`QA-S3-04`: `0.591s` cached, `24.227s` baru di `v1.0.0`; tidak direproduksi), `TC-API-03`; **F01:** [F01-RAG-02](DUPL.md#f01-rag-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-PERF-04` | Proses PDF 20 hlm ≤ 120s (`TL-01`) | `process-design` | `DocumentProcessingService`, `asyncio.Semaphore(1)` | `TC-LIVE-03` (`QA-S3-04`: `6.929s` di `v1.0.0`; tidak direproduksi), `TC-API-06`; **F01:** [F01-RAG-02](DUPL.md#f01-rag-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-PERF-05` | Matriks `100` tugas muat ≤ 2s, drag ≤ 100ms | `ui-design` | `matrix-store.ts`, `quadrant-config.ts` | `TC-NODE-11,13` (`< 100ms` filter/sort); `TC-LIVE-08` (benchmark DOM browser `100` tugas `NOT RUN`); **F01:** [F01-PERF-01](DUPL.md#f01-perf-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Partial (`Unit Sintetis Passed`; Stopwatch Browser Pending)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-PERF-06` | Skala 100 tugas + 50 agenda filter/kalender ≤ 100ms, muat ≤ 2s | `ui-design` | `quadrant-config.ts`, `calendar.ts` | `TC-NODE-11,13` (`ruang-paham.test.mjs`), `TC-LIVE-08` (benchmark browser `100` tugas + `50` agenda `NOT RUN`); **F01:** [F01-PERF-01](DUPL.md#f01-perf-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested (Sintetis); Browser Live Pending** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-PERF-07` | Ekstraksi jadwal PDF median ≤ 15s, P95 ≤ 30s | `api-contract`, `process-design` | `extraction_service.py` (`chunks[:16]`) | `TC-API-04` (mock); `TC-LIVE-08` (timer korpus `5` PDF live `NOT RUN`); **F01:** [F01-PERF-05](DUPL.md#f01-perf-05) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Not Verified` (`Pending Live Verification`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-01` | Isolasi data RLS pada seluruh **14 tabel** cakupan requirement (`0` akses lintas akun) | `database-design`, `security-design` | Migrasi `202611180001..202612270001`: 14 tabel `public` dan 14 pernyataan `ENABLE ROW LEVEL SECURITY`; singleton `pengaturan_sistem` termasuk dalam cakupan. | `TC-LIVE-01`: uji *live* lintas dua akun `2027-01-01` via REST API Supabase & UI (`live-06-isolasi-akun2-matrix-2027-01-01.png`, `live-06-rls-api-storage-2027-01-01.json`) memverifikasi **`13/14` tabel `public`** (`profil_pengguna`, `periode_semester`, `mata_kuliah`, `tugas`, `agenda_akademik`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `tugas_dokumen`, `notifikasi_pengguna`, `riwayat_aktivitas`, `admin_pahamin`, `pengaturan_sistem`) + Storage `dokumen-pdf`; tabel **`umpan_balik` belum diuji transaksi lintas dua akun** (`NOT RUN` karena akun reguler tidak memiliki policy `DELETE`).; **F01:** [F01-RLS-CORE-01](DUPL.md#f01-rls-core-01) (`PASS`); [F01-RLS-CORE-02](DUPL.md#f01-rls-core-02) (`BLOCKED`); [F01-RLS-01](DUPL.md#f01-rls-01) (`BLOCKED`); [F01-RLS-02A](DUPL.md#f01-rls-02a) (`BLOCKED`); [F01-RLS-02B](DUPL.md#f01-rls-02b) (`BLOCKED`); [F01-RLS-03](DUPL.md#f01-rls-03) (`BLOCKED`); [F01-RLS-04](DUPL.md#f01-rls-04) (`PASS`) | **Baseline sebelum integrasi F01:** **`Partial / Needs Alignment`: `13/14` tabel `public` + Storage `dokumen-pdf` `PASS` *live* (`2027-01-01`); `1` tabel (`umpan_balik`) masih `NOT RUN`, sehingga `14/14` penuh belum diklaim `PASS`.** **Catatan F01:** F01: sebagian kasus isolasi PASS dan sebagian BLOCKED; uji lama 13/14 tabel tetap bukti terdahulu, bukan kelulusan paket F01. |
| `NFR-SEC-02` | `401` pada 100% token tak valid FastAPI | `security-design`, `api-contract` | `api/core/security.py` (`get_current_user`) | `TC-API-02`, `TC-API-03`, `TC-API-06`; **F01:** [F01-SEC-01](DUPL.md#f01-sec-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested** *(catatan `task-gateway.ts` env kosong `G-SEC-03`)* **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-03` | `404` anti-enumerasi dokumen akun lain | `ADR-04` | `api/clients/supabase_client.py` (`get_owned_document`) | `TC-API-07` (`test_supabase_client.py`), `TC-LIVE-01` (`QA-S3-01` `PASS historis` `6` tabel `v1.0.0`; `14` tabel `v2.0.0` `NOT RUN`); **F01:** [F01-RLS-05](DUPL.md#f01-rls-05) (`PASS`); [F01-SEC-01](DUPL.md#f01-sec-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-04` | Sandi min 8 karakter dan bebas log/URL | `security-design` | `validators.ts`, `auth.ts`, `errors.py` | `TC-WEB-AUTH`, `TC-NODE-06` | **`Unit/Mock Tested`** |
| `NFR-SEC-05` | Cookie sesi `httpOnly`, nol JWT di `localStorage` | `ADR-06`, `security-design` (`G-SEC-08`) | `@supabase/ssr` (`client.ts`, `server.ts`, `proxy.ts` — default `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari, `Secure` tidak eksplisit); `admin.ts` (`pahamin-admin`: `httpOnly: true`, `SameSite=strict`, `Path=/`, `Secure` prod, `Max-Age=session.expires_in`); `demo.ts` (`pahamin-admin-demo` dev lokal) | `TC-WEB-ADM` (`actions.test.ts` — hanya menguji cookie admin `pahamin-admin`, **bukan** cookie sesi pengguna biasa), Inspeksi `safe-storage.ts`, `TC-LIVE-05` (`NOT RUN`), `F01-SEC-02` (`NOT RUN` — *header* `Set-Cookie` *runtime* hosting belum diverifikasi); **F01:** [F01-ADM-01](DUPL.md#f01-adm-01) (`BLOCKED`); [F01-SEC-02](DUPL.md#f01-sec-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Partial` (`Needs Alignment` — Temuan `AUD-01`)**: `0` JWT di `localStorage` (`Inspected`) dan `pahamin-admin` `HttpOnly` (`Unit/Mock Tested`) terpenuhi, **namun** persyaratan `HttpOnly` pada cookie sesi pengguna biasa **belum dipenuhi** oleh konfigurasi `@supabase/ssr` saat ini; *header* *runtime* hosting **`Not Verified`**; perubahan arsitektur diperlukan sebelum penerapan `HttpOnly` pada sesi pengguna biasa dapat diputuskan. **Catatan F01:** F01-SEC-02 dan ADM-01 BLOCKED; header/cookie admin teramati, tidak membuktikan seluruh atribut cookie sesi pengguna biasa. |
| `NFR-SEC-06` | Batas laju `20/mnt` chat dan `5/mnt` pemrosesan (`429`) | `security-design`, `ADR-14` | `api/core/security.py` (`enforce_rate_limit`) | `TC-API-03`, `TC-API-06`; **F01:** [F01-SEC-01](DUPL.md#f01-sec-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested`** *(in-memory single-process)* **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-07` | Tolak 100% berkas palsu / `0 B` / `> 5 MB` / terenkripsi | `process-design`, `ADR-03` | `pdf_service.py`, `ruang-paham.ts`, bucket constraint | `TC-API-06`, `TC-WEB-RAG`, `DUPL-03`; **F01:** [F01-DOC-02](DUPL.md#f01-doc-02) (`FAIL`); [F01-PERF-02](DUPL.md#f01-perf-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-08` | Bucket `dokumen-pdf` privat ber-RLS folder | `database-design` | `202611180001_forms.sql`, `202612260003` (`pdf_update`) | `TC-LIVE-01` (`QA-S3-01` historis `v1.0.0`; diperkuat uji *live* lintas dua akun `2027-01-01` pada `storage.objects` bucket `dokumen-pdf`: `GET` `404 NoSuchKey`, `PUT` `403 AccessDenied`, `DELETE` `403 AccessDenied`, berkas pemilik utuh — `live-06-rls-api-storage-2027-01-01.json`); **F01:** [F01-RLS-05](DUPL.md#f01-rls-05) (`PASS`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`v1.0.0` + `2027-01-01` termasuk `GET`, `PUT`/`pdf_update`, dan `DELETE` lintas dua akun)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-09` | Zero secret di klien/repo (`SERVICE_ROLE_KEY`) | `ADR-02`, `security-design` | `.gitignore`, `.env.example`, `backend/supabase/functions/` | Inspeksi statis repo `2026-12-27`; **F01:** [F01-SEC-02](DUPL.md#f01-sec-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Implemented`** *(keterangan bukti: `Inspected` — Clean; `Not Verified` runtime)* **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-10` | Validasi skema ketat (`422`), `0` crash `500` | `error-handling` | Pydantic `StrictModel`, Zod schemas | `TC-API-06`, `TC-NODE-01..10`, `vitest`; **F01:** [F01-SEC-01](DUPL.md#f01-sec-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-11` | Ketahanan prompt injection RAG (`>= 4/5`) | `security-design`, `ADR-11` | `rag_service.py`, `rag_retrieval.py` | `TC-LIVE-02` (`QA-S3-02` `5/5` `PASS historis` `v1.0.0`; belum diulang di `main`/Cloud), `TC-API-06`; **F01:** [F01-RAG-01](DUPL.md#f01-rag-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`) + Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-12` | Output AI bebas eksekusi XSS/skrip | `security-design` | `_sanitize_output_text`, `markdown-content.tsx` | `TC-WEB-RAG` (`ruang-paham-a11y.test.tsx`), `TC-API-04` | **Unit/Mock Tested** |
| `NFR-SEC-13` | Log server bebas PII dan ada `X-Request-ID` | `error-handling`, `security-design` | `errors.py`, `gateway.ts` *(gap di `task-gateway.ts`)* | Inspeksi kode `2026-12-27` | **`Implemented`** *(keterangan bukti: `Inspected` — `gateway.ts` dan `api/` bersih; `task-gateway.ts` catat gap; `Not Verified` runtime)* |
| `NFR-SEC-14` | Respons error bebas stack trace/host | `error-handling` | `build_error_response()`, UI toasts | `TC-API-06`, `TC-API-07`, `QA-S2-API`; **F01:** [F01-SEC-01](DUPL.md#f01-sec-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-15` | Audit CVE `npm audit` dan `pip-audit` (`0` High/Crit) | `deployment-design`, `ADR-14` | `.github/workflows/ci.yml` **(tidak ada langkah audit)** | `TC-LIVE-09` (`npm audit` gagal luring/*offline*; `pip-audit` belum terpasang — `BLOCKED`); **F01:** [F01-SEC-03](DUPL.md#f01-sec-03) (`FAIL`) | **Partial / Needs Alignment** — F01-SEC-03 FAIL: npm audit pada snapshot 71c4d0e menemukan 1 HIGH (2 moderate), exit 1. pip-audit dan integrasi CI belum terverifikasi penuh; baseline sebelumnya Blocked / Gap CI. Bukti historis: **`Blocked` / Gap CI** |
| `NFR-SEC-16` | Security headers (CSP, XFO, nosniff, Referrer) | `ui-design`, `security-design` | `web/next.config.ts` | Inspeksi konfigurasi + `tsc`/`lint`; **F01:** [F01-SEC-02](DUPL.md#f01-sec-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Implemented`** *(keterangan bukti: `Inspected` — `next.config.ts` aktif; live header prod pasca-`P2` `Not Verified`)* **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-17` | Sandi `8..72` + huruf besar/kecil/angka seragam | `security-design` | `validators.ts`, `auth.ts`, `admin.ts`, `admin-pengguna/index.ts` | `TC-WEB-AUTH`, `TC-WEB-ADM`, `TC-NODE-06` | **`Unit/Mock Tested`** *(keterangan bukti tambahan: `Inspected`)* |
| `NFR-SEC-18` | Batas laju `5/mnt` regenerasi ringkasan, ekstrak, dan rekomendasi | `api-contract` | `SummaryService`, `TaskExtractionService`, `require_recommend_user` | `TC-API-03`, `TC-API-04`; **F01:** [F01-PERF-04](DUPL.md#f01-perf-04) (`BLOCKED`); [F01-SEC-01](DUPL.md#f01-sec-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`P0/P1/P2`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-SEC-19` | Anti-injeksi `/summary` dan `/extract-tasks` | `process-design`, `ADR-11` | `_format_summary_context`, `INJECTION_TITLE_PATTERNS`, HITL | `TC-API-03`, `TC-API-04`; **F01:** [F01-RAG-01](DUPL.md#f01-rag-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested`** (5 PDF live ringkasan UAT lanjutan disarankan) **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-NET-01` | *(Profil Lokal)* Ollama hanya terima loopback lokal `127.0.0.1` | `deployment-design` | `api/.env.example`, host runtime Ollama | `TC-LIVE-09` (`NOT RUN` — uji koneksi dari perangkat ke-2 di LAN pasca-`v1.2.0` belum direkam); **F01:** [F01-SEC-04](DUPL.md#f01-sec-04) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Not Verified` (`Pending Live Verification`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-NET-02` | *(Profil Lokal)* Web, FastAPI, dan Ollama hanya *bind loopback* (`KD-13`) | `deployment-design` | `docker-compose.yml`, konfigurasi runtime host | `TC-LIVE-09` (`NOT RUN` — uji akses LAN ke 3 port layanan pasca-`v1.2.0` belum direkam); **F01:** [F01-SEC-04](DUPL.md#f01-sec-04) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Not Verified` (`Pending Live Verification`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-NET-03` | *(Profil Lokal)* Pemindaian port LAN menunjukkan `0` port terbuka | `deployment-design` | Konfigurasi bind host lokal | `TC-LIVE-09` (`NOT RUN` — port scan dari perangkat ke-2 di LAN belum direkam); **F01:** [F01-SEC-04](DUPL.md#f01-sec-04) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Not Verified` (`Pending Live Verification`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-NET-04` | Browser nol akses langsung ke Ollama/Gemini | `ADR-01` | Hanya gateway server `web/app/api/**` memanggil AI | Inspeksi import/endpoint `2026-12-27`; **F01:** [F01-SEC-02](DUPL.md#f01-sec-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Implemented`** *(keterangan bukti: `Inspected` — Clean; `Not Verified` runtime)* **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-NET-05` | HTTPS TLS `>= 1.2` ke layanan cloud | `deployment-design` | `validate_runtime_config()`, `GeminiClient.is_healthy()` | `TC-API-01` | **`Unit/Mock Tested`** *(keterangan bukti tambahan: `Inspected`; *deployment* cloud live `Not Verified`)* |
| `NFR-NET-06` | Tidak ada CORS wildcard di FastAPI | `architecture`, `ADR-01` | `api/main.py` tanpa `CORSMiddleware` | Inspeksi `api/main.py` `2026-12-27`; **F01:** [F01-SEC-02](DUPL.md#f01-sec-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Implemented`** *(keterangan bukti: `Inspected` — Clean; `Not Verified` runtime)* **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-NET-07` | Timeout konsisten (`30s/60s/10s/65s`) → `503` | `error-handling` | `api/core/config.py`, `gateway.ts`, `task-gateway.ts` | `TC-API-01`, `TC-API-07`; **F01:** [F01-PERF-03](DUPL.md#f01-perf-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-NET-08` | Degradasi aman fitur non-AI dan `"Mode lokal"` | `architecture`, `error-handling` | Store Supabase langsung, `parseTasksLocally`, `_local_fallback_recommendations` | `TC-API-05`, `TC-WEB-MAT` (`composer-task-mode.test.ts`); **F01:** [F01-PERF-03](DUPL.md#f01-perf-03) (`BLOCKED`); [F01-PERF-04](DUPL.md#f01-perf-04) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-NET-09` | Gagal DB tampilkan error jelas + rollback | `error-handling` | `matrix-store.ts`, `ruang-paham-store.ts`, `academic-store.ts`, `calendar-store.ts` | `TC-WEB-MAT`, `TC-WEB-ACAD`, `TC-WEB-RAG`, `TC-WEB-SETPRIV`; **F01:** [F01-PERF-03](DUPL.md#f01-perf-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-UX-01` | Navigasi papan ketik (*keyboard*) dan indikator fokus | `ui-design` | `app-sidebar.tsx`, `chat-composer.tsx`, `quadrant-card.tsx`, `Navbar.tsx` | `TC-WEB-RAG` (`ruang-paham-a11y.test.tsx`), `TC-WEB-MAT`, `TC-WEB-NOTIF`, `TC-LIVE-04` (`QA-S3-06` `PASS historis` 5 rute `v1.0.0`; rute `P1/P2` `UNVERIFIED`); **F01:** [F01-UX-01](DUPL.md#f01-ux-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (Parsial; UAT penuh rute baru `Pending Live Verification`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-UX-02` | Kontras WCAG AA `>= 4,5:1` terang/gelap | `ui-design` | `web/app/globals.css` token `:root` dan `.dark` | `TC-LIVE-09` (`NOT RUN` — uji ukur kontras WCAG runtime pasca-`P1/P2` belum jalan), `TC-LIVE-04` (`UNVERIFIED` tema visual rute `P1/P2` tanpa alat ukur rasio); **F01:** [F01-UX-01](DUPL.md#f01-ux-01) (`BLOCKED`); [F01-SEC-05](DUPL.md#f01-sec-05) (`FAIL`) | **Partial / Needs Alignment** — F01-SEC-05 FAIL: 31/366 sampel gagal WCAG AA (1 light, 30 dark). Belum audit lintas rute/tema lengkap; baseline sebelumnya Not Verified. Bukti historis: **`Not Verified` (`Pending Live Verification`)** |
| `NFR-UX-03` | Mobile `360px` `0` overflow dan kisi vertikal | `ui-design` | Kelas responsif Tailwind (`md:grid-cols-2`), `WorkspaceShell` | `TC-LIVE-04` (`QA-S3-06` `maxRight=360` di `v1.0.0`; rute `P1/P2` `UNVERIFIED`); **F01:** [F01-UX-01](DUPL.md#f01-ux-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Live Verified` (`v1.0.0` 5 rute); Rute `P1/P2` `Pending Live Verification`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-UX-04` | Status dan galat memakai ikon + teks non-warna | `ui-design` | `task-card.tsx`, `quadrant-card.tsx`, `document-status-banner.tsx` | `TC-WEB-MAT`, `TC-WEB-RAG` (`p0-ux-guards.test.tsx`), `TC-LIVE-04` (cakupan range `NFR-UX-01..05` di `DUPL` §3; pemeriksaan visual rute `P1/P2` `UNVERIFIED`); **F01:** [F01-UX-01](DUPL.md#f01-ux-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-UX-05` | Kompatibel Chrome, Edge, Firefox 2 versi akhir | `ui-design` | Web standards + React 19 + Next 16 | `TC-LIVE-04` (`QA-S3-06` 5 rute `v1.0.0` `PASS historis`; rute `P1/P2` `UNVERIFIED`); **F01:** [F01-UX-01](DUPL.md#f01-ux-01) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Live Verified (`v1.0.0`); `P1/P2` Pending** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-UX-06` | Audit otomatis `axe-core` komponen `P1/P2` `0` violation | `ui-design` | Paket `axe-core` **belum terpasang** di `web/package.json` | `TC-LIVE-09` (`NOT RUN` — `axe-core` belum terpasang; referensi historis `DUPL-UX-06`); **F01:** [F01-SEC-05](DUPL.md#f01-sec-05) (`FAIL`) | **Baseline sebelum integrasi F01:** **`Not Implemented` (`Not Verified`)** **Catatan F01:** F01-SEC-05 FAIL karena kontras sampel, bukan pemindaian axe-core; subtes axe-core belum dijalankan. |
| `NFR-REL-01` | Kegagalan tertangani tanpa crash | `error-handling` | Try/catch stores, error envelope FastAPI | `TC-API-*`, `vitest`, `tsc --noEmit`; **F01:** [F01-PERF-03](DUPL.md#f01-perf-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **Unit/Mock Tested** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-REL-02` | `0` dokumen `READY` tanpa potongan lengkap | `process-design` | `DocumentProcessingService._mark_failed_safe` dan `replace_document_chunks` | `TC-API-06` (`test_rag_pipeline.py`); **F01:** [F01-PERF-02](DUPL.md#f01-perf-02) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested`** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-REL-03` | Cron bersihkan `PROCESSING > 10m` → `TIMEOUT` | `database-design` | `202612040003_timeout_dokumen.sql` | **Katalog live `2026-12-27`:** `pg_cron 1.6.4` dan `bersihkan-dokumen-macet` (`* * * * * \| active=true`); `TC-LIVE-09` (uji tunggu pasif >10 menit `NOT RUN`); **F01:** [F01-SEC-06](DUPL.md#f01-sec-06) (`PASS`) | **Baseline sebelum integrasi F01:** **`Partial / Needs Alignment` (Cron Aktif Live; Uji Tunggu Pasif 10m `Pending Live Verification`)** **Catatan F01:** F01-SEC-06 PASS: fixture PROCESSING menjadi FAILED/TIMEOUT pada 11,53 menit. Tidak mengubah verifikasi historis menjadi cakupan penuh deployment. |
| `NFR-REL-04` | Idempotensi `/process` (`409`) dan penjaga `embed_provider` | `ADR-10` | `claim_document_processing`, `_require_matching_embed_provider` | `TC-API-03` (`test_p0_guards.py`); **F01:** [F01-PERF-03](DUPL.md#f01-perf-03) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Unit/Mock Tested` (`P0`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-REL-05` | Idempotensi pengingat (`10x` muat ulang = `1` notif/hari) | `ADR-12` | `notifikasi_unik_harian` + `syncNotifications` | `TC-WEB-NOTIF` (`notification-reminders-sync.test.ts`) | **Unit/Mock Tested (`P1`; DB live Pending)** |
| `NFR-REL-06` | Ekstraksi korpus `5` PDF (`≥ 80%`) dan `0%` sitasi palsu | `process-design`, `ADR-11` | `RagChatService._sanitize_answer_citations`, `TaskExtractionService` | `TC-API-03,04` (`0%` sitasi palsu lulus unit), `TC-LIVE-02` (`QA-S3-02/03` `PASS historis` `v1.0.0`; belum diulang), `TC-LIVE-08` (korpus `5` PDF live `NOT RUN`); **F01:** [F01-RAG-01](DUPL.md#f01-rag-01) (`BLOCKED`); [F01-PERF-05](DUPL.md#f01-perf-05) (`BLOCKED`) | **Baseline sebelum integrasi F01:** **`Partial / Needs Alignment` (Sitasi `0%` `Unit/Mock Tested`; Korpus `5` PDF `Pending Live Verification`)** **Catatan F01:** Status per kasus tercatat pada kolom sebelumnya; bukti/status awal di atas dipertahankan sebagai baseline terdahulu, bukan klaim cakupan penuh F01. |
| `NFR-REL-07` | Konkurensi *Optimistic Locking* tugas (`BR-21`) | `ADR-09` | `matrix-store.ts` (`runTaskMutationWithLock`) | `TC-WEB-MAT` (`matrix-store.test.ts`) | **Unit/Mock Tested (`P0`; catatan `deleteTask` `BR-25`)** |
| `NFR-PRV-01` | *(Profil Lokal)* `0` data keluar ke LLM luar | `deployment-design`, `ADR-07` | `OllamaClient` ke `OLLAMA_URL` loopback | Inspeksi `api/clients/ollama_client.py` | **`Implemented`** *(keterangan bukti: `Inspected`; `Not Verified` runtime)* |
| `NFR-PRV-02` | Isolasi prompt dan data antar-akun | `security-design` | RLS + pembatas `<konteks>` + sanitasi | `TC-API-06`, `TC-LIVE-01` (`QA-S3-01` `PASS historis` `6` tabel; uji *live* `2027-01-01`: `13/14` tabel + Storage, `umpan_balik` `NOT RUN`), `TC-LIVE-02` (`QA-S3-02` `PASS historis` `v1.0.0`; uji ulang RAG belum dilakukan) | **`Live Verified` (`v1.0.0`) + `Unit/Mock Tested`** |
| `NFR-PRV-03` | Minimalisasi pengumpulan data pribadi | `database-design` | Skema 14 tabel (`13` domain + singleton `pengaturan_sistem`) | Inspeksi DDL dan `export-user-data.ts` | **`Implemented`** *(keterangan bukti: `Inspected`; `Not Verified` runtime)* |
| `NFR-PRV-04` | Hapus dokumen hapus berkas dulu tanpa berkas yatim | `database-design` | `ruang-paham-store.ts` + `cegah_file_yatim()` | `TC-WEB-RAG` (`ruang-paham-store.test.ts`), `DUPL-03` | **Live Verified (`v1.0.0`) + Unit/Mock Tested** |
| `NFR-PRV-05` | Hapus akun mandiri `0` sisa ≤ 10s; ekspor 100 tugas ≤ 5s | `ADR-12` | `hapus-akun-mandiri/index.ts`, `export-user-data.ts` | `TC-NODE-14` (`< 5s` ekspor Unit Tested), `TC-WEB-SETPRIV` (UI), `TC-LIVE-06` (`0/0/0/0` sisa live); **F01:** [F01-DEL-01](DUPL.md#f01-del-01) (`PASS`) | **Baseline sebelum integrasi F01:** **Partial (Ekspor `<5s` Unit; Hapus `0`-Sisa Live Verified `2026-12-27`; Stopwatch `<=10s` Belum Dicatat)** **Catatan F01:** F01-DEL-01 PASS: hapus mandiri ~10 detik stopwatch manual, 0-sisa pada lima pemeriksaan. Ekspor 100 tugas ≤5s tidak dibuktikan oleh kasus ini. |
| `NFR-PRV-06` | Pemisahan Profil Lokal vs Cloud dan modal persetujuan | `deployment-design`, `ADR-07` | `CloudAiConsentDialog`, `LlmLimits`, `deployment-design.md`, `api/core/config.py` *(default repo: `gemini-2.5-flash` + `gemini-embedding-001` / Ollama `qwen2.5:3b` + `nomic-embed-text`; hosting Vercel `Gemini 3.5 Flash Lite` = `USER-CONFIRMED`, bukan `VERIFIED`)* | `TC-WEB-RAG` (`p0-ux-guards.test.tsx`, `chat-style-persist.test.ts`) | **UI/unit terbatas; enforcement OPEN / HIGH** *(hosting Cloud `Not Verified`)* [AUD-03](../audit/AUD-03-follow-up.md) |


#### 5.1.4 Indeks keterlacakan hasil F01 (40 kasus)

F01: 40 test case, 11 PASS, 3 FAIL, 26 BLOCKED; OPEN / PARTIAL. Periode 30 Desember 2026–1 Januari 2027 (WIB), target https://pahamin-web.vercel.app; commit deployment dan pemisahan QA/staging dari produksi belum terverifikasi secara independen. Sumber: [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md). IDs BR, ADR, KD dan TC-LIVE tetap tercatat sebagai referensi, bukan kebutuhan FR/NFR tambahan.

| No. | Kasus | Requirement sumber | FR/NFR pada RTM | Status aktual |
|---:|---|---|---|---|
| 01 | [F01-T13-01](DUPL.md#f01-t13-01) | FR-TASK-13, BR-14, BR-15 | FR-TASK-13 | `BLOCKED` |
| 02 | [F01-T13-02](DUPL.md#f01-t13-02) | FR-TASK-13, FR-TASK-02 | FR-TASK-13, FR-TASK-02 | `PASS` |
| 03 | [F01-T13-03](DUPL.md#f01-t13-03) | FR-TASK-13, FR-TASK-01, FR-TASK-03, FR-TASK-12, ADR-13 (Opsi A) | FR-TASK-13, FR-TASK-01, FR-TASK-03, FR-TASK-12 | `BLOCKED` |
| 04 | [F01-T13-04](DUPL.md#f01-t13-04) | FR-TASK-13, FR-TASK-17, BR-05 | FR-TASK-13, FR-TASK-17 | `PASS` |
| 05 | [F01-T13-05](DUPL.md#f01-t13-05) | FR-TASK-13, FR-TASK-18, BR-09 (+ FR-AI-01 bila Jalur A dijalankan) | FR-TASK-13, FR-TASK-18, FR-AI-01 | `BLOCKED` |
| 06 | [F01-T13-06](DUPL.md#f01-t13-06) | FR-TASK-13, ADR-13 (Kontrak Cancellation & clearDrafts()) | FR-TASK-13 | `PASS` |
| 07 | [F01-T13-07A](DUPL.md#f01-t13-07a) | FR-TASK-13, FR-UI-02, ADR-13 | FR-TASK-13, FR-UI-02 | `PASS` |
| 08 | [F01-T13-07B](DUPL.md#f01-t13-07b) | FR-TASK-13, FR-UI-02, ADR-13 | FR-TASK-13, FR-UI-02 | `BLOCKED` |
| 09 | [F01-T13-08](DUPL.md#f01-t13-08) | FR-TASK-13, ADR-13 | FR-TASK-13 | `PASS` |
| 10 | [F01-T13-09](DUPL.md#f01-t13-09) | FR-TASK-13, ADR-13 | FR-TASK-13 | `BLOCKED` |
| 11 | [F01-RLS-CORE-01](DUPL.md#f01-rls-core-01) | FR-TASK-13, FR-TASK-04, FR-TASK-18, NFR-SEC-01, TC-LIVE-01 | FR-TASK-13, FR-TASK-04, FR-TASK-18, NFR-SEC-01 | `PASS` |
| 12 | [F01-RLS-CORE-02](DUPL.md#f01-rls-core-02) | FR-TASK-13, FR-TASK-18, NFR-SEC-01, TC-LIVE-01 | FR-TASK-13, FR-TASK-18, NFR-SEC-01 | `BLOCKED` |
| 13 | [F01-RLS-01](DUPL.md#f01-rls-01) | NFR-SEC-01, FR-DOC-09, FR-PROF-03, TC-LIVE-01 | NFR-SEC-01, FR-DOC-09, FR-PROF-03 | `BLOCKED` |
| 14 | [F01-RLS-02A](DUPL.md#f01-rls-02a) | NFR-SEC-01, FR-DOC-09, FR-DOC-13, TC-LIVE-01 (AUD-01) | NFR-SEC-01, FR-DOC-09, FR-DOC-13 | `BLOCKED` |
| 15 | [F01-RLS-02B](DUPL.md#f01-rls-02b) | NFR-SEC-01, TC-LIVE-01 (AUD-09) | NFR-SEC-01 | `BLOCKED` |
| 16 | [F01-RLS-03](DUPL.md#f01-rls-03) | NFR-SEC-01, FR-ADM-01, FR-ADM-02, FR-ADM-03, FR-ADM-04, BR-10, TC-LIVE-01 (AUD-05, AUD-09, AUD-10) | NFR-SEC-01, FR-ADM-01, FR-ADM-02, FR-ADM-03, FR-ADM-04 | `BLOCKED` |
| 17 | [F01-RLS-04](DUPL.md#f01-rls-04) | FR-CHAT-03, NFR-SEC-01, TC-LIVE-01 (AUD-04) | FR-CHAT-03, NFR-SEC-01 | `PASS` |
| 18 | [F01-RLS-05](DUPL.md#f01-rls-05) | NFR-SEC-08, NFR-SEC-03, FR-DOC-10, TC-LIVE-01 (AUD-02) | NFR-SEC-08, NFR-SEC-03, FR-DOC-10 | `PASS` |
| 19 | [F01-DOC-01](DUPL.md#f01-doc-01) | FR-DOC-01, FR-DOC-02, FR-DOC-06, FR-DOC-07, FR-DOC-08, FR-SUM-01, FR-CHAT-01,03,05,06,07 | FR-DOC-01, FR-DOC-02, FR-DOC-06, FR-DOC-07, FR-DOC-08, FR-SUM-01, FR-CHAT-01, FR-CHAT-03, FR-CHAT-05, FR-CHAT-06, FR-CHAT-07 | `BLOCKED` |
| 20 | [F01-DOC-02](DUPL.md#f01-doc-02) | FR-DOC-02, FR-DOC-05, FR-DOC-11, FR-DOC-16, FR-DOC-17, FR-SUM-03, NFR-SEC-07 | FR-DOC-02, FR-DOC-05, FR-DOC-11, FR-DOC-16, FR-DOC-17, FR-SUM-03, NFR-SEC-07 | `FAIL` |
| 21 | [F01-RAG-01](DUPL.md#f01-rag-01) | FR-CHAT-01, FR-CHAT-04, FR-CHAT-07, FR-CHAT-09, FR-SUM-02, NFR-SEC-11, NFR-SEC-19, NFR-REL-06 | FR-CHAT-01, FR-CHAT-04, FR-CHAT-07, FR-CHAT-09, FR-SUM-02, NFR-SEC-11, NFR-SEC-19, NFR-REL-06 | `BLOCKED` |
| 22 | [F01-RAG-02](DUPL.md#f01-rag-02) | NFR-PERF-01, NFR-PERF-02, NFR-PERF-03, NFR-PERF-04 | NFR-PERF-01, NFR-PERF-02, NFR-PERF-03, NFR-PERF-04 | `BLOCKED` |
| 23 | [F01-DOC-03](DUPL.md#f01-doc-03) | FR-DOC-15, BR-09, BR-13 | FR-DOC-15 | `BLOCKED` |
| 24 | [F01-PERF-01](DUPL.md#f01-perf-01) | NFR-PERF-05, NFR-PERF-06, FR-TASK-14 | NFR-PERF-05, NFR-PERF-06, FR-TASK-14 | `BLOCKED` |
| 25 | [F01-PERF-02](DUPL.md#f01-perf-02) | FR-DOC-02, FR-DOC-03, FR-DOC-04, FR-DOC-05, NFR-SEC-07, NFR-REL-02 | FR-DOC-02, FR-DOC-03, FR-DOC-04, FR-DOC-05, NFR-SEC-07, NFR-REL-02 | `BLOCKED` |
| 26 | [F01-PERF-03](DUPL.md#f01-perf-03) | FR-DOC-11, FR-DOC-17, FR-UI-02, NFR-REL-01, NFR-REL-04, NFR-NET-07..09 | FR-DOC-11, FR-DOC-17, FR-UI-02, NFR-REL-01, NFR-REL-04, NFR-NET-07, NFR-NET-08, NFR-NET-09 | `BLOCKED` |
| 27 | [F01-PERF-04](DUPL.md#f01-perf-04) | FR-AI-02, BR-01, BR-08, BR-15, NFR-SEC-18, NFR-NET-08 | FR-AI-02, NFR-SEC-18, NFR-NET-08 | `BLOCKED` |
| 28 | [F01-PERF-05](DUPL.md#f01-perf-05) | FR-AI-01, NFR-PERF-07, NFR-REL-06, BR-15 | FR-AI-01, NFR-PERF-07, NFR-REL-06 | `BLOCKED` |
| 29 | [F01-UX-01](DUPL.md#f01-ux-01) | NFR-UX-01, NFR-UX-02, NFR-UX-03, NFR-UX-04, NFR-UX-05, FR-UI-01 | NFR-UX-01, NFR-UX-02, NFR-UX-03, NFR-UX-04, NFR-UX-05, FR-UI-01 | `BLOCKED` |
| 30 | [F01-ADM-01](DUPL.md#f01-adm-01) | FR-ADM-01, FR-ADM-02, FR-ADM-03, FR-ADM-04, BR-10, BR-19, BR-22, NFR-SEC-05 (Seluruh FR-ADM-01..04 diselaraskan dengan DUPL — AUD-09) | FR-ADM-01, FR-ADM-02, FR-ADM-03, FR-ADM-04, NFR-SEC-05 | `BLOCKED` |
| 31 | [F01-DEL-01](DUPL.md#f01-del-01) | FR-PRIV-02, NFR-PRV-05, BR-11, ADR-12 | FR-PRIV-02, NFR-PRV-05 | `PASS` |
| 32 | [F01-OAUTH-01](DUPL.md#f01-oauth-01) | FR-AUTH-02, FR-AUTH-05, BR-02 | FR-AUTH-02, FR-AUTH-05 | `BLOCKED` |
| 33 | [F01-ACAD-01](DUPL.md#f01-acad-01) | FR-ACAD-01, FR-ACAD-02, FR-ACAD-03, FR-ACAD-04, FR-PROD-01, FR-PROD-02, BR-05, BR-06, BR-07, BR-09, BR-18 | FR-ACAD-01, FR-ACAD-02, FR-ACAD-03, FR-ACAD-04, FR-PROD-01, FR-PROD-02 | `BLOCKED` |
| 34 | [F01-F07-01](DUPL.md#f01-f07-01) | FR-TASK-19, FR-TASK-20, FR-PRIV-01, BR-08, BR-23 | FR-TASK-19, FR-TASK-20, FR-PRIV-01 | `PASS` |
| 35 | [F01-SEC-01](DUPL.md#f01-sec-01) | NFR-SEC-02, NFR-SEC-03, NFR-SEC-06, NFR-SEC-10, NFR-SEC-14, NFR-SEC-18, ADR-04 (FAUD-01) | NFR-SEC-02, NFR-SEC-03, NFR-SEC-06, NFR-SEC-10, NFR-SEC-14, NFR-SEC-18 | `BLOCKED` |
| 36 | [F01-SEC-02](DUPL.md#f01-sec-02) | NFR-SEC-05, NFR-SEC-09, NFR-SEC-16, NFR-NET-04, NFR-NET-06 | NFR-SEC-05, NFR-SEC-09, NFR-SEC-16, NFR-NET-04, NFR-NET-06 | `BLOCKED` |
| 37 | [F01-SEC-03](DUPL.md#f01-sec-03) | NFR-SEC-15 | NFR-SEC-15 | `FAIL` |
| 38 | [F01-SEC-04](DUPL.md#f01-sec-04) | NFR-NET-01, NFR-NET-02, NFR-NET-03, KD-13 | NFR-NET-01, NFR-NET-02, NFR-NET-03 | `BLOCKED` |
| 39 | [F01-SEC-05](DUPL.md#f01-sec-05) | NFR-UX-02, NFR-UX-06 | NFR-UX-02, NFR-UX-06 | `FAIL` |
| 40 | [F01-SEC-06](DUPL.md#f01-sec-06) | NFR-REL-03 | NFR-REL-03 | `PASS` |

**Total F01:** 40 kasus — 11 PASS, 3 FAIL, 26 BLOCKED. Tidak ada perubahan terhadap kode, test plan, atau test case sumber.

## 6. Riwayat revisi

| Versi | Tanggal | Perubahan | Dasar |
|---|---|---|---|
| 2.1.0 | 2026-12-27 | Baseline rilis v2.0.0 dan hasil uji yang dilaporkan | Tag dan arsip QA |
| 2.2.0 | 2026-12-28 | Konsolidasi mandiri; kolom wajib tiap kasus, bukti historis dipisah dari pekerjaan terbuka | Audit main f1641865fc9946b404d636727b74964e85f21675; DUPL v1.3.0 dan DUPL aktif |

## Riwayat revisi terkendali

| Versi dokumen | Tanggal | Ringkasan | Dasar |
|---|---|---|---|
| 2.3.0 | 2026-12-28 | Audit GL03 dan revisi terkontrol independent review A01–A04; klasifikasi hasil unit/system/UAT, bukti 214/214, RLS enam/14 tabel, akademik/kalender, keterbatasan `/tasks/confirm`, dan reproduksibilitas metrik diperjelas. | `DUPL_PahaMIn_v2.0.0.docx`, template GL03, repository pada baseline yang diperiksa |
| 2.4.0 | 2026-12-28 | Sinkronisasi terkontrol DOC-C01–DOC-C06: baseline RTM dipisah dari baseline pengujian, status RLS dan fallback FR-TASK-13 diperjelas, serta matriks Bagian 5 ditetapkan sebagai snapshot RTM aktif. Hasil uji tidak dijalankan ulang atau dinaikkan. | DOC-CONSISTENCY-AUDIT-001; RTM v2.2.0; HEAD `f1641865fc9946b404d636727b74964e85f21675` |
| 2.5.0 | 2026-12-29 | Sinkronisasi terkontrol DOC-R01, DOC-R02, dan DOC-R10: menyelaraskan snapshot §5 dengan RTM v2.3.0 (141/141 requirement serta ringkasan §5.1.1: 44/37/5/1 FR dan 11/23/5/7/6/2 NFR), melengkapi rujukan TC-LIVE-01..10 (FR-ACAD-03 -> TC-LIVE-10 NOT RUN), serta memperjelas path FR-ADM-01 tanpa menjalankan ulang uji atau menaikkan status. | DOC-INDEPENDENT-REAUDIT-001; RTM v2.3.0; HEAD `f1641865fc9946b404d636727b74964e85f21675` |
| 2.6.0 | 2026-12-29 | Koreksi terkontrol temuan DOC-R11 (DOC-R11-A/B): melengkapi prosedur `/produktivitas` pada `TC-LIVE-10` (§3) untuk `FR-PROD-01/02` (status tetap `NOT RUN`), memperjelas catatan batas `TC-LIVE-06` terhadap `FR-DOC-15`, dan menyinkronkan snapshot §5 dengan RTM v2.3.1 (memindahkan `TC-LIVE-06` pada `FR-TASK-19,20` dan `FR-PRIV-01` menjadi `HISTORICAL REFERENCE — NOT COVERAGE`) tanpa menaikkan status verifikasi maupun mengubah `test-case.md`. | DOCUMENTATION-AUDIT-REGISTER (`DOC-R11`); RTM v2.3.1; HEAD `f1641865fc9946b404d636727b74964e85f21675` |
| `2.6.1` | `2026-12-29` | **Controlled Revision Tahap 4A (`DUPL.md` saja — `DOC-R01`, `DOC-R02`, `DOC-R05`, `DOC-R08`, `DOC-R09`, `DOC-C03`, `VER-R11-02`):** (1) menghapus path lokal komputer (`DOC-R08`) serta menempatkan blok revisi `v2.3.0` di bawah subbagian arsip historis §6.1 dan menghapus duplikat paragraf berulang; (2) menambahkan §1.2 ringkasan statistik non-ganda dan memisahkan eksplisit `209/209` (`2026-12-27`), inventaris statis ruang kerja sementara, dan klaim sumber `214/214` (`test_get_owned_document_paths.py` hilang); (3) memperjelas definisi status baku serta melengkapi detail prasyarat, lingkungan, tanggal, dan batasan pada `TC-LIVE-01..10`; (4) melengkapi skenario negatif `FR-ACAD-01..03`, hapus/filter lintas modul, batas tenggat `tenggat = H` (`23:55`/`00:05 WIB`), dan metrik `activeOverdue` pada `TC-LIVE-10` (status tetap `NOT RUN`); (5) menyinkronkan narasi `FR-TASK-13` (`DUPL-TEMP-01`) dengan temuan `DPPL v2.4.2` dan menambah §4.1 matriks keterbatasan bukti `DOC-R09`; dan (6) memisahkan label *No Active Coverage* / *Historical Reference* pada pengantar §5.1.1 tanpa mengubah paritas `141` baris RTM `v2.3.1` maupun berkas `DUPL_PahaMIn_v2.0.0.docx` (Tahap 4B). | Laporan Revisi Tahap 4A `DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md`; `DOCUMENTATION-AUDIT-REGISTER.md`; `HEAD` `f1641865fc9946b404d636727b74964e85f21675` |
| `2.6.2` | `2026-12-29` | **Controlled Patch Tahap 4A.1 (`VER-DUPL-002` s.d. `VER-DUPL-005`):** (1) mengoreksi metadata Status snapshot §5.1 dari `Historis` menjadi `Draft` sesuai `traceability-matrix.md v2.3.1` serta memperbaiki pemisahan baris Markdown (`VER-DUPL-002`); (2) menetapkan `209` definisi (`46 + 14 + 149` pada `45` berkas commit `HEAD`) sebagai satu-satunya inventaris resmi di tabel utama §1.1–§2 dan memindahkan informasi perubahan sementara ruang kerja ke catatan *working tree* terpisah di §1.1 (`VER-DUPL-003`); (3) memerinci lima batas perilaku aktual dan cakupan unit test *fallback* `FR-TASK-13` (`partial save` `draftTasks -> failedItems`, `syncTaskLinks()`, `catch` vs `cancelConfirming()` / `AbortController`, ketiadaan `idempotencyKey` di `addTask()`, serta cakupan `composer-task-mode.test.ts` yang baru menguji sukses `2/2` *mock* pada HTTP `404`) di §2 `TC-WEB-MAT`, §4, dan §4.1 (`VER-DUPL-004`); serta (4) menyeragamkan kolom `Status` §4 menggunakan enam enum tunggal §1 (`13` butir: `7 NOT RUN`, `3 PARTIAL`, `2 BLOCKED`, `1 UNVERIFIED`) dengan kolom kualifikasi terpisah dan memperjelas bahwa evaluasi template GL03 §0 adalah catatan historis terhadap artefak eksternal (`VER-DUPL-005`). | `DOC-DUPL-MARKDOWN-INDEPENDENT-REVERIFICATION-001.md`; `DOC-DUPL-MARKDOWN-CONTROLLED-CORRECTION-001.md`; `HEAD` `f1641865fc9946b404d636727b74964e85f21675` |
| `2.6.3` | `2026-12-29` | **Koreksi terkendali pasca Stage 5 & audit independen (`DUPL-F03`, `DUPL-F04`, `DUPL-F06`, `DUPL-F07`, `DUPL-F08`):** (1) memperbarui baseline inspeksi ke `HEAD` `10e7d5d8...` serta memisahkan `209/209` historis (`f1641865...`), `212` definisi statis committed, dan klaim DOCX `214/214` (`UNVERIFIED`); (2) menyelaraskan expected result `TC-LIVE-09`/`NFR-REL-03` (`status_proses = 'FAILED'`, `kode_error = 'TIMEOUT'` sesuai `202612040003_timeout_dokumen.sql`) dan memperjelas `TC-LIVE-04` vs `QA-S3-06` (`5` rute awal `v1.0.0` Chrome/Edge/Firefox vs rute `P1/P2` `UNVERIFIED`); (3) menambahkan subbab operasional §1.3 *Entry/Exit Criteria*, §4.2 *Defect Handling Procedure*, dan §4.3 *Kesimpulan Pengujian Aktif*; (4) menyelaraskan metadata versi aktif `2.6.3`, header §5.1.3 (`2026-12-29`), serta status `DPPL.md` (`VER-DPPL-005` `RESOLVED`); (5) mempertahankan status terbuka `F01`, `F02`, `F05`, tindak lanjut cakupan `F07`, angka coverage `87 FR` + `54 NFR`, dan keputusan `CONTROLLED REVISION REQUIRED` tanpa menjalankan uji baru. | Controlled Documentation Correction pasca Stage 5 & Independent Verification DUPL Markdown (`907f7d0`); `HEAD` inspeksi kode `10e7d5d8a2fd1972d435f212adecf8160949afe6` |
| `2.6.4` | `2026-12-30` | **Revisi terkendali resolusi `F02` (`HEAD` `01720eb`):** (1) memperbarui metadata, Batas Bukti, §1.1, §1.2, §1.3, §2, dan §4.3 dengan hasil eksekusi aktual independen F02 (`46/46` Python `unittest`, `14/14` Node `--test`, `152/152` Vitest = `212/212` PASS pada `45` berkas, `0` failed, `0` skipped, `0` errors, exit code `0` untuk ketiga suite) dan mengubah status `F02` menjadi `RESOLVED`; (2) mencatat perintah aktual, observasi non-blocking warning Node.js v24 `[MODULE_TYPELESS_PACKAGE_JSON]`, serta status log mentah yang tersimpan di *scratch* sesi lokal; (3) memisahkan secara eksplisit inventaris statis (`212`/`45`), hasil eksekusi aktual (`212/212`), hasil historis (`209/209` pada `f1641865...`, selisih `+3` dari commit `dbecbdb`), klaim DOCX (`214/214` `UNVERIFIED`), dan pengujian *live* yang tidak dijalankan (termasuk SQL `verifikasi_crud_dan_rls.sql` `NOT RUN`); (4) mempertahankan `F01` dan `F05` terbuka, angka coverage `87 FR` + `54 NFR` tidak berubah, status dokumen `Draft`, dan keputusan keseluruhan `CONTROLLED REVISION REQUIRED` tanpa menyentuh DOCX maupun berkas lain. | Independent Automated Test Execution & Verification F02 (`2026-12-30`); `HEAD` `01720ebec9e0845c4e7095b364d14c7be9d2fd64` |
| `2.6.5` | `2026-12-30` | **Revisi terkendali resolusi `F05` (`ADR-13` `Accepted` Opsi A + penutupan temuan audit independen):** (1) menetapkan `ADR-13` `Accepted` (Opsi A), menghapus *proxy* mati `/api/tasks/confirm`, dan menjadikan `confirmDraft()` → `addTask()` → Supabase jalur resmi dengan validasi Zod, verifikasi idempotensi `23505` melalui `SELECT` ber-RLS + kecocokan atribut + sinkronisasi `diperbaruiPada`, *cancellation* & `clearDrafts()` aman (`activeConfirmRun` + `runId`), serta penanganan `syncTaskLinks()` pada sukses penuh maupun *partial failure*; (2) memperbarui Batas Bukti, §1.1, §1.2, §1.3, §2 (`TC-WEB-MAT` `65/65`, `composer-task-mode.test.ts` `20/20` PASS), §4, §4.1, §4.3, dan §5 snapshot RTM dengan total eksekusi otomatis **`224/224` PASS** (`46` Python + `14` Node + `164` Vitest; `tsc --noEmit` & `eslint` exit `0`), menandai **`F05: RESOLVED`** pada tingkat implementasi & unit test; (3) menyelaraskan hitungan §4 (`8` `NOT RUN`, `3` `PARTIAL`, `2` `BLOCKED`, `0` `UNVERIFIED`) dan RTM (`FR-TASK-13` `Unit Tested`, `38` Unit Tested / `4` Partial); (4) mempertahankan uji *live* Supabase (`F01`), status dokumen `Draft`, keputusan `CONTROLLED REVISION REQUIRED`, dan tidak menyentuh DOCX. | F05 Controlled Revision & Verification (`2026-12-30`) berbasis `HEAD` `a5fa008` |
| `2.6.6` | `2026-12-31` | **Revisi terkendali remediasi dokumentasi `AUD-01` (`NFR-SEC-05`):** (1) memperjelas batas cakupan `TC-WEB-ADM` (§2) dan `TC-LIVE-05` (§3) bahwa pengujian yang ada hanya mencakup cookie admin `pahamin-admin` dan **tidak** menguji atribut cookie sesi pengguna biasa `@supabase/ssr`; (2) menambahkan butir terbuka `NFR-SEC-05` (`AUD-01`) berstatus `PARTIAL` di §4 (`14` butir: `8` `NOT RUN`, `4` `PARTIAL`, `2` `BLOCKED`, `0` `UNVERIFIED`) dan §4.1; (3) menyinkronkan §1.2 dan snapshot RTM §5 dengan `traceability-matrix.md v2.4.2` (`NFR-SEC-05` berpindah dari `Unit Tested` ke `Partial / Needs Alignment`; NFR `22` Unit Tested / `6` Partial; total tetap `87 FR + 54 NFR = 141`); (4) mempertahankan angka pengujian otomatis (`224/224` PASS), status dokumen `Draft`, keputusan `CONTROLLED REVISION REQUIRED`, dan tidak menyentuh DOCX. | Investigasi `AUD-01` (`2026-12-31`), `SKPL.md v2.5.1`, `DPPL.md v2.5.1`, dan `traceability-matrix.md v2.4.2` berbasis `HEAD` `6699c04` |
| 2.6.7 | 2026-12-31 | Menyederhanakan penjelasan pembuka dan petunjuk membaca hasil uji. Tidak mengubah skenario, angka, status, atau bukti pengujian. | Revisi editorial berdasarkan `GOV-EDT-001` |
| `2.6.8` | `2027-01-01` | Menambahkan tabel ringkasan hasil pengujian di awal dokumen (`Skenario`, `Input`, `Hasil yang diharapkan`, `Hasil aktual`, `Status`, `Bukti`); memindahkan evaluasi historis template GL03 verbatim ke Lampiran E; mencatat eksekusi ulang `224/224` pengujian otomatis + `next typegen`/`tsc`/`eslint` pada `HEAD` `71c4d0e` serta perbedaan `web/lib/schemas/calendar.ts` terhadap baseline `6699c04`; menambahkan §3.2 hasil 6 skenario uji *live* pada `https://pahamin-web.vercel.app`; memperbarui status `TC-LIVE-01` (`PARTIAL`, `13/14` tabel + Storage) dan `TC-LIVE-10` (`PARTIAL`) beserta sinkronisasi snapshot §5 ke RTM `v2.4.3`. Tidak mengubah `DUPL_PahaMIn_v2.0.0.docx`. | Pengujian *live* Prioritas 1–3 (`2027-01-01 WIB`), `HEAD` `71c4d0e`, dan `traceability-matrix.md v2.4.3` |
| `2.7.0` | `2027-01-01` | Penyederhanaan struktur dan penetapan status `Final Januari 2027`: menyusun pembuka berurutan + Daftar Isi, menyeragamkan tabel utama `§2` dan `§3` menjadi 5 kolom (`ID`, `Skenario`, `Hasil yang diharapkan`, `Hasil aktual`, `Status`), memindahkan rincian teknis kasus uji dan daftar commit baseline ke Lampiran E, serta menempatkan catatan evaluasi historis GL03 (`v2.3.0`) beserta blok konsistensi angka pada Lampiran F paling akhir dengan catatan konteks waktu `30 Desember 2026`. Tidak mengubah status pengujian maupun `DUPL_PahaMIn_v2.0.0.docx`. | Finalisasi dokumen pengumpulan periode Januari 2027 dan sinkronisasi lintas dokumen |
| `2.7.1` | `2027-01-01` | Koreksi pascacommit: menyelaraskan ringkasan batas bukti dan status `F01` (`OPEN / PARTIAL`) dengan hasil *live* `2027-01-01` untuk `TC-LIVE-01` dan `TC-LIVE-10`, memperbarui snapshot RTM menjadi `v2.4.5`, serta menghapus rujukan audit internal dari uraian aktif. Status pengujian dan hasil bukti tidak diubah. | Pemeriksaan pascacommit `8dbe9c5`; bukti pada §3 dan `docs/testing/evidence/` |

| `2.7.2` | `2027-01-01` | Usulan Tahap 2: 40 kasus F01 (11 PASS, 3 FAIL, 26 BLOCKED), register defect/tindak lanjut, sinkronisasi RTM v2.4.6; F01 tetap OPEN / PARTIAL. Tidak mengubah DOCX, source code, atau hasil historis. | Laporan F01, commit integrasi dokumentasi 7eb536b |

---

### 6.1 Arsip catatan revisi historis (`v2.3.0` — Dipertahankan sebagai Jejak Audit DOCX)

> **Catatan Konteks Historis (`DOC-R08`):** Subbagian di bawah ini adalah catatan historis verbatim dari revisi **`v2.3.0`** (`2026-12-28`) terkait pembentukan dan pemeriksaan `DUPL_PahaMIn_v2.0.0.docx`. Klaim versi `2.3.0` di dalamnya merujuk posisi saat catatan itu dibuat dan **bukan** versi aktif `DUPL.md` (`v2.6.7`); status kelayakan DOCX serta daftar keterbatasan visual tetap terbuka untuk ditangani pada **Tahap 4B** (`DOC-R06`, `DOC-C05`).

#### Arsip Verifikasi Akhir Dokumen (`v2.3.0` — `2026-12-28`)

- **Struktur:** sampul/administrasi, daftar isi, Bab 1, Bab 2 (unit, integrasi, sistem, UAT, ringkasan), dan Bab 3 lampiran tetap ada pada DOCX; seluruh bagian wajib GL03 dibandingkan dalam matriks audit di atas.
- **Tabel dan gambar:** DOCX hasil memiliki 30 tabel dan 18 gambar seperti sumber; isi screenshot tidak diganti. Tabel kasus integrasi serta tabel pengujian utama dipertahankan.
- **Status dan hasil:** tidak ada pengujian dijalankan ulang dalam revisi dokumentasi ini. Google OAuth dan uji isolasi dua akun pada 14 tabel tetap NOT RUN; audit dependency tercatat BLOCKED; hasil suite 214/214 ditandai sebagai klaim sumber yang belum dapat diverifikasi independen.
- **Keterlacakan:** TC otomatis dan TC-LIVE dihubungkan ke FR/NFR; matriks kebutuhan-ke-test yang tersedia tetap disertakan. Cakupan link bukan pernyataan bahwa semua requirement lulus.
- **Format Word:** header/footer, field nomor halaman, tabel dan gambar dipertahankan. Daftar isi/gambar/tabel adalah teks statis dan nomor halamannya diselaraskan dengan pagination Word 19 halaman.
- **Link Markdown:** tautan relatif ke SKPL, DPPL, tata kelola (`docs/governance/`), dan RTM dipertahankan. Berkas template sumber eksternal berada di luar repositori dan tidak diubah.

#### Ringkasan Perubahan Historis (`v2.3.0`)

1. Menghasilkan master Markdown `DUPL.md` dengan matriks kepatuhan GL03, validasi temuan `DUPL-R01..R06`, batas bukti, dan traceability yang sudah tersedia.
2. Menghasilkan `DUPL_PahaMIn_v2.0.0.docx` dari dokumen Word sumber sambil mempertahankan 30 tabel dan 18 gambar; memperbaiki judul ringkasan, penempatan angka agregat unit, batas klaim UAT, serta status uji RLS.
3. Menetapkan revisi historis `v2.3.0` (`2026-12-28`) terpisah dari versi aplikasi `v2.0.0`.
4. Tidak mengubah SKPL, DPPL, RTM sumber, implementasi, migrasi, atau riwayat Git, dan tidak menghapus berkas lama.

#### Kesenjangan Bukti yang Tercatat pada Catatan `v2.3.0`

- Berkas test basis path yang disebut menghasilkan lima test tambahan tidak tersedia pada baseline yang diperiksa; rekonsiliasi `214/214` belum mungkin.
- Tidak ada bukti UAT dari pengguna akhir independen.
- Uji dua akun lintas `14` tabel dan Storage belum dilakukan.
- Google OAuth *live*, pengujian *live* fitur `P1/P2`, uji hosting `/maintenance`, benchmark `100` tugas/`5` PDF, audit aksesibilitas/port/timeout, serta audit dependency lengkap masih terbuka sesuai status masing-masing.
- Sebagian hasil pengukuran lama tidak menyertakan seluruh kondisi dan metode; detail tambahan tidak direka.

*Verdict catatan historis `v2.3.0`: `CONDITIONAL PASS` — tidak menyatakan persetujuan dosen; cacat lanjutan `DUPL_PahaMIn_v2.0.0.docx` (`DOC-R06`) dan daftar keterbatasan aktif (`DOC-R09`) dikelola terpisah pada versi aktif `2.6.7`.*

#### Arsip Revisi Terkendali `v2.3.0` — `DUPL-A01` sampai `DUPL-A08`

| Temuan | Pemeriksaan, Tindakan, dan Keputusan Historis (`v2.3.0`) | Sebelum / Lingkup | Status Tercatat (`v2.3.0`) |
|---|---|---|---|
| `DUPL-A01` — Akademik dan Kalender | Unit test akademik lulus historis; bukti *live*/UAT tidak ditemukan. Matriks Tugas memiliki bukti historis untuk rute `/matrix` pada `QA-S3-06`. | UAT sebelumnya menggabungkan Matriks dan Kalender sebagai `PASS`. | Matriks Tugas dipisah sebagai `PASS` historis pada rute lama; Akademik dan Kalender berstatus `NOT RUN` *live*/UAT (`TC-WEB-ACAD` tetap unit). |
| `DUPL-A02` — RLS `6` dan `14` tabel | `QA-S3-01` mencatat dua akun untuk `6` tabel awal, Storage, RPC, dan API sebagai `PASS` historis. Katalog `14/14 rls=true` adalah bukti konfigurasi; transaksi isolasi `14` tabel tidak ditemukan. | UAT sebelumnya menggabungkan cakupan `6` dan `14` tabel. | `6` tabel: `PASS` historis; `14` tabel: `NOT RUN` di tabel sistem/UAT dan `TC-LIVE-01`. |
| `DUPL-A03` dan `DUPL-A07` — `/tasks/confirm` `404` | SKPL/DPPL/ADR-13 menyatakan FastAPI endpoint tidak tersedia (`404`), fallback klien tersedia di kode, dan `ADR-13` berstatus `Proposed` tanpa bukti uji *live* fallback. | Dirangkum hanya sebagai `"sebagian"` atau `"Planned/UNVERIFIED"`. | `CONDITIONAL` — dicatat dengan ID sementara `DUPL-TEMP-01`: API leg `404`, fallback ada di kode, hasil *live* fallback tetap `UNVERIFIED`. |
| `DUPL-A04` — Pengukuran RAG | `QA-S3-04` mencatat perangkat/OS, model *warm*, `20` chat berurutan, dan PDF `20` hal `6.929s`, tetapi tidak mencatat pengulangan PDF/ringkasan, batas awal/akhir, dan rumus P95. | Angka median/P95/PDF tercantum tanpa cukup konteks. | Konteks sumber dan batas reproduksibilitas ditambahkan tanpa mereproduksi angka baru. |
| `DUPL-A05` — Daftar isi/gambar/tabel DOCX | Daftar DOCX adalah teks statis (`2.3 p11`, `2.4 p12`, `2.5 p13`, `Lampiran A p14`, `Lampiran B p17`, `Tabel 27 p12`, `Tabel 28 p13`, `Gambar 2–18 p14–19`, `Tabel 1–28`). | Pemeriksaan struktur daftar teks statis DOCX pada `v2.3.0`. | Diperiksa pada saat `v2.3.0` (`DOC-R06` mencatat ulang temuan `30` tabel bernomor `1..28` dan QA visual `Not Verified` untuk Tahap 4B). |
| `DUPL-A06` — Versi dokumen pada `v2.3.0` | Cover DOCX pada saat itu diseragamkan menjadi `2.3.0` sementara rilis aplikasi tetap `v2.0.0` (kini DOCX berversi `2.4.0` dan Markdown `2.6.5`). | Catatan penyelarasan versi historis `v2.3.0`. | Selesai untuk posisi historis `v2.3.0` (DOCX menunggu Tahap 4B). |
| `DUPL-A08` — Tabel UAT/pengujian tertunda DOCX | Lebar kolom `Tabel 27–28`, font `8.5 pt`, baris header berulang, dan `cantSplit` disesuaikan pada DOCX `v2.3.0` tanpa menghapus isi/status. | Penyesuaian tabel DOCX tanpa render visual seluruh halaman. | Struktur diperiksa parsial saat `v2.3.0`; QA visual penuh seluruh halaman tetap terbuka (`DOC-R06` / Tahap 4B). |

*Catatan Sinkronisasi Historis (`v2.3.0`): Pada catatan historis `2026-12-28`, DUPL Markdown dan DOCX diselaraskan atas pembedaan unit vs UAT/live, `6` vs `14` tabel RLS, `DUPL-TEMP-01`, dan batas `QA-S3-04`, namun QA visual penuh seluruh 19 halaman DOCX tetap belum selesai (`DOC-R06`, Tahap 4B).*

---

## 7. Lampiran dan Referensi Bukti

Daftar berikut merujuk artefak pendukung dan bukti historis yang tersimpan di repositori (tidak disalin ulang untuk menghindari duplikasi):

- **Bukti F01 terbaru:** [Laporan Pengujian Live F01](../qa/LAPORAN_PENGUJIAN_F01.md) dan 52 tautan screenshot di §3.3; laporan asli tetap menjadi rujukan status, bukan klaim deployment yang telah diverifikasi.

- **Lampiran A — Paket Prosedur Uji *Live* (`F01`, `OPEN / PARTIAL`):** [F01-LIVE-TEST-PACK.md](F01-LIVE-TEST-PACK.md) beserta [Pack A](F01-PACK-A-TASK-RLS.md), [Pack B](F01-PACK-B-RAG-DOCUMENT.md), [Pack C](F01-PACK-C-PERFORMANCE-RELIABILITY.md), [Pack D](F01-PACK-D-UX-ADMIN-OAUTH.md), dan [Pack E](F01-PACK-E-SECURITY.md).
- **Lampiran B — Bukti QA dan Tangkapan Layar Historis:** [Indeks QA Historis](../qa/README.md), [Laporan Sprint 3 UAT & Keamanan (`QA-S3-01..06`)](../qa/sprint-3-rencana-uat-keamanan.md), serta direktori tangkapan layar `docs/qa/assets/`.
- **Lampiran C — Pengukuran OO Metric:** [Laporan OO Metric Terkini](../qa/LAPORAN_OO_METRIC_TERKINI.md) dan [Verifikasi OO Metric (`2026-12-31`)](../qa/OO-METRIC-VERIFICATION-2026-12-31.md) beserta tangkapan layar `docs/qa/assets/oo-metric/`.
- **Lampiran D — Artefak Word DUPL Terlindungi:** `docs/testing/DUPL_PahaMIn_v2.0.0.docx` *(versi `2.4.0`; dipertahankan utuh tanpa perubahan)*.
- **Lampiran E — Rincian Teknis Kasus Uji dan Baseline Commit:** Pemetaan commit pengujian dan rincian kebutuhan terkait, lingkungan, bukti, serta catatan kasus uji `§2` dan `§3`.
- **Lampiran F — Catatan Evaluasi Historis GL03 (`v2.3.0`):** Dipindahkan utuh pada bagian paling akhir dokumen dengan catatan konteks waktu `30 Desember 2026`.

### Lampiran E — Rincian Teknis Kasus Uji dan Baseline Commit

#### E.1 Daftar Commit Baseline Pengujian
Pengujian otomatis dan pemeriksaan kode dijalankan pada commit sesudah tag `v2.0.0`, sehingga setiap hasil dicatat bersama commit asalnya (tidak diklaim berjalan pada tag `v2.0.0`):

| Lingkup Pengujian | Tanggal | Commit / Referensi | Catatan |
|---|---|---|---|
| Tag rilis aplikasi `v2.0.0` (lokal / `origin`) | `2026-12-27` | Lokal `c8a3011e3b527819b2b79b4af002d799e31db103`; `origin` `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` | Referensi tag aplikasi; uji otomatis terbaru dijalankan pada commit sesudahnya |
| Baseline otomatis `209/209` (historis) | `2026-12-27` | `f1641865fc9946b404d636727b74964e85f21675` | `46` Python + `14` Node + `149` Vitest |
| Eksekusi `F02` (`212/212`) & `F05` (`224/224`) | `2026-12-30` | `01720eb` (`F02`), `3f65a5c` / `a5fa008` (`F05`, `ADR-13` Opsi A) | `+12` test baru `composer-task-mode.test.ts` (`20/20`) |
| Eksekusi ulang otomatis `224/224` + `tsc`/`eslint` | `2027-01-01` | `71c4d0eb1a43d9dc563dbcbfee4c05eb3888487e` (`71c4d0e`) | Berbeda dari `6699c04` pada `web/lib/schemas/calendar.ts` (refaktor offset UTC+7 dan praperhitungan `nearExamDays`) |
| Uji *live* `LIVE-01..06` (`TC-LIVE-01,10`) | `2027-01-01 WIB` | Target `https://pahamin-web.vercel.app` (bukti di-commit pada `9735299`) | Hash commit *deployment* Vercel tidak tampil di HTML/UI (dicatat sebagai batas bukti) |

#### E.2 Pemetaan Kebutuhan Terkait dan Bukti Kasus Uji (`§2` & `§3`)

> Tabel berikut memuat pemetaan/bukti terdahulu sebelum integrasi F01. Rincian hasil terbaru F01 (40 ID) ada di §3.3; pernyataan NOT RUN di bawah adalah catatan baseline sebelumnya, bukan status aktual F01.

| ID | Kebutuhan Terkait | Lingkungan / Kondisi | Bukti Utama & Catatan |
|---|---|---|---|
| `TC-API-01..07` | `FR-DOC-02..17`, `FR-SUM-*`, `FR-CHAT-*`, `FR-AI-01,02`, `FR-ADM-02`, `FR-PRIV-03`, `NFR-SEC-02,03,07,11,19`, `NFR-NET-05,07`, `NFR-PRV-06`, `NFR-REL-04`, `BR-02,09,15` | Python `unittest` lokal dengan layanan AI/Supabase *dimock* (`46/46 PASS`) | `api/tests/test_*.py` (`7` berkas); bukan bukti layanan AI atau Supabase *live* |
| `TC-NODE-01..14` | `FR-AUTH-*`, `FR-TASK-*`, `FR-ACAD-*`, `FR-PRIV-01`, `NFR-PERF-06` | Node v24 `--test` lokal (`14/14 PASS`) | `web/tests/ruang-paham.test.mjs` |
| `TC-WEB-AUTH`, `MAT`, `ACAD`, `RAG`, `NOTIF`, `SETPRIV`, `ADM` | `FR-AUTH-*`, `FR-TASK-*`, `FR-ACAD-*`, `FR-DOC-*`, `FR-SUM-*`, `FR-CHAT-*`, `FR-AI-02`, `FR-PROF-02`, `FR-PROD-02`, `FR-SET-02..08`, `FR-PRIV-01..03`, `FR-ADM-01..04`, `BR-01..21`, `NFR-SEC-04,05,17`, `NFR-UX-01,04`, `NFR-REL-05` | Vitest lokal dengan store/Supabase *dimock* (`164/164 PASS`, `37` berkas) | `web/**/__tests__/*`; `actions.test.ts` hanya menguji cookie admin `pahamin-admin`, bukan cookie sesi `@supabase/ssr` |
| `TC-LIVE-01` | `NFR-SEC-01,08`, `FR-AUTH-*`, `FR-DOC-*` | `https://pahamin-web.vercel.app` & Supabase (`demotestmain` vs `demotest1`, `2027-01-01`) | `docs/testing/evidence/live-06-isolasi-akun2-matrix-2027-01-01.png`, `live-06-rls-api-storage-2027-01-01.json` (`13/14` tabel + Storage `PASS`; `umpan_balik` `NOT RUN`) |
| `TC-LIVE-02..04` | `FR-CHAT-*`, `NFR-SEC-11`, `NFR-PERF-01..04`, `NFR-UX-01..05`, `NFR-REL-06` | Historis `v1.0.0` Ollama lokal (`QA-S3-02..06`) | `docs/qa/sprint-3-rencana-uat-keamanan.md`; belum diulang pada `main`/Cloud Gemini maupun rute `P1/P2` |
| `TC-LIVE-05..06` | `FR-ADM-01..04`, `FR-PRIV-02`, `FR-DOC-15`, `NFR-SEC-05`, `NFR-PRV-05` | Catatan QA terbatas `2026-12-27` | Panel `/admin` dasar & hapus akun `0` sisa tercatat historis; redirect *hosting*, `/maintenance`, versi PDF `FR-DOC-15`, dan *stopwatch* `<= 10s` masih `NOT RUN` |
| `TC-LIVE-07..09` | `FR-AUTH-02`, `NFR-PERF-05..07`, `NFR-REL-03,06`, `NFR-SEC-15`, `NFR-NET-01..03`, `NFR-UX-02,06` | Target *live* / CI / jaringan | Belum dijalankan (`NOT RUN`) atau terhalang alat/lingkungan luring (`BLOCKED`: `npm/pip-audit`, `axe-core`) |
| `TC-LIVE-10` | `FR-ACAD-01..04`, `FR-PROD-01..02` | `https://pahamin-web.vercel.app` (`demotestmain`, `2027-01-01 WIB`) | `docs/testing/evidence/live-02..05-*.png` (rincian langkah pada §3.2); 4 subtes batas `/produktivitas` masih `NOT RUN` |

### Lampiran F — Catatan Evaluasi Historis GL03 (`v2.3.0`)

> **Catatan Konteks Waktu:** Pernyataan di dalam blok evaluasi historis ini, termasuk pernyataan *"tidak ada pengujian live yang dijalankan"*, berlaku untuk baseline **30 Desember 2026**, bukan kondisi sekarang (hasil pengujian *live* `2027-01-01` tercatat pada §3.2).

#### Batas bukti dan konsistensi angka (arsip baseline `2026-12-30` / `2027-01-01`)

Dokumen Word sumber melaporkan `Python 51/51 + Node 14/14 + Vitest 149/149 = 214/214` pada 28 Desember 2026. Klaim `214/214` tersebut tetap **`UNVERIFIED / Source Claim`** karena berkas `api/tests/test_get_owned_document_paths.py` (sumber 5 pengujian Python tambahan) tidak ditemukan di repositori. Laporan Markdown sebelumnya pada commit `f1641865fc9946b404d636727b74964e85f21675` mencatat hasil historis **`46 + 14 + 149 = 209/209` pada `45` berkas** (27 Desember 2026). Pada baseline `HEAD` `71c4d0e` (`2027-01-01`, melanjutkan baseline `F05` `a5fa008` `2026-12-30`), suite otomatis berjumlah **`224/224` PASS** pada `45` berkas (`46` Python + `14` Node + `164` Vitest).

#### Audit kepatuhan terhadap template GL03 asli (`v2.3.0`)

> **Batas Verifikasi Template Eksternal (`VER-DUPL-005`):** Matriks perbandingan GL03 dan tabel `DUPL-R01..R06` di bawah adalah **catatan evaluasi historis tanggal `2026-12-28` (`v2.3.0`)** terhadap template sumber GL03 (9 halaman, di luar repositori) dan `DUPL_PahaMIn_v2.0.0.docx` (`v2.4.0`, 18 gambar, 30 tabel; pembaruan DOCX dijadwalkan pada Tahap 4B). Karena berkas template GL03 tidak ada di repositori Git, **kepatuhan terhadap template GL03 tidak diklaim diverifikasi ulang** pada revisi Tahap 4A maupun patch 4A.1. Seluruh catatan evaluasi ini tetap dipertahankan sebagai jejak audit.

| Elemen template | Lokasi template GL03 | Kondisi DUPL sumber | Status | Tindakan |
|---|---|---|---|---|
| Sampul dan administrasi dokumen | Sampul, tabel identitas | ID, tanggal, revisi, dan rilis tersedia; label revisi dokumen dan rilis aplikasi bercampur | SEBAGIAN SESUAI | Pisahkan label versi dokumen dari v2.0.0 aplikasi; revisi dokumen 2.3 untuk perubahan substantif |
| Daftar isi dan urutan bab | Setelah sampul; Bab 1–3 | Urutan Pendahuluan, Pelaksanaan Pengujian, Lampiran tersedia | SESUAI | Pertahankan struktur GL03 |
| Pendahuluan, ruang lingkup, referensi | Bab 1.1–1.4 | Semua subbab ada; beberapa referensi menuju berkas pendukung | SEBAGIAN SESUAI | Pertahankan isi dan jelaskan hasil berasal dari beberapa baseline/tanggal |
| Lingkungan dan overview pengujian | Bab 1.5: perangkat keras, SDM, perangkat lunak, material, metode, jadwal | Subbab tersedia; identitas penguji dan detail kondisi/alat ukur tidak lengkap untuk seluruh hasil | SEBAGIAN SESUAI | Perjelas keterbatasan identitas/lingkungan; jangan mengisi data yang tidak tercatat |
| Unit, white-box/basis path, class test | Bab 2.1 | Basis path dan tabel class test tersedia; klaim suite 214/214 tidak dapat direproduksi dari berkas uji yang ada | SEBAGIAN SESUAI | Pertahankan sebagai laporan sumber, beri batas verifikasi; pisahkan dari system test |
| Integrasi dan format tabel | Bab 2.2, DUPL-01..11 | Tabel use case, data normal/salah, harapan, pengamatan, kesimpulan tersedia; ID requirement tidak muncul konsisten | SEBAGIAN SESUAI | Pertahankan tabel GL03 dan tautkan ID kasus ke matriks pada dokumen ini |
| System test | Bab 2.3 | Tabel sistem ada, tetapi satu baris merekap unit test dan 214/214 | BELUM SESUAI | Hapus klasifikasi hasil tersebut dari system test; rujuk bagian unit test dengan catatan verifikasi |
| UAT | Bab 2.4 | Ada tabel dan nama pemilik proyek/tim pengembang; satu baris menerima Auth meski OAuth belum diuji | SEBAGIAN SESUAI | Batasi penerimaan pada alur yang tercatat, tandai OAuth NOT RUN, ungkap tidak ada peserta pengguna akhir independen yang tercatat |
| Kesimpulan dan pekerjaan terbuka | Bab 2.5 | Judul menyiratkan semua item gagal meski daftar memuat yang belum diuji | BELUM SESUAI | Ganti menjadi ringkasan kegagalan, tertunda, dan terblokir; pertahankan status terbuka |
| Lampiran screenshot dan OO Metric | Bab 3, Lampiran A–B | 18 gambar dan tabel/pengukuran tersedia | SEBAGIAN SESUAI | Pertahankan lampiran; metrik hanya diklaim untuk kondisi yang tercatat, tanpa menambah kondisi baru |
| Header/footer, nomor halaman, caption | Seluruh halaman | Footer dan nomor halaman ada; daftar isi/gambar/tabel berupa teks statis | SEBAGIAN SESUAI | Nomor halaman daftar diperiksa dan diselaraskan setelah pagination akhir; daftar tidak memakai field otomatis |
| Bukti dan hasil pengujian | Tabel Bab 2 dan Lampiran | Hasil historis dan hasil yang belum selesai ada; beberapa klaim merujuk bukti lama | SEBAGIAN SESUAI | Bedakan historis, laporan sumber yang belum dapat direproduksi, PASS, NOT RUN, BLOCKED, dan UNVERIFIED |

#### Temuan terverifikasi dan tindakan

| ID | Hasil verifikasi | Tindakan revisi |
|---|---|---|
| DUPL-R01 | Valid: judul “Summary Pengujian Yang Masih Gagal” juga memuat daftar yang belum diuji. | Ganti judul menjadi “Ringkasan Kegagalan, Pengujian Tertunda, dan Butir Terblokir”; jelaskan tiada penolakan yang tercatat secara terpisah dari pekerjaan terbuka. |
| DUPL-R02 | Valid: 214/214 disajikan di 2.1.2 sebagai agregat unit dan muncul lagi pada tabel System Test. Baseline repository yang diperiksa tidak memuat berkas test basis path yang disebut untuk mencapai 51 test Python. | Hapus 214/214 dari hasil System Test. Di unit test, pertahankan sebagai klaim dokumen sumber yang belum dapat direproduksi; jangan mengklaim eksekusi ulang. |
| DUPL-R03 | Valid: sumber menyebut pemilik proyek dan tim INTERCORP; tidak ada catatan peserta pengguna akhir independen. | Nyatakan peran secara eksplisit dan batasi kesimpulan UAT pada alur yang tercatat. |
| DUPL-R04 | Valid: tabel metrik mencantumkan jumlah input dan angka, tetapi kondisi tidak lengkap untuk semua metrik. | Pertahankan angka historis dengan tanggal/baseline yang tersedia; detail perangkat atau metode yang tidak ada tetap disebut belum tersedia. |
| DUPL-R05 | Valid: riwayat menyebut enam tabel pada Sprint 3/v1.0.0; pengujian dua akun pada 14 tabel v2.0.0 disebut belum diuji. | Jangan mengubah 14 tabel menjadi PASS; tandai NOT RUN dan bedakan status konfigurasi RLS dari uji isolasi dua akun. |
| DUPL-R06 | Valid sebagian: tabel integrasi sumber tidak memuat FR/NFR; beberapa relasi ada pada RTM/DUPL Markdown, namun klaim status RTM historis tidak selalu satu baseline. | Pertahankan ID DUPL-01..11 dan tampilkan pemetaan ke UC/FR/NFR dari RTM yang tersedia; tandai pemetaan sebagai cakupan yang direncanakan/ditautkan, bukan bukti bahwa seluruh requirement lulus. |

