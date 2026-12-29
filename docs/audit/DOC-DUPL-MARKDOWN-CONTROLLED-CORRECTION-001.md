# Laporan Koreksi Terkendali Tahap 4A.1 — DUPL Markdown v2.6.2

**ID Laporan:** `DOC-DUPL-MARKDOWN-CONTROLLED-CORRECTION-001`  
**Tanggal:** `2026-12-29`  
**Peran Pelaksana:** Senior QA Documentation Engineer dan Software Test Documentation Auditor  
**Dokumen yang Diubah:** [`docs/testing/DUPL.md`](../testing/DUPL.md) (`2.6.1` -> `2.6.2`, `Status: Draft`) dan [`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`1.3.4` -> `1.3.5`, `Status: Draft`)  
**Dasar Audit:** [`docs/audit/DOC-DUPL-MARKDOWN-INDEPENDENT-REVERIFICATION-001.md`](DOC-DUPL-MARKDOWN-INDEPENDENT-REVERIFICATION-001.md) (`ACCEPTED WITH RESERVATION`, temuan `VER-DUPL-001` s.d. `VER-DUPL-005`)  
**Rilis Aplikasi Acuan:** PahaMIn `v2.0.0` (`HEAD` `main` `f1641865fc9946b404d636727b74964e85f21675`)  
**Verdict:** **`CORRECTED — PENDING INDEPENDENT RE-VERIFICATION`**

---

## 1. Executive Summary

Patch terkontrol **Tahap 4A.1** dilaksanakan secara terarah untuk menuntaskan lima temuan reservasi (`VER-DUPL-001` sampai `VER-DUPL-005`) dari pemeriksaan independen Tahap 4A ([`DOC-DUPL-MARKDOWN-INDEPENDENT-REVERIFICATION-001.md`](DOC-DUPL-MARKDOWN-INDEPENDENT-REVERIFICATION-001.md)) tanpa mengulang revisi menyeluruh atas [`DUPL.md`](../testing/DUPL.md), tanpa menjalankan *test suite* aplikasi, tanpa mengarang atau menaikkan hasil pengujian, serta tanpa menyentuh berkas apa pun di luar tiga berkas cakupan yang diizinkan.

Ringkasan penyelesaian kelima temuan:
1. **`VER-DUPL-001` (`MEDIUM` -> `RESOLVED-UNVERIFIED`):** Menyinkronkan penuh referensi dua arah antara `§5 Master Findings Register` (`40` temuan) dan `§6 Evidence Register` (`31` bukti) pada [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`1.3.4` -> `1.3.5`), termasuk penambahan `EV-29` pada `DOC-R01` (tanpa menghapus `EV-10, EV-11`), penambahan `DOC-R11` pada kolom `Finding ID` `EV-29` di `§6`, pembaruan referensi `"DUPL 2.6.0"` menjadi `"DUPL 2.6.1"/"2.6.2"` pada `DOC-C01` (`Status: OPEN`), serta pendaftaran `VER-DUPL-001..005` beserta bukti `EV-30` dan `EV-31` (`0` selisih `§5 -> §6` dan `0` selisih `§6 -> §5`).
2. **`VER-DUPL-002` (`MEDIUM` -> `RESOLVED-UNVERIFIED`):** Mengoreksi baris metadata `**Status:**` pada `DUPL.md §5.1` dari `Historis` menjadi `` `Draft` `` sesuai status aktual [`traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.3.1`, `Status: Draft`; persetujuan historis berlaku untuk rilis aplikasi `v2.0.0`, bukan membuat RTM `v2.3.1` berstatus `Historis`), mempertahankan `DUPL.md` sebagai `Draft`, memperbaiki jeda baris dua spasi Markdown sebelum `**Dokumen Terkait:**`, dan menjaga seluruh `141` baris requirement identik 100%.
3. **`VER-DUPL-003` (`LOW` -> `RESOLVED-UNVERIFIED`):** Menetapkan **`209` definisi uji** (`46` Python + `14` Node + `149` Vitest pada `45` berkas commit `HEAD f1641865...`, dengan `TC-WEB-RAG` = `38`) sebagai satu-satunya angka inventaris resmi pada tabel utama `§1.1`, `§1.2`, dan `§2`; memindahkan angka **`212` definisi sementara** (`+3` `it()` pada `TC-WEB-RAG` berstatus `NOT RUN`, belum masuk commit `HEAD`, bukan `PASS`) secara eksklusif ke kotak catatan perubahan *working tree* terpisah pada `§1.1`; mempertahankan **`214/214`** sebagai `UNVERIFIED / Source Claim`; serta memperjelas komposisi eksak `15` berkas `modified` di `web/` pada Register `§2` dan laporan ini.
4. **`VER-DUPL-004` (`MEDIUM` -> `RESOLVED-UNVERIFIED`):** Berdasarkan pemeriksaan *read-only* langsung terhadap source code dan unit test aktual, memperjelas lima batas jalur *fallback* `FR-TASK-13` pada `DUPL.md §4` (butir `A`–`E`), `§2 TC-WEB-MAT`, dan `§4.1`: (A) *partial failure* (`addTask()` `false` tidak menghentikan loop, `draftTasks` disempitkan ke `failedItems`); (B) `syncTaskLinks()` hanya jalan saat `failedItems.length === 0` dan nilai `false` tidak ditangani; (C) `catch` dan `cancelConfirming()` mempertahankan seluruh `draftTasks` utuh sementara `AbortController` hanya membatalkan `fetch("/api/tasks/confirm")` dan tidak menghentikan loop `addTask()` yang sudah berjalan; (D) guard klik ganda hanya `status === "confirming"`, `idempotencyKey` tidak diteruskan ke `addTask()`, UUID baru dibentuk per pemanggilan, dan *retry* berisiko duplikasi; serta (E) `web/lib/stores/__tests__/composer-task-mode.test.ts` hanya menguji sukses `2/2` *mock* pada HTTP `404` tanpa bukti unit test untuk 5 skenario gagal/batal/*retry*. `FR-TASK-13` tetap `Implemented (Partial)`, `ADR-13` tetap `Proposed`, dan *live fallback* tetap `UNVERIFIED` / `NOT RUN`.
5. **`VER-DUPL-005` (`LOW` -> `RESOLVED-UNVERIFIED`):** Menyeragamkan kolom `Status` pada tabel pekerjaan terbuka `DUPL.md §4` sehingga setiap baris (`13` baris: `7 NOT RUN`, `3 PARTIAL`, `2 BLOCKED`, `1 UNVERIFIED`) memuat tepat satu nilai dari enam enum baku `§1` dengan kolom `Catatan Kualifikasi dan Risiko` terpisah, serta menegaskan di `§0` bahwa perbandingan template GL03 adalah catatan evaluasi historis (`v2.3.0`) terhadap artefak eksternal yang tidak diverifikasi ulang di dalam repositori.

Dokumen `DUPL.md v2.6.2` **tetap berstatus `Draft` dan tidak dinyatakan final**. Kelima temuan `VER-DUPL-001..005` ditetapkan berstatus **`RESOLVED-UNVERIFIED`** menunggu verifikasi ulang independen, sedangkan `DOC-R02`, `DOC-R05`, `DOC-R08`, `DOC-R09`, `DOC-R11`, `DOC-C03`, dan `VER-DPPL-005` tidak ditutup.

---

## 2. Baseline dan Git State

Pemeriksaan kondisi Git dan versi aktual seluruh dokumen dilaksanakan sebelum penyuntingan dimulai:

| Komponen Baseline | Kondisi Awal Pra-Patch Tahap 4A.1 | Kondisi Pasca-Patch Tahap 4A.1 | Catatan Kendali |
|---|---|---|---|
| **Branch dan `HEAD`** | `main` @ `f1641865fc9946b404d636727b74964e85f21675` (`2026-12-27 22:27:51 +0800`) | `main` @ `f1641865fc9946b404d636727b74964e85f21675` *(identik)* | Tidak ada `commit`, `tag`, `push`, atau `fetch`. |
| **Tag Lokal `v2.0.0`** | Objek `b47b6269...` -> commit `c8a3011e3b527819b2b79b4af002d799e31db103` | Identik | SHA rilis tercatat di `RELEASE_BASELINE.md` untuk `origin`: `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`. |
| **Versi Aplikasi** | `v2.0.0` | `v2.0.0` *(tidak berubah)* | Dipisahkan tegas dari versi dokumen sesuai [`DOCUMENTATION_VERSIONING_POLICY.md`](../governance/DOCUMENTATION_VERSIONING_POLICY.md) (`GOV-VER-001`). |
| **`docs/testing/DUPL.md`** | `2.6.1` (`Status: Draft`; diff terhadap `HEAD`: `414+/93-`) | **`2.6.2`** (`Status: Draft`; diff terhadap `HEAD`: `430+/93-`; delta patch `+53/-37` baris) | Bump `PATCH` (`2.6.1 -> 2.6.2`) atas koreksi substantif terarah `VER-DUPL-002..005`. |
| **`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`** | `1.3.4` (`Status: Draft`, `35` temuan, `29` bukti) | **`1.3.5`** (`Status: Draft`, `40` temuan, `31` bukti; delta `+54/-34` baris) | Bump `PATCH` (`1.3.4 -> 1.3.5`) atas `VER-DUPL-001` dan pencatatan `VER-DUPL-001..005`. |
| **Dokumen Induk dan Turunan Lain (Read-Only)** | `SKPL.md` `2.4.1` (`Draft`), `DPPL.md` `2.4.2` (`Draft`, menunggu verifikasi independen), `traceability-matrix.md` `2.3.1` (`Draft` SSOT), `DUPL_PahaMIn_v2.0.0.docx` `2.4.0` (`Draft`), `test-plan.md` `2.1.0`, `test-case.md` `2.1.0` | **Tidak berubah (`0` byte tersentuh)** | `DPPL.md v2.4.2` tetap diperlakukan sebagai referensi desain pasca-Tahap 3.2 yang masih menunggu verifikasi independen. |
| **Staged Files** | `0` berkas | `0` berkas | `git diff --cached --name-only` kosong. |
| **Tracked Modified (`M`)** | `21` berkas (`6` di `docs/`, `15` paralel pengguna di `web/`) | `21` berkas (`6` di `docs/`, `15` paralel pengguna di `web/`) | Hanya `docs/testing/DUPL.md` yang berubah di antara berkas *tracked*. |
| **Untracked (`??`)** | `24` entri (`19` di `docs/`, `5` di `web/`) | `25` entri (`20` di `docs/` dengan penambahan laporan ini, `5` di `web/`) | Seluruh artefak sebelumnya dan perubahan pengguna di `web/` utuh 100%. |

### Klarifikasi Rincian `15` Berkas `Modified` dan `5` Berkas `Untracked` di `web/` (`VER-DUPL-003`)

Karena [`DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md`](DOC-DUPL-MARKDOWN-CONTROLLED-REVISION-001.md) merupakan laporan historis Tahap 4A yang berada di luar daftar `3` berkas yang diizinkan untuk diedit pada Tahap 4A.1, klarifikasi presisi atas deskripsi `git diff` pada Laporan Tahap 4A §18 didokumentasikan secara resmi pada [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`v1.3.5 §2`) dan laporan koreksi ini tanpa memodifikasi berkas laporan historis tersebut:
- **`11` berkas komponen UI `.tsx` (`modified`) di `web/components/ruang-paham/`:** `active-document-bar.tsx`, `chat-composer.tsx`, `chat-message-list.tsx`, `chat-workspace.tsx`, `cloud-ai-consent-dialog.tsx`, `composer-actions.tsx`, `composer-mode-switch.tsx`, `document-meta-controls.tsx`, `document-status-banner.tsx`, `markdown-content.tsx`, dan `pdf-attachment-card.tsx`.
- **`2` berkas uji komponen `.test.tsx` (`modified`) di `web/components/ruang-paham/__tests__/`:** `chat-workspace.test.tsx` (`+27/-0`, menyumbang `+1` `it()`) dan `ruang-paham-a11y.test.tsx` (`+96/-4`, menyumbang `+1` `it()`).
- **`1` berkas store `.ts` (`modified`):** `web/lib/stores/ruang-paham-store.ts` (`+23/-1`).
- **`1` berkas uji store `.test.ts` (`modified`):** `web/lib/stores/__tests__/ruang-paham-store.test.ts` (`+19/-0`, menyumbang `+1` `it()`).
- **`5` berkas baru pengguna (`untracked`) di `web/`:** `web/components/ruang-paham/chat-empty-view.tsx`, `web/components/ruang-paham/document-status-actions.tsx`, `web/components/ruang-paham/document-status-indicator.tsx`, `web/components/ruang-paham/document-summary-panel.tsx`, dan `web/lib/hooks/use-auto-resize-textarea.ts`.

---

## 3. Perubahan `VER-DUPL-001` — Sinkronisasi Evidence Register

Seluruh koreksi konsistensi referensi dua arah antara `§5 Master Findings Register` dan `§6 Evidence Register` telah diterapkan pada [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`v1.3.5`):

| Sub-Koreksi | Kondisi Sebelum (`v1.3.4`) | Koreksi Aktual pada `v1.3.5` | Verifikasi Pasca-Patch |
|---|---|---|---|
| **A. `DOC-R01` (`§5`)** | Kolom `Evidence` hanya mencantumkan `EV-10, EV-11` dan lokasi hanya `RTM §1 (baris 20–30), DUPL §5.1.1`, padahal `§6 EV-29` merujuk `DOC-R01`. | Menambahkan `EV-29, EV-30, EV-31` di samping bukti historis `EV-10, EV-11`, memperbarui lokasi ke `RTM §1 (baris 20–30), DUPL v2.6.2 §1.2 dan §5.1.1`, dan menjelaskan bahwa `EV-29`/`EV-31` mendukung statistik non-ganda serta paritas `DUPL §1.2` tanpa menghapus `EV-10, EV-11`. Status tetap `RESOLVED`. | Simetris dua arah (`DOC-R01 <-> EV-10, EV-11, EV-29, EV-30, EV-31`). |
| **B. `DOC-R11` pada `EV-29` (`§6`)** | `§5 DOC-R11` mengutip `EV-29`, tetapi kolom `Finding ID` pada `§6 EV-29` tidak mencantumkan `DOC-R11`. | Menambahkan `DOC-R11` pada kolom `Finding ID` `EV-29` di `§6` (`DOC-R01, DOC-R02, DOC-R05, DOC-R08, DOC-R09, DOC-R11, DOC-C03, DOC-C04, VER-R11-02`), didukung isi `EV-29` terkait perluasan prosedur `TC-LIVE-10` (`VER-R11-02` di bawah `DOC-R11`). | `EV-29` memiliki kecocokan dua arah 100% atas seluruh `9` temuan. |
| **C. `DOC-C01` (`§5`)** | Ringkasan `DOC-C01` masih merujuk `"DUPL 2.6.0"`. | Memperbarui referensi versi menjadi `` `DUPL 2.6.1`/`2.6.2` `` tanpa mengubah jejak historis dan tetap mempertahankan status **`OPEN`** karena modul turunan (`DOC-R05`) serta uji isolasi 2 akun `14` tabel (`DOC-R09`) belum selesai. | Versi mutakhir dan status tetap `OPEN`. |
| **D. Pendaftaran `VER-DUPL-001..005` dan Simetri Penuh `§5 <-> §6`** | `VER-DUPL-001..005` belum terdaftar pada `v1.3.4`; terdapat `19` asimetri minor lintas entri lama antara `§5` dan `§6`. | Mendaftarkan `VER-DUPL-001` s.d. `VER-DUPL-005` (status awal `OPEN` dari `EV-30`, diperbarui menjadi `RESOLVED-UNVERIFIED` setelah masing-masing patch selesai pada `EV-31`, dirinci pada `§5.3`), menambahkan `EV-30` (`AUDIT_REPORT` verifikasi independen Tahap 4A) dan `EV-31` (`AUTOMATED_TEST` patch Tahap 4A.1), serta menyelaraskan pencantuman ID timbal-balik pada `EV-03, EV-05..08, EV-12..19, EV-21, EV-23..26` tanpa mengubah status satu pun dari `35` temuan terdahulu. | `S5 -> S6 mismatches = []` dan `S6 -> S5 mismatches = []` lintas `40` temuan dan `31` bukti. |

---

## 4. Perubahan `VER-DUPL-002` — Koreksi Status Snapshot RTM

Pada [`docs/testing/DUPL.md`](../testing/DUPL.md) `§5.1` (`baris 190–191`), metadata status snapshot RTM telah diselaraskan dengan [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) (`baris 8`):
- **Sebelum (`v2.6.1`):** Menulis ``**Status:** Historis *(mengikuti versi [RTM aktif `2.3.1`](traceability-matrix.md)); status induk `DUPL.md` (`v2.6.1`) adalah `Draft` untuk peninjauan; bukan persetujuan dosen*`` tanpa dua spasi jeda baris Markdown sebelum `**Dokumen Terkait:**`.
- **Sesudah (`v2.6.2`):** Diubah menjadi ``**Status:** `Draft` *(mengikuti status [RTM aktif `2.3.1`](traceability-matrix.md) yang berstatus `Draft`; persetujuan historis hanya berlaku untuk rilis aplikasi `v2.0.0` dan bukan berarti RTM `v2.3.1` berstatus `Historis`; status induk `DUPL.md` `v2.6.2` — maupun `v2.6.1` sebelum patch ini — tetap `Draft` untuk peninjauan independen)*  `` dengan dua spasi jeda baris di akhir baris sebelum `**Dokumen Terkait:**`.
- **Integritas Baris Requirement:** Seluruh `141` baris requirement (`87 FR` pada `§5.1.2` dan `54 NFR` pada `§5.1.3`) sama sekali tidak diubah.

---

## 5. Perubahan `VER-DUPL-003` — Pemisahan Baseline `209` dan Working Tree `212`

Inventaris pengujian pada [`docs/testing/DUPL.md`](../testing/DUPL.md) (`v2.6.2`) telah dipisahkan secara tegas berdasarkan sumber dan status commit sehingga ketiga angka (`209`, `212`, dan `214`) tidak pernah dicampur:

| Angka | Kategori dan Makna Resmi | Rincian Komponen | Lokasi pada `DUPL.md v2.6.2` | Status |
|---:|---|---|---|---|
| **`209`** | **Inventaris Resmi Baseline Commit `HEAD`** (`f1641865fc9946b404d636727b74964e85f21675`, laporan historis `2026-12-27`) | `46` Python (`7` berkas) + `14` Node (`1` berkas) + `149` Vitest (`37` berkas, termasuk `TC-WEB-RAG` = `38`) = **`209` definisi pada `45` berkas** | Narasi `§0` (`L43`), tabel utama `§1.1` (`L65–L79`), tabel statistik `§1.2` (`L88`), serta pengantar dan tabel `§2` (`L95–L112`, baris `TC-WEB-RAG` `L109`) | `PASS` historis (`2026-12-27`, `mock`/lokal; tidak dijalankan ulang) |
| **`212`** | **Inventaris Statis *Working Tree* Sementara** (perubahan paralel pengguna yang belum masuk commit `HEAD`) | `46` Python + `14` Node + `152` Vitest = `212` definisi sementara (`+3` definisi `it()` tambahan pada `TC-WEB-RAG`: masing-masing `+1` di `chat-workspace.test.tsx`, `ruang-paham-a11y.test.tsx`, dan `ruang-paham-store.test.ts`) | **Hanya** di dalam kotak catatan terpisah `Catatan Perubahan Working Tree Sementara (Di Luar Commit Baseline HEAD — VER-DUPL-003)` pada `§1.1` (`L81–L82`) | **`NOT RUN`** *(belum di-commit ke `HEAD`, bukan hasil `PASS`)* |
| **`214`** | **Klaim Dokumen Word Sumber yang Tidak Tereproduksi** (`DUPL_PahaMIn_v2.0.0.docx`, `2026-12-28`) | Mengklaim `51` Python (`+5` basis path dari `api/tests/test_get_owned_document_paths.py`) + `14` Node + `149` Vitest = `214/214`, tetapi berkas `test_get_owned_document_paths.py` tidak ditemukan di repositori maupun riwayat Git | Catatan batas bukti `§0` (`L19, L34, L43`), baris terpisah klaim sumber `§1.1` (`L66, L75, L78`), `§1.2` (`L88`), pengantar `§2` (`L95`), dan arsip `§6.1` | **`UNVERIFIED / Source Claim`** *(dikeluarkan dari agregat `PASS`)* |

---

## 6. Perubahan `VER-DUPL-004` — Penajaman Batas Fallback `FR-TASK-13`

Pemeriksaan *read-only* langsung dilakukan kembali terhadap [`web/lib/stores/task-draft-store.ts`](../../web/lib/stores/task-draft-store.ts), [`web/lib/stores/matrix-store.ts`](../../web/lib/stores/matrix-store.ts), [`web/lib/tasks/confirm-tasks.ts`](../../web/lib/tasks/confirm-tasks.ts), [`web/app/api/tasks/confirm/route.ts`](../../web/app/api/tasks/confirm/route.ts), [`api/routers/tasks.py`](../../api/routers/tasks.py), serta berkas uji aktual [`web/lib/stores/__tests__/composer-task-mode.test.ts`](../../web/lib/stores/__tests__/composer-task-mode.test.ts) *(catatan path: spesifikasi tugas menyebut `web/components/ruang-paham/__tests__/composer-task-mode.test.ts`, sedangkan lokasi aktual berkas di repositori adalah `web/lib/stores/__tests__/composer-task-mode.test.ts`)*.

Berdasarkan bukti kode tersebut, [`DUPL.md`](../testing/DUPL.md) telah diperjelas pada `§2 TC-WEB-MAT` (`L107`), `§4` baris `FR-TASK-13; DUPL-TEMP-01` (`L149`) beserta subbagian khusus butir `A`–`E` (`L152–L158`), dan `§4.1` (`L174`):
1. **A. *Partial failure*:** Saat `/api/tasks/confirm` membalas HTTP `404`/`501`/`503` (`api/routers/tasks.py:98-112` tidak memiliki `/tasks/confirm`; `confirm-tasks.ts:132-138` mengembalikan `fallback_local`), perulangan `for (const item of draftTasks)` (`task-draft-store.ts:412-427`) tetap memproses item berikutnya meskipun suatu panggilan `addTask()` mengembalikan `false` (`matrix-store.ts:472,480,485,571`). Item gagal dikumpulkan dalam `failedItems`, dan pada cabang `failedItems.length > 0` (`task-draft-store.ts:460-467`) state `draftTasks` disempitkan menjadi `failedItems`.
2. **B. Sinkronisasi tautan dokumen (`syncTaskLinks`):** `syncTaskLinks(tid, [sourceDocId])` hanya dijalankan apabila `failedItems.length === 0` (`task-draft-store.ts:435-442`) sehingga tidak dipanggil saat *partial failure*. Pada jalur seluruh item tugas berhasil pun, nilai kembali `false` dari `syncTaskLinks()` (`matrix-store.ts:857-863`) tidak diperiksa maupun ditangani.
3. **C. `catch` dan `cancelConfirming()` vs *partial failure*:** Berbeda dengan *partial failure* yang menyempitkan `draftTasks` ke `failedItems`, cabang `catch (error)` (`task-draft-store.ts:469-478`) dan `cancelConfirming()` (`task-draft-store.ts:185-193`) mempertahankan seluruh `draftTasks` awal secara utuh. Selain itu, `cancelConfirming()` hanya memanggil `controller?.abort()` terhadap `fetch("/api/tasks/confirm")` dan **tidak menghentikan perulangan *fallback* `addTask()` yang sudah terlanjur berjalan**.
4. **D. Idempotensi dan *retry*:** Penahan klik ganda selama konfirmasi aktif hanya mengandalkan guard `status === "confirming"` (`task-draft-store.ts:301`). `idempotencyKey` tidak diteruskan ke `addTask()`, dan setiap pemanggilan `addTask()` selalu membentuk `crypto.randomUUID()` baru (`matrix-store.ts:500`), sehingga *retry* berisiko menimbulkan duplikasi apabila sebagian tugas sebelumnya sudah tersimpan.
5. **E. Batas cakupan *unit test* dan status tata kelola:** Dari `8` blok `it()` di `composer-task-mode.test.ts` (`L1–L373`), hanya `1` blok (`L346–L372`) yang menguji cabang HTTP `404` `fallback_local`, dan blok tersebut hanya menguji skenario sukses `2/2` melalui `mockInsert` (`{ error: null }`); uji galat jaringan (`L246–L273`) dan *double-submit* `idempotencyKey` (`L275–L330`) hanya menguji `fetch("/api/tasks/confirm")` sebelum masuk *fallback*. Belum terdapat bukti *unit test* untuk *partial save*, kegagalan `syncTaskLinks()`, `catch` pada *fallback*, `cancelConfirming()` saat *fallback* berjalan, maupun *retry* pasca-simpan sebagian. Dokumentasi tidak mengklaim seluruh jalur *fallback* gagal maupun mengklaim cabang belum teruji sudah lulus; klasifikasi `FR-TASK-13` tetap `Implemented (Partial)`, [`ADR-13`](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md) tetap `Proposed`, dan *live fallback* tetap `UNVERIFIED` / `NOT RUN`.

---

## 7. Perubahan `VER-DUPL-005` — Standardisasi Enum Status dan Catatan GL03

1. **Standardisasi Kolom `Status` `DUPL.md §4` (`L134–L150`) dan Sinkronisasi `§1.2` (`L90`):**
   - Tabel pekerjaan terbuka `§4` direstrukturisasi dari `4` kolom menjadi **`5` kolom** (`ID/Kebutuhan`, `Pekerjaan Terbuka`, `Status`, `Catatan Kualifikasi dan Risiko`, `Bukti untuk Menutup`).
   - Baris gabungan `NFR-UX-02,03,06` yang sebelumnya memakai status campuran `NOT RUN / BLOCKED` dipecah sesuai status subpengujian sebenarnya menjadi dua baris atomik: `NFR-UX-02,03` (`NOT RUN`) dan `NFR-UX-06` `axe-core` (`BLOCKED`).
   - Baris `FR-TASK-13; DUPL-TEMP-01` yang sebelumnya memakai `Known limitation + UNVERIFIED live` diseragamkan menjadi enum murni `UNVERIFIED` dengan seluruh konteks *known limitation* API `404` serta risiko *fallback* ditempatkan pada kolom `Catatan Kualifikasi dan Risiko` dan subbagian rincian `A`–`E`.
   - Seluruh `13` baris `§4` kini hanya berisi nilai tunggal dari 6 enum baku `§1`: `7 NOT RUN`, `3 PARTIAL`, `2 BLOCKED`, dan `1 UNVERIFIED` (konsisten dengan ringkasan `§1.2`).
2. **Penegasan Evaluasi Historis Template GL03 Eksternal pada `DUPL.md §0` (`L11–L13`):**
   - Subjudul `§0` diperbarui dan dilengkapi kotak keterangan eksplisit bahwa matriks perbandingan GL03 serta `DUPL-R01..R06` adalah **catatan evaluasi historis bertanggal `2026-12-28` (`v2.3.0`)** terhadap artefak template sumber GL03 di luar repositori, sehingga kepatuhan terhadap template eksternal tersebut **tidak diklaim telah diverifikasi ulang** pada Tahap 4A maupun Tahap 4A.1, sambil mempertahankan seluruh tabel riwayat evaluasi secara utuh.

---

## 8. Hasil Validasi 141 Requirement

Pemeriksaan deterministik independen membandingkan [`SKPL.md`](../requirements/SKPL.md) (`v2.4.1`), [`traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.3.1`), dan `DUPL.md §5` (`v2.6.2`):
- **Jumlah dan Keunikan ID:** Tepat **`87` FR unik** dan **`54` NFR unik** (**`141` requirement unik**) pada ketiga dokumen (`0` ID hilang, `0` ID duplikat pada `§5`, `0` token `FR-*`/`NFR-*` asing di seluruh `DUPL.md`).
- **Paritas Baris-demi-Baris `RTM v2.3.1 <-> DUPL v2.6.2 §5`:** **`141/141` baris identik 100%** (`diffs = 0`) baik pada seluruh kolom pemetaan kasus uji maupun kolom status verifikasi.
- **Distribusi Kategori Status (§1 RTM dan §5.1.1 DUPL):**
  - **FR (`87`):** `44` `Live Verified / + Live` (`40 + 4`), `37` `Unit Tested`, `5` `Partial / Needs Alignment`, `1` `Configured` (`44 + 37 + 5 + 1 = 87`).
  - **NFR (`54`):** `11` `Live Verified`, `23` `Unit Tested`, `5` `Partial / Needs Alignment`, `7` `Inspected`, `6` `Pending Live Verification`, `2` `Blocked / Not Implemented` (`11 + 23 + 5 + 7 + 6 + 2 = 54`).

---

## 9. Hasil Validasi Statistik 209 / 212 / 214

Validasi otomatis atas kemunculan token angka dan konsistensi penjumlahan pada [`DUPL.md`](../testing/DUPL.md) (`v2.6.2`):
- **Konsistensi Baseline `209`:** Jumlah baris suite pada `§2` adalah `7` Python (`10+3+6+3+3+17+4 = 46`) + `1` grup Node (`14`) + `7` grup Vitest (`11+53+4+38+11+12+20 = 149`) = **`209` definisi pada `45` berkas**, cocok 100% dengan tabel `§1.1`, tabel `§1.2`, dan commit `HEAD f1641865...`.
- **Isolasi Angka `212` (dan `152`):** Pencarian regex lintas seluruh `466` baris `DUPL.md v2.6.2` membuktikan token `212` dan `152` **hanya muncul pada tepat `1` lokasi**, yakni baris `82` di dalam kotak `Catatan Perubahan Working Tree Sementara (Di Luar Commit Baseline HEAD — VER-DUPL-003)` pada `§1.1`, dengan status eksplisit **`NOT RUN`** dan keterangan belum masuk commit `HEAD`.
- **Status Klaim `214/214`:** Tetap diklasifikasikan sebagai **`UNVERIFIED / Source Claim`** di seluruh lokasi rujukan (`§0`, `§1.1`, `§1.2`, `§2`, dan arsip `§6.1`) dan tidak pernah dimasukkan ke agregat `PASS`.

---

## 10. Hasil Validasi Status dan Evidence

Ringkasan pemeriksaan deterministik `14` butir wajib atas ketiga berkas cakupan (`DUPL.md v2.6.2`, `DOCUMENTATION-AUDIT-REGISTER.md v1.3.5`, dan laporan ini):

| No. | Sasaran Validasi Wajib | Hasil Pemeriksaan Deterministik | Status |
|---:|---|---|---|
| 1 | `141` requirement identik dengan RTM (`v2.3.1`) | `141/141` baris `§5.1.2`–`§5.1.3` identik terhadap `traceability-matrix.md v2.3.1` (`diffs = 0`) | **PASS** |
| 2 | Tidak ada ID requirement hilang atau duplikat | `87 FR + 54 NFR = 141` unik; `missing = 0`, `duplicates = 0` | **PASS** |
| 3 | Baseline statistik `209` konsisten di tabel utama | `46 + 14 + 149 = 209` (`45` berkas) konsisten di `§1.1`, `§1.2`, dan `§2` (`TC-WEB-RAG = 38`) | **PASS** |
| 4 | Angka `212` hanya berada di catatan *working tree* | Token `212` dan `152` hanya muncul pada `DUPL.md:82` (kotak catatan *working tree* `§1.1`) | **PASS** |
| 5 | Klaim `214` tetap `UNVERIFIED / Source Claim` | Seluruh kemunculan `214/214` berlabel klaim sumber tak tereproduksi / `UNVERIFIED` | **PASS** |
| 6 | Enam enum status konsisten pada `DUPL.md §4` | `13/13` baris `§4` memakai nilai tunggal `{PASS, FAIL, PARTIAL, NOT RUN, UNVERIFIED, BLOCKED}` (`7 NOT RUN, 3 PARTIAL, 2 BLOCKED, 1 UNVERIFIED`) | **PASS** |
| 7 | Semua referensi evidence valid | Seluruh `EV-01..EV-31` yang dirujuk di `§5` terdefinisi lengkap dengan 8 atribut baku di `§6` | **PASS** |
| 8 | `EV-29` (dan seluruh `EV-01..31`) memiliki referensi dua arah benar | `EV-29` cocok 9/9 temuan dua arah; total selisih `§5 -> §6 = 0` dan `§6 -> §5 = 0` | **PASS** |
| 9 | Seluruh tautan internal relatif valid | `0` *broken relative links* pada `DUPL.md`, `DOCUMENTATION-AUDIT-REGISTER.md`, dan laporan ini | **PASS** |
| 10 | Tidak ada path Windows absolut baru | `0` path Windows absolut (`C:\...`) pada ketiga berkas | **PASS** |
| 11 | Struktur tabel, heading, blok kode, dan prosa Markdown bersih | `0` tabel rusak, `H1 = 1`, `unclosed_fences = False`, `0` karakter `&` telanjang di prosa pada ketiga berkas | **PASS** |
| 12 | Versioning konsisten dengan `GOV-VER-001` | `DUPL.md` `2.6.2` (`Draft`), `AUD-REG-001` `1.3.5` (`Draft`), aplikasi `v2.0.0`, dokumen lain tidak berubah | **PASS** |
| 13 | Deskripsi `FR-TASK-13` sesuai *source code* dan berkas uji | Selaras dengan `task-draft-store.ts`, `matrix-store.ts`, `confirm-tasks.ts`, `route.ts`, `tasks.py`, dan `composer-task-mode.test.ts` | **PASS** |
| 14 | Tidak ada berkas di luar ruang lingkup yang berubah | Hanya `2` berkas diedit (`DUPL.md`, `DOCUMENTATION-AUDIT-REGISTER.md`) dan `1` laporan ini dibuat | **PASS** |

---

## 11. Perubahan Register

Pembaruan pada [`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) dari `v1.3.4` ke **`v1.3.5`** meliputi:
1. **Header dan `§2 Audit Baseline`:** Menaikkan versi ke `1.3.5` (`Status: Draft`), memutakhirkan versi `DUPL.md` ke `2.6.2` (`Draft`), serta memerinci komposisi eksak `15` berkas `modified` dan `5` berkas `untracked` paralel pengguna di `web/`.
2. **`§5 Master Findings Register` dan `§5.3`:**
   - Memperbaiki rujukan `DOC-C01` (`DUPL 2.6.1`/`2.6.2`, tetap `OPEN`), `DOC-R01` (`+ EV-29, EV-30, EV-31` dan lokasi `§1.2`, tetap `RESOLVED`), serta rujukan versi aktif `2.6.2` pada `DOC-C03`, `DOC-C04`, `DOC-R02`, `DOC-R05`, `DOC-R08`, `DOC-R09`, `DOC-R11`, dan `VER-R11-02` **tanpa mengubah status satu pun dari `35` temuan terdahulu**.
   - Menambahkan `5` baris temuan `VER-DUPL-001` s.d. `VER-DUPL-005` dengan status **`RESOLVED-UNVERIFIED`** (dari status awal `OPEN` pada `EV-30`) beserta tabel rincian koreksi `§5.3`.
   - Distribusi status `40` temuan pada `v1.3.5`: **`9` `RESOLVED`**, **`18` `RESOLVED-UNVERIFIED`**, dan **`13` `OPEN`**.
3. **`§6 Evidence Register`:** Menambahkan `DOC-R11` ke `EV-29`, memperkaya rincian baris kode/uji pada `EV-05` dan `EV-06` untuk `VER-DUPL-004`, menyelaraskan simetri timbal-balik `EV-08, EV-12..19, EV-21`, serta menambahkan **`EV-30`** (`DOC-DUPL-MARKDOWN-INDEPENDENT-REVERIFICATION-001.md`) dan **`EV-31`** (patch dan validasi deterministik Tahap 4A.1).
4. **`§9`, `§10`, `§11`, dan `§13`:** Memperbarui antrean verifikasi ulang independen `DUPL.md v2.6.2`, menambahkan baris riwayat audit verifikasi independen Tahap 4A (`ACCEPTED WITH RESERVATION`) dan patch Tahap 4A.1 (`CORRECTED — PENDING INDEPENDENT RE-VERIFICATION`), serta mencatat revisi `1.3.5`.

---

## 12. Temuan yang Masih Terbuka

Sesuai aturan tata kelola audit incremental, patch Tahap 4A.1 **tidak menutup** temuan lintas dokumen maupun kesenjangan eksekusi pengujian yang masih membutuhkan pekerjaan tahap lanjutan atau pemeriksaan independen:
- **Menunggu Verifikasi Ulang Independen atas Patch Tahap 4A.1 (`RESOLVED-UNVERIFIED`):** `VER-DUPL-001`, `VER-DUPL-002`, `VER-DUPL-003`, `VER-DUPL-004`, dan `VER-DUPL-005` (serta `DOC-R08`, `DOC-R02`, `DOC-R11`, dan `VER-R11-02`).
- **Menunggu Verifikasi Ulang Independen atas `DPPL.md v2.4.2`:** `VER-DPPL-005` (`OPEN`), serta `DOC-R04`, `VER-DPPL-002..004`, dan `VER-DPPL-RV-001..003` (`RESOLVED-UNVERIFIED`).
- **Tahap 4B — Rekonsiliasi dan QA Visual DOCX (`OPEN`):** `DOC-R06`, `DOC-C05`, dan bagian DOCX pada `DOC-C04` ([`DUPL_PahaMIn_v2.0.0.docx`](../testing/DUPL_PahaMIn_v2.0.0.docx) masih `v2.4.0`).
- **Sinkronisasi Berkas Modular, Kasus Uji Turunan, Tata Kelola Header, dan Manual Pengguna (`OPEN`):** `DOC-R05` (`test-case.md v2.1.0`, `test-plan.md v2.1.0`, `docs/requirements/*.md`, `docs/design/*.md`), `DOC-R07` (`MANUAL-PENGGUNA.md` / `USER_MANUAL.md`), `DOC-C02`, `DOC-C06`, `DOC-R10`, dan `VER-R11-03`.
- **Keputusan Arsitektur dan Eksekusi Pengujian *Live* / Alat Otomatis (`OPEN`):** `DOC-C01` (uji transaksi 2 akun `14` tabel), `DOC-C03` (`ADR-13` `Proposed` dan uji *fallback live* `FR-TASK-13`), serta `DOC-R09` (eksekusi `TC-LIVE-01..10`, `npm audit`/`pip-audit`, dan `axe-core`).

---

## 13. Git Safety Report

Seluruh aturan keselamatan Git dipatuhi selama pelaksanaan patch Tahap 4A.1:
1. **Tidak ada operasi Git terlarang atau destruktif:** Tidak ada eksekusi `git reset`, `git clean`, `git stash`, `git checkout`, `git restore`, `git commit`, `git tag`, `git push`, maupun `git fetch`.
2. **Perbandingan `git diff --numstat` terhadap `HEAD` (`f1641865fc9946b404d636727b74964e85f21675`) sebelum vs sesudah patch:**
   - `docs/testing/DUPL.md`: berubah dari `414+/93-` menjadi **`430+/93-`** (delta patch Tahap 4A.1 terhadap `v2.6.1`: `+53/-37` baris).
   - `5` berkas *tracked modified* lainnya di `docs/` **identik tanpa perubahan**: `docs/design/DPPL.md` (`3120+/11-`), `docs/governance/RELEASE_BASELINE.md` (`19+/11-`), `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md` (`10+/1-`), `docs/requirements/SKPL.md` (`760+/11-`), dan `docs/testing/traceability-matrix.md` (`68+/59-`).
   - `15` berkas *tracked modified* paralel pengguna di `web/` **identik 100% tanpa perubahan** (`chat-workspace.test.tsx` `27+/0-`, `ruang-paham-a11y.test.tsx` `96+/4-`, `active-document-bar.tsx` `8+/2-`, `chat-composer.tsx` `51+/24-`, `chat-message-list.tsx` `7+/7-`, `chat-workspace.tsx` `20+/31-`, `cloud-ai-consent-dialog.tsx` `4+/4-`, `composer-actions.tsx` `14+/14-`, `composer-mode-switch.tsx` `4+/4-`, `document-meta-controls.tsx` `17+/9-`, `document-status-banner.tsx` `111+/117-`, `markdown-content.tsx` `2+/2-`, `pdf-attachment-card.tsx` `4+/4-`, `ruang-paham-store.test.ts` `19+/0-`, `ruang-paham-store.ts` `23+/1-`).
3. **Berkas *Untracked* yang Dimodifikasi / Dibuat:**
   - Diedit dalam cakupan: `docs/audit/DOCUMENTATION-AUDIT-REGISTER.md` (`1.3.4` -> `1.3.5`, `+54/-34` baris).
   - Dibuat baru dalam cakupan: `docs/audit/DOC-DUPL-MARKDOWN-CONTROLLED-CORRECTION-001.md` (laporan ini).
   - Seluruh `5` berkas *untracked* pengguna di `web/` serta `18` entri *untracked* dokumentasi lainnya (termasuk `docs/testing/DUPL_PahaMIn_v2.0.0.docx` dan laporan audit terdahulu) tetap utuh dan tidak tersentuh.
