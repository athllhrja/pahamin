# Laporan Revisi Konsistensi Dokumentasi PahaMIn — DOC-CONSISTENCY-REVISION-001

**ID Dokumen:** `DOC-REV-001`  
**Versi dokumen:** `1.0.0`  
**Tanggal:** `2026-12-28`  
**Status:** Draft hasil revisi terkontrol, menunggu peninjauan pengguna  
**Ruang lingkup:** DOC-C01 sampai DOC-C06; tidak mengubah implementasi aplikasi atau hasil uji

## 1. Executive Summary

Revisi terkontrol menindaklanjuti DOC-C01 sampai DOC-C06 setelah verifikasi ulang terhadap migrasi SQL, source code, test files, ADR-13, RTM aktif, DUPL Markdown, dan DOCX formal.

Cakupan NFR-SEC-01 kini membedakan 14 tabel dalam requirement, 14 tabel dengan pernyataan aktivasi RLS dalam migrasi, 18 policy tabel `public`, 4 policy Storage, dan hasil pengujian lintas akun. Jumlah policy berasal dari replay berurutan pernyataan create/drop policy pada migrasi, bukan dari query live terbaru. PASS historis enam tabel tetap dibatasi pada cakupan historis; uji dua akun pada seluruh 14 tabel tetap `NOT RUN`.

RTM aktif versi `2.2.0` ditetapkan sebagai sumber keterlacakan. Seluruh 141 baris requirement pada snapshot DUPL cocok dengan RTM aktif. Baseline rilis, tag lokal, snapshot `main`, dan HEAD audit ditulis dengan konteks serta SHA lengkap. FR-TASK-13 tetap `Partial / Needs Alignment`; kode fallback ditemukan, tetapi hasil live dan pemenuhan seluruh acceptance criteria belum diverifikasi.

DUPL Word diperbarui pada metadata versi dan riwayat revisi, serta teksnya diperiksa untuk bagian relevan. Pemeriksaan visual seluruh halaman tidak dapat diselesaikan karena renderer DOCX yang sesuai tidak tersedia. Tidak ada test suite yang dijalankan ulang.

**Verdict: CONDITIONAL PASS.** Sinkronisasi dokumentasi dan temuan yang dapat diselesaikan dengan bukti repository telah dilakukan. Verifikasi live yang tertunda dan QA visual DOCX tetap menjadi batas pekerjaan.

## 2. Repository Baseline

| Item | Baseline |
|---|---|
| Branch | `main` |
| HEAD sebelum dan sesudah revisi | `f1641865fc9946b404d636727b74964e85f21675` |
| Tag lokal `v2.0.0` | Commit target `c8a3011e3b527819b2b79b4af002d799e31db103` |
| Release tag remote yang tercatat pada RELEASE_BASELINE | `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` |
| Snapshot `origin/main` yang tercatat dalam RELEASE_BASELINE | `36f71988cea9474ef932a1249e423a452c96783c` |
| Working tree awal | `SKPL.md`, `DPPL.md`, dan `DUPL.md` sudah modified. Sejumlah file inventaris/audit, DOCX DUPL, dan folder manual pengguna sudah untracked. Semua dipertahankan. |
| Remote | Tidak di-fetch pada revisi ini. Klaim tentang `origin` tetap dinyatakan sebagai baseline yang tercatat; audit memeriksa objek Git lokal yang tersedia. |
| Hasil Git | Tidak ada perubahan branch, HEAD, tag, atau history. Tidak ada source code, migrasi, schema, API, atau test file yang diubah. |

Laporan audit `DOC-CONSISTENCY-AUDIT-001.md`, `audit-findings-review.md`, dan `comprehensive-project-audit.md` tidak ditimpa.

## 3. Revision Scope

Pekerjaan dibatasi pada koreksi referensi RLS, klarifikasi FR-TASK-13, baseline SHA, pemetaan hasil uji, sinkronisasi snapshot RTM, pembaruan metadata DUPL Word, dan penetapan RTM aktif sebagai SSOT. Versi dokumen dinaikkan sesuai perubahan substantif yang kompatibel: SKPL `2.3.0`, DPPL `2.3.0`, DUPL Markdown/Word `2.4.0`, RTM `2.2.0`, dan dua dokumen governance `1.1.0`. Versi aplikasi tetap `v2.0.0`.

Tidak ada test suite yang dijalankan. Tidak ada status `PASS`, `NOT RUN`, `UNVERIFIED`, atau `BLOCKED` dinaikkan berdasarkan pekerjaan dokumentasi ini.

## 4. Evidence Revalidation

| Area | Pemeriksaan aktual | Batas interpretasi |
|---|---|---|
| Migrasi/database | Replay kronologis 11 migrasi repository menghasilkan 14 tabel `public`, 14 pernyataan `ENABLE ROW LEVEL SECURITY`, 18 policy `public`, dan 4 policy pada `storage`. | Pemeriksaan statis create/drop policy. Ini bukan hasil kueri katalog live terbaru atau uji isolasi pengguna. Sumber dokumentasi melaporkan konfigurasi live 14/14 RLS pada `2026-12-27`. |
| Uji RLS | DUPL dan RTM memisahkan PASS historis pada enam tabel awal dari cakupan 14 tabel. | Tidak ada bukti eksekusi dua akun 14 tabel; status dipertahankan `NOT RUN`. |
| FR-TASK-13 | `api/routers/tasks.py` mendefinisikan `/tasks/parse` dan `/tasks/recommend`, tidak mendefinisikan `/tasks/confirm`. Route Next.js `/api/tasks/confirm` mem-forward ke FastAPI. `confirm-tasks.ts` mengembalikan `fallback_local` untuk respons 404/501/503; `task-draft-store.ts` mempunyai jalur yang memanggil `useMatrixStore.addTask()`. | Source code membuktikan keberadaan cabang, bukan keberhasilan alur live. `composer-task-mode.test.ts` memuat skenario fallback 404; tidak dijalankan ulang. ADR-13 tetap Proposed. |
| Baseline Git | `git rev-parse` memverifikasi HEAD, tag lokal `v2.0.0`, dan commit yang dirujuk oleh baseline historis. | `origin` tidak di-fetch; status remote saat ini tidak diklaim telah diverifikasi. |
| RTM/DUPL | Pencocokan eksplisit menemukan 87 FR dan 54 NFR pada masing-masing dokumen; 141 baris requirement snapshot DUPL identik dengan RTM aktif. | Kecocokan ID dan baris tidak membuktikan tiap acceptance criterion lulus. |
| DUPL DOCX | Isi paragraf/tabel diekstrak; metadata versi, row RLS, item `/tasks/confirm`, serta tabel/bukti tertunda diperiksa. DOCX berisi 30 tabel dan 18 media gambar. | Tidak dirender; pemenggalan halaman, ukuran tabel, TOC/list fields, dan keterbacaan setiap halaman belum diverifikasi visual. |

## 5. DOC-C01 Revision Result

**Status: RESOLVED (dokumentasi cakupan); uji live tetap terbuka.**

Migrasi yang diperiksa mencakup tabel `public` berikut: `admin_pahamin`, `agenda_akademik`, `dokumen`, `mata_kuliah`, `notifikasi_pengguna`, `pengaturan_sistem`, `periode_semester`, `pesan_chat`, `potongan_dokumen`, `profil_pengguna`, `riwayat_aktivitas`, `tugas`, `tugas_dokumen`, dan `umpan_balik`. Setiap tabel memiliki pernyataan aktivasi RLS dalam migrasi. Replay urutan migration create/drop menghasilkan 18 policy tabel `public`; empat policy Storage dihitung terpisah.

RTM NFR-SEC-01 dan snapshot pada DUPL kini menyebut 14 tabel, konfigurasi RLS, jumlah policy dan perbedaan cakupannya, bukti historis enam tabel, serta status dua akun 14 tabel `NOT RUN`. SKPL menjelaskan cakupan requirement dan metode bukti. DPPL menyatakan konfigurasi tidak sama dengan bukti isolasi. Jumlah policy adalah inventaris migrasi, bukan indikator keberhasilan uji.

## 6. DOC-C02 Revision Result

**Status: RESOLVED pada dokumentasi.**

Metadata RTM, DUPL, RELEASE_BASELINE, SKPL, dan DPPL membedakan:

- Release baseline `v2.0.0` yang dicatat sebagai `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`.
- Tag lokal `v2.0.0` yang mengarah ke `c8a3011e3b527819b2b79b4af002d799e31db103`.
- Snapshot `origin/main` yang dicatat sebagai `36f71988cea9474ef932a1249e423a452c96783c`.
- HEAD audit lokal `f1641865fc9946b404d636727b74964e85f21675`.
- Baseline pengujian historis sebagaimana tertulis per hasil pada DUPL/RTM; hasil itu tidak diatribusikan ulang ke HEAD hanya karena dokumennya direvisi.

SHA penuh ditambahkan pada rujukan baseline yang relevan. Remote tidak di-refresh; dokumentasi menyatakan batas itu dan tidak mengklaim keadaan origin terbaru.

## 7. DOC-C03 Revision Result

**Status: PARTIALLY RESOLVED.**

SKPL, DPPL, RTM, dan DUPL kini memisahkan fakta berikut:

| Aspek | Status sesudah revisi |
|---|---|
| Kode route Next.js dan cabang fallback | Ada berdasarkan inspeksi source. |
| FastAPI `POST /tasks/confirm` | Tidak ditemukan dalam `api/routers/tasks.py`; API leg yang didokumentasikan menghasilkan HTTP 404. |
| Fallback setelah 404 | Cabang kode ada; test file mempunyai skenario fallback. Test tidak dijalankan ulang. |
| Hasil simpan fallback live | `UNVERIFIED`. |
| HITL dan seluruh acceptance criteria | Belum dibuktikan melalui satu hasil live lengkap; tetap `PARTIAL / UNVERIFIED`. |
| Defect resmi | Tidak dibuat. `DUPL-TEMP-01` tetap sementara; ADR-13 tetap `Proposed`. |

Klasifikasi HTTP 404 tetap sebagai keterbatasan jalur API yang tercatat, bukan otomatis defect normatif. Pemenuhan requirement secara keseluruhan belum dinyatakan selesai.

## 8. DOC-C04 Revision Result

**Status: PARTIALLY RESOLVED.**

Matriks RTM dan snapshot DUPL disinkronkan; catatan interpretasi menjelaskan bahwa test group dapat memetakan beberapa requirement dan tidak membuktikan semua acceptance criteria. Jenis uji, tanggal, baseline, environment, evidence, dan hasil harus dibaca pada detail case DUPL. Hasil unit, integrasi, system, UAT, maupun historis tidak digabung sebagai satu hasil terbaru.

Inventaris statis menemukan 30 label `TC-*` unik pada RTM dan 38 label `TC-*` unik di DUPL. Jumlah tersebut adalah label/group/referensi, bukan jumlah test case atomik yang telah dieksekusi. Test group yang sumber buktinya tidak dapat dipisah menjadi skenario/acceptance criteria atomik tetap dipertahankan. Tidak dibuat case ID, waktu, environment, atau bukti baru. Agregat 209/209 dan 214/214 tetap sebagai klaim historis/sumber, bukan eksekusi pada revisi ini.

## 9. DOC-C05 Revision Result

**Status: PARTIALLY RESOLVED.**

DOCX formal diperbarui dari versi dokumen `2.3.0` ke `2.4.0`; aplikasi tetap `v2.0.0`. Cover mencatat revisi `2.4.0` dan ringkasan perbaikan. Metadata serta bagian RLS dan `/tasks/confirm` diperiksa terhadap DUPL Markdown. DOCX tetap memiliki 30 tabel dan 18 gambar/media.

Tidak tersedia renderer DOCX yang sesuai di lingkungan revisi. `pdftoppm` tersedia tetapi tidak dapat merender DOCX tanpa PDF perantara; LibreOffice renderer tidak ditemukan. Karena itu tidak ada klaim bahwa seluruh halaman, TOC, daftar gambar/tabel, layout, header/footer, atau pemenggalan halaman lolos QA visual. Penambahan baris riwayat pada cover juga belum diperiksa secara visual.

## 10. DOC-C06 Revision Result

**Status: RESOLVED.**

`docs/testing/traceability-matrix.md` ditetapkan sebagai SSOT dalam RTM, DUPL, dan `TRACEABILITY_MAINTENANCE_GUIDELINES.md` v1.1.0. Snapshot Bagian 5 DUPL diberi versi RTM `2.2.0` dan tanggal `2026-12-28`; seluruh 141 baris FR/NFR pada snapshot dibandingkan dan cocok persis dengan baris RTM aktif. Snapshot tidak disebut sebagai status independen.

`docs/qa/RTM_PahaMIn.md` tidak diubah dan tetap berstatus `Superseded`, mengarahkan pembaca ke RTM aktif.

## 11. Files Changed

| File | Tindakan | Ringkasan |
|---|---|---|
| `docs/requirements/SKPL.md` | Diubah (sudah modified sebelum tugas) | Versi 2.3.0; batas bukti NFR-SEC-01 dan status implementasi/live FR-TASK-13 diperjelas; SHA relevan dipanjangkan. |
| `docs/design/DPPL.md` | Diubah (sudah modified sebelum tugas) | Versi 2.3.0; 14 tabel/13 entitas domain + singleton, jumlah policy, status RLS vs uji, dan FR-TASK-13 diperjelas. |
| `docs/testing/DUPL.md` | Diubah (sudah modified sebelum tugas) | Versi 2.4.0; baseline dipisah; snapshot RTM dan status per temuan disinkronkan; riwayat revisi ditambah. |
| `docs/testing/traceability-matrix.md` | Diubah | Versi 2.2.0; NFR-SEC-01, FR-TASK-13, baseline, dan batas test group direkonsiliasi. |
| `docs/testing/DUPL_PahaMIn_v2.0.0.docx` | Diubah (file untracked sebelum tugas) | Versi formal 2.4.0 dan riwayat revisi pada cover; konten hasil uji tidak diubah. |
| `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md` | Diubah | Versi 1.1.0; menetapkan RTM SSOT dan snapshot DUPL. |
| `docs/governance/RELEASE_BASELINE.md` | Diubah | Versi 1.1.0; SHA penuh dan perbedaan tag/snapshot/HEAD ditegaskan. |
| `docs/audit/DOC-CONSISTENCY-REVISION-001.md` | Dibuat | Laporan revisi ini. |

File audit terdahulu, file untracked pengguna, manual, dan dokumen arsip tetap ada. Tidak ada file code, test, database, migration, API, SKPL pendukung, DPPL pendukung, atau RTM historis yang diubah.

## 12. Before-and-After Findings Matrix

| Finding ID | Sebelum | Sesudah | Status |
|---|---|---|---|
| DOC-C01 | RTM menyebut 13 tabel/17 policy; status tabel 14 tersebar. | Semua dokumen utama membedakan 14 tabel, konfigurasi RLS, 18 policy `public`, 4 policy Storage, dan uji dua akun. | RESOLVED (dokumentasi) |
| DOC-C02 | SHA release/tag/main/audit bercampur atau berupa SHA pendek. | Konteks dan SHA penuh dicatat terpisah; remote tidak di-refresh. | RESOLVED |
| DOC-C03 | Status fallback/404/requirement terkesan satu status. | Kode, endpoint, test file, hasil live, acceptance criteria, dan ADR dipisah. | PARTIALLY RESOLVED |
| DOC-C04 | Test group dapat memberi kesan semua requirement lulus. | Mapping group dipertahankan dengan batas interpretasi; hasil historis dan jenis uji tidak diubah. | PARTIALLY RESOLVED |
| DOC-C05 | Markdown/DOCX belum dibandingkan dan versi DOCX belum sinkron. | Versi dan materi relevan diselaraskan; ekstraksi teks/table dilakukan. QA visual seluruh halaman belum tersedia. | PARTIALLY RESOLVED |
| DOC-C06 | Ada RTM aktif, snapshot DUPL, dan RTM historis tanpa aturan SSOT eksplisit. | RTM aktif menjadi SSOT; snapshot 141 baris dicocokkan; RTM lama tetap Superseded. | RESOLVED |

## 13. Cross-Document Consistency Verification

| Pemeriksaan | Hasil |
|---|---|
| ID SKPL vs RTM vs DUPL | Masing-masing 87 FR + 54 NFR; set ID sama. |
| RTM aktif vs snapshot DUPL | 141 baris requirement identik. |
| NFR-SEC-01 | 14 tabel pada semua dokumen; 18 policy `public` dan 4 Storage adalah hasil inventaris migrasi; 14 tabel dua-akun tetap `NOT RUN`. |
| FR-TASK-13 | Kode fallback ada; FastAPI endpoint tidak ada; hasil live `UNVERIFIED`; status `Partial / Needs Alignment`; ADR-13 `Proposed`. |
| Versi dokumen vs aplikasi | SKPL 2.3.0, DPPL 2.3.0, DUPL 2.4.0, RTM 2.2.0, aplikasi `v2.0.0`. Governance 1.1.0. |
| Tautan relatif pada enam Markdown yang diperiksa | Tidak ditemukan target link lokal yang hilang. |
| DOCX | Cover menyebut dokumen 2.4.0 dan aplikasi v2.0.0; 30 tabel dan 18 media gambar terdeteksi; hasil visual belum diverifikasi. |
| Kode dan Git history | Tidak berubah; tidak ada commit/tag/push/reset/clean. |

## 14. Remaining Issues

1. Uji isolasi lintas akun seluruh 14 tabel dan Storage tetap `NOT RUN`.
2. Fallback FR-TASK-13 belum diverifikasi live; ADR-13 belum diputuskan.
3. Sejumlah test group masih mengelompokkan beberapa requirement; penerimaan per acceptance criteria belum seluruhnya dapat dihitung dari bukti repository.
4. Kinerja historis, Google OAuth, system/UAT fitur yang tertunda, dan agregat test suite tidak diuji ulang.
5. DOCX membutuhkan render dan inspeksi visual per halaman untuk memastikan cover, tabel, TOC, daftar tabel/gambar, footer, dan layout setelah metadata cover berubah.
6. Status terkini remote tidak diverifikasi melalui fetch; dokumen menggunakan release baseline yang dicatat dan objek Git lokal yang tersedia.

## 15. Evidence Limitations

- Pemeriksaan migrasi adalah inspeksi statis; tidak ada koneksi atau query baru ke database live.
- Klaim katalog live `14/14 RLS` merujuk sumber historis bertanggal `2026-12-27`, tidak dijalankan ulang.
- Berkas test fallback ditemukan, tetapi test suite tidak dijalankan.
- Tidak ada screenshot atau log pengujian baru.
- DOCX dibaca secara struktural melalui ekstraksi paragraf/tabel; renderer sesuai tidak tersedia. Tidak ada klaim visual QA penuh.
- Working tree memiliki perubahan pengguna yang telah ada sebelum revisi. Laporan ini tidak mengatribusikan perubahan tersebut seluruhnya ke tugas ini.

## 16. Final Verdict

**CONDITIONAL PASS.** DOC-C01, DOC-C02, dan DOC-C06 selesai pada tingkat dokumentasi dan diperiksa ulang; DOC-C03, DOC-C04, dan DOC-C05 masih memiliki keterbatasan bukti yang dinyatakan eksplisit. Tidak ada hasil uji yang direkayasa atau dinaikkan. Penilaian ini tidak menyatakan persetujuan dosen atau bahwa seluruh requirement telah lulus.

Pekerjaan dokumentasi berhenti pada tahap ini. Tahap perbaikan lanjutan memerlukan keputusan/persetujuan pengguna setelah meninjau laporan dan gap yang tersisa.
