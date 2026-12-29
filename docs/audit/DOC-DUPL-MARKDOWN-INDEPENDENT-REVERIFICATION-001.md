# Laporan Verifikasi Ulang Independen — DUPL Markdown v2.6.1

**ID Laporan:** `DOC-DUPL-MARKDOWN-INDEPENDENT-REVERIFICATION-001`  
**Tanggal:** `2026-12-29`  
**Peran Pelaksana:** Independent Software Test Documentation Auditor  
**Objek Utama Audit:** [`docs/testing/DUPL.md`](../testing/DUPL.md) (`2.6.1`), [`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`1.3.4`), dan [`docs/audit/DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md`](DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md)  
**Mode Audit:** *Read-Only Independent Verification* (tanpa mengubah berkas eksisting, tanpa menjalankan *test suite*, tanpa operasi Git pengubah state)  
**Verdict Akhir:** **`ACCEPTED WITH RESERVATION`**

---

## 1. Executive Summary

Pemeriksaan independen terarah terhadap hasil Controlled Revision **Tahap 4A** memverifikasi secara langsung sumber repositori (`SKPL.md v2.4.1`, `traceability-matrix.md v2.3.1`, `DPPL.md v2.4.2` *[berstatus menunggu verifikasi independen]*, `DUPL_PahaMIn_v2.0.0.docx`, `test-plan.md`, `test-case.md`, berkas uji `api/tests/` serta `web/`, kode *fallback* dan produktivitas/akademik di `web/` dan `api/`, `ADR-13`, CI `.github/workflows/ci.yml`, `web/package.json`, dan objek Git lokal).

Secara substantif, **tujuan utama Tahap 4A terpenuhi secara jujur dan akurat**:
1. **Paritas `141/141` requirement** (`87 FR` + `54 NFR`) identik baris demi baris dengan [`traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.3.1` SSOT) serta [`SKPL.md`](../requirements/SKPL.md) (`v2.4.1`), tanpa ID hilang, tanpa duplikasi di `§5`, dan dengan pemisahan eksplisit `HISTORICAL REFERENCE — NOT COVERAGE`.
2. **Pemisahan statistik `209 / 212 / 214`** tepat secara matematis dan kronologis berdasarkan bukti berkas riil serta `git diff HEAD`, tanpa menaikkan definisi *working tree* (`+3` = `212`) atau klaim Word tak tereproduksi (`214/214`) menjadi `PASS`.
3. **Evaluasi `TC-LIVE-01..10`** memisahkan bukti konfigurasi DDL, laporan historis `v1.0.0`, subtes `NOT RUN`, serta `BLOCKED`, dan prosedur `TC-LIVE-10` telah menutup celah skenario yang sebelumnya dicatat pada `VER-R11-02` (sambil mempertahankan status **`NOT RUN`**).
4. **Pembersihan `DOC-R08` dan matriks `DOC-R09`** lengkap, bebas path absolut Windows, bebas tautan rusak, dan berkas di luar ruang lingkup (`DUPL_PahaMIn_v2.0.0.docx`, `SKPL.md`, `DPPL.md`, `traceability-matrix.md`, kode sumber, migrasi SQL, dan *test files*) tidak disentuh.

Meski demikian, audit independen menemukan **`5` temuan/reservasi baru (`VER-DUPL-001` sampai `VER-DUPL-005`: `3 MEDIUM`, `2 LOW`)** berupa ketidakkonsistenan referensi silang `EV-29 <-> DOC-R01/DOC-R11` dan versi usang `DOC-C01` pada register (`VER-DUPL-001`), penandaan `**Status:** Historis` yang keliru atas `RTM aktif 2.3.1` pada `DUPL §5.1` (`VER-DUPL-002`), pencampuran hitungan sementara *working tree* `212` ke tabel utama suite `DUPL` serta ketidakpresisian kecil daftar berkas `web/` di Laporan Tahap 4A §18 (`VER-DUPL-003`), ketiadaan catatan penyempitan `draftTasks: failedItems`, ketidakberhentian iterasi *fallback* oleh `cancelConfirming()`, serta celah uji unit pada `composer-task-mode.test.ts` untuk `FR-TASK-13` (`VER-DUPL-004`), serta istilah status ganda di `§4` dan ketergantungan temuan `§0` pada template GL03 eksternal (`VER-DUPL-005`). Oleh karena itu, hasil Tahap 4A dinyatakan **`ACCEPTED WITH RESERVATION`** (bukan `ACCEPTED` penuh), dan `DOC-R02`, `DOC-R08`, `DOC-R11`, serta `VER-R11-02` tetap belum layak ditutup ke `RESOLVED`.

---

## 2. Baseline dan Git State

Verifikasi langsung terhadap Git dan dokumen di ruang kerja pada waktu pemeriksaan:

| Komponen | Nilai Terverifikasi Independen | Catatan Kendali |
|---|---|---|
| **Branch Aktif dan `HEAD`** | `main` @ `f1641865fc9946b404d636727b74964e85f21675` (`2026-12-27 22:27:51 +0800`) | Remote tidak di-*fetch*; `HEAD` tetap baseline historis `209` definisi uji. |
| **Tag Lokal `v2.0.0`** | Menunjuk commit `c8a3011e3b527819b2b79b4af002d799e31db103` | Catatan `RELEASE_BASELINE.md` menyebut `origin` `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`. |
| **Staged Files** | `0` berkas (`git diff --cached --name-only` kosong) | Tidak ada staging atau commit baru. |
| **Tracked Modified (`M`)** | `6` berkas `docs/` (`DPPL.md`, `RELEASE_BASELINE.md`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `SKPL.md`, `DUPL.md`, `traceability-matrix.md`) + `15` berkas paralel pengguna di `web/` (`13` di `web/components/ruang-paham/*` termasuk `2` berkas uji `__tests__/`, serta `2` di `web/lib/stores/*`) | Perubahan paralel pengguna `web/` tidak tersentuh audit dan tidak termasuk commit baseline `HEAD`. |
| **Untracked (`??`)** | `18` entri `docs/` (termasuk `DOCUMENTATION-AUDIT-REGISTER.md`, `DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md`, `DUPL_PahaMIn_v2.0.0.docx`, `user-manual/`) + `5` berkas paralel pengguna di `web/` (`chat-empty-view.tsx`, `document-status-actions.tsx`, `document-status-indicator.tsx`, `document-summary-panel.tsx`, `use-auto-resize-textarea.ts`) | Seluruh *working tree* pengguna tetap utuh. |
| **Dokumen Terlarang Diubah pada Tahap 4A** | `0` (`DUPL_PahaMIn_v2.0.0.docx`, `SKPL.md`, `DPPL.md`, `traceability-matrix.md`, `test-plan.md`, `test-case.md`, berkas modular, source, SQL, test) | Terkonfirmasi tidak diubah pada Tahap 4A maupun pada audit *read-only* ini. |
| **Dokumen Induk Saat Ini** | `SKPL.md` `2.4.1` (`Draft`), `DPPL.md` `2.4.2` (`Draft`, pasca-Tahap 3.2 menunggu verifikasi independen), `traceability-matrix.md` `2.3.1` (`Draft` SSOT), `DUPL.md` `2.6.1` (`Draft`), `AUD-REG-001` `1.3.4` (`Draft`), `DUPL_PahaMIn_v2.0.0.docx` `2.4.0` (`Draft`) | Versi aplikasi tetap `v2.0.0` sesuai `GOV-VER-001`. |

---

## 3. Hasil Audit 141 Requirement

Pemeriksaan independen membandingkan isi [`SKPL.md`](../requirements/SKPL.md) (`v2.4.1`), [`traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.3.1`), dan `DUPL.md §5` (`v2.6.1`):
- **Kelengkapan dan Keunikan:** Ditemukan tepat **`87 FR`** dan **`54 NFR`** (`141` requirement unik) pada ketiga dokumen (`diff_skpl_rtm = []`, `dups_s5 = {}`, `0` ID hilang, dan `0` token `FR-*`/`NFR-*` tak dikenal di seluruh `DUPL.md`).
- **Paritas `RTM <-> DUPL §5`:** Seluruh `141/141` baris pada `DUPL.md §5.1.2`–`§5.1.3` identik terhadap `traceability-matrix.md v2.3.1` (`diffs = []`).
- **Kesesuaian Makna dan Status:**
  - `FR-TASK-19`, `FR-TASK-20`, dan `FR-PRIV-01` tidak lagi mencantumkan `TC-LIVE-06` di kolom kasus uji aktif; jejak lama dari `test-case.md v2.1.0` terpisah di kolom status dengan label eksplisit `HISTORICAL REFERENCE — NOT COVERAGE`.
  - `FR-DOC-15` mempertahankan catatan bahwa subpengujian pembaruan versi PDF pada `TC-LIVE-06` masih **`NOT RUN`**.
  - `FR-ACAD-01..04` dan `FR-PROD-01..02` memetakan `TC-LIVE-10` beserta catatan eksplisit **`NOT RUN`**.
  - `NFR-PERF-02` (*cold start*) terpisah sebagai `Pending Live Verification` dan tidak ditautkan ke `TC-LIVE-03` (*warm*).
  - Pengantar `§5.1.1` (`DUPL.md:187-207`) mendokumentasikan kategori `No Active Test Coverage` / `Pending Test Definition` (`FR-AUTH-06`, `7` NFR `Inspected`, `NFR-SEC-15`/`UX-06`) serta label warisan/non-atomik (`DUPL-01`, `DUPL-01_01`, `DUPL-03`, `DUPL-21`, `DUPL-UX-06`, `QA-S1-03`, `QA-S2-API`, `Pengujian 4–5`, `Lampiran A`).
- **Catatan Reservasi (`VER-DUPL-002`):** Metadata kepala `§5.1` (`DUPL.md:174`) masih menyatakan ``**Status:** Historis *(mengikuti versi [RTM aktif `2.3.1`](traceability-matrix.md)); ...``, yang kurang tepat secara semantik karena `traceability-matrix.md v2.3.1` (`L8`) sendiri berstatus **`Draft`** (bukan `Historis`).

---

## 4. Hasil Audit Statistik 209 / 212 / 214

Audit independen langsung atas seluruh berkas uji, `git show HEAD`, dan `word/document.xml` pada DOCX menghasilkan bukti eksak berikut:

### A. Verifikasi Angka `209/209` (`2026-12-27`)
- **Sumber dan Hitungan:** [`test-plan.md v2.1.0`](../testing/test-plan.md) (`L26, L36`), [`test-case.md v2.1.0`](../testing/test-case.md) (`L11–52`), serta inspeksi statis langsung pada **`HEAD` (`f1641865...`, tanggal commit `2026-12-27 22:27:51 +0800`)** membuktikan himpunan test pada baseline `2026-12-27` terdiri atas:
  - Python `unittest` (`api/tests/`): `7` berkas, **`46`** `def test_` (`10 + 3 + 6 + 3 + 3 + 17 + 4 = 46`, menggunakan `11` sub-assertion `self.subTest` di dalam metode tersebut).
  - Node `--test` (`web/tests/ruang-paham.test.mjs`): `1` berkas, **`14`** `test()`.
  - Vitest (`web/`): `37` berkas `.test.ts*`, **`149`** `it/test(` pada `HEAD` (`11 + 53 + 4 + 38 + 11 + 12 + 20 = 149`, persis sesuai `test-case.md §1.3`; nol pemakaian `.each/.skip/.only/.todo`).
- **Klasifikasi dalam `DUPL v2.6.1`:** Tepat `46 + 14 + 149 = 209` di `45` berkas, dan seluruh `15` baris `§2` dikategorikan secara jujur sebagai **`PASS historis` (`2026-12-27`, `mock`/unit lokal; tidak dijalankan ulang)**.

### B. Verifikasi Angka `212` Definisi Uji dan Evaluasi Pemisahan dari Baseline
- **Cara Hitung Aktual di *Working Tree*:** Pembacaan statis langsung atas `45` berkas uji di ruang kerja saat ini mendapati **`46` (`api/tests/`) + `14` (`web/tests/`) + `152` (`web/` Vitest) = `212` definisi uji**. Angka `212` menghitung **definisi test statis (`def test_`, `test()`, `it/test(`)** di seluruh `45` berkas, **bukan** jumlah berkas maupun hasil eksekusi baru.
- **Asal `+3` Definisi pada `TC-WEB-RAG`:** `git diff HEAD` membuktikan ketiga tambahan `it()` (`149 -> 152` dan `TC-WEB-RAG` `38 -> 41`) seluruhnya berasal dari **suntingan paralel pengguna yang belum di-commit** ke `HEAD`:
  1. `web/components/ruang-paham/__tests__/chat-workspace.test.tsx`: `2` -> `3` (`+1` *it()* collapse kartu dokumen dan `overflow-x-hidden`).
  2. `web/components/ruang-paham/__tests__/ruang-paham-a11y.test.tsx`: `4` -> `5` (`+1` *it()*).
  3. `web/lib/stores/__tests__/ruang-paham-store.test.ts`: `16` -> `17` (`+1` *it()*).
- **Status di `DUPL v2.6.1`:** `DUPL.md` (`L43`, `L69`, `L85`, `L107`) secara eksplisit tidak menyebut `212` sebagai `PASS`; `+3` kasus pada `TC-WEB-RAG` ditandai **`NOT RUN`**.
- **Rekomendasi Audit atas Penempatan `212` (`VER-DUPL-003`):** **Sebagian perlu dipisahkan dari baseline dokumentasi.** Meski pengungkapan `+3` sebagai `NOT RUN` di `DUPL v2.6.1` sudah jujur dan tidak mengelabui pembaca, memasukkan angka *working tree* yang labil (`212` / `152`) ke tabel inti `§1.1` (`Kolom Inventaris Statis Terkini`) dan kolom `Hasil Pengamatan`/`Status` `§2` membuat dokumen induk bergantung pada suntingan lokal yang belum di-commit dan mudah usang. Rekomendasi terbaik adalah menjadikan **`209`** (`45` berkas di commit `HEAD f1641865...`) sebagai satu-satunya angka inventaris di tabel resmi `§1.1`–`§2`, dan memindahkan catatan `+3` kasus paralel pengguna (`212` *working tree*, `NOT RUN`) ke catatan kaki/peringatan perubahan ruang kerja terpisah hingga di-commit dan dieksekusi.

### C. Verifikasi Klaim `214/214` (`2026-12-28` DOCX)
- **Sumber di DOCX:** Pemeriksaan `word/document.xml` di dalam [`DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) mengonfirmasi keberadaan teks *"Python 51/51 (termasuk 5 uji basis path baru), Node 14/14, dan Vitest 149/149 (37 berkas), dengan agregat 214/214"* serta rujukan eksplisit ke `api/tests/test_get_owned_document_paths.py` (`test_path1_response_not_list`, `test_path2_empty_list`).
- **Ketiadaan Berkas Sumber:** Pencarian *glob* pada ruang kerja (`[]`) dan `git log --all --full-history -- *get_owned*` (`NONE`) membuktikan `api/tests/test_get_owned_document_paths.py` **tidak ada di baseline, riwayat Git, maupun working tree**.
- **Evaluasi di `DUPL v2.6.1`:** Klaim `214/214` berhasil dikeluarkan dari agregat `PASS` (`§0`, `§1.1`, `§1.2`, `§2`) dan diklasifikasikan tegas sebagai **`UNVERIFIED / Source Claim`**.

---

## 5. Hasil Audit `TC-LIVE-01` sampai `TC-LIVE-10`

| ID Uji | Kesesuaian Prosedur, *Expected/Actual Result*, Lingkungan, Bukti, & Pemetaan | Evaluasi Kritis Auditor | Status Layak & Sesuai? |
|---|---|---|---|
| `TC-LIVE-01` (`DUPL:118`) | Memisahkan 6 tabel `QA-S3-01` (`PASS historis v1.0.0`) dari `14` tabel `v2.0.0` (`NOT RUN`), dan menyebut `14/14 rls=true` serta `18+4` *policy* sebagai bukti konfigurasi DDL bukan transaksi 2 akun. | Tepat; selaras `NFR-SEC-01` RTM dan `sprint-3-rencana-uat-keamanan.md`. | **Ya (`PARTIAL`: `PASS historis` 6 tabel; `NOT RUN` 14 tabel)** |
| `TC-LIVE-02` (`DUPL:119`) | Membatasi `10/10` luar materi dan `5/5` injeksi sebagai `PASS historis` `v1.0.0` Ollama (`QA-S3-02/03`), sementara `main` pasca-`P0` dan Cloud Gemini tetap `NOT RUN`. | Tepat; tidak memperluas hasil historis ke Cloud Gemini. | **Ya (`PASS historis` Ollama saja; `NOT RUN` `main`/Gemini)** |
| `TC-LIVE-03` (`DUPL:120`) | Mencatat spesifikasi mesin `QA-S3-04` (`Windows 10/11 Build 26300`, RTX 3050, RAM `13.86 GiB`, `qwen2.5:3b` dan `nomic-embed-text` kondisi *warm*), angka persis (`median 3.519s`, `P95 4.001s`, `PDF 6.929s`, summary `24.227s`/cache `0.591s`), kekurangan metodologi (pengulangan PDF/summary, batas timer, rumus P95), serta memisahkan **`NFR-PERF-02` (*cold start*) `NOT RUN`**. | Tepat; pemisahan *warm* vs *cold start* konsisten hingga `§5.1.3` dan `§4`. | **Ya (`PASS historis` *warm*; `NFR-PERF-02` `NOT RUN`)** |
| `TC-LIVE-04` (`DUPL:121`) | Memisahkan `5` rute awal Chrome `v1.0.0` (`maxRight=360`) dari rute `P1/P2`, Edge/Firefox `v2.0.0`, dan kepatuhan WCAG *live*; unit `p2-views.test.tsx` ditandai *mock*. | Tepat; menegaskan inspeksi kode bukan bukti WCAG dan `axe-core` tidak terpasang (`package.json`). | **Ya (`UNVERIFIED` rute `P1/P2` & WCAG *live*)** |
| `TC-LIVE-05` (`DUPL:122`) | Memisahkan panel dasar `/admin` (`2026-12-27`) dan unit *mock* `TC-WEB-ADM` dari subtes redirect *hosting* `/login -> /admin` dan `/maintenance` yang belum diuji *live*. | Tepat; selaras `FR-ADM-01..04`. | **Ya (`PARTIAL`; subtes *hosting* & `/maintenance` `NOT RUN`)** |
| `TC-LIVE-06` (`DUPL:123`) | Terbatas ke `FR-PRIV-02`, `FR-DOC-15`, `NFR-PRV-05`; mencatat 0-sisa `hapus-akun-mandiri` (`2026-12-27`) sekaligus menahan subtes versi PDF (`FR-DOC-15`) dan stopwatch `<= 10s` (`NFR-PRV-05`) tetap `NOT RUN`, serta menolak pemetaan warisan `FR-TASK-19,20`/`FR-PRIV-01`. | Tepat; selaras penuh dengan `DOC-R11-A` di RTM dan SKPL. | **Ya (`PARTIAL`; versi PDF & stopwatch `NOT RUN`)** |
| `TC-LIVE-07` (`DUPL:124`) | Google OAuth PKCE dicatat `NOT RUN` (sedangkan `Discord`/`GitHub` di Sprint 3 terpisah historis), menegaskan konfigurasi/kode bukan bukti runtime. | Tepat; selaras `FR-AUTH-02` dan `sprint-3-rencana-uat-keamanan.md §6`. | **Ya (`NOT RUN`)** |
| `TC-LIVE-08` (`DUPL:125`) | Mencakup beban browser `100` tugas/`50` agenda (`NFR-PERF-05,06`), unggah PDF, validasi ukuran/halaman, *parsing*, *retry*/error, rekomendasi AI, serta akurasi korpus `5` PDF nyata (`NFR-PERF-07`, `NFR-REL-06`), dipisahkan dari `TC-NODE-11` dan `TC-API-04..06`. | Tepat; tidak menyamakan unit/*mock* dengan integrasi/*live*. | **Ya (`NOT RUN`)** |
| `TC-LIVE-09` (`DUPL:126`) | Memisahkan **`BLOCKED`** (`NFR-SEC-15` luring / `ci.yml` belum punya audit; `NFR-UX-06` `axe-core` tidak terpasang di `package.json`) dari **`NOT RUN`** (`NFR-NET-01..03`, `NFR-UX-02`, `NFR-REL-03` `pg_cron > 10m`). | Tepat; terbukti terhadap `.github/workflows/ci.yml` dan `web/package.json`. | **Ya (`BLOCKED` / `NOT RUN` terpisah)** |
| `TC-LIVE-10` (`DUPL:127`) | Memeriksa langsung terhadap `stats.ts`, `calendar.ts`, `academic.ts`, dan `academic-store.ts`: skenario negatif (`nama`/`judul` kosong, `tanggalSelesai <= tanggalMulai`, duplikat matkul `23505`, `selesaiPada < mulaiPada`), hapus & filter lintas modul, anchor tanggal `tenggat = H` (`H 23:55 WIB` = `completedOnTime` vs `(H+1) 00:05 WIB` = `completedLate`), metrik `activeOverdue`, `WeeklyWorkloadCard` (pengecualian `DONE`/`ARCHIVED`, `>= 1200` menit, `>= 3` tugas di `[U, U+2]`), dan *hard reload* `F5`. | Langkah uji akurat secara semantik terhadap source code aktual dan tegas berstatus `NOT RUN`; namun secara prosedur formal `VER-R11-02` masih `RESOLVED-UNVERIFIED` karena belum diselaraskan ke `test-case.md` (`DOC-R05`) dan belum dijalankan. | **Ya (`NOT RUN` — prosedur selaras source code)** |

---

## 6. Hasil Audit `FR-TASK-13`

Pemeriksaan langsung atas [`confirm-tasks.ts`](../../web/lib/tasks/confirm-tasks.ts), [`web/app/api/tasks/confirm/route.ts`](../../web/app/api/tasks/confirm/route.ts), [`api/routers/tasks.py`](../../api/routers/tasks.py), [`task-draft-store.ts`](../../web/lib/stores/task-draft-store.ts), [`matrix-store.ts`](../../web/lib/stores/matrix-store.ts), [`composer-task-mode.test.ts`](../../web/lib/stores/__tests__/composer-task-mode.test.ts), [`ADR-13`](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md), `SKPL.md v2.4.1`, `DPPL.md v2.4.2`, dan `traceability-matrix.md v2.3.1` mengonfirmasi ketepatan inti dokumentasi `DUPL.md §4` (`L143`) sekaligus mengungkap keterbatasan detail tambahan (`VER-DUPL-004`):

1. **Ketidakhadiran Endpoint Backend:** `api/routers/tasks.py:98-112` hanya menyediakan `/tasks/parse` dan `/tasks/recommend` (HTTP `404` untuk `/tasks/confirm`); `route.ts` meneruskan ke FastAPI; `confirmTasks.ts:132-138` jatuh ke `{ kind: "fallback_local" }` pada HTTP `404`/`501`/`503`. **(Sesuai `DUPL.md`.)**
2. **Loop Pemrosesan dan Partial Failure:** `task-draft-store.ts:412-427` menjalankan `for (const item of draftTasks) { const ok = await addTask(...); if (ok) successCount += 1; else failedItems.push(item); }`. Karena `addTask()` menangkap galat validasi maupun error Supabase (`matrix-store.ts:472,480,485,571`) dan hanya mengembalikan `false` tanpa melempar *exception*, loop terus memproses item sesudah titik gagal (*partial save*). **(Sesuai `DUPL.md`.)**
3. **Pemanggilan dan Penanganan `syncTaskLinks()`:** `task-draft-store.ts:435-442` menempatkan `syncTaskLinks(tid, [sourceDocId])` di dalam cabang `if (failedItems.length === 0)` (tidak dipanggil saat *partial save*) dan membuang nilai kembalian `Promise<boolean>` dari `syncTaskLinks()` (`matrix-store.ts:857-863` dapat mengembalikan `false` saat error DB). **(Sesuai `DUPL.md`.)**
4. **Perbedaan `failedItems` vs `catch` / `cancelConfirming()` (Celah Detail `VER-DUPL-004`):** Pada cabang *partial save* (`failedItems.length > 0`, `L460-467`), store menetapkan `draftTasks: failedItems` (menyempitkan draf hanya ke item gagal); sebaliknya, pada cabang `catch` (`L474`) dan `cancelConfirming()` (`L188`), store membiarkan **seluruh array `draftTasks` utuh**. Lebih lanjut, `cancelConfirming()` hanya memanggil `controller?.abort()` terhadap `fetch()` `/api/tasks/confirm` (`L187`), sehingga tidak membatalkan iterasi sekuensial `addTask()` apabila *fallback* sudah terlanjur berjalan. Detail pembedaan `draftTasks: failedItems` serta batas `AbortController` ini belum eksplisit di `DUPL.md §4` (`L143`).
5. **`idempotencyKey`, Double-Submit Guard, dan Retry:** `idempotencyKey` (`activeKey`) hanya dikirim ke `confirmTasks()` (`/api/tasks/confirm`) dan tidak diteruskan ke `addTask()`. Guard saat konfirmasi aktif hanya mengandalkan `if (status === "confirming" || draftTasks.length === 0)` (`L301`). Sementara itu, `addTask()` selalu membentuk `id: crypto.randomUUID()` baru (`matrix-store.ts:500`), sehingga *retry* pasca-`catch`/batal atau klik ulang menghasilkan baris tugas baru. **(Inti risiko sesuai `DUPL.md`.)**
6. **Celah Uji Unit `composer-task-mode.test.ts` (Celah Detail `VER-DUPL-004`):** Berkas uji (`L346-372`) **hanya** menguji kasus 2 item berhasil 100% (*mock*) saat `/api/tasks/confirm` membalas `404`. Belum ada unit test untuk *partial save*, kegagalan `syncTaskLinks()`, `catch`, `cancelConfirming()`, maupun *retry*. `DUPL.md §2` (`TC-WEB-MAT`) dan `§4` perlu mengungkap batas cakupan *mock* tersebut agar lebih akurat.
7. **Status Tata Kelola:** `FR-TASK-13` tepat berstatus `Implemented (Partial)`, `ADR-13` tetap **`Proposed`**, uji *live fallback* tetap **`UNVERIFIED` / `NOT RUN`**, dan `DUPL.md` secara jujur menandai `DPPL.md v2.4.2` masih menunggu verifikasi independen.

---

## 7. Hasil Audit `DOC-R08` dan `DOC-R09`

### A. Evaluasi `DOC-R08` (Path, Tautan, Referensi, Versioning, ID, Statistik)
- **Keberhasilan:** Pemeriksaan deterministik pada `DUPL.md v2.6.1`, `AUD-REG-001 v1.3.4`, dan Laporan Tahap 4A menunjukkan `H1 = 1`, `unclosed = False`, `table_errs = []`, `broken = []`, `win = []` (`0` path Windows absolut), `bare_amp = []`, `0` token `FR/NFR` tak dikenal, serta seluruh `82/83` path repositori rujukan eksplisit benar-benar ada (kecuali tepat 1 berkas yang memang dilaporkan hilang: `api/tests/test_get_owned_document_paths.py`). Versi `DUPL.md` (`2.6.1`, `Draft`) patuh terhadap [`DOCUMENTATION_VERSIONING_POLICY.md`](../governance/DOCUMENTATION_VERSIONING_POLICY.md) (`GOV-VER-001`), terpisah dari aplikasi `v2.0.0`, dan arsip `v2.3.0` terisolasi rapi di `§6.1`.
- **Reservasi:** `VER-DUPL-002` (`DUPL §5.1 L174` menamai status `RTM aktif 2.3.1` sebagai `Historis` dan kurang jeda baris ke `L175`) dan `VER-DUPL-003` (mencampur `212` *working tree* ke tabel utama `§1.1`–`§2` serta deskripsi kurang presisi atas 15 berkas `web/` pada Laporan §18).

### B. Evaluasi `DOC-R09` (Keterbatasan Bukti pada `§4` dan `§4.1`)
- Pemeriksaan langsung `DUPL.md §4` (`12` butir) dan `§4.1` (`9` bidang wajib) mengonfirmasi bahwa seluruh **9 area wajib** terwakili dengan penjabaran *Apa yang Belum Diuji dan Status*, *Mengapa Belum Dapat Dibuktikan*, *Bukti yang Saat Ini Tersedia*, serta *Risiko dan Pengujian Dibutuhkan*:
  1. Isolasi dua akun `14` tabel dan Storage (`TC-LIVE-01` / `NFR-SEC-01`) — `PARTIAL`.
  2. Google OAuth PKCE (`TC-LIVE-07` / `FR-AUTH-02`) — `NOT RUN`.
  3. UAT *hosting* `/login -> /admin` dan `/maintenance` (`TC-LIVE-05` / `FR-ADM-01,04`) — `PARTIAL`.
  4. Benchmark browser `100` tugas, korpus `5` PDF, serta *cold start* (`TC-LIVE-08`, `TC-LIVE-03`, `NFR-PERF-02,05..07`, `NFR-REL-06`) — `NOT RUN`.
  5. Audit WCAG lintas rute `P1/P2` serta `axe-core` (`TC-LIVE-04,09` / `NFR-UX-01..06`) — `UNVERIFIED` / `Not Implemented` (`axe-core` absen di `web/package.json`).
  6. Audit kerentanan `npm audit` dan `pip-audit` (`TC-LIVE-09` / `NFR-SEC-15`) — `BLOCKED` / `NOT RUN` (absen di `.github/workflows/ci.yml`).
  7. Perilaku *timeout* `pg_cron` (`> 10m`) serta probe port LAN (`TC-LIVE-09` / `NFR-REL-03`, `NFR-NET-01..03`) — `NOT RUN`.
  8. Eksekusi *live* *fallback* `FR-TASK-13` (`DUPL-TEMP-01` / `ADR-13` `Proposed`) — `UNVERIFIED` / `NOT RUN`.
  9. UAT *live* Akademik, Kalender, dan Produktivitas (`TC-LIVE-10` / `FR-ACAD-01..04`, `FR-PROD-01..02`) — `NOT RUN`.
- **Reservasi kecil (`VER-DUPL-005`):** Penulisan kolom `Status` di `§4` baris `FR-TASK-13` (`Known limitation + UNVERIFIED live`) dan `NFR-UX-02,03,06` (`NOT RUN / BLOCKED`) menggabungkan deskripsi dengan label enum 6 status `§1`.

---

## 8. Hasil Audit Register

Pemeriksaan seluruh `35` temuan pada [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`v1.3.4`):

| Finding ID | Status di Register `v1.3.4` | Evaluasi Independen terhadap Bukti (`EV-*` & Berkas Aktual) | Penilaian |
|---|---|---|---|
| `DOC-R01` | `RESOLVED` (`L70`) | Cakupan awal RTM `§1` (`44/37/5/1` FR; `11/23/5/7/6/2` NFR) tetap `RESOLVED` berbukti `EV-10/EV-11`. **Namun**, `§6 EV-29`, `§13 1.3.4`, dan Laporan Tahap 4A §15 menyatakan `DOC-R01` diperbarui dengan `EV-29` (`§1.2`), sedangkan baris `DOC-R01` (`L70`) tidak mencantumkan `EV-29` (`VER-DUPL-001`). | **Konsisten di makna inti, inkonsisten di referensi `EV-29`** |
| `DOC-R02` | `RESOLVED-UNVERIFIED` (`L71`) | Tepat dipertahankan `RESOLVED-UNVERIFIED`: `RTM 2.3.1 <-> DUPL 2.6.1` selaras (`EV-11,14,15,21,22,29`), namun `test-case.md v2.1.0` (`DOC-R05`) belum selaras dan UAT `TC-LIVE-*` (`DOC-R09`) masih `NOT RUN`. | **Sesuai bukti** |
| `DOC-R05` | `OPEN` (`L80`) | Tepat dipertahankan `OPEN`: seluruh berkas modular (`v2.1.0`) serta `test-plan.md`/`test-case.md` (`v2.1.0`) masih tertinggal dari dokumen induk (`EV-18,29`). | **Sesuai bukti** |
| `DOC-R08` | `RESOLVED-UNVERIFIED` (`L83`) | Tepat tidak dipromosikan menjadi `RESOLVED`: path Windows dihapus & arsip `§6.1` dibuat di `DUPL 2.6.1` (`EV-29`), sementara pembersihan DOCX (`DOC-R06`) dan temuan `VER-DUPL-002`/`003` masih memerlukan tinjauan. | **Sesuai bukti** |
| `DOC-R09` | `OPEN` (`L84`) | Tepat dipertahankan `OPEN`: seluruh 9 area di `DUPL §4.1` belum dieksekusi (`EV-01,05,08,19,29`). | **Sesuai bukti** |
| `DOC-C03` | `OPEN` (`L66`) | Tepat dipertahankan `OPEN`: `ADR-13` tetap `Proposed` (`EV-19`), *live fallback* tetap `UNVERIFIED`, dan koreksi `DPPL 2.4.2` (`VER-DPPL-005`) masih menunggu verifikasi independen (`EV-05,06,19,23..29`). | **Sesuai bukti** |
| `DOC-R11` | `RESOLVED-UNVERIFIED` (`L86`) | Tepat dipertahankan `RESOLVED-UNVERIFIED` (`DOC-R11-B` / `VER-R11-02` masih `NOT RUN` dan `VER-R11-03` `OPEN`). **Catatan ketidaksinkronan:** `DOC-R11` (`L86`) mengutip `EV-29`, tetapi `§6 EV-29` (`L158`) lupa mencantumkan `DOC-R11` (`VER-DUPL-001`). | **Status sesuai; referensi silang `EV-29` kurang lengkap** |
| `VER-R11-02` | `RESOLVED-UNVERIFIED` (`L88`) | Tepat dinaikkan dari `OPEN` -> **`RESOLVED-UNVERIFIED`** (bukan `RESOLVED`): skenario negatif `FR-ACAD-01..03`, hapus/filter, `activeOverdue`, dan anchor `H` sudah ditambahkan pada `DUPL v2.6.1 §3`, namun belum diselaraskan ke `test-case.md` (`DOC-R05`) dan uji tetap `NOT RUN` (`DOC-R09`). | **Sesuai bukti** |
| `VER-DPPL-005` | `OPEN` (`L94`) | Tepat dipertahankan `OPEN`: revisi `DPPL v2.4.2` (Tahap 3.2) masih menunggu verifikasi independen setelah penolakan `FAILED` pada `EV-27` (`DOC-DPPL-INDEPENDENT-REVERIFICATION-001.md`). | **Sesuai bukti** |

*Temuan tambahan pada register (`§5 L64`):* Baris `DOC-C01` masih mencantumkan `"DUPL 2.6.0"` bukan `"DUPL 2.6.1"` (`VER-DUPL-001`).

---

## 9. Temuan Baru

| Finding ID | Severity | Lokasi Dokumen / Source | Bukti | Dampak | Rekomendasi | Status |
|---|---|---|---|---|---|---|
| `VER-DUPL-001` | `MEDIUM` | [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`§5 L64, L70, L86`, `§6 EV-29 L158`, `§13 L342`); [`DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md`](DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md) (`§15 L190`) | `§13` baris `1.3.4`, `§6 EV-29`, dan Laporan Tahap 4A §15 menyatakan `DOC-R01` diperbarui dengan `EV-29`, namun `§5 DOC-R01` (`L70`) hanya memuat `EV-10, EV-11` tanpa `EV-29` maupun lokasi `§1.2`; sebaliknya `§5 DOC-R11` (`L86`) mengutip `EV-29`, tetapi `§6 EV-29` (`L158`) tidak mencantumkan `DOC-R11`; selain itu `§5 DOC-C01` (`L64`) masih menulis `"DUPL 2.6.0"`. | Menurunkan integritas ketelusuran dua arah antara tabel temuan `§5` dan tabel bukti `§6` serta menimbulkan kesan metadata versi `DUPL` pada `DOC-C01` masih tertinggal. | Tambahkan `EV-29` pada `DOC-R01` (dan/atau catat ruang lingkup `§1.2`), tambahkan `DOC-R11` pada kolom `Finding ID` `EV-29` `§6`, serta perbarui `"DUPL 2.6.0"` -> `"DUPL 2.6.1"` pada `DOC-C01` `L64`. | `OPEN` |
| `VER-DUPL-002` | `MEDIUM` | [`docs/testing/DUPL.md`](../testing/DUPL.md) (`§5.1 L174–175`) vs [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) (`L8`) | `DUPL.md:174` menulis ``**Status:** Historis *(mengikuti versi [RTM aktif `2.3.1`](traceability-matrix.md)); status induk `DUPL.md` (`v2.6.1`) adalah `Draft`...`` tanpa spasi jeda baris di akhir `L174`. Pada `traceability-matrix.md:8`, status revisi `2.3.1` adalah **`Draft`** (*persetujuan historis hanya untuk `v2.0.0`*), bukan `Historis`. | Berisiko menimbulkan salah tafsir bagi penilai bahwa SSOT aktif `RTM v2.3.1` merupakan dokumen arsip historis dan menggabungkan dua baris metadata menjadi satu paragraf. | Ubah `L174` menjadi ``**Status:** `Draft` *(snapshot mengikuti [`traceability-matrix.md`](traceability-matrix.md) `2.3.1` `Draft` — persetujuan historis rilis `v2.0.0`); status induk `DUPL.md` (`v2.6.1`) adalah `Draft`.*  `` (dengan dua spasi jeda baris). | `OPEN` |
| `VER-DUPL-003` | `LOW` | [`docs/testing/DUPL.md`](../testing/DUPL.md) (`§0 L43`, `§1.1 L69,L77`, `§1.2 L85`, `§2 L92,L107`); [`DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md`](DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md) (`§18 L216`) | Hitungan `212` (`46 + 14 + 152`) mencampur `+3` definisi `it()` baru dari suntingan paralel pengguna yang belum di-commit (`git diff HEAD -- web/`) ke dalam tabel inventaris resmi `§1.1` & `§2` terhadap baseline `HEAD` (`209` definisi). Selain itu, Laporan §18 menyebut `15 berkas modified` di `web/components/ruang-paham/*, web/lib/stores/ruang-paham-store.ts, web/lib/stores/__tests__/ruang-paham-store.test.ts` tanpa merinci bahwa 2 di antara `13` berkas di `ruang-paham/*` adalah berkas uji `__tests__/`. | Setiap suntingan lokal pengembang atas test akan menyebabkan tabel utama `§1.1–§2` bergeser dari commit `HEAD`; uraian `git diff` pada laporan kurang presisi memisahkan komponen UI vs berkas uji. | Tetapkan **`209`** (`45` berkas di `HEAD f1641865...`) di tabel utama `§1.1–§2` sebagai baseline terdokumentasi dan pindahkan `+3` (`212` *working tree*, `NOT RUN`) ke catatan perubahan ruang kerja terpisah; perjelas daftar berkas `web/` saat pemutakhiran berikutnya. | `OPEN` |
| `VER-DUPL-004` | `MEDIUM` | [`docs/testing/DUPL.md`](../testing/DUPL.md) (`§2 TC-WEB-MAT L105`, `§4 FR-TASK-13 L143`) vs `web/lib/stores/task-draft-store.ts:185-193,301,412-478`, `web/lib/stores/matrix-store.ts:464-595,828-865`, dan `composer-task-mode.test.ts:346-372` | `DUPL.md §4 L143` mendokumentasikan loop tak berhenti, skip `syncTaskLinks()`, abaikan `false`, `catch`/`cancelConfirming()` menjaga full `draftTasks`, dan ketiadaan `idempotencyKey`, tetapi belum menjelaskan: (a) *partial save* (`failedItems.length > 0`) menyempitkan `draftTasks` ke `failedItems` (`L462`), berbeda dari `catch`/`cancelConfirming()` (`L474`/`L188`); (b) `cancelConfirming()` hanya meng-abort `fetch` `/api/tasks/confirm` dan tidak menghentikan loop *fallback* `addTask()` yang sedang berjalan; dan (c) unit test `composer-task-mode.test.ts:346-372` hanya mencakup skenario sukses `2/2` *mock*, tanpa kasus *partial save*, gagal `syncTaskLinks()`, `catch`, atau *retry*. | Pembaca dapat mengira *unit test* `FR-TASK-13` telah menguji skenario kegagalan parsial serta pembatalan *fallback*, padahal cabang tersebut sama sekali belum memiliki kasus uji. | Tambahkan ketiga rincian mekanisme `draftTasks`/`AbortController` dan keterbatasan unit test `composer-task-mode.test.ts` pada `§4 L143` dan `§2 TC-WEB-MAT L105`. | `OPEN` |
| `VER-DUPL-005` | `LOW` | [`docs/testing/DUPL.md`](../testing/DUPL.md) (`§0 L11`, `§1 L51–58`, `§4 L141,L143`) | `§4` baris `FR-TASK-13` memakai status `Known limitation + UNVERIFIED live` dan baris `NFR-UX-02,03,06` memakai `NOT RUN / BLOCKED` yang kurang seragam dengan definisi tunggal 6 enum `§1`; selain itu `§0 L11` masih menilai kepatuhan terhadap template GL03 di luar repositori yang tidak dapat diaudit ulang dari repositori. | Mengurangi keseragaman kueri otomatis status di `§4` dan menyisakan satu acuan artefak eksternal tak terverifikasi di `§0`. | Gunakan kolom status baku murni (`UNVERIFIED` / `BLOCKED` / `NOT RUN` / `PARTIAL`) di `§4` dengan catatan kualifikasi di kolom terpisah, dan tandai tabel `§0` GL03 secara jelas sebagai arsip evaluasi terhadap artefak eksternal `v2.3.0`. | `OPEN` |

---

## 10. Daftar Koreksi yang Diperlukan

Sebelum atau bersamaan dengan revisi terarah berikutnya atas [`DUPL.md`](../testing/DUPL.md) dan [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md), koreksi berikut wajib diselesaikan:

1. **Sinkronisasi Register (`VER-DUPL-001`):** Tambahkan `EV-29` pada kolom `Evidence` baris `DOC-R01` (`§5 L70`) atau sesuaikan catatan cakupan `§1.2`, tambahkan `DOC-R11` ke kolom `Finding ID` pada `§6 EV-29` (`L158`), perbarui `"DUPL 2.6.0"` -> `"DUPL 2.6.1"` pada `DOC-C01` (`L64`), serta catat temuan baru `VER-DUPL-001`–`VER-DUPL-005` dalam register.
2. **Perbaikan Status Snapshot `§5.1` (`VER-DUPL-002`):** Koreksi `**Status:** Historis ...` pada `DUPL.md L174` agar menyebut status aktual [`traceability-matrix.md`](../testing/traceability-matrix.md) (`Draft`, dengan persetujuan historis rilis `v2.0.0`) disertai spasi jeda baris sebelum `**Dokumen Terkait:**`.
3. **Pemisahan Angka Baseline `209` vs *Working Tree* `212` (`VER-DUPL-003`):** Pisahkan `+3` definisi *working tree* pengguna (`212`, `NOT RUN`) keluar dari tabel utama `§1.1`–`§2` sehingga tabel induk mencatat baseline commit `HEAD` secara stabil (`209` definisi di `45` berkas), sedangkan `+3` selisih ruang kerja tetap tercatat eksplisit pada catatan perubahan *working tree*.
4. **Penajaman Risiko `FR-TASK-13` dan Batas Unit Test (`VER-DUPL-004`):** Tambahkan pembedaan `draftTasks: failedItems` pada *partial save* vs full `draftTasks` pada `catch`/`cancelConfirming()`, ketidakberhentian iterasi *fallback* oleh `cancelConfirming()`, serta catatan bahwa `composer-task-mode.test.ts` baru menguji jalur sukses `2/2` *mock*.
5. **Penyeragaman Kolom Status `§4` (`VER-DUPL-005`):** Gunakan tepat enum `§1` pada kolom status `§4` (`UNVERIFIED` / `BLOCKED` / `NOT RUN` / `PARTIAL`) dan beri catatan batasan template GL03 eksternal pada `§0`.

---

## 11. Rekomendasi Langkah Berikutnya

1. **Tindak Lanjut Terkendali atas `VER-DUPL-001..005` (Disarankan sebelum atau terintegrasi dengan Tahap 4B):**
   - Putar revisi PATCH kecil pada `DUPL.md` (`2.6.1` -> `2.6.2`) dan `DOCUMENTATION-AUDIT-REGISTER.md` (`1.3.4` -> `1.3.5`) untuk menutup `VER-DUPL-001..005`, sekaligus memisahkan inventaris `209` (`HEAD`) vs catatan sementara `212` (*working tree*).
   - Tetapkan **`DOC-R02`**, **`DOC-R08`**, **`DOC-R11`**, dan **`VER-R11-02`** tetap `RESOLVED-UNVERIFIED` hingga berkas turunan serta QA lanjutan terpenuhi.
2. **Tahap 4B — Rekonsiliasi [`DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) (`DOC-R06`, `DOC-C04`, `DOC-C05`):**
   - Selaraskan isi DOCX terhadap `DUPL.md` termutakhir (`214/214` berstatus klaim sumber tak tereproduksi dan terpisah dari `209/209`, perbaiki `Table[1]` sampul, `core.xml`, caption `30` tabel vs `Tabel 1..28`, `Tabel 26` `[X] diterima`, skenario `TC-LIVE-01..10`, dan `§4.1`), lalu lakukan ekspor PDF serta QA visual 19 halaman.
3. **Verifikasi Ulang Independen `DPPL.md v2.4.2` (`VER-DPPL-005`, `VER-DPPL-RV-001..003`):**
   - Jalankan verifikasi independen Tahap 3.2 agar `DPPL.md v2.4.2` tidak lagi berstatus belum terverifikasi sebelum dikutip sebagai rujukan tetap lintas dokumen.
4. **Tahap 5 — Konsolidasi Modular (`DOC-R05`), Manual (`DOC-R07`), dan Pengujian Live (`DOC-R09`):**
   - Selaraskan [`test-case.md`](../testing/test-case.md) (`v2.1.0`), [`test-plan.md`](../testing/test-plan.md) (`v2.1.0`), berkas modular `docs/requirements/*.md` dan `docs/design/*.md` (`v2.1.0`), serta [`MANUAL-PENGGUNA.md`](../user-manual/MANUAL-PENGGUNA.md); putuskan `ADR-13/14/15`; lalu jalankan uji *live* terbuka (`TC-LIVE-01..10`, `npm/pip-audit`, `axe-core`) pada target aktif sebelum audit penuh **Level 3** menjelang persetujuan dosen.
