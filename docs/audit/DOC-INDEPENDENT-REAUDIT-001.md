# Laporan Re-Audit Independen Kualitas dan Konsistensi Dokumentasi PahaMIn — DOC-INDEPENDENT-REAUDIT-001

**ID Dokumen:** `DOC-REAUDIT-001`  
**Versi Laporan:** `1.0.0`  
**Tanggal Audit:** `2026-12-29`  
**Status:** `Draft` *(Laporan audit independen *read-only*; tidak mengubah dokumen master, kode sumber, migrasi, atau berkas uji)*  
**Peran Pelaksana:** Senior Software Documentation Auditor, System Analyst, dan Software Quality Assurance Auditor Independen  
**Objek Audit:** Hasil konsolidasi dan revisi terkendali (`DOC-CONSISTENCY-REVISION-001`) atas SKPL, DPPL, DUPL Markdown, DUPL Word, RTM aktif, Manual Pengguna, serta dokumen tata kelola dan arsip terkait pada repositori `C:\Users\Lenov\pahamin`.

---

## 1. Executive Summary

Audit independen bersifat *read-only* telah dilakukan terhadap working tree repositori PahaMIn untuk memverifikasi apakah hasil konsolidasi dan revisi terkendali sebelumnya ([`DOC-CONSISTENCY-REVISION-001.md`](DOC-CONSISTENCY-REVISION-001.md)) benar-benar menyelesaikan temuan `DOC-C01`–`DOC-C06`, memenuhi standar konsistensi lintas dokumen, memiliki keterlacakan substantif yang sah, dan layak dijadikan paket dokumentasi utama untuk penilaian dosen.

### Ringkasan Hasil Verifikasi
1. **Perbaikan yang Terbukti Sah (`Verified` pada Dokumen Master):**
   - **`DOC-C01` (Cakupan RLS pada Dokumen Master):** Replay kronologis seluruh `11` berkas migrasi SQL di `backend/supabase/migrations/` mengonfirmasi tepat **`14` tabel `public`**, **`14` pernyataan `ENABLE ROW LEVEL SECURITY`**, **`18` *policy* tabel `public`**, dan **`4` *policy* `storage.objects`** (`pdf_insert`, `pdf_select`, `pdf_delete`, `pdf_update`). Dokumen induk `SKPL.md`, `DPPL.md`, `DUPL.md`, dan `traceability-matrix.md` kini konsisten membedakan konfigurasi migrasi dari uji isolasi 2 akun (6 tabel `PASS` historis; 14 tabel tetap `NOT RUN`).
   - **`DOC-C02` (Baseline Git pada Dokumen Master & Governance):** Pemeriksaan objek Git lokal mengonfirmasi `HEAD` dan `origin/main` di `f1641865fc9946b404d636727b74964e85f21675`, tag lokal `v2.0.0` (objek tag `b47b6269f0e6c7dd3240381210fa019d17b47e6a`) mengarah ke `c8a3011e3b527819b2b79b4af002d799e31db103`, serta commit historis `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` dan `36f71988cea9474ef932a1249e423a452c96783c`. Dokumen master dan `RELEASE_BASELINE.md` memisahkan keempat baseline tersebut dengan SHA lengkap dan secara jujur menyatakan *remote* tidak di-*fetch*.
   - **`DOC-C06` (SSOT RTM & Sinkronisasi Snapshot 141 Baris):** `docs/testing/traceability-matrix.md` (`v2.2.0`) resmi ditetapkan sebagai *Single Source of Truth* (SSOT), `docs/qa/RTM_PahaMIn.md` tetap berstatus `Superseded`, dan seluruh **141 baris requirement** (`87 FR` + `54 NFR`) pada snapshot `DUPL.md` §5 identik baris demi baris (`0` selisih).

2. **Temuan Revisi Sebelumnya yang Masih Parsial (`Partially Resolved`) dan Masalah Baru yang Ditemukan:**
   - **Inkonsistensi Aritmetika dan Pemetaan RTM (`traceability-matrix.md` & `DUPL.md` §5):** Tabel ringkasan §1 RTM mengklaim `46` FR *Live Verified*, `37` *Unit Tested*, `3` *Partial / Needs Alignment*, dan `1` *Configured*; namun pemeriksaan langsung seluruh 87 baris menunjukkan **`5` baris FR** berstatus `Partial / Needs Alignment` (`FR-AUTH-02`, `FR-TASK-13`, `FR-SET-04`, `FR-ADM-02`, `FR-ADM-04`) dan hanya **`44` baris FR** memuat status *Live* (`40` `Live Verified` + `4` `+ Live`). Untuk 54 NFR, ringkasan mengklaim `22` *Unit Tested* dan `7` *Pending Live Verification* (menyebut `NFR-UX-01` di *Partial* dan `NFR-REL-03` di *Pending*), padahal baris aktual mencatat **`23` *Unit Tested*** (`NFR-UX-01` berstatus `Unit Tested (Parsial...)`) dan **`6` *Pending Live Verification*** (`NFR-REL-03` berstatus `Partial / Needs Alignment`). Selain itu, `7` kasus uji live di `DUPL.md` §3 (`TC-LIVE-02, 03, 04, 07, 08, 09, 10`) **tidak tercantum sama sekali** di RTM, dan `FR-ACAD-03` masih merujuk `TC-LIVE-06` padahal `DUPL.md` menyatakan `TC-LIVE-06` bukan bukti akademik/kalender (`TC-LIVE-10` `NOT RUN`).
   - **Kontradiksi Internal di dalam `SKPL.md` dan `DPPL.md`:** `SKPL.md` §9 (*Kriteria Penerimaan*) belum disinkronkan pasca-`v2.1.0` sehingga masih menyatakan migrasi `202612260003_p2_features.sql` dan `hapus-akun-mandiri` berstatus `Pending Live Verification`, bertentangan dengan `SKPL.md` §5; `SKPL.md` §8 (`BR-22` dan butir 15) menyebut kolom fiktif `umpan_balik.catatan_admin` yang tidak ada di `202612250001_admin.sql` (kontradiksi dengan `DPPL.md` §3.3). Di `DPPL.md` §5.3 (*Pemodelan Prosedural dan Navigasi*), peta navigasi masih menggambar `ROOT -.->|"Logo 5x"| ADMIN` (yang sudah dicabut pada `v2.0.0` `c8a3011`) dan DFD masih menyebut `13 Tabel` tanpa `pengaturan_sistem`.
   - **Desinkronisasi Dokumen Induk vs Dokumen Turunan/Pendukung:** Revisi `v2.3.0`/`v2.4.0` hanya memperbarui `SKPL.md`, `DPPL.md`, `DUPL.md`, dan `traceability-matrix.md`, tetapi meninggalkan berkas turunan yang ditautkan langsung (`docs/requirements/*.md`, `docs/design/*.md`, `docs/testing/test-plan.md`, `docs/testing/test-case.md`) pada versi `v2.1.0` dengan klaim berbeda (`NFR-SEC-01`, `FR-TASK-13`, `37d39cf`, `TC-LIVE-01`, serta `test-plan.md` berstatus `Approved` sementara dokumen induk `Draft`).
   - **Kesenjangan Struktural dan QA Visual `DUPL_PahaMIn_v2.0.0.docx` (`DOC-C05`):** DOCX formal memiliki struktur GL03 (`30` tabel, `18` media, `205` paragraf) yang berbeda dari `DUPL.md` (DOCX tidak memuat tabel `TC-API/NODE/WEB/LIVE` ataupun snapshot RTM §5); sampul memiliki kesalahan gabung teks `"Prodi InformatikaUniversitas Telkom"`, `core.xml` penulis `"Un-named"`, `Table[2]` (`Peran | Tanggung Jawab`) tidak memiliki caption sehingga `30` tabel hanya diberi nomor `Tabel 1..28`, seluruh daftar isi/tabel/gambar berupa teks statis (`0` *Word fields*), §2.1.1 masih mencetak output terminal `5 tests` dari berkas `api/tests/test_get_owned_document_paths.py` yang tidak ada di repositori dengan tanda `[X] diterima` di `Tabel 3` (`Table[5]`), dan `Tabel 26` (*System Test*) masih menyisakan baris `214/214`. Tidak ada renderer DOCX *headless* yang tersedia di lingkungan audit sehingga QA visual seluruh halaman tetap `Not Verified`.
   - **Cacat Metadata dan Tautan pada `MANUAL-PENGGUNA.md`:** `docs/user-manual/MANUAL-PENGGUNA.md` tidak memiliki metadata versi dokumen, ID dokumen, status, dan riwayat revisi; menautkan `[RTM](../testing/DUPL.md)` tiga kali (bukan `../testing/traceability-matrix.md`); merujuk `37d39cf`; menduplikasi `docs/panduan/USER_MANUAL.md`; dan belum memuat subbab panduan referensi §4 untuk fitur P1/P2 (`/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`) maupun alur UI `hapus-akun-mandiri`.

**Verdict Keseluruhan:** **`CONDITIONAL PASS`** — Kerangka dokumentasi inti, spesifikasi `87 FR` / `54 NFR`, arsitektur kode/DDL aktual, serta kejujuran pemisahan status historis vs belum diuji sudah terbangun baik pada dokumen induk. Namun **paket dokumentasi belum sepenuhnya layak (`not yet ready`) untuk penyerahan final penilaian dosen** sebelum inkonsistensi aritmetika/tautan RTM, kontradiksi internal `SKPL.md` §9 dan `DPPL.md` §5, cacat artefak formal `DUPL_PahaMIn_v2.0.0.docx` (+ QA visual), dan tautan/metadata `MANUAL-PENGGUNA.md` diperbaiki.

---

## 2. Audit Objectives

Sesuai mandat re-audit independen, pemeriksaan bertujuan menjawab 8 pertanyaan kunci berikut berbasis bukti langsung:
1. Apakah hasil revisi terkendali (`DOC-CONSISTENCY-REVISION-001`) benar-benar menyelesaikan masalah yang diklaim (`DOC-C01`–`DOC-C06`)?
2. Apakah `SKPL.md`, `DPPL.md`, `DUPL.md` / `DUPL_PahaMIn_v2.0.0.docx`, dan `traceability-matrix.md` sudah konsisten secara substantif?
3. Apakah setiap requirement (`87 FR` dan `54 NFR`) memiliki keterlacakan yang benar dari kebutuhan hingga rancangan, implementasi, kasus uji, hasil aktual, dan bukti?
4. Apakah status implementasi dan hasil pengujian dinyatakan secara jujur (membedakan *PASS aktual*, *Historical PASS*, *Source Claim*, *NOT RUN*, *UNVERIFIED*, *BLOCKED*, *FAIL*)?
5. Apakah struktur dokumentasi memenuhi kebutuhan rekayasa perangkat lunak PahaMIn?
6. Apakah dokumen master sudah lengkap dan layak menjadi dokumen utama untuk penilaian dosen?
7. Apakah masih terdapat inkonsistensi, kekurangan, duplikasi, atau klaim yang tidak didukung bukti?
8. Apakah terdapat masalah baru yang muncul akibat proses revisi terkendali atau konsolidasi sebelumnya?

---

## 3. Audit Scope

Audit mencakup pemeriksaan menyeluruh terhadap:
- **Dokumen Kebutuhan (`SKPL`):** [`docs/requirements/SKPL.md`](../requirements/SKPL.md) (`v2.3.0`) beserta 6 berkas turunannya di `docs/requirements/`.
- **Dokumen Perancangan (`DPPL`):** [`docs/design/DPPL.md`](../design/DPPL.md) (`v2.3.0`) beserta 9 berkas turunannya di `docs/design/`, diagram di `docs/diagrams/`, dan model konseptual di `docs/perancangan/`.
- **Dokumen Pengujian (`DUPL`):** [`docs/testing/DUPL.md`](../testing/DUPL.md) (`v2.4.0`), [`docs/testing/DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) (`v2.4.0`), [`docs/testing/test-plan.md`](../testing/test-plan.md) (`v2.1.0`), dan [`docs/testing/test-case.md`](../testing/test-case.md) (`v2.1.0`).
- **Matriks Keterlacakan (`RTM`):** RTM aktif [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.2.0`), snapshot RTM di `DUPL.md` §5, dan RTM historis [`docs/qa/RTM_PahaMIn.md`](../qa/RTM_PahaMIn.md) (`Superseded`).
- **Dokumentasi Pendukung dan Tata Kelola:** [`docs/user-manual/MANUAL-PENGGUNA.md`](../user-manual/MANUAL-PENGGUNA.md), [`docs/panduan/USER_MANUAL.md`](../panduan/USER_MANUAL.md), [`docs/panduan/RUNBOOK_LOKAL.md`](../panduan/RUNBOOK_LOKAL.md), [`docs/INVENTARIS-DOKUMENTASI.md`](../INVENTARIS-DOKUMENTASI.md), `docs/governance/*`, `docs/decisions/architecture-decision-records/*`, `docs/qa/*`, `docs/audit/*`, `README.md`, dan `CHANGELOG.md`.
- **Verifikasi Lintas Kode, Migrasi SQL, dan Berkas Uji:** `11` berkas migrasi di `backend/supabase/migrations/`, `backend/supabase/queries/verifikasi_crud_dan_rls.sql`, `api/routers/*.py`, `api/services/*.py`, `web/app/api/**`, `web/lib/tasks/*`, `web/lib/ai/gateway.ts`, `web/lib/stores/task-draft-store.ts`, `web/lib/stores/matrix-store.ts`, `api/tests/*.py`, `web/tests/*.mjs`, `web/**/__tests__/*.test.ts*`, `.github/workflows/ci.yml`, `web/package.json`, dan `api/main.py`.

---

## 4. Repository and Git Baseline

Verifikasi Git dilakukan langsung pada awal dan akhir audit tanpa mengubah *branch*, *commit*, *tag*, *index*, maupun *working tree*:

| Item | Nilai Aktual Terverifikasi | Keterangan |
|---|---|---|
| **Branch aktif** | `main` (`up to date with origin/main` menurut cache lokal) | Remote tidak di-*fetch* dalam audit *read-only* ini. |
| **`HEAD` lokal (`main`)** | `f1641865fc9946b404d636727b74964e85f21675` | Commit pesan: `docs(release): sync baseline v2.0.0 vs main state across changelog, requirements, and QA docs`. |
| **Parent `HEAD`** | `36f71988cea9474ef932a1249e423a452c96783c` | Standardisasi editorial `GOV-EDT-001` dan audit struktur. |
| **Tag lokal `v2.0.0`** | Objek tag anotasi `b47b6269f0e6c7dd3240381210fa019d17b47e6a` → Commit **`c8a3011e3b527819b2b79b4af002d799e31db103`** | Commit: `fix(auth,ui,docs): unify admin /login redirect, remove 5x logo trigger, and fix mobile h-dvh scroll`. |
| **Commit rilis historis tercatat** | `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` | Dirujuk `RELEASE_BASELINE.md` sebagai tag `v2.0.0` di `origin` pada `2026-12-27`; merupakan leluhur `c8a3011` (`3` commit sebelum `f164186` setelah `c8a3011`: `7c08c88`, `36f7198`, `f164186`). |
| **Versi Aplikasi (`web/package.json`, `api/main.py`)** | `2.0.0` (`web@2.0.0`, `PahaMIn AI API 2.0.0`) | Konsisten pada kedua berkas kode. |
| **Status working tree awal (sebelum laporan ini)** | **6 berkas `modified`:** `DPPL.md`, `RELEASE_BASELINE.md`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `SKPL.md`, `DUPL.md`, `traceability-matrix.md`.<br>**Untracked files:** `docs/INVENTARIS-DOKUMENTASI.md`, `docs/audit/DOC-CONSISTENCY-AUDIT-001.md`, `docs/audit/DOC-CONSISTENCY-REVISION-001.md`, `docs/audit/audit-findings-review.md`, `docs/audit/comprehensive-project-audit.md`, `docs/testing/DUPL_PahaMIn_v2.0.0.docx`, dan `docs/user-manual/`. | Seluruh perubahan pengguna dan berkas *untracked* dipertahankan utuh tanpa modifikasi. |
| **Perubahan yang dibuat audit ini** | Hanya penambahan berkas laporan baru `docs/audit/DOC-INDEPENDENT-REAUDIT-001.md`. | `git status` pasca-penulisan diverifikasi bersih terhadap seluruh berkas lain. |

---

## 5. Files Inspected

| Kelompok Artefak | Berkas yang Diinspeksi Langsung |
|---|---|
| **Audit & Revisi Sebelumnya** | `docs/audit/DOC-CONSISTENCY-AUDIT-001.md`, `docs/audit/DOC-CONSISTENCY-REVISION-001.md`, `docs/audit/audit-findings-review.md` (§1–5, F-01), `docs/audit/comprehensive-project-audit.md` (§A–C, F-01–F-04), `docs/INVENTARIS-DOKUMENTASI.md`. |
| **Kebutuhan (`SKPL`)** | `docs/requirements/SKPL.md`, `system-scope.md`, `functional-requirements.md`, `non-functional-requirements.md`, `use-case-specification.md`, `business-rules.md`, `acceptance-criteria.md`. |
| **Perancangan (`DPPL`)** | `docs/design/DPPL.md`, `architecture.md`, `component-design.md`, `database-design.md`, `api-contract.md`, `process-design.md`, `security-design.md`, `ui-design.md`, `error-handling.md`, `deployment-design.md`, `docs/perancangan/Class_Diagram_PahaMIn.md`, `docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`, `docs/decisions/architecture-decision-records/README.md`, `ADR-13-proposed-tasks-confirm-resolution.md`. |
| **Pengujian & RTM (`DUPL` / `RTM`)** | `docs/testing/DUPL.md`, `docs/testing/DUPL_PahaMIn_v2.0.0.docx` (ekstraksi XML penuh), `docs/testing/traceability-matrix.md`, `docs/testing/test-plan.md`, `docs/testing/test-case.md`, `docs/qa/RTM_PahaMIn.md`, `docs/qa/DUPL_PahaMIn_INTERCORP.md`, `docs/qa/README.md`, `docs/qa/sprint-3-rencana-uat-keamanan.md`. |
| **Manual & Tata Kelola** | `docs/user-manual/MANUAL-PENGGUNA.md`, `docs/panduan/USER_MANUAL.md`, `docs/panduan/RUNBOOK_LOKAL.md`, `docs/governance/RELEASE_BASELINE.md`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `DOCUMENTATION_VERSIONING_POLICY.md`, `EDITORIAL_AND_LANGUAGE_POLICY.md`, `DOCUMENTATION_REVIEW_CHECKLIST.md`, `RELEASE_DOCUMENTATION_CHECKLIST.md`, `README.md`, `CHANGELOG.md`. |
| **Migrasi SQL, Backend, Frontend, & Berkas Uji** | Semua `11` berkas `backend/supabase/migrations/*.sql`, `backend/supabase/queries/verifikasi_crud_dan_rls.sql`, `api/main.py`, `api/routers/{health,documents,chat,tasks}.py`, `api/services/{pdf,rag,recommend}_service.py`, `web/package.json`, `web/app/api/tasks/confirm/route.ts`, `web/app/api/ai/limits/route.ts`, `web/lib/ai/gateway.ts`, `web/lib/tasks/{confirm-tasks,task-gateway}.ts`, `web/lib/stores/{task-draft-store,matrix-store}.ts`, `web/lib/stores/__tests__/composer-task-mode.test.ts`, `web/tests/ruang-paham.test.mjs`, `api/tests/test_*.py`, serta inventaris statis `37` berkas Vitest dan `.github/workflows/ci.yml`. |

---

## 6. Audit Methodology

1. **Verifikasi Git Statis:** Menjalankan `git status`, `git branch -vv`, `git tag -l`, `git rev-parse`, `git cat-file -p v2.0.0`, `git log`, dan `git diff --stat` tanpa mengubah state Git.
2. **Replay Kronologis Migrasi SQL:** Memeriksa seluruh `11` berkas migrasi secara berurutan untuk mengekstrak jumlah aktual tabel `public`, pernyataan `ENABLE ROW LEVEL SECURITY`, *event* `DROP POLICY` dan `CREATE POLICY` (dipisahkan antara skema `public` dan `storage`), *trigger*, dan fungsi/RPC PostgreSQL.
3. **Inspeksi Kode & Test Statis (Tanpa Eksekusi Test Runner):** Membaca langsung kode sumber rute FastAPI, gerbang Next.js, *store* Zustand, skema Zod, dan berkas uji, serta menghitung berkas dan definisi fungsi uji secara statis (`def test_` pada Python, `test(` pada Node, `it(`/`test(` pada Vitest). **Tidak ada *test suite* atau kueri basis data *live* yang dijalankan ulang.**
4. **Analisis Struktural & XML `DUPL_PahaMIn_v2.0.0.docx`:** Memeriksa ketersediaan *renderer* visual (`soffice`, `libreoffice`, `pdftoppm`, `gs`, `pandoc` tidak ditemukan; `WINWORD.EXE` merupakan aplikasi GUI desktop bukan *renderer headless*). Seluruh struktur DOCX (`docProps/core.xml`, `word/footer1.xml`, `word/document.xml`, `205` paragraf non-kosong, `30` tabel, `18` media, *fields*, *page breaks*, atribut `tblHeader` dan `cantSplit`) diekstrak langsung menggunakan `zipfile` dan `xml.etree.ElementTree`.
5. **Pencocokan Lintas Dokumen Berbasis Skrip Deterministik:** Mencocokkan himpunan ID `FR-*` dan `NFR-*`, memeriksa duplikasi, membandingkan `141` baris RTM aktif vs snapshot `DUPL.md` §5, memvalidasi keteresolvenan seluruh path berkas kode dan tautan relatif Markdown, menghitung kategori status per baris RTM terhadap tabel ringkasan §1, dan membandingkan dokumen induk dengan berkas turunannya.
6. **Klasifikasi Kepastian Bukti:** Membedakan secara eksplisit antara `Verified` (terbukti pada inspeksi berkas/XML/Git), `Partially Verified` (terverifikasi sebagian atau ada konflik antarberkas), `Not Verified` (tidak dapat diuji di audit statis *read-only*, mis. visual halaman DOCX atau transaksi DB *live*), dan `Not Applicable`.

---

## 7. SKPL Completeness and Quality Assessment

### 7.1 Evaluasi Struktural dan Kualitas
[`docs/requirements/SKPL.md`](../requirements/SKPL.md) (`v2.3.0`, 819 baris) mengonsolidasikan metadata, riwayat revisi, ruang lingkup (`5 BG`, `BAT-01..09`, `ASM-01..05`, `KD-01..18`), `87 FR`, `54 NFR`, `22 UC`, `25 BR` + `15` analisis *edge case* + `6` *Decision Table* (`DT-01..06`) + `4` *State Transition Table* (`STT-01..04`), usulan `P4`, dan kriteria penerimaan. Secara struktur SRS/SKPL, cakupan komponen wajib sangat lengkap dan mayoritas kebutuhan (`FR`/`NFR`) bersifat atomik, bernilai ukur spesifik (`5 MB`, `20` halaman, `100` karakter, `0,65`, `1..1000` karakter, `5..1440` menit, `>= 4,5:1`, `360px`), serta terhubung ke `BR` dan `UC`.

### 7.2 Kekurangan, Ambiguitas, dan Kontradiksi Internal yang Ditemukan
1. **Kontradiksi Internal §5 vs §9 (*Acceptance Criteria*):** `SKPL.md` §5 menandai `FR-TASK-19`, `FR-TASK-20`, `FR-ACAD-03`, `FR-DOC-15`, dan `FR-PRIV-02` telah terverifikasi pada skema basis data *live* / `Live Verified` (`2026-12-27`). Namun `SKPL.md` §9 (*Kriteria Penerimaan Lengkap*, salinan `acceptance-criteria.md` `v2.1.0`) masih menyatakan *"eksekusi migrasi `202612260003_p2_features.sql` serta trigger SQL `cegah_siklus_tugas` di Supabase live berstatus `Pending Live Verification`"*, *"verifikasi CRUD live tabel `agenda_akademik` (`202612260003`) berstatus `Pending Live Verification`"*, dan *"eksekusi live Edge Function `hapus-akun-mandiri` ... tercatat `Pending Live Verification`"* (garis/tabel §9).
2. **Fakta Skema Tidak Akurat pada §8 (`BR-22` dan Butir 15):** `SKPL.md` §8 (diwarisi dari `business-rules.md`) menyatakan pada `202612250001_admin.sql`, `ubah_status_admin` menimpa kolom `catatan_admin` dan `diperbarui_pada` pada `umpan_balik`. Inspeksi langsung [`202612250001_admin.sql`](../../backend/supabase/migrations/202612250001_admin.sql#L78-L87) membuktikan kolom `catatan_admin` dan `diperbarui_pada` **tidak ada** pada `umpan_balik`; `ubah_status_admin` hanya memperbarui kolom `status` (hal ini diakui oleh `DPPL.md` §3.3 subbagian 2.8, tetapi tidak diperbaiki di `SKPL.md` §8).
3. **Konvensi Status `FR-TASK-13` di Luar Legenda & Ketidakjelasan Ruang Lingkup `FR-SET-04`:**
   - `SKPL.md` §2 hanya mendefinisikan `Implemented (v1.3.0 Live-Tag Base)`, `Implemented (P2)`, `Implemented (Partial)`, dan `Pending Live Verification`. Namun `FR-TASK-13` menulis status `Implemented (kode tersedia; fallback live UNVERIFIED; API leg FastAPI 404)` yang tidak mengikuti enum legenda §2.
   - `FR-SET-04` semula hanya mensyaratkan *"menerjemahkan label antarmuka utama"* tanpa daftar rute wajib terukur, sehingga implementasi aktual baru mencakup 8 berkas UI (`Implemented (Partial)`).
   - `FR-DOC-12` di tabel hanya menyebut kuota `10` dokumen aktif, sedangkan batas gabungan `30` dokumen hanya eksplisit di `BAT-09` dan `FR-DOC-14`.
4. **Ketidaksinkronan dengan 6 Berkas Modular `docs/requirements/*.md`:** `SKPL.md` (`v2.3.0`) menautkan `system-scope.md`, `functional-requirements.md`, `non-functional-requirements.md`, `use-case-specification.md`, `business-rules.md`, dan `acceptance-criteria.md` pada bagian *Dokumen Induk dan Turunan Terkait* dan §1.1 sebagai `Berkas Rujukan`. Seluruh 6 berkas tersebut masih berada pada **`v2.1.0` (`2026-12-27`)**, masih mencantumkan commit `37d39cf` alih-alih `c8a3011`, serta masih memuat teks lama `NFR-SEC-01` dan `FR-TASK-13` yang berbeda dari `SKPL.md` `v2.3.0`.
5. **Status Dokumen:** Metadata menyatakan `Status: Draft` meski riwayat `2.1.0` mencatat *"pengesahan `v2.0.0` ... menetapkan status `Approved`"*. Penempatan `P4-05` (*Telah Diimplementasikan*) di dalam tabel *Proposal P4* (§8.6) juga mencampurkan usulan masa depan dengan fitur yang sudah terimplementasi.

---

## 8. DPPL Completeness and Quality Assessment

### 8.1 Evaluasi Kesesuaian terhadap SKPL, Arsitektur, dan Source Code
[`docs/design/DPPL.md`](../design/DPPL.md) (`v2.3.0`, 3003 baris) mencakup seluruh domain desain: arsitektur dan batas kepercayaan (`TB-1..TB-6`), komponen (`CMP-API-01..07`, `CMP-WEB-01..06`, `CMP-EF-01`), kamus data lengkap `14` tabel beserta migrasi/RLS/RPC/Storage, kontrak API (`8` endpoint FastAPI, `9` rute Next.js, `2` Edge Functions, `9+` RPC), desain proses, desain keamanan, desain UI, `12` skenario *error handling*, *deployment* (`Ollama` vs `Gemini`), diagram Mermaid, serta pemodelan kelas dan prosedural.

Verifikasi terhadap source code aktual mengonfirmasi kesesuaian tinggi pada bagian §1–§3:
- Arsitektur wajib dipertahankan: CRUD Matriks/Profil langsung `Next.js ↔ Supabase (@supabase/ssr + RLS)` dan pemrosesan PDF/RAG/AI melalui `FastAPI`.
- Status *planned* / mekanisme cadangan pada `POST /tasks/confirm` sesuai dengan `api/routers/tasks.py` (hanya `/tasks/parse` dan `/tasks/recommend`), `web/app/api/tasks/confirm/route.ts`, `task-gateway.ts`, `confirm-tasks.ts`, dan `task-draft-store.ts`.
- Celah kode aktual dicatat secara jujur di DPPL §3.6 & §3.8: `task-gateway.ts` dan `/api/ai/limits` *fail-open* saat env Supabase kosong (`G-SEC-03`), `task-gateway.ts` tanpa `X-Request-ID`/`Cache-Control: no-store`, `_rate_buckets` dalam memori per proses (`G-SEC-02`), `recommend_service.py` menelan `Exception` ke fallback lokal tanpa log (`DPPL` §3.8 #8), serta belum adanya `npm/pip-audit` di `.github/workflows/ci.yml` (`G-SEC-01`).

### 8.2 Kekurangan dan Kontradiksi Internal yang Ditemukan
1. **Kontradiksi Internal di `DPPL.md` §5 (*Pemodelan Kelas, Prosedur, dan Navigasi*):**
   - **Peta Navigasi (§5.3, baris 2993):** Diagram Mermaid masih menampilkan jalur **`ROOT -.->|"Logo 5x"| ADMIN`** dan belum menampilkan rute `/maintenance`. Ini bertentangan langsung dengan `DPPL.md` §3.2 (`CMP-WEB-06`), §3.7, `FR-ADM-01`, dan commit `c8a3011` yang telah mencabut pemicu `5×` klik logo.
   - **DFD Level 0 & Level 1 (§5.3, baris 2835 & 2846):** Masih menyebut **`13 Tabel, RLS`** (`CRUD 13 Tabel`) dan pada DFD Level 1 (`D1..D9`) belum memodelkan tabel ke-14 `pengaturan_sistem` maupun proses mode pemeliharaan `/maintenance`.
   - **Class Diagram (§5.2):** Masih menyebut `13 entitas` / `13 tabel` secara konsisten di §1, §2, §5, §6, dan §9 (meski §8 menyebut `14 tabel public`), dan sequence diagram login §8.1 masih menyebut pengalihan ke `/ruang-paham` alih-alih `/ruang-paham?new=1` atau `/admin` (`establishAdminSessionFromLogin`).
2. **Selisih Hitungan Trigger & Fungsi SQL di `DPPL.md` §3.3:**
   - Riwayat revisi `2.1.0` mencatat `"12 trigger, 12 RPC"`, sedangkan replay migrasi SQL menghasilkan **`13` *trigger* aktif** (`12` pada tabel `public.*` + `saat_akun_dibuat` pada `auth.users`).
   - Subjudul §3.3 butir 3 menulis **`10 Fungsi Utama / RPC`**, padahal daftar peluru di bawahnya merinci `12` fungsi (`cari_potongan`, `hitung_streak_belajar`, `sesi_aktif`, `tugas_milik_pengguna`, `akses_admin`, `ringkasan_admin`, `pengguna_admin`, `umpan_balik_admin`, `ubah_status_admin`, `monitoring_admin`, `status_maintenance`, `ubah_maintenance_admin`), dan total pernyataan `CREATE FUNCTION` unik di migrasi berjumlah `21` (termasuk `9` fungsi *trigger*).
3. **Desinkronisasi dengan 9 Berkas Turunan `docs/design/*.md`:** Berkas terpisah `docs/design/*.md` masih bertanggal `2026-12-27` (`v2.1.0`), sehingga `database-design.md` dan `api-contract.md` belum memuat klarifikasi `v2.3.0` (18 *policy* `public` + 4 Storage, rincian `FR-TASK-13` fallback `UNVERIFIED`, pemisahan baseline `c8a3011` vs `37d39cf` vs `f164186`), dan `api-contract.md` tidak memiliki baris header `**Status:**` sesuai `GOV-VER-001`.
4. **Cakupan Rancangan untuk Persyaratan Baru:** Semua `87 FR` memiliki rujukan komponen/proses/DB; namun `ADR-13` (`/tasks/confirm`), `ADR-14` (hardening gateway/rate limit), dan `ADR-15` (`audit_admin`, server-side `riwayat_aktivitas`) masih berstatus `Proposed`, sehingga rincian rancangan konfirmasi batch dan jejak audit admin (`BR-22`, `BR-23`) belum diputuskan.

---

## 9. DUPL Completeness and Quality Assessment

### 9.1 Klasifikasi Jujur Status Pengujian
Pemeriksaan langsung terhadap [`docs/testing/DUPL.md`](../testing/DUPL.md) (`v2.4.0`), berkas uji repositori, dan [`docs/testing/DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) menunjukkan upaya pemisahan status yang kuat pada bagian naratif utama:

| Kategori Status | Kondisi Aktual di `DUPL.md` dan Repositori | Bukti yang Tersedia |
|---|---|---|
| **Historical `PASS`** | `209/209` (`46` Python + `14` Node + `149` Vitest pada `37` berkas) bertanggal `2026-12-27`; `QA-S3-01` (RLS 6 tabel); `QA-S3-02/03` (prompt injection & threshold RAG `v1.0.0`); `QA-S3-04` (benchmark RAG `TL-01`); `QA-S3-06` (`360px` 5 rute awal). | Catatan di `sprint-3-rencana-uat-keamanan.md` dan `45` berkas uji nyata terverifikasi statis di `api/tests/`, `web/tests/`, dan `web/**/__tests__/`. **Tidak dijalankan ulang dalam audit ini.** |
| **Source Claim (Unreproduced)** | Klaim `214/214` (`51/51` Python + `14` Node + `149` Vitest) dari dokumen Word sumber tertanggal `2026-12-28` pada `f164186`. | Berkas `api/tests/test_get_owned_document_paths.py` **tidak ada** di repositori (`api/tests/` hanya berisi `7` berkas dengan `46` `def test_*`). Ditandai eksplisit di `DUPL.md` sebagai klaim sumber tidak terverifikasi independen. |
| **`NOT RUN`** | Uji isolasi 2 akun untuk 14 tabel (`TC-LIVE-01`), Google OAuth (`TC-LIVE-07`), benchmark 100 tugas browser & korpus 5 PDF (`TC-LIVE-08`), port LAN & `pg_cron` 10 menit (`TC-LIVE-09`), Akademik & Kalender live/UAT (`TC-LIVE-10`), subtes hosting `/login -> /admin` & `/maintenance` (`TC-LIVE-05`), stopwatch & UAT P2 (`TC-LIVE-06`). | Ditandai eksplisit `NOT RUN` di `DUPL.md` §3–4. |
| **`UNVERIFIED`** | Rute P1/P2 `360px`/a11y (`TC-LIVE-04`), hasil penyimpanan *live* fallback `FR-TASK-13` (`DUPL-TEMP-01`), serta *bug* historis `DEF-01..15` pada `main` terkini. | Ditandai `UNVERIFIED` di `DUPL.md` §3–4. |
| **`BLOCKED` / `Not Implemented`** | `npm audit` / `pip-audit` (`NFR-SEC-15`, luring & tidak ada di CI), `axe-core` (`NFR-UX-06`, belum terpasang di `web/package.json`). | Ditandai `BLOCKED` / `Not Implemented`. |
| **`PASS` berdasarkan Eksekusi Audit Ini** | **Tidak ada (`0`).** | Audit ini bersifat *read-only* dan dilarang menjalankan ulang *test suite*. |

### 9.2 Kelemahan pada `DUPL.md`, `DUPL_PahaMIn_v2.0.0.docx`, `test-plan.md`, dan `test-case.md`
1. **Perbedaan Struktural dan Konten Besar antara `DUPL.md` dan `DUPL_PahaMIn_v2.0.0.docx`:**
   - Meskipun keduanya membawa ID `TST-DUPL-001` / `DUPL-001` dan versi `2.4.0`, isinya tidak ekuivalen: `DUPL.md` memuat matriks kepatuhan GL03, ringkasan `209/209`, tabel `TC-API-*`/`TC-NODE-*`/`TC-WEB-*`, `TC-LIVE-01..10`, daftar terbuka/defect, dan **RTM Snapshot 141 baris (§5)**. Sebaliknya, `DUPL_PahaMIn_v2.0.0.docx` memakai template GL03 dengan 30 tabel (`Jadwal`, `Basis Path`, `Class Test`, `DUPL-01..11` Normal/Salah, `System Test`, `UAT`, `Butir Belum Diuji`) dan 18 gambar tanpa tabel `TC-*` dan tanpa RTM §5.
2. **Masalah Khusus pada `DUPL_PahaMIn_v2.0.0.docx` (Ekstraksi XML):**
   - **Kredibilitas Sampul & Metadata:** `Table[1]` baris 0 menggabungkan `"Prodi InformatikaUniversitas Telkom"` tanpa spasi/pemisah baris; `docProps/core.xml` menulis `creator` dan `lastModifiedBy` sebagai `"Un-named"`; `Table[1]` riwayat revisi hanya mencantumkan `2.4.0` tanpa pemetaan rinci `37d39cf` vs `c8a3011` vs `f164186`.
   - **Penomoran Tabel Tidak Sinkron:** Terdapat `30` tabel di XML (`Table[1]`–`Table[30]`), tetapi `Daftar Tabel` hanya mendaftarkan `Tabel 1`–`Tabel 28`. `Table[1]` adalah blok header sampul dan `Table[2]` (`Peran | Tanggung Jawab` pada §1.5.2) tidak diberi *caption*, sehingga penomoran caption baru dimulai di `Table[3]` (`Tabel 1. Jadwal Pengujian`).
   - **Daftar Statis Tanpa *Word Fields*:** `document.xml` memiliki `0` `w:fldSimple`/`w:fldChar` dan `0` *explicit page breaks* (`w:br w:type="page"`). `Daftar Isi`, `Daftar Gambar`, dan `Daftar Tabel` merupakan teks statis dengan angka halaman `4..19` yang tidak dapat memutakhirkan diri secara otomatis dan **tidak dapat diverifikasi kecocokan halamannya secara visual** tanpa renderer.
   - **Bukti Test Fiktif Masih Diterima di §2.1.1 & `Table[5]` (`Tabel 3`):** Seksi `2.1.1.f` (`P[127..135]`) mencetak hasil terminal `Ran 5 tests in 0.003s OK` dari `api/tests/test_get_owned_document_paths.py` (berkas yang tidak ada di repositori) tanpa penandaan *unreproduced* di subbab 2.1.1, dan `Table[5]` baris 1 (`get_owned_document`) mencentang **`[X] diterima [ ] ditolak`** dengan pengamatan `"Sesuai (5/5)"`.
   - **Baris `214/214` Masih Ada di Tabel System Test (`Table[28]` / `Tabel 26`):** Sekalipun `DUPL-R02` menyatakan tindakan `"Hapus 214/214 dari hasil System Test"`, `Tabel 26. System Test` masih menyertakan baris ke-5 (`Regresi otomatis`) yang menyebut `214/214`.
3. **Masalah Kebersihan dan Pengelolaan pada `DUPL.md`:**
   - Baris 12 mencantumkan path mesin lokal `` `C:\Users\Lenov\Downloads\#13 Template DUPL.doc` `` (melanggar `GOV-CHK-001` tentang larangan path lokal mesin).
   - §6 (baris 335–411) masih mempertahankan dua subbagian revisi `v2.3.0` terdahulu yang berbunyi `"Versi dokumen tetap 2.3.0"` dan `"Cover DOCX diseragamkan menjadi 2.3.0"`, bertentangan dengan versi `2.4.0` pada header dan tabel revisi di atasnya.
4. **Ketidaksinkronan `test-plan.md` dan `test-case.md`:** Kedua berkas turunan di `docs/testing/` masih berada pada `v2.1.0` (`2026-12-27`): `test-plan.md` masih berstatus `Approved` dengan referensi `37d39cf` dan belum mencakup `TC-LIVE-10`; `test-case.md` masih menandai `TC-LIVE-01` sebagai `Live Verified (v1.0.0 6 tabel)` tanpa status `NOT RUN` untuk 14 tabel dan belum memuat `TC-LIVE-10`.

---

## 10. RTM Completeness and Quality Assessment

[`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.2.0`) memuat tepat **`87` baris FR** (`FR-AUTH-01`..`FR-ADM-04`) dan **`54` baris NFR** (`NFR-PERF-01`..`NFR-PRV-06`), bebas ID ganda maupun ID hilang, dengan hampir seluruh path kode (`web/`, `api/`, `backend/`) dan berkas uji riil terkonfirmasi ada pada repositori. Namun, audit menemukan empat kelemahan material pada RTM:

1. **Kesalahan Aritmetika dan Inkonsistensi pada Tabel Ringkasan §1 (`traceability-matrix.md` & `DUPL.md` §5.1.1):**

| Kategori | Klaim Ringkasan §1 (FR) | Hitung Baris Aktual (FR) | Selisih FR | Klaim Ringkasan §1 (NFR) | Hitung Baris Aktual (NFR) | Selisih NFR |
|---|---:|---:|---:|---:|---:|---:|
| `Live Verified` (+ `*Live*`) | `46` | `44` (`40` `Live Verified` + `4` `+ Live`) | **`-2`** | `11` | `11` | `0` |
| `Unit Tested` | `37` | `37` | `0` | `22` | **`23`** | **`+1`** |
| `Partial / Needs Alignment` | `3` | **`5`** (`FR-AUTH-02`, `FR-TASK-13`, `FR-SET-04`, `FR-ADM-02`, `FR-ADM-04`) | **`+2`** | `5` | `5` (daftar ID keliru: `NFR-REL-03` bukan `NFR-UX-01`) | `0` *(tukar ID)* |
| `Configured` | `1` | `1` | `0` | `0` | `0` | `0` |
| `Inspected` | `0` | `0` | `0` | `7` | `7` | `0` |
| `Pending Live Verification` | `0` | `0` | `0` | `7` | **`6`** (`NFR-REL-03` di baris berstatus `Partial`) | **`-1`** |
| `Blocked / Not Implemented` | `0` | `0` | `0` | `2` | `2` | `0` |
| **Total** | **`87`** | **`87`** | — | **`54`** | **`54`** | — |

   Penjelasan akar masalah: Ringkasan FR mengklaim `46 = 41 + FR-PRIV-02 + FR-ADM-01..04`, sehingga **menghitung ganda `FR-ADM-02` dan `FR-ADM-04`** yang pada barisnya sendiri berstatus `Partial / Needs Alignment` (`44` Live + `5` Partial + `37` Unit + `1` Configured = `87`). Pada NFR, ringkasan menyebut `NFR-UX-01` sebagai `Partial` dan `NFR-REL-03` sebagai `Pending Live Verification`, sedangkan baris aktual menulis `NFR-UX-01` sebagai `Unit Tested (Parsial...)` dan `NFR-REL-03` sebagai `Partial / Needs Alignment`.

2. **Keterputusan Pemetaan `TC-LIVE-*` antara RTM dan `DUPL.md` §3:** `7` kasus uji live resmi di `DUPL.md` §3 (`TC-LIVE-02`, `TC-LIVE-03`, `TC-LIVE-04`, `TC-LIVE-07`, `TC-LIVE-08`, `TC-LIVE-09`, `TC-LIVE-10`) tidak muncul di kolom *Kasus Uji* RTM. Dampaknya:
   - `FR-ACAD-03` di RTM menunjuk `TC-LIVE-06`, padahal `DUPL.md` §3 secara eksplisit menyatakan `TC-LIVE-06` *"Bukan bukti live akademik/kalender"* dan menempatkan akademik/kalender pada **`TC-LIVE-10` (`NOT RUN`)**.
   - `FR-AUTH-02` (OAuth Google), `NFR-PERF-01,03,04` (`TC-LIVE-03`), `NFR-PERF-05..07` & `NFR-REL-06` (`TC-LIVE-08`), `NFR-SEC-15` & `NFR-NET-01..03` & `NFR-UX-02,06` & `NFR-REL-03` (`TC-LIVE-09`), dan `NFR-UX-01..05` (`TC-LIVE-04`) tidak tertaut ke ID `TC-LIVE-*` terkait di RTM.
3. **Label Test Tidak Terdefinisi Satu-ke-Satu:** RTM mencantumkan `TC-NODE-02`, `03`, `06..14`, `TC-API-*`, `DUPL-01_01`, `DUPL-21`, `DUPL-UX-06`, `QA-S1-03`, `QA-S2-API`, yang tidak memiliki definisi kasus atomik individual di `DUPL.md` §2 maupun `test-case.md` (mis. `TC-NODE-01..11` digabung menjadi 1 baris di `DUPL.md` & `test-case.md`, sedangkan `DUPL-01_01`, `DUPL-21`, dan `DUPL-UX-06` tidak pernah didefinisikan sebagai ID kasus di `DUPL.md`).
4. **Sintaks Path Kurang Presisi di `FR-ADM-01`:** Kolom implementasi menulis `web/app/admin/{actions,page}.ts*` yang memakai *wildcard* `*` (mencampur `.ts` dan `.tsx`) alih-alih path eksplisit `web/app/admin/actions.ts` dan `web/app/admin/page.tsx`.

---

## 11. Cross-Document Consistency Matrix

| Aspek Lintas Dokumen | SKPL (`SKPL.md` `2.3.0`) | DPPL (`DPPL.md` `2.3.0`) | DUPL (`DUPL.md` `2.4.0` & DOCX) | RTM (`traceability-matrix.md` `2.2.0`) | Manual & Governance (`MANUAL-PENGGUNA.md`, `RELEASE_BASELINE.md`) | Penilaian Konsistensi |
|---|---|---|---|---|---|---|
| **ID FR & NFR** | `87 FR` + `54 NFR` unik | Rujukan per desain/komponen | Matriks §5: `87 FR` + `54 NFR` identik (DOCX: tidak memuat RTM) | `87 FR` + `54 NFR` identik baris per baris dengan `DUPL.md` §5 | Rujuk ringkas ke SKPL/RTM | **Konsisten** di SKPL–RTM–`DUPL.md` §5; **Tidak hadir** di DOCX |
| **Versi Dokumen & Status** | `2.3.0` (`Draft`); turunan `v2.1.0` (`Draft`) | `2.3.0` (`Draft`); turunan `v2.1.0` (`Draft`, `api-contract` tanpa Status) | `DUPL.md` `2.4.0` (`Draft`), §6 masih sisa `2.3.0`; DOCX `2.4.0`; `test-plan` `2.1.0` (`Approved`) | `2.2.0` (`Draft` sinkronisasi; historis `v2.0.0`) | `MANUAL-PENGGUNA.md` **tanpa versi dokumen/status**; `RELEASE_BASELINE` `1.1.0` (`Approved`); `TRACEABILITY` `1.1.0` (`Draft`) | **Tidak Konsisten** antar induk–turunan & Manual |
| **Application Version & Git Baseline** | `v2.0.0`, tag `c8a3011...`, `main` `f164186...` (`system-scope`/`FR`/`BR` masih `37d39cf`) | `v2.0.0`, `c8a3011...`, `f164186...` | `DUPL.md`: `c8a3011...` + `f164186...` + `37d39cf...` terpisah; DOCX: tidak pisahkan `37d39cf` vs `c8a3011` | Pisahkan `37d39cf`, `c8a3011`, `f164186` | `MANUAL-PENGGUNA.md` & `test-plan.md` masih sebut `37d39cf`; `RELEASE_BASELINE` memisahkan semua SHA | **Konsisten** di induk & governance; **Tertinggal** di turunan & Manual |
| **Tabel DB & Kebijakan RLS (`DOC-C01`)** | `14` tabel `public`, `14` RLS, `18` policy `public`, `4` Storage, 2-akun `NOT RUN` (`non-functional-requirements.md` masih versi lama) | §3.3: `14` tabel, `18` policy `public`, `4` Storage; **§5.3 DFD masih `13 Tabel`** | `14` tabel, `18` policy `public`, `4` Storage; 6 tabel PASS historis; 14 tabel `NOT RUN` | `14` tabel, `18` policy `public`, `4` Storage; 14 tabel `NOT RUN` | `MANUAL-PENGGUNA.md` sebut `14` tabel & `11` migrasi; `USER_MANUAL.md` sama | **Konsisten** di bagian baru; **Kontradiksi** di `DPPL.md` §5.3 & `non-functional-requirements.md` |
| **`FR-TASK-13` & `/tasks/confirm` (`DOC-C03`)** | `Implemented` (kode ada; fallback live `UNVERIFIED`; API 404); `functional-requirements.md` masih teks lama | §3.4: `Planned / Client-Fallback-Only`, API 404, fallback `UNVERIFIED`, ADR-13 `Proposed` | `DUPL-TEMP-01`: API 404, fallback di kode, live `UNVERIFIED`, ADR-13 `Proposed` | `Partial / Needs Alignment`, API 404, fallback live `UNVERIFIED`, ADR-13 `Proposed` | Tidak dibahas detail teknis | **Konsisten** di induk & ADR-13; **Tertinggal** di `functional-requirements.md` |
| **Pemicu Admin `Logo 5×` vs `/login`** | `FR-ADM-01` & `UC-15`: pemicu `5×` dicabut, unified `/login -> /admin` | §3.2/§3.7: dicabut; **§5.3 Peta Navigasi masih gambar `Logo 5x`** | `TC-WEB-ADM` / `TC-LIVE-05` merujuk penyatuan `/login` | `FR-ADM-01` sebut pencabutan pemicu `5×` & unified `/login` | §3 sebut akun admin di `/login` diarahkan ke `/admin` | **Kontradiksi Internal** di `DPPL.md` §5.3 |
| **Kolom `umpan_balik.catatan_admin`** | §8 (`BR-22` & #15) sebut `ubah_status_admin` ubah `catatan_admin` & `diperbarui_pada` | §3.3 (2.8) tegas nyatakan **`catatan_admin` tidak ada di `202612250001_admin.sql`** | — | — | — | **Kontradiksi** `SKPL.md` §8 vs `DPPL.md` §3.3 & SQL aktual |
| **Status Verifikasi P2 & Hapus Akun** | §5 sebut DB Live / Live Verified (`2026-12-27`); **§9 masih sebut `Pending Live Verification`** | §3.3 sebut `14` tabel & P2 DB `Live Verified` (`2026-12-27`) | Bedakan DB/admin dasar/hapus 0-sisa live (`2026-12-27`) vs UAT UI/stopwatch `NOT RUN` | Ringkasan §1 hitung `46` FR Live vs `44` di baris; `5` Partial vs `3` di ringkasan | Sebut fitur P1/P2 & hapus mandiri tanpa subbab referensi detail §4 | **Kontradiksi** `SKPL.md` §5 vs §9 dan RTM §1 vs §2–3 |
| **Rujukan SSOT RTM (`DOC-C06`)** | Rujuk `traceability-matrix.md` | Rujuk `traceability-matrix.md` | §5 ditetapkan eksplisit sebagai *snapshot* `traceability-matrix.md` | Menetapkan diri sebagai SSOT; `qa/RTM_PahaMIn.md` `Superseded` | **`MANUAL-PENGGUNA.md` menautkan RTM ke `../testing/DUPL.md` (3x)** | **Tautan Salah** di `MANUAL-PENGGUNA.md` |

---

## 12. DOC-C01–DOC-C06 Re-Verification

| ID Temuan | Klaim di `DOC-REV-001` | Hasil Re-Verifikasi Independen | Bukti Spesifik Verifikasi | Status Re-Audit |
|---|---|---|---|---|
| **`DOC-C01`** *(RLS 14 tabel & policy)* | `Resolved` (dokumentasi cakupan) | Replay kronologis 11 migrasi SQL benar menghasilkan `14` tabel `public`, `14` pernyataan aktivasi RLS, `18` *policy* `public`, dan `4` *policy* `storage.objects`. `SKPL.md`, `DPPL.md` §3.3, `DUPL.md`, `DUPL` DOCX (`Tabel 15` & `Tabel 27`), dan `RTM` menyelaraskan hal ini dan mempertahankan uji 2-akun 14 tabel sebagai `NOT RUN`. Namun `DPPL.md` §5.3 DFD (`13 Tabel`), `non-functional-requirements.md`, `database-design.md`, dan `test-case.md` belum ikut diperbarui; hitung *trigger* (`12` vs `13`) dan jumlah *fungsi* (`10` vs `12`/`21`) di `DPPL.md` §3.3 masih meleset tipis. | `backend/supabase/migrations/202611180001..202612270001`; `SKPL.md:391`; `DPPL.md:1428-1440, 2835`; `traceability-matrix.md:151`; `DUPL.md:94,168`. | **`Partially Verified / Partially Resolved`** *(Selesai di teks inti master; masih tertinggal di turunan & `DPPL.md` §5.3)* |
| **`DOC-C02`** *(Git baseline)* | `Resolved` | `git rev-parse` memverifikasi `HEAD` (`f164186...`), tag lokal `v2.0.0` (`c8a3011...`), commit `37d39cf...`, dan `36f7198...`. Dokumen master (`SKPL.md`, `DPPL.md`, `DUPL.md`, `RTM`) dan `RELEASE_BASELINE.md` sudah memisahkan konteks serta memakai SHA penuh, tanpa melakukan *fetch* remote. Namun `MANUAL-PENGGUNA.md`, `USER_MANUAL.md`, `test-plan.md`, dan berkas turunan `docs/requirements/*.md` masih memakai `37d39cf` secara pendek/tunggal, dan DOCX tidak menjelaskan perbedaan `37d39cf` vs `c8a3011`. | `git rev-parse HEAD`, `git cat-file -p v2.0.0`, `RELEASE_BASELINE.md:13-29`, `MANUAL-PENGGUNA.md:4`, `test-plan.md:5`. | **`Verified on Master Docs; Partially Resolved Across Supporting Docs`** |
| **`DOC-C03`** *(`FR-TASK-13` & `/tasks/confirm`)* | `Partially Resolved` | Verifikasi source code mengonfirmasi: `api/routers/tasks.py` tidak memiliki `/tasks/confirm` (hanya `/tasks/parse` & `/tasks/recommend`); `web/app/api/tasks/confirm/route.ts` -> `forwardTaskRequest()` mengembalikan `404`; `confirm-tasks.ts` mengembalikan `fallback_local` untuk `404/501/503`; `task-draft-store.ts` memanggil `useMatrixStore.addTask()`; `composer-task-mode.test.ts` memiliki skenario unit 404 fallback; `ADR-13` tetap `Proposed`. Penulisan di dokumen master jujur memisahkan cabang kode dari bukti *live* `UNVERIFIED`. Namun `functional-requirements.md` belum diperbarui, dan hasil *live* fallback + keputusan `ADR-13` tetap terbuka. | `api/routers/tasks.py:98-112`; `web/app/api/tasks/confirm/route.ts`; `web/lib/tasks/confirm-tasks.ts:132-138`; `web/lib/stores/task-draft-store.ts:390-445`; `composer-task-mode.test.ts:336-371`; `ADR-13`. | **`Partially Resolved`** *(Dokumentasi induk akurat; `ADR-13` & verifikasi live fallback tetap terbuka)* |
| **`DOC-C04`** *(Test traceability)* | `Partially Resolved` | Penghitungan statis mengonfirmasi `7` berkas Python (`46` `def test_*`), `1` berkas Node (`14` `test()`), `37` berkas Vitest (`149` `it/test()`) = `45` berkas / `209` test, dan ketiadaan `test_get_owned_document_paths.py` (`214/214` tak dapat direproduksi). Namun ditemukan masalah RTM baru/tersisa: hitungan ringkasan §1 RTM salah (`46/37/3/1` vs aktual `44/37/5/1` FR; `22/7` vs aktual `23/6` NFR), `TC-LIVE-02,03,04,07,08,09,10` absen dari RTM (`FR-ACAD-03` masih merujuk `TC-LIVE-06` bukan `TC-LIVE-10`), serta `TC-NODE-02..14` dan `DUPL-*` masih agregat/tidak terdefinisi atomik. | Statis `api/tests/`, `web/tests/`, `web/**/__tests__/`; `traceability-matrix.md:27-194`; `DUPL.md:72-120`. | **`Partially Resolved`** *(Keterbatasan grup & angka terungkap, tetapi ringkasan & pemetaan `TC-LIVE` RTM masih cacat)* |
| **`DOC-C05`** *(DUPL DOCX)* | `Partially Resolved` | Renderer *headless* tidak tersedia (`soffice`/`libreoffice`/`pdftoppm`/`pandoc` tidak ditemukan; `WINWORD.EXE` adalah GUI desktop), sehingga QA visual 19 halaman tetap `Not Verified`. Ekstraksi XML menemukan ketidaksesuaian yang belum dilaporkan: struktur DOCX berbeda dari `DUPL.md` (tidak memuat RTM & tabel `TC-*`), cover `"Prodi InformatikaUniversitas Telkom"`, author `"Un-named"`, `30` tabel diberi caption `Tabel 1..28`, `0` *Word fields*, §2.1.1 & `Tabel 3` masih mencentang `[X] diterima` atas file hilang `test_get_owned_document_paths.py`, dan `Tabel 26` masih menyisakan baris `214/214`. | Ekstraksi ZIP/XML `DUPL_PahaMIn_v2.0.0.docx`; `Get-Command` tools; `DUPL.md`. | **`Partially Resolved` (with Material Gaps)** *(Visual QA `Not Verified`; isi/struktur DOCX masih memiliki cacat)* |
| **`DOC-C06`** *(RTM SSOT)* | `Resolved` | `traceability-matrix.md` (`v2.2.0`) menjadi SSOT tunggal, `qa/RTM_PahaMIn.md` tetap `Superseded`, dan `141/141` baris FR/NFR di snapshot `DUPL.md` §5 identik dengan RTM aktif (`0` selisih). Namun `MANUAL-PENGGUNA.md` masih menautkan RTM ke `../testing/DUPL.md` (3 kali) dan `test-case.md` belum disinkronkan. | `traceability-matrix.md`; `DUPL.md` §5; `TRACEABILITY_MAINTENANCE_GUIDELINES.md`; `MANUAL-PENGGUNA.md:6,12,275`. | **`Verified on Master Docs; Partially Resolved in Supporting Docs`** |

---

## 13. Requirement Traceability Assessment

Sesuai ruang lingkup audit bagian D, metrik keterlacakan dipisahkan secara tegas ke **5 dimensi berbeda** agar keberadaan ID di tabel tidak disalahartikan sebagai kelulusan pengujian:

| Dimensi Keterlacakan | Hasil Terukur | Denominator & Rumus | Status Bukti & Keterbatasan |
|---|---|---|---|
| **1. Requirement ID Coverage** | `141 / 141` (`100%`) | `(87 FR + 54 NFR unik pada RTM aktif) ÷ 141` | **`Verified`:** Seluruh `87 FR` dan `54 NFR` dari `SKPL.md` tercantum di `traceability-matrix.md` dan `DUPL.md` §5 tanpa ID hilang atau ganda. Hanya mengukur keberadaan ID pada tabel. |
| **2. Design Traceability Coverage** | `141 / 141` memiliki rujukan bagian `DPPL` secara tekstual; validitas per kriteria **tidak dapat dihitung (`Cannot Verify` 100%)** | `Requirement dengan rancangan substantif terverifikasi per acceptance criterion ÷ 141` | **`Partially Verified`:** Setiap baris di RTM merujuk subdokumen DPPL dan berkas implementasi nyata (`web/`, `api/`, `backend/`), tetapi sejumlah item masih berstatus `Proposed` (`ADR-13` untuk `FR-TASK-13`, `ADR-15` untuk `FR-PRIV-01` & `FR-ADM-03/04`) dan berkas turunan `docs/design/` tertinggal di `v2.1.0`. |
| **3. Test Case Mapping Coverage** | **Tidak dapat dihitung secara atomik (`Cannot Verify`)** | `Requirement dengan pemetaan test case atomik relevan & konsisten ÷ 141` | **Keterbatasan:** RTM merujuk `30` label `TC-*` (ditambah `DUPL-*`, `QA-*`, `Pengujian 4`, `Lampiran A`), sedangkan `DUPL.md` §2–3 memakai `25` label `TC-*` (banyak bersifat grup agregat seperti `TC-WEB-MAT`, `TC-API-06`). Selain itu, `7` kasus uji live (`TC-LIVE-02,03,04,07,08,09,10`) di `DUPL.md` tidak ditautkan di RTM, dan `FR-ACAD-03` salah dipetakan ke `TC-LIVE-06`. |
| **4. Acceptance Criteria Coverage** | **Tidak dapat dihitung (`Cannot Verify`)** | `Acceptance criteria yang teruji langsung ÷ total acceptance criteria pada SKPL` | **Keterbatasan:** Baik `SKPL.md` maupun `DUPL.md` belum memecah pemetaan per butir *acceptance criteria* secara individual. Satu grup `TC-WEB-*` atau `TC-NODE-*` tidak membuktikan seluruh syarat *acceptance criteria* dalam satu baris FR/NFR telah diuji (mis. stopwatch browser `FR-TASK-14`, fallback live `FR-TASK-13`). |
| **5. Evidence-Backed Verification Coverage (Audit Saat Ini)** | **0% dieksekusi baru**; berdasar klaim/catatan historis & statis baris RTM: `44` FR (`40` `Live Verified` + `4` `+ Live`), `37` FR *Unit/DB*, `5` FR `Partial`, `1` FR `Configured`; `11` NFR `Live Verified`, `23` NFR `Unit Tested`, `5` NFR `Partial`, `7` NFR `Inspected`, `6` NFR `Pending Live`, `2` NFR `Blocked/Not Impl` | `Requirement per status bukti sah ÷ 141` | **`Partially Verified`:** Angka di kolom ini merefleksikan hitung manual baris aktual RTM (bukan ringkasan §1 yang salah hitung `46`/`3` FR dan `22`/`7` NFR). Seluruh `Live Verified` dan `Unit Tested` bersumber dari laporan historis (`v1.0.0–v1.3.0`, `2026-12-27`), bukan eksekusi ulang dalam audit ini. |

**Pemeriksaan *Orphan Test Case*:** Pada tingkat berkas nyata, seluruh `45` berkas uji (`7` Python, `1` Node `.mjs`, `37` Vitest) terkelompok ke dalam `TC-API-01..07`, `TC-NODE-01..14`, dan `TC-WEB-*` yang merujuk grup `FR`/`NFR`. Namun karena `DUPL.md` tidak mendata kasus atomik untuk `TC-NODE-02..14` dan beberapa entri di `DUPL` DOCX (`test_get_owned_document_paths.py`) merujuk berkas yang tidak ada di repositori, ketiadaan *orphan test case* di tingkat skenario atomik tidak dapat dipastikan sepenuhnya.

---

## 14. Evidence Gap Assessment

| Area Pengujian / Klaim | Klasifikasi Status Sebenarnya | Bukti yang Ada | Kesenjangan Bukti (*Evidence Gap*) |
|---|---|---|---|
| **Isolasi RLS 14 Tabel & Storage 2 Akun (`NFR-SEC-01`, `TC-LIVE-01`)** | `Historical PASS` (6 tabel); **`NOT RUN`** (14 tabel `v2.0.0`) | Replay 11 migrasi SQL (`14` tabel, `14` aktivasi RLS, `18` *policy* `public`, `4` Storage); `QA-S3-01` (6 tabel `v1.0.0`); `verifikasi_crud_dan_rls.sql` (6 tabel). | `verifikasi_crud_dan_rls.sql` belum diperluas ke 14 tabel; belum ada bukti transaksi lintas 2 akun pada seluruh 14 tabel dan Storage `pdf_update` pada baseline `v2.0.0`. |
| **Konfirmasi Tugas Natural `FR-TASK-13` (`/tasks/confirm`)** | **`UNVERIFIED`** (fallback *live*); API leg **`404`**; Unit test scenario *exists* (tidak dijalankan ulang) | Kode fallback `confirm-tasks.ts` & `task-draft-store.ts`; skenario unit di `composer-task-mode.test.ts`; `api/routers/tasks.py` tanpa `/tasks/confirm`; `ADR-13` `Proposed`. | Belum ada bukti eksekusi *live* fallback `addTask()` untuk menyimpan draf, HITL, dan idempotensi dari UI hingga Supabase, serta belum ada keputusan `ADR-13`. |
| **Eksekusi Unit Test `209/209` vs Klaim `214/214`** | `Historical PASS` (`209/209`, `2026-12-27`); **`Source Claim` tak terverifikasi (`214/214`)** | Pemeriksaan statis menemukan tepat `45` berkas / `209` fungsi uji (`46` Python + `14` Node + `149` Vitest). | Tidak dijalankan ulang dalam audit ini; berkas `api/tests/test_get_owned_document_paths.py` untuk `5` uji basis path tambahan (`214/214`) **tidak ada** di repositori. |
| **Akademik, Kalender, Produktivitas P1/P2 (`TC-LIVE-10`)** | `Unit Tested` (historis/mock); **`NOT RUN`** (*live* / UAT browser) | `academic-store.test.ts`, `p2-views.test.tsx`, `p2-calendar-export-i18n.test.ts`, tabel SQL `202612260002/03`. | Tidak ada log, skenario UAT browser, ataupun tangkapan layar eksekusi *live* untuk `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, dan versi PDF. |
| **Admin Hosting & Mode Pemeliharaan (`TC-LIVE-05`)** | `PARTIAL` (panel dasar `2026-12-27`; subtes hosting **`NOT RUN`**) | Gambar `v2_admin_*.png` (`2026-12-27`), migrasi `202612270001`. | Belum ada bukti UAT *live* untuk `/login -> /admin` dengan `PAHAMIN_ADMIN_EMAIL` di *hosting* maupun pengalihan `/maintenance`. |
| **Hapus Akun Mandiri `<= 10s` (`TC-LIVE-06`, `NFR-PRV-05`)** | `PARTIAL` (`0`-sisa dilaporkan `2026-12-27`; stopwatch **`NOT RUN`**) | Edge Function `hapus-akun-mandiri/index.ts`, catatan laporan `2026-12-27`. | Tidak ada catatan waktu eksekusi (`<= 10s`) ataupun log kueri mentah verifikasi *bucket*/DB pasca-eksekusi. |
| **Google OAuth PKCE (`TC-LIVE-07`, `FR-AUTH-02`)** | **`NOT RUN`** (Discord & GitHub `Historical PASS`) | Implementasi `/auth/callback/route.ts` & `social-auth-buttons.tsx`. | Eksekusi Google OAuth belum pernah dilakukan (terkendala verifikasi eksternal). |
| **Audit Dependensi & Keamanan Jaringan (`TC-LIVE-09`, `NFR-SEC-15`, `NFR-NET-01..03`)** | **`BLOCKED`** (`npm/pip-audit`); **`NOT RUN`** (`pg_cron` 10m, port LAN) | `.github/workflows/ci.yml` belum punya langkah audit CVE; `pip-audit` belum di `requirements.txt`. | Tidak ada output `npm audit`/`pip-audit`, tidak ada pemindaian port LAN pasca-`v1.2.0`, dan tidak ada uji tunggu 10 menit `pg_cron`. |
| **Benchmark Kinerja & Korpus Ekstraksi (`TC-LIVE-03`, `TC-LIVE-08`)** | `Historical PASS` (`QA-S3-04` `v1.0.0`); **`NOT RUN`** (`100` tugas DOM, korpus 5 PDF, Gemini) | `QA-S3-04` pada `sprint-3-rencana-uat-keamanan.md`. | `QA-S3-04` tidak mencatat jumlah pengulangan PDF/*summary*, batas waktu mulai-akhir, dan rumus P95; benchmark `P2`/Gemini/browser `100` tugas belum ada. |
| **Aksesibilitas & Visual DOCX (`TC-LIVE-04`, `NFR-UX-02,06`, `DOC-C05`)** | `Not Implemented` (`axe-core`); **`NOT RUN`** (`360px` rute P1/P2); **`Not Verified`** (QA Visual DOCX) | `ruang-paham-a11y.test.tsx`; 5 screenshot Sprint 3; XML DOCX. | Paket `axe-core` tidak terpasang; tidak ada bukti uji kontras/360px rute baru; halaman DOCX tidak pernah dirender dan diperiksa visual utuh. |

---

## 15. Documentation Completeness Matrix

Kategori penilaian: `Complete`, `Partially Complete`, `Missing`, `Not Applicable`, `Cannot Verify`.

| Area | SKPL | DPPL | DUPL | RTM | Evidence |
|---|---|---|---|---|---|
| **Identitas, Metadata, dan Versi** | `Partially Complete` *(Induk 2.3.0 lengkap; turunan 2.1.0; status `Draft` vs `Approved` ambigu)* | `Partially Complete` *(Induk 2.3.0 lengkap; turunan 2.1.0; `api-contract.md` tanpa Status)* | `Partially Complete` *(`DUPL.md` 2.4.0 sisa `2.3.0` di §6; DOCX sampul gabung teks & author `Un-named`)* | `Complete` *(`v2.2.0`, baseline terpisah jelas)* | `Complete` *(Git baseline & commit SHAs terverifikasi)* |
| **Struktur Standar & Keterbacaan Independen** | `Complete` *(Cakupan, aktor, FR, NFR, UC, BR, DT, STT, AC lengkap)* | `Complete` *(IEEE 1016, 10 domain + diagram + pemodelan kelas/prosedural)* | `Partially Complete` *(`DUPL.md` & DOCX beda struktur; DOCX punya `30` tabel bernomor `1..28`)* | `Complete` *(Struktur 87 FR + 54 NFR rapi)* | `Partially Complete` *(Tanpa *rendered* PDF/gambar halaman DOCX)* |
| **Konsistensi Internal Dokumen** | `Partially Complete` *(Kontradiksi §5 vs §9 dan kolom fiktif `catatan_admin` di §8)* | `Partially Complete` *(§5.3 masih gambar `Logo 5x` & `13 Tabel` vs §3)* | `Partially Complete` *(§6 sisa `2.3.0`; DOCX §2.1.1 & Tabel 3 terima file hilang)* | `Partially Complete` *(Ringkasan §1 salah hitung `46/3` FR & `22/7` NFR vs baris §2–3)* | `Partially Complete` *(Klaim `214/214` tak cocok dengan `7` file Python)* |
| **Kesesuaian dengan Kode & Migrasi Aktual** | `Complete` *(ID, batasan `BAT-*`, logika bisnis akurat)* | `Complete` *(DDL `14` tabel, `8` endpoint FastAPI, `9` Next API, gap kode tercatat jujur)* | `Partially Complete` *(Daftar `45` file/`209` test akurat; DOCX `test_get_owned_document_paths.py` fiktif)* | `Complete` *(Path kode & berkas uji riil terverifikasi di disk, kecuali sintaks glob `FR-ADM-01`)* | `Complete` *(Sumber kode & SQL diinspeksi langsung)* |
| **Keterlacakan & Pemetaan Uji** | `Complete` *(Relasi FR ↔ BR ↔ UC lengkap)* | `Complete` *(Pemetaan komponen & endpoint ke FR)* | `Partially Complete` *(Kelompok `TC-*` agregat; `TC-NODE-02..14` tidak dirinci)* | `Partially Complete` *(141 ID lengkap, tetapi `TC-LIVE-02..04, 07..10` hilang & `FR-ACAD-03` salah ke `TC-LIVE-06`)* | `Partially Complete` *(Substansi per *acceptance criterion* `Cannot Verify`)* |
| **Kejujuran Status & Pemisahan Bukti** | `Partially Complete` *(§5 jujur, §9 tertinggal)* | `Complete` *(Pisahkan *Actual* vs *Proposed* / *Planned*)* | `Complete` *(Pemisahan jelas `Historical`, `Source Claim`, `NOT RUN`, `UNVERIFIED`, `BLOCKED`)* | `Complete` *(Pemisahan status rinci di kolom akhir per baris)* | `Partially Complete` *(Uji *live* 14 tabel, `FR-TASK-13`, P2 UAT, `audit` tetap terbuka)* |
| **Dokumen Pendukung (Manual & Governance)** | `Partially Complete` *(Turunan `docs/requirements/*.md` tertinggal di `v2.1.0`)* | `Partially Complete` *(Turunan `docs/design/*.md` tertinggal di `v2.1.0`)* | `Partially Complete` *(`test-plan.md` & `test-case.md` tertinggal `v2.1.0`)* | `Complete` *(RTM lama tetap `Superseded`; `TRACEABILITY_MAINTENANCE_GUIDELINES` `1.1.0`)* | `Missing` *(`MANUAL-PENGGUNA.md` tanpa versi/metadata, link RTM ke `DUPL.md`, kurang subbab §4 P1/P2)* |

---

## 16. Findings Register

Berikut adalah daftar seluruh temuan terstruktur dari hasil re-audit independen (mencakup status ulang `DOC-C01`–`DOC-C06` dan temuan baru/tersisa `DOC-R01`–`DOC-R10`):

### `DOC-R01` — Kesalahan Aritmetika dan Daftar ID pada Tabel Ringkasan §1 RTM
- **Document / file:** [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) dan [`docs/testing/DUPL.md`](../testing/DUPL.md)
- **Section / location:** `traceability-matrix.md` §1 (`Ringkasan Cakupan dan Status Verifikasi`, baris 20–30) dan `DUPL.md` §5.1.1 (baris 152–162)
- **Finding description:** Angka agregat di tabel ringkasan §1 tidak cocok dengan penjumlahan status aktual per baris pada §2 (`87 FR`) dan §3 (`54 NFR`).
- **Evidence:** Pemeriksaan programatik seluruh `141` baris RTM: baris FR berstatus `Partial / Needs Alignment` berjumlah **`5`** (`FR-AUTH-02`, `FR-TASK-13`, `FR-SET-04`, `FR-ADM-02`, `FR-ADM-04`), sedangkan baris FR berstatus *Live* (`Live Verified` atau `+ Live`) berjumlah **`44`** (`40` + `4`). Ringkasan tetap menulis `46` Live dan `3` Partial (menghitung ganda `FR-ADM-02` & `FR-ADM-04`). Pada NFR, ringkasan menulis `22` *Unit Tested* dan `7` *Pending Live Verification* serta menyebut `NFR-UX-01` dalam `Partial` dan `NFR-REL-03` dalam `Pending Live Verification`, sedangkan baris aktual mencatat **`23` *Unit Tested*** (`NFR-UX-01` berstatus `Unit Tested (Parsial...)`), **`6` *Pending Live Verification***, dan **`NFR-REL-03` berstatus `Partial / Needs Alignment`**.
- **Expected condition:** Jumlah dan daftar ID pada tabel ringkasan §1 harus 100% cocok secara matematis dengan status pada baris tabel §2 dan §3.
- **Actual condition:** Ringkasan meleset `2` FR (`46` vs `44` dan `3` vs `5`) serta bertukar klasifikasi `NFR-UX-01` dan `NFR-REL-03` (`22` vs `23` dan `7` vs `6`).
- **Impact:** Penguji atau dosen yang membaca ringkasan eksekutif RTM akan menerima angka cakupan *Live Verified* dan *Partial* yang keliru.
- **Severity:** `High`
- **Classification:** `Inconsistency`
- **Recommendation:** Rekonsiliasi tabel ringkasan §1 RTM dan snapshot `DUPL.md` §5.1.1 agar tepat mencerminkan `44` (atau perincian `40` `Live Verified` + `4` `+ Live`), `37` *Unit Tested*, `5` *Partial / Needs Alignment*, `1` *Configured* untuk FR; serta `11`, `23`, `5` (termasuk `NFR-REL-03`), `7`, `6`, `2` untuk NFR — atau pisahkan baris berstatus ganda secara konsisten.
- **Verification status:** `Verified`

### `DOC-R02` — Kehilangan Pemetaan `TC-LIVE-02..04, 07..10` dan Salah Rujuk `FR-ACAD-03` di RTM
- **Document / file:** [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) dan [`docs/testing/DUPL.md`](../testing/DUPL.md)
- **Section / location:** `traceability-matrix.md` §2 (`FR-AUTH-02`, `FR-ACAD-01..04`, `FR-PROD-01..02`, `FR-CHAT-*`) dan §3 (`NFR-PERF-*`, `NFR-SEC-15`, `NFR-NET-01..03`, `NFR-UX-01..06`, `NFR-REL-03,06`) vs `DUPL.md` §3 (`TC-LIVE-01..10`)
- **Finding description:** Revisi sebelumnya menambahkan `TC-LIVE-10` (*Akademik dan Kalender live/UAT*) serta merapikan `TC-LIVE-02..09` di `DUPL.md` §3, tetapi lupa menautkan 7 ID `TC-LIVE-*` tersebut ke `traceability-matrix.md`.
- **Evidence:** Hasil pencocokan himpunan `TC-*`: `TC-LIVE-02`, `TC-LIVE-03`, `TC-LIVE-04`, `TC-LIVE-07`, `TC-LIVE-08`, `TC-LIVE-09`, dan `TC-LIVE-10` ada di `DUPL.md` §3 namun `0` kemunculan di RTM. Pada baris `FR-ACAD-03` di RTM, kolom kasus uji masih merujuk `TC-LIVE-06`, padahal `DUPL.md` §3 baris 98 (`TC-LIVE-06`) menulis catatan: *"Bukan bukti live akademik/kalender"*, dan memisahkannya ke `TC-LIVE-10` (`NOT RUN`).
- **Expected condition:** Setiap kasus uji di `DUPL.md` §3 tertaut tepat ke baris `FR`/`NFR` relevan di RTM, dan `FR-ACAD-01..04`, `FR-PROD-01..02` merujuk ke `TC-LIVE-10` (`NOT RUN`).
- **Actual condition:** RTM masih tertinggal pada label `QA-S3-*` / `DUPL-UX-06` atau menunjuk `TC-LIVE-06` untuk akademik/kalender.
- **Impact:** Keterlacakan dua arah (`RTM ↔ DUPL`) putus untuk seluruh skenario uji live utama selain `TC-LIVE-01, 05, 06`.
- **Severity:** `High`
- **Classification:** `Inconsistency`
- **Recommendation:** Tambahkan rujukan `TC-LIVE-02`, `03`, `04`, `07`, `08`, `09`, `10` ke baris terkait di `traceability-matrix.md`, ganti rujukan `TC-LIVE-06` pada `FR-ACAD-03` menjadi `TC-LIVE-10`, lalu sinkronkan ulang snapshot `DUPL.md` §5.
- **Verification status:** `Verified`

### `DOC-R03` — Kontradiksi Internal di Dalam `SKPL.md` (§5 vs §9 dan Kolom Fiktif `catatan_admin` §8)
- **Document / file:** [`docs/requirements/SKPL.md`](../requirements/SKPL.md)
- **Section / location:** `SKPL.md` §5 (`FR-TASK-19`, `FR-ACAD-03`, `FR-DOC-15`, `FR-PRIV-02`), §8 (`BR-22` baris 635, analisis #15 baris 659, `P4-05` baris 770), §9 (*Kriteria Penerimaan Lengkap*, baris 809–815)
- **Finding description:** Bagian konsolidasi di dalam satu berkas `SKPL.md` saling bertentangan antara status verifikasi mutakhir (§5) dan teks warisan `v2.1.0` (§8–§9), serta menyebut kolom basis data yang tidak ada di migrasi.
- **Evidence:** §5 menyebut `FR-PRIV-02` `Live Verified (2026-12-27)` dan `FR-TASK-19`, `FR-ACAD-03`, `FR-DOC-15` telah terverifikasi pada skema DB live, sementara §9 (baris 809–815) masih menyatakan *"eksekusi migrasi `202612260003_p2_features.sql` ... di Supabase live berstatus `Pending Live Verification`"* dan *"eksekusi live Edge Function `hapus-akun-mandiri` ... tercatat `Pending Live Verification`"*. Selain itu, `SKPL.md` §8 baris 635 dan 659 menyebut `ubah_status_admin` memperbarui kolom `catatan_admin` dan `diperbarui_pada`, yang terbukti tidak ada dalam `202612250001_admin.sql:78-87` dan dibantah oleh `DPPL.md` §3.3 (`2.8`).
- **Expected condition:** Seluruh bab di dalam `SKPL.md` konsisten dengan status realisasi, bukti DB, dan skema migrasi aktual.
- **Actual condition:** §8 dan §9 tertinggal dalam dokumen induk `SKPL.md` `v2.3.0`.
- **Impact:** Pembaca independen/dosen mendapat dua informasi bertentangan di dalam dokumen kebutuhan yang sama.
- **Severity:** `High`
- **Classification:** `Inconsistency`
- **Recommendation:** Mutakhirkan `SKPL.md` §9 agar membedakan status skema SQL *live* dari UAT UI/stopwatch *pending* seperti §5; hapus klaim fiktif kolom `catatan_admin`/`diperbarui_pada` di §8; selaraskan penandaan status `FR-TASK-13` dengan legenda §2; dan pindahkan `P4-05` keluar dari tabel usulan masa depan.
- **Verification status:** `Verified`

### `DOC-R04` — Kontradiksi Internal di Dalam `DPPL.md` (§3 vs §5: `Logo 5x`, `13` vs `14` Tabel, dan Jumlah Trigger/Fungsi)
- **Document / file:** [`docs/design/DPPL.md`](../design/DPPL.md) (serta [`docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md) dan [`Class_Diagram_PahaMIn.md`](../perancangan/Class_Diagram_PahaMIn.md))
- **Section / location:** `DPPL.md` Riwayat Revisi (`2.1.0`), §3.3 subbagian 3 (`10 Fungsi Utama / RPC`), §5.2 (`13 entitas`/`13 tabel`), §5.3 (baris 2835, 2846 DFD `13 Tabel`; baris 2993 `ROOT -.->|"Logo 5x"| ADMIN`)
- **Finding description:** Bagian konsolidasi §5 di dalam `DPPL.md` tidak dimutakhirkan ketika §3 diperbarui untuk `v2.0.0` (`c8a3011` + `dashboardAdmin`), dan terdapat selisih kecil hitungan objek SQL di §3.3.
- **Evidence:** `DPPL.md` baris 2993 menampilkan `ROOT -.->|"Logo 5x"| ADMIN` meski commit `c8a3011` mencabut pemicu `5×` klik logo dan menambahkan `/maintenance`; baris 2835 & 2846 DFD menampilkan `13 Tabel` tanpa `pengaturan_sistem`; replay 11 migrasi menghasilkan `13` *trigger* aktif (bukan `12` di tabel revisi `2.1.0`) dan `12` fungsi/RPC utama (bukan `10` di subjudul §3.3 butir 3).
- **Expected condition:** Diagram dan narasi §5 `DPPL.md` mencerminkan arsitektur terkini (`14` tabel termasuk `pengaturan_sistem`, `/login -> /admin`, tanpa `Logo 5x`), dan hitungan trigger/fungsi §3.3 akurat.
- **Actual condition:** §5 memuat desain usang pra-`c8a3011` / pra-`dashboardAdmin`.
- **Impact:** Kontradiksi visual-naratif di dalam dokumen perancangan utama mengenai alur masuk admin yang sensitif secara keamanan (`BR-10`) dan jumlah tabel basis data.
- **Severity:** `High`
- **Classification:** `Inconsistency`
- **Recommendation:** Perbarui peta navigasi §5.3 (hapus `Logo 5x`, tampilkan `/login -> /admin` dan `/maintenance`), perbarui DFD menjadi `14` tabel dengan `pengaturan_sistem`, selaraskan penjelasan `13 entitas domain + 1 tabel singleton` pada §5.2, dan koreksi angka `13` trigger serta `12` fungsi/RPC utama di §3.3.
- **Verification status:** `Verified`

### `DOC-R05` — Ketidaksinkronan Dokumen Induk (`v2.3.0`/`v2.4.0`) terhadap Berkas Turunan (`v2.1.0`)
- **Document / file:** `docs/requirements/*.md` (`6` berkas), `docs/design/*.md` (`9` berkas), `docs/testing/test-plan.md`, `docs/testing/test-case.md`
- **Section / location:** Header metadata serta baris `NFR-SEC-01`, `FR-TASK-13`, `TC-LIVE-01`, `TC-LIVE-10`, dan referensi SHA `37d39cf`
- **Finding description:** Revisi terkendali `DOC-CONSISTENCY-REVISION-001` hanya mengubah berkas induk (`SKPL.md`, `DPPL.md`, `DUPL.md`, `traceability-matrix.md`), sehingga berkas turunan yang masih ditautkan resmi dari header dokumen induk dan indeks QA menyimpan spesifikasi, baseline, dan status yang bertentangan.
- **Evidence:** `non-functional-requirements.md` (`v2.1.0`), `functional-requirements.md` (`v2.1.0`), `system-scope.md` (`v2.1.0`), `business-rules.md` (`v2.1.0`), `database-design.md` (`v2.1.0`), `api-contract.md` (`v2.1.0`, tanpa baris `Status`), `test-plan.md` (`v2.1.0`, `Status: Approved` dengan baseline `37d39cf`), dan `test-case.md` (`v2.1.0`, `TC-LIVE-01` masih `Live Verified 6 tabel`, tanpa `TC-LIVE-10`) semuanya tertinggal di `2026-12-27`.
- **Expected condition:** Berkas modular turunan tidak bertentangan dengan dokumen induk — baik disinkronkan maupun ditandai jelas sebagai artefak historis/turunan yang telah dikonsolidasikan.
- **Actual condition:** Dua sumber informasi paralel dengan versi berbeda (`v2.1.0` vs `v2.3.0`/`v2.4.0`) masih ditautkan sebagai referensi aktif.
- **Impact:** Menciptakan ambiguitas tentang dokumen mana yang berlaku apabila penilai membuka berkas turunan secara langsung (misalnya lewat `docs/qa/README.md`).
- **Severity:** `High`
- **Classification:** `Inconsistency`
- **Recommendation:** Putuskan salah satu secara tegas: (a) sinkronkan berkas modular turunan terhadap revisi induk terbaru (dan tambahkan `Status` di `api-contract.md`), atau (b) tandai berkas modular sebagai `Superseded / Consolidated into SKPL.md / DPPL.md / DUPL.md` agar tidak ada dua versi aktif untuk konten yang sama.
- **Verification status:** `Verified`

### `DOC-R06` — Cacat Isi, Struktur, dan Ketiadaan QA Visual pada `DUPL_PahaMIn_v2.0.0.docx` (`DOC-C05`)
- **Document / file:** [`docs/testing/DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) dan [`docs/testing/DUPL.md`](../testing/DUPL.md)
- **Section / location:** `DUPL_PahaMIn_v2.0.0.docx` Sampul (`Table[1]`), Metadata XML (`docProps/core.xml`), `Daftar Tabel`, §2.1.1 (`P[127..135]`), `Tabel 3` (`Table[5]`), `Tabel 26` (`Table[28]`), dan keseluruhan struktur halaman (19 halaman)
- **Finding description:** Berkas Word formal tidak sinkron struktur dan sebagian isinya terhadap `DUPL.md` `2.4.0`, memiliki cacat format sampul dan penomoran tabel, masih mencentang `[X] diterima` atas hasil uji berkas yang tidak ada di repo, serta belum diaudit secara visual per halaman.
- **Evidence:**
  1. Ekstraksi XML membuktikan `Table[1]` cell 0 berbunyi `"Prodi InformatikaUniversitas Telkom"` (kurang spasi/baris baru); `core.xml` penulis `"Un-named"`; `0` *Word fields* (daftar isi/gambar/tabel statis).
  2. Terdapat `30` tabel (`Table[1..30]`), sedangkan `Daftar Tabel` hanya mencakup `Tabel 1..28` karena `Table[2]` (`Peran | Tanggung Jawab`) tidak ber-caption.
  3. §2.1.1 (`P[127..135]`) mencetak output `Ran 5 tests in 0.003s OK` dari `api/tests/test_get_owned_document_paths.py` (berkas tidak ditemukan di `api/tests/`) tanpa catatan ketiadaan berkas di §2.1.1, dan `Tabel 3` (`Table[5]`) baris 1 mencentang `[X] diterima` berdasarkan hasil `"5/5"` tersebut.
  4. `Tabel 26. System Test` (`Table[28]`) masih menyisakan baris ke-5 (`Regresi otomatis`, `214/214`) meski `DUPL-R02` mengklaim penghapusan dari tabel System Test.
  5. DOCX tidak memuat tabel `TC-API/NODE/WEB/LIVE` maupun RTM Snapshot §5 seperti `DUPL.md`, dan tidak tersedia renderer *headless* (`soffice`/`libreoffice`/`pdftoppm` tidak ditemukan) untuk memeriksa visual ke-19 halaman.
- **Expected condition:** Artefak formal Word bebas cacat sampul/penomoran, tidak menerima hasil uji dari berkas yang tidak ada di repositori, selaras dengan `DUPL.md`, dan lolos QA visual seluruh halaman.
- **Actual condition:** Cacat teks sampul, penomoran tabel, dan klaim `[X] diterima` pada file fiktif masih ada, serta QA visual belum pernah selesai dilakukan.
- **Impact:** `DUPL_PahaMIn_v2.0.0.docx` merupakan kandidat serahan formal ke dosen; cacat di sampul, daftar tabel, bukti fiktif §2.1.1, serta belum diverifikasinya tata letak visual dapat menurunkan penilaian secara langsung.
- **Severity:** `High`
- **Classification:** `Defect` *(format/konten DOCX)* & `Evidence Gap` *(QA visual)*
- **Recommendation:** Perbaiki spasi/baris sampul, isi `core.xml`, beri caption atau keluarkan `Table[2]` dari penomoran, ubah status §2.1.1 & `Tabel 3` baris 1 menjadi sumber tak terverifikasi/ganti dengan uji nyata `test_supabase_client.py` (atau pulihkan/hapus rujukan file hilang), hapus baris `214/214` dari `Tabel 26`, perjelas perbedaan cakupan DOCX vs `DUPL.md` (atau lampirkan ringkasan `TC-*` & RTM), lalu ekspor ke PDF di Word/LibreOffice dan lakukan inspeksi visual ke seluruh halaman.
- **Verification status:** `Verified` (XML & struktur); `Not Verified` (tata letak visual 19 halaman).

### `DOC-R07` — Kekurangan Metadata, Tautan RTM Salah, Duplikasi, dan Cakupan Referensi pada `MANUAL-PENGGUNA.md`
- **Document / file:** [`docs/user-manual/MANUAL-PENGGUNA.md`](../user-manual/MANUAL-PENGGUNA.md) dan [`docs/panduan/USER_MANUAL.md`](../panduan/USER_MANUAL.md)
- **Section / location:** `MANUAL-PENGGUNA.md` Header (baris 1–8), Tabel Struktur (baris 12), §4 (`4.1`–`4.8`), §5 (baris 275)
- **Finding description:** Manual pengguna di `docs/user-manual/` tidak memenuhi standar metadata `GOV-VER-001`, memiliki tautan RTM yang keliru, menduplikasi berkas di `docs/panduan/`, dan belum mendokumentasikan alur referensi UI fitur P1/P2 secara rinci.
- **Evidence:**
  1. Tidak memiliki `ID Dokumen`, `Versi Dokumen`, `Status`, maupun tabel `Riwayat Revisi` (hanya menyebut `Versi Aplikasi: v2.0.0 ... 37d39cf`).
  2. Baris 6, 12, dan 275 menautkan `[RTM](../testing/DUPL.md)` alih-alih `../testing/traceability-matrix.md` (berbeda dari `USER_MANUAL.md` yang sudah menautkan `traceability-matrix.md`).
  3. Dua berkas 275-baris dengan isi hampir identik berada aktif secara bersamaan (`docs/user-manual/MANUAL-PENGGUNA.md` dan `docs/panduan/USER_MANUAL.md`), berisiko menyebabkan *drift* berkelanjutan.
  4. §1 mencantumkan `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, dan `hapus-akun-mandiri`, tetapi §4 tidak memiliki subbab panduan langkah/tangkapan layar untuk modul P1/P2 dan alur UI `hapus-akun-mandiri`, dan §4.7 `QUOTA_EXCEEDED` hanya menyebut batas 10 dokumen tanpa menjelaskan opsi arsip/batas total 30 dokumen.
- **Expected condition:** Satu Manual Pengguna aktif ber-metadata lengkap (`GOV-VER-001`), menautkan RTM ke `traceability-matrix.md`, menyebut SHA rilis yang benar, dan mencakup seluruh fitur utama `v2.0.0`.
- **Actual condition:** Dua salinan paralel berbeda tautan, tanpa versi dokumen, dan referensi §4 masih mencerminkan cakupan `v1.0.0`.
- **Impact:** Mengurangi kelengkapan dokumentasi pengguna akhir untuk penilaian akademik dan berpotensi mengarahkan pembaca ke file RTM yang salah.
- **Severity:** `Medium`
- **Classification:** `Documentation Gap` & `Inconsistency`
- **Recommendation:** Tetapkan satu lokasi induk Manual Pengguna (mis. `docs/user-manual/MANUAL-PENGGUNA.md`, dengan `docs/panduan/USER_MANUAL.md` menjadi *redirect* `Superseded` atau sebaliknya), tambahkan metadata & riwayat revisi (`GOV-VER-001`), perbaiki tautan RTM dan SHA `c8a3011`, serta lengkapi subbab §4 untuk fitur P1/P2 dan hapus akun mandiri.
- **Verification status:** `Verified`

### `DOC-R08` — Paparan Path Mesin Lokal dan Sisa Blok Revisi `2.3.0` di `DUPL.md`
- **Document / file:** [`docs/testing/DUPL.md`](../testing/DUPL.md)
- **Section / location:** `DUPL.md` baris 12 (`Audit kepatuhan terhadap template GL03 asli`) dan §6 baris 335–411
- **Finding description:** `DUPL.md` masih menuliskan path lokal komputer pengembang dan mempertahankan catatan riwayat `2.3.0` yang menyatakan versi dokumen tetap `2.3.0` setelah dokumen naik menjadi `2.4.0`.
- **Evidence:** Baris 12 memuat `` `C:\Users\Lenov\Downloads\#13 Template DUPL.doc` `` (melanggar `GOV-CHK-001` butir 13: *"Tidak ada ... path lokal mesin"*); baris 363, 379, 397, dan 402 menuliskan `"Menetapkan revisi dokumen 2.3.0"`, `"Versi dokumen tetap 2.3.0"`, dan `"Cover DOCX diseragamkan menjadi 2.3.0"` di bawah dokumen yang berheader `Versi Dokumen: 2.4.0`.
- **Expected condition:** Path lokal mesin dihapus/diganti nama artefak generik (`Template DUPL GL03`), dan catatan historis revisi ditempatkan dalam tabel riwayat versi yang tidak mengklaim versi saat ini masih `2.3.0`.
- **Actual condition:** Path lokal terlihat dan blok teks `v2.3.0` tampak seperti klaim versi terkini.
- **Impact:** Menurunkan kerapian profesional dokumen uji untuk pembaca eksternal/dosen dan menimbulkan kebingungan antara `2.3.0` vs `2.4.0`.
- **Severity:** `Low`
- **Classification:** `Documentation Gap`
- **Recommendation:** Hapus path absolut `C:\Users\Lenov\Downloads\...` di `DUPL.md` baris 12 dan baris 357, serta ringkas catatan `2.3.0` di §6 sebagai entri historis terurut di bawah `2.4.0`.
- **Verification status:** `Verified`

### `DOC-R09` — Kesenjangan Bukti Pengujian *Live*, Keamanan, Kinerja, dan Aksesibilitas (`DOC-C03`, `DOC-C04`, `NFR-SEC-01/15`, `NFR-UX-06`)
- **Document / file:** [`docs/testing/DUPL.md`](../testing/DUPL.md), [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md), [`docs/decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md`](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md)
- **Section / location:** `DUPL.md` §3 (`TC-LIVE-01..10`) & §4; `RTM` §2–3; `ADR-13`
- **Finding description:** Sejumlah pengujian krusial pada rilis `v2.0.0` belum memiliki bukti eksekusi nyata pada target *live* dan tetap terbuka: isolasi 2-akun 14 tabel (`TC-LIVE-01`), hasil *live* fallback `FR-TASK-13` (`DUPL-TEMP-01` & `ADR-13` `Proposed`), Google OAuth (`TC-LIVE-07`), Akademik & Kalender UAT (`TC-LIVE-10`), `npm/pip-audit` (`NFR-SEC-15`), `axe-core` (`NFR-UX-06`), benchmark 100 tugas & korpus 5 PDF (`TC-LIVE-08`), serta UAT *hosting* `/login -> /admin` & `/maintenance` (`TC-LIVE-05`). Selain itu, label grup `TC-NODE-02..14`, `DUPL-01_01`, `DUPL-21`, dan `DUPL-UX-06` belum dipetakan atomik ke skenario dalam `DUPL.md`.
- **Evidence:** Hasil inspeksi `DUPL.md` §3–4, `verifikasi_crud_dan_rls.sql` (hanya 6 tabel), `.github/workflows/ci.yml` (tanpa audit CVE), `web/package.json` (tanpa `axe-core`), dan `api/routers/tasks.py` (tanpa `/tasks/confirm`).
- **Expected condition:** Sebelum klaim pemenuhan penuh rilis `v2.0.0`, seluruh skenario *live* wajib dijalankan dan terdokumentasi buktinya (atau dinyatakan secara formal sebagai pengecualian ruang lingkup yang disetujui), dan setiap label `TC-*` di RTM terdefinisi atomik di `DUPL.md`/`test-case.md`.
- **Actual condition:** Pengujian *live* masih terbuka (dilaporkan jujur sebagai `NOT RUN` / `UNVERIFIED` / `BLOCKED`) dan label `TC-NODE-*` / `DUPL-*` masih berupa agregat/alias tak terindeks.
- **Impact:** Klaim pemenuhan operasional rilis `v2.0.0` bersifat bersyarat (*conditional*) dan tidak dapat dinaikkan menjadi 100% *verified*.
- **Severity:** `High`
- **Classification:** `Evidence Gap`
- **Recommendation:** Pertahankan status `NOT RUN`/`UNVERIFIED`/`BLOCKED` (jangan pernah dinaikkan tanpa eksekusi), perluas `verifikasi_crud_dan_rls.sql` untuk 14 tabel & jalankan uji 2-akun, putuskan `ADR-13` dan uji *live* fallback `FR-TASK-13`, serta definisikan baris rinci untuk `TC-NODE-01..14` dan hapus alias `DUPL-01_01`/`DUPL-21`/`DUPL-UX-06`.
- **Verification status:** `Verified`

### `DOC-R10` — Ambiguitas Status Tata Kelola (`Draft` vs `Approved`) dan Token Glob di RTM
- **Document / file:** `docs/requirements/SKPL.md`, `docs/design/DPPL.md`, `docs/design/api-contract.md`, `docs/testing/DUPL.md`, `docs/testing/traceability-matrix.md`, `docs/testing/test-plan.md`, `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `docs/governance/RELEASE_BASELINE.md`, `docs/audit/comprehensive-project-audit.md`
- **Section / location:** Header metadata masing-masing dokumen dan `RTM` baris `FR-ADM-01`
- **Finding description:** Dokumen master terkini (`SKPL.md` `2.3.0`, `DPPL.md` `2.3.0`, `DUPL.md` `2.4.0`, `traceability-matrix.md` `2.2.0` revisi saat ini) serta `TRACEABILITY_MAINTENANCE_GUIDELINES.md` (`1.1.0`) berstatus `Draft`, sedangkan `test-plan.md` (`2.1.0`) dan `RELEASE_BASELINE.md` (`1.1.0`) berstatus `Approved` untuk rilis `v2.0.0`. `api-contract.md` dan `comprehensive-project-audit.md` tidak memiliki baris `**Status:**` eksplisit (`GOV-VER-001`), dan `RTM` baris `FR-ADM-01` menggunakan pola glob `web/app/admin/{actions,page}.ts*`.
- **Evidence:** Hasil pemeriksaan header seluruh berkas di §4 dan kolom implementasi `FR-ADM-01` di `traceability-matrix.md`.
- **Expected condition:** Setiap dokumen wajib mencantumkan metadata lengkap sesuai `GOV-VER-001`, jalur path di RTM ditulis eksplisit, dan status persetujuan final sebelum penyerahan akademik konsisten.
- **Actual condition:** Campuran status `Draft` (master) vs `Approved` (test-plan/release-baseline) dan 2 dokumen tanpa header `Status`.
- **Impact:** Berpotensi membingungkan penilai mengenai dokumen mana yang telah disahkan sebagai acuan rilis `v2.0.0`.
- **Severity:** `Low`
- **Classification:** `Documentation Gap`
- **Recommendation:** Setelah seluruh temuan `DOC-R01`–`DOC-R08` diselesaikan, lakukan peninjauan pengesahan bersama untuk menetapkan status `In Review` / `Approved` secara seragam, lengkapi header `Status` pada `api-contract.md`, dan pecah `web/app/admin/{actions,page}.ts*` menjadi `web/app/admin/actions.ts` dan `web/app/admin/page.tsx`.
- **Verification status:** `Verified`

---

## 17. Risk and Impact Assessment

| Risiko | Probabilitas | Dampak | Tingkat Risiko | Dasar Temuan |
|---|---|---|---|---|
| **Dosen menemukan inkonsistensi langsung di dokumen utama (`SKPL` §9 vs §5, `DPPL` §5 `Logo 5x`, `RTM` §1 salah hitung)** | Tinggi | Tinggi (penilaian konsistensi & ketelitian rekayasa turun) | **Tinggi** | `DOC-R01`, `DOC-R02`, `DOC-R03`, `DOC-R04` |
| **Dokumen Word `DUPL_PahaMIn_v2.0.0.docx` ditolak atau dikritik karena sampul cacat, `30` tabel bernomor `1..28`, bukti berkas fiktif `5/5` `[X]`, dan tanpa QA visual** | Tinggi | Tinggi (artefak formal utama pengujian) | **Tinggi** | `DOC-R06` |
| **Pembaca merujuk dokumen turunan (`v2.1.0`) atau `MANUAL-PENGGUNA.md` dengan tautan RTM salah (`DUPL.md`)** | Sedang–Tinggi | Sedang (kebingungan versi dan pelanggaran SSOT) | **Sedang–Tinggi** | `DOC-R05`, `DOC-R07` |
| **Klaim keamanan & keandalan `v2.0.0` tidak didukung bukti *live* (RLS 14 tabel `NOT RUN`, `FR-TASK-13` `UNVERIFIED`, CVE CI `BLOCKED`)** | Sedang | Tinggi (keterbatasan validasi operasional rilis) | **Tinggi** | `DOC-R09` (`DOC-C01`, `DOC-C03`, `DOC-C04`) |
| **Perubahan belum di-*commit* di *working tree* berisiko tidak sinkron jika tag/commit rilis baru tidak dikelola tertib** | Sedang | Sedang | **Sedang** | `DOC-C02`, `DOC-R10` |

---

## 18. Recommended Corrective Actions

Seluruh tindakan di bawah **tidak dilaksanakan** dalam audit *read-only* ini dan memerlukan persetujuan serta tahap revisi terkontrol terpisah:

1. **Sinkronisasi Internal Dokumen Induk (`SKPL.md`, `DPPL.md`, `DUPL.md`):**
   - Perbarui `SKPL.md` §9 (*Kriteria Penerimaan*) agar selaras dengan §5, hapus rujukan fiktif `umpan_balik.catatan_admin` pada §8 (`BR-22` & #15), rapikan penandaan `FR-TASK-13` sesuai legenda §2, dan pisahkan `P4-05` dari tabel usulan masa depan.
   - Perbarui `DPPL.md` §5.3 agar menghapus `Logo 5x`, menambahkan `/maintenance` & `/login -> /admin`, dan menyelaraskan DFD `14` tabel dengan `pengaturan_sistem`; selaraskan §5.2 terhadap `13 entitas domain + 1 singleton` serta betulkan hitungan `13` trigger dan `12` fungsi/RPC utama di §3.3.
   - Bersihkan path lokal `C:\Users\Lenov\Downloads\...` dan rapikan sisa teks `2.3.0` di `DUPL.md` §6.
2. **Rekonsiliasi Penuh RTM & Snapshot `DUPL.md` §5:**
   - Perbaiki angka dan rincian daftar ID pada tabel ringkasan §1 `traceability-matrix.md` agar cocok 100% dengan 87 FR (`44` Live, `37` *Unit Tested*, `5` *Partial*, `1` *Configured*) dan 54 NFR (`11` Live, `23` *Unit Tested*, `5` *Partial*, `7` *Inspected*, `6` *Pending Live*, `2` *Blocked/Not Impl*).
   - Tambahkan tautan `TC-LIVE-02`, `03`, `04`, `07`, `08`, `09`, `10` ke baris terkait di RTM (perbaiki `FR-ACAD-03` dari `TC-LIVE-06` menjadi `TC-LIVE-10`), ganti glob `web/app/admin/{actions,page}.ts*`, definisikan `TC-NODE-01..14` secara atomik di `DUPL.md`/`test-case.md`, dan salin ulang snapshot §5 di `DUPL.md`.
3. **Perbaikan Artefak Formal `DUPL_PahaMIn_v2.0.0.docx` & Visual QA:**
   - Perbaiki teks sampul `"Prodi Informatika\nUniversitas Telkom"`, isi metadata author di `core.xml`, beri caption atau rapikan penomoran `Table[2]` (`Peran | Tanggung Jawab`), tangani §2.1.1 & `Tabel 3` baris 1 agar tidak mencentang `[X] diterima` dari file hilang `test_get_owned_document_paths.py`, keluarkan baris `214/214` dari `Tabel 26` (*System Test*), jelaskan perbedaan cakupan dengan `DUPL.md` (atau sertakan lampiran ringkasan `TC-*` dan RTM), lalu lakukan render PDF/PNG dan verifikasi visual seluruh 19+ halaman (sampul, daftar isi/gambar/tabel, pemenggalan tabel, dan 18 gambar).
4. **Konsolidasi Manual Pengguna dan Berkas Turunan (`docs/requirements/`, `docs/design/`, `docs/testing/`):**
   - Lengkapi metadata (`GOV-VER-001`), perbaiki 3 tautan RTM (`../testing/traceability-matrix.md`), perbarui SHA baseline, tambahkan subbab referensi §4 P1/P2 dan `hapus-akun-mandiri` di `MANUAL-PENGGUNA.md`, serta jadikan `docs/panduan/USER_MANUAL.md` sebagai pengalihan `Superseded` (atau sebaliknya).
   - Sinkronkan berkas turunan `docs/requirements/*.md`, `docs/design/*.md`, `test-plan.md`, dan `test-case.md` — atau beri penanda eksplisit `Consolidated / Superseded by Master Document`.
5. **Penutupan Kesenjangan Bukti Teknis (Pasca-Revisi Dokumentasi):**
   - Perluas `verifikasi_crud_dan_rls.sql` untuk 14 tabel dan jalankan uji 2-akun *live*; putuskan `ADR-13` dan verifikasi *live* fallback `FR-TASK-13`; jalankan dan arsipkan bukti `TC-LIVE-04, 05, 07, 08, 09, 10` serta eksekusi ulang *test suite* lokal terbaru sebelum *sign-off* final.

---

## 19. Prioritized Next Steps

| Prioritas | Langkah Kerja Terurut | Target Berkas | Kriteria Selesai |
|---|---|---|---|
| **P0 (Segera — Sebelum Penyerahan Akademik)** | 1. Perbaiki ringkasan §1 dan tautan `TC-LIVE-02..10` di RTM lalu sinkronkan `DUPL.md` §5. | `traceability-matrix.md`, `DUPL.md` | `0` selisih hitungan §1 vs baris; semua `TC-LIVE-*` tertaut; `FR-ACAD-03 -> TC-LIVE-10`. |
| **P0 (Segera — Sebelum Penyerahan Akademik)** | 2. Tutup kontradiksi internal `SKPL.md` (§9 & §8 `catatan_admin`) dan `DPPL.md` (§5.3 `Logo 5x` & DFD `13 Tabel`). | `SKPL.md`, `DPPL.md` | `0` kontradiksi antarbab di dalam `SKPL.md` dan `DPPL.md`. |
| **P0 (Segera — Sebelum Penyerahan Akademik)** | 3. Perbaiki `DUPL_PahaMIn_v2.0.0.docx` (sampul, caption tabel, §2.1.1/Tabel 3 bukti berkas fiktif, baris `214/214` Tabel 26) dan lakukan **QA visual seluruh halaman** setelah render ke PDF. | `DUPL_PahaMIn_v2.0.0.docx`, `DUPL.md` | Seluruh halaman hasil render diperiksa; nomor halaman daftar isi/tabel/gambar cocok 100%; tidak ada `[X] diterima` atas file fiktif. |
| **P1 (Tinggi — Kebersihan Dokumentasi)** | 4. Perbaiki `MANUAL-PENGGUNA.md` (metadata, 3 tautan RTM, subbab P1/P2, deduplikasi `USER_MANUAL.md`) dan putuskan status sinkronisasi vs `Superseded` atas berkas turunan `v2.1.0`. | `MANUAL-PENGGUNA.md`, `USER_MANUAL.md`, `docs/requirements/*`, `docs/design/*`, `test-plan.md`, `test-case.md` | Tidak ada konflik versi/tautan RTM antarberkas aktif. |
| **P1 (Tinggi — Bukti Teknis Rilis)** | 5. Putuskan `ADR-13`, verifikasi *live* fallback `FR-TASK-13`, jalankan uji 2-akun 14 tabel (`verifikasi_crud_dan_rls.sql`), dan jalankan ulang `209/209` test + `TC-LIVE-*` terbuka. | `ADR-13`, `verifikasi_crud_dan_rls.sql`, `DUPL.md`, `traceability-matrix.md` | Bukti eksekusi terarsip; status RTM & DUPL diperbarui berbasis log aktual. |
| **P2 (Menengah — Finalisasi Tata Kelola)** | 6. Bersihkan path lokal `C:\Users\Lenov\Downloads\...` di `DUPL.md`, lengkapi header `Status` `api-contract.md`, dan lakukan pengesahan formal status `Approved` serta *commit* terkontrol pada `main`. | `DUPL.md`, `api-contract.md`, seluruh dokumen induk | Status tata kelola seragam dan working tree siap di-*commit* rapi. |

---

## 20. Final Audit Verdict

| Dokumen / Artefak | Kelengkapan | Konsistensi | Keterlacakan | Kualitas Bukti | Verdict per Artefak |
|---|---|---|---|---|---|
| **`SKPL.md` (`2.3.0`)** | Baik secara struktur (`87 FR`, `54 NFR`, `22 UC`, `25 BR`, `DT`, `STT`, `AC`) | Kontradiksi internal §5 vs §9 dan §8 `catatan_admin`; berkas turunan tertinggal `v2.1.0` | Semua ID terdaftar di RTM & `DUPL.md` §5 | Kejujuran batas bukti `NFR-SEC-01` baik di §5, tertinggal di §9 | **`CONDITIONAL PASS`** |
| **`DPPL.md` (`2.3.0`)** | Lengkap sesuai domain (`§1–§5`, DDL `14` tabel, API, keamanan, *error*, *deploy*) | §5.3 masih tampilkan `Logo 5x` & `13 Tabel` vs §3; berkas turunan tertinggal `v2.1.0` | Semua FR/komponen terpetakan; `ADR-13..15` masih `Proposed` | Kode & migrasi SQL terverifikasi langsung (`13` trigger / `12` RPC perlu selaras) | **`CONDITIONAL PASS`** |
| **`DUPL.md` (`2.4.0`)** | Strategi, `TC-*`, `TC-LIVE-*`, defect terbuka, dan snapshot RTM lengkap | §5.1.1 ulangi hitungan salah RTM; §6 sisa teks `2.3.0`; path lokal `Downloads` | `TC-NODE-02..14` agregat; `TC-LIVE-02..10` belum tertaut di RTM | Pemisahan sangat jujur (`Historical`, `Source Claim`, `NOT RUN`, `UNVERIFIED`, `BLOCKED`) | **`CONDITIONAL PASS`** |
| **`DUPL_PahaMIn_v2.0.0.docx` (`2.4.0`)** | Template GL03 ada (`30` tabel, `18` gambar), tetapi tidak memuat `TC-*` & RTM | Tidak sinkron dengan `DUPL.md`; sampul salah gabung teks; `30` tabel bernomor `1..28` | Tidak memiliki matriks FR/NFR | §2.1.1 & `Tabel 3` terima hasil `5/5` berkas hilang; `Tabel 26` sisa `214/214`; QA visual `Not Verified` | **`FAIL`** *(untuk penyerahan formal tanpa perbaikan)* |
| **`traceability-matrix.md` (`2.2.0`)** | `87 FR` + `54 NFR` lengkap; path kode riil terverifikasi | Ringkasan §1 (`46/3` FR; `22/7` NFR) bertentangan dengan baris §2–3 (`44/5` FR; `23/6` NFR) | `100%` ID coverage; `TC-LIVE-02..10` hilang; `FR-ACAD-03 -> TC-LIVE-06` salah | Membedakan historis/unit/live dengan baik; *acceptance-criteria* atomik belum terpetakan | **`CONDITIONAL PASS`** |
| **`MANUAL-PENGGUNA.md`** | Kurang subbab referensi §4 P1/P2 & `hapus-akun-mandiri` | Tanpa versi/status dokumen; 3 tautan RTM ke `DUPL.md`; duplikat `USER_MANUAL.md`; rujuk `37d39cf` | Rujukan silang RTM rusak secara semantik | Tangkapan layar dasar tersedia, P1/P2 belum lengkap | **`FAIL`** *(perlu perbaikan sebelum penyerahan)* |

### Verdict Akhir Audit: **`CONDITIONAL PASS`**

**Kesimpulan Kelayakan Penilaian Dosen:**
Secara substansi teknis dan arsitektural, fondasi dokumentasi PahaMIn sudah kuat, jujur terhadap keterbatasan uji *live*, dan selaras dengan kode sumber serta migrasi SQL di bagian inti dokumen master (`SKPL.md` §1–7, `DPPL.md` §1–4, `DUPL.md` §1–5, `traceability-matrix.md` §2–3, dan `RELEASE_BASELINE.md`). Meskipun demikian, **dokumentasi belum sepenuhnya layak diserahkan sebagai paket final penilaian dosen tanpa perbaikan cepat (`P0`)**, terutama karena `DUPL_PahaMIn_v2.0.0.docx` masih mengandung cacat sampul/penomoran/bukti berkas fiktif dan belum lolos QA visual, tabel ringkasan serta rujukan `TC-LIVE-*` di RTM masih salah, `SKPL.md` §9 serta `DPPL.md` §5 masih memiliki kontradiksi internal, dan `MANUAL-PENGGUNA.md` masih menautkan RTM ke berkas yang salah tanpa metadata dokumen.
