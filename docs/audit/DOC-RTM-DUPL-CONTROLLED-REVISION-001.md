# Laporan Revisi Terkontrol RTM dan DUPL PahaMIn (`DOC-RTM-DUPL-CONTROLLED-REVISION-001`)

**ID Laporan:** `DOC-RTM-DUPL-CONTROLLED-REVISION-001`  
**Tanggal:** `2026-12-29`  
**Dasar Penugasan:** Tindak lanjut temuan `DOC-R01`, `DOC-R02`, dan butir path `FR-ADM-01` pada `DOC-R10` dari [DOC-INDEPENDENT-REAUDIT-001.md](DOC-INDEPENDENT-REAUDIT-001.md)  
**Cakupan Dokumen yang Diubah:** [traceability-matrix.md](../testing/traceability-matrix.md) (`2.2.0` → `2.3.0`) dan [DUPL.md](../testing/DUPL.md) (`2.4.0` → `2.5.0`)  
**Versi Aplikasi Target:** `v2.0.0` (tag lokal `c8a3011e3b527819b2b79b4af002d799e31db103`; baseline audit `main` pada `f1641865fc9946b404d636727b74964e85f21675`)  
**Kebijakan Eksekusi:** Revisi terkontrol dokumen tanpa eksekusi ulang *test suite*, tanpa menaikkan status pengujian tanpa bukti nyata, serta tanpa menyentuh berkas di luar batas cakupan.

---

## 1. Executive Summary

Revisi terkontrol ini dilaksanakan untuk menyelesaikan tiga temuan spesifik hasil *independent re-audit* pada paket RTM aktif ([traceability-matrix.md](../testing/traceability-matrix.md)) dan dokumen induk pengujian ([DUPL.md](../testing/DUPL.md)):

1. **`DOC-R01` — Rekonsiliasi Ringkasan Status RTM (`RESOLVED`):** Hitung ringkasan pada §1 RTM (serta snapshot §5.1.1 `DUPL.md`) telah diselaraskan dengan perhitungan aktual seluruh `87 FR` dan `54 NFR` tanpa mengubah status verifikasi baris individual. Pada `FR` (`87`), koreksi dilakukan dari klaim awal `46` *Live* / `3` *Partial* menjadi **`44` *Live* (`40` `Live Verified` + `4` `+ Live`) / `5` *Partial* (`FR-AUTH-02`, `FR-TASK-13`, `FR-SET-04`, `FR-ADM-02`, `FR-ADM-04`)** karena `FR-ADM-02` dan `FR-ADM-04` sebelumnya terhitung ganda di kategori *Live*. Pada `NFR` (`54`), koreksi dilakukan dari `22` *Unit Tested* / `7` *Pending Live Verification* menjadi **`23` *Unit Tested* (memasukkan `NFR-UX-01`) / `6` *Pending Live Verification***, sementara **`NFR-REL-03`** ditempatkan tepat pada `5` *Partial / Needs Alignment*.
2. **`DOC-R02` — Kelengkapan dan Relevansi Pemetaan `TC-LIVE-01..10` (`RESOLVED` pada cakupan pemetaan RTM–DUPL §5; pembaruan `test-case.md` `DEFERRED`):** Seluruh `10` kasus uji live (`TC-LIVE-01` hingga `TC-LIVE-10`) di `DUPL.md` §3 telah diaudit kesesuaian tujuan, skenario, serta *expected result*-nya dan dipetakan ke baris `FR`/`NFR` terkait di RTM. Rujukan keliru `FR-ACAD-03` ke `TC-LIVE-06` telah dicabut dan diganti dengan **`TC-LIVE-10` (`NOT RUN`)**. Pemetaan `TC-LIVE-02`, `03`, `04`, `07`, `08`, `09`, `10` ditambahkan bersama penanda status apa adanya (`NOT RUN`, `UNVERIFIED`, `BLOCKED`, atau `PASS historis` v1.0.0) tanpa menaikkan satu pun status verifikasi.
3. **`DOC-R10` (Butir Path `FR-ADM-01`) — Presisi Path Implementasi (`RESOLVED` untuk path; bagian tata kelola `Draft` vs `Approved` `DEFERRED`):** Pola *glob* `web/app/admin/{actions,page}.ts*` pada `FR-ADM-01` diganti menjadi path eksplisit `web/app/admin/actions.ts` dan `web/app/admin/page.tsx` yang telah diverifikasi keberadaannya pada disk tanpa mengubah status implementasi maupun status verifikasi `FR-ADM-01`.
4. **Sinkronisasi Snapshot `DUPL.md` §5 & Integritas ID Kasus Uji (`RESOLVED` untuk sinkronisasi 141/141; definisi atomik berkas uji `DEFERRED`):** Bagian §5 `DUPL.md` (metadata, riwayat revisi, ringkasan §5.1.1, serta seluruh `87 FR` + `54 NFR` di §5.1.2–§5.1.3) terbukti **100% identik (`0` selisih baris)** dengan `traceability-matrix.md` `v2.3.0`. Seluruh label non-atomik atau warisan (`TC-NODE-02..14`, `TC-API-*`, `DUPL-01_01`, `DUPL-21`, `DUPL-UX-06`, `QA-S1-03`, `QA-S2-API`) dipertahankan tanpa penghapusan maupun fabrikasi skenario, serta dicatat keterbatasannya pada §1 RTM, §5.1.1 DUPL, dan Bagian 8 laporan ini.

Seluruh `11/11` pemeriksaan validasi terotomatisasi lulus, seluruh modifikasi pengguna sebelumnya dan berkas *untracked* tetap utuh, dan tidak ada satu pun berkas di luar batas cakupan yang disentuh.

---

## 2. Initial Repository and Git State

Pemeriksaan awal Git dilakukan sebelum menyentuh berkas dokumentasi (tanpa melakukan `commit`, `tag`, `push`, `fetch`, `reset`, `clean`, `stash`, atau pergantian *branch*):

| Atribut Git | Kondisi Awal (Sebelum Revisi) | Kondisi Akhir (Setelah Revisi) |
|---|---|---|
| **Branch aktif** | `main` (tracking `origin/main`) | `main` (tracking `origin/main`) |
| **`HEAD` commit** | `f1641865fc9946b404d636727b74964e85f21675` | `f1641865fc9946b404d636727b74964e85f21675` *(tidak berubah)* |
| **Staged changes** | Tidak ada (`0` berkas) | Tidak ada (`0` berkas) |
| **Modified tracked files (`M`)** | `6` berkas: `docs/design/DPPL.md`, `docs/governance/RELEASE_BASELINE.md`, `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `docs/requirements/SKPL.md`, `docs/testing/DUPL.md`, `docs/testing/traceability-matrix.md` | Tetap **`6` berkas yang sama** (`DPPL.md`, `RELEASE_BASELINE.md`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `SKPL.md` tidak berubah ukuran maupun stempel waktunya) |
| **Untracked files/folders (`??`)** | `8` entri: `docs/INVENTARIS-DOKUMENTASI.md`, `docs/audit/DOC-CONSISTENCY-AUDIT-001.md`, `docs/audit/DOC-CONSISTENCY-REVISION-001.md`, `docs/audit/DOC-INDEPENDENT-REAUDIT-001.md`, `docs/audit/audit-findings-review.md`, `docs/audit/comprehensive-project-audit.md`, `docs/testing/DUPL_PahaMIn_v2.0.0.docx`, `docs/user-manual/` | `8` entri lama utuh + `1` laporan baru yang diizinkan: `docs/audit/DOC-RTM-DUPL-CONTROLLED-REVISION-001.md` |

Pemeriksaan stempel waktu mengonfirmasi bahwa `DPPL.md`, `RELEASE_BASELINE.md`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `SKPL.md`, `test-case.md`, `test-plan.md`, dan `DUPL_PahaMIn_v2.0.0.docx` tetap memiliki stempel waktu serta panjang byte pra-revisi yang persis sama. *Working tree* tetap berstatus tidak bersih karena perubahan pra-revisi milik pengguna yang memang wajib dipertahankan.

---

## 3. Initial Findings

Berdasarkan pembacaan langsung terhadap [traceability-matrix.md](../testing/traceability-matrix.md) (`v2.2.0`), [DUPL.md](../testing/DUPL.md) (`v2.4.0`), [test-case.md](../testing/test-case.md) (`v2.1.0`), serta isi direktori `web/app/admin`, kondisi awal sebelum penyuntingan dirangkum sebagai berikut:

| ID Temuan | Kondisi Awal Terverifikasi | Dampak | Target Resolusi |
|---|---|---|---|
| **`DOC-R01`** | Tabel ringkasan §1 RTM (`v2.2.0`) dan §5.1.1 `DUPL.md` (`v2.4.0`) mencantumkan FR: `46` Live, `37` Unit, `3` Partial, `1` Configured (`87`); NFR: `11` Live, `22` Unit, `5` Partial (`NFR-UX-01` disebut di situ), `7` Inspected, `7` Pending Live (`NFR-REL-03` disebut di situ), `2` Blocked (`54`). Padahal penghitungan langsung baris menunjukkan `44/37/5/1` FR dan `11/23/5/7/6/2` NFR (`FR-ADM-02,04` berstatus `Partial`, `NFR-UX-01` berstatus `Unit Tested`, `NFR-REL-03` berstatus `Partial`). | Ringkasan kuantitatif dokumen SSOT bertentangan dengan isi barisnya sendiri. | Rekonsiliasi hitung dan daftar ID pada §1 RTM & §5.1.1 DUPL. |
| **`DOC-R02`** | Hanya `TC-LIVE-01`, `05`, `06` yang tercantum pada kolom kasus uji RTM. Tujuh kasus uji live (`TC-LIVE-02,03,04,07,08,09,10`) pada `DUPL.md` §3 tidak tertaut di RTM; `FR-ACAD-03` menunjuk `TC-LIVE-06` alih-alih `TC-LIVE-10` (`NOT RUN`); `FR-DOC-15` dan `NFR-SEC-05` belum menautkan `TC-LIVE-06` / `TC-LIVE-05`; dan `FR-TASK-19,20`, `FR-PRIV-01` mewarisi rujukan `TC-LIVE-06` dari `test-case.md` tanpa catatan penyempitan cakupan `DUPL.md` §3. | Keterlacakan dua arah antara skenario uji sistem/live (`DUPL.md` §3) dan RTM terputus; muncul risiko salah baca seolah-olah kalender diuji `TC-LIVE-06`. | Lengkapi pemetaan `TC-LIVE-01..10`, ganti `FR-ACAD-03` ke `TC-LIVE-10`, dan beri batas ruang lingkup yang jujur. |
| **`DOC-R10` (Path)** | Baris `FR-ADM-01` di RTM memakai sintaks *glob* `web/app/admin/{actions,page}.ts*` yang mencampur ekstensi `.ts` dan `.tsx`, padahal di disk (`web/app/admin/`) juga terdapat `loading.tsx` dan `user-actions.ts`. | Verifikasi path otomatis tidak cocok literal dan mencampur berkas non-target. | Pecah ke `web/app/admin/actions.ts` dan `web/app/admin/page.tsx`. |

---

## 4. `DOC-R01` Resolution — **`RESOLVED`**

Seluruh `87 FR` dan `54 NFR` dihitung ulang baris demi baris menggunakan skrip deterministik sebelum dan sesudah penyuntingan, dengan menjaga agar **tidak ada satu pun kolom `Status Verifikasi` individual (`§2` dan `§3`) yang dinaikkan atau diturunkan untuk menyesuaikan tabel ringkasan**.

### 4.1 Perbandingan Angka Sebelum dan Sesudah (RTM §1 & `DUPL.md` §5.1.1)

| Kategori Status | FR Sebelum (`2.2.0`) | FR Sesudah (`2.3.0`) | Selisih FR | NFR Sebelum (`2.2.0`) | NFR Sesudah (`2.3.0`) | Selisih NFR | Penjelasan Koreksi Berbasis Baris Aktual |
|---|---:|---:|---:|---:|---:|---:|---|
| **`Live Verified` + `Unit Tested` / `+ Live`** | `46` | **`44`** | **`-2`** | `11` | `11` | `0` | Menghilangkan penghitungan ganda `FR-ADM-02` dan `FR-ADM-04`. Total `44` terdiri atas `40` `Live Verified` murni dan `4` `+ Live` (`FR-TASK-06,10,11`, `FR-PROF-02`). |
| **`Unit Tested` *(Lokal/Mock/Sintetis)*** | `37` | `37` | `0` | `22` | **`23`** | **`+1`** | Memasukkan `NFR-UX-01` ke kelompok `Unit Tested` sesuai bunyi baris aktualnya (`**Unit Tested** (Parsial; UAT penuh rute baru Pending Live Verification)`). |
| **`Partial / Needs Alignment`** | `3` | **`5`** | **`+2`** | `5` | `5` | `0` | Pada FR: memindahkan `FR-ADM-02` dan `FR-ADM-04` bersama `FR-AUTH-02`, `FR-TASK-13`, `FR-SET-04`. Pada NFR: mengganti ID daftar ringkasan dari `NFR-UX-01` ke **`NFR-REL-03`** (`Partial / Needs Alignment` pada baris aktual). |
| **`Configured`** | `1` | `1` | `0` | `0` | `0` | `0` | `FR-AUTH-06` tetap. |
| **`Inspected`** | `0` | `0` | `0` | `7` | `7` | `0` | `NFR-SEC-09,13,16`, `NFR-NET-04,06`, `NFR-PRV-01,03` tetap. |
| **`Pending Live Verification`** | `0` | `0` | `0` | `7` | **`6`** | **`-1`** | `NFR-REL-03` tidak lagi dihitung di `Pending Live Verification` karena barisnya berstatus `Partial / Needs Alignment`. |
| **`Blocked` / `Not Implemented`** | `0` | `0` | `0` | `2` | `2` | `0` | `NFR-SEC-15` (`Blocked`) dan `NFR-UX-06` (`Not Implemented`) tetap. |
| **Total** | **`87`** | **`87`** | `0` | **`54`** | **`54`** | `0` | `44+37+5+1 = 87 FR`; `11+23+5+7+6+2 = 54 NFR`. |

### 4.2 Verifikasi Daftar ID Lengkap per Kategori

- **FR *Live Verified* / `+ Live` (`44`):** `FR-AUTH-01,03,04,05`; `FR-TASK-01,02,03,04,05,06,07,08,10,11,12`; `FR-DOC-01,02,03,05,06,09,10,12`; `FR-SUM-01,04`; `FR-CHAT-01,03,04,05,06,07`; `FR-PROF-01,02,03,04`; `FR-SET-01,02,03,07`; `FR-UI-01,02`; `FR-PRIV-02`; `FR-ADM-01,03`.
- **FR *Unit Tested* (`37`):** `FR-AUTH-07`; `FR-TASK-09,14,15,16,17,18,19,20`; `FR-ACAD-01,02,03,04`; `FR-AI-01,02`; `FR-DOC-04,07,08,11,13,14,15,16,17`; `FR-SUM-02,03,05`; `FR-CHAT-02,08,09`; `FR-PROD-01,02`; `FR-SET-05,06,08`; `FR-PRIV-01,03`.
- **FR *Partial / Needs Alignment* (`5`):** `FR-AUTH-02`, `FR-TASK-13`, `FR-SET-04`, `FR-ADM-02`, `FR-ADM-04`.
- **FR *Configured* (`1`):** `FR-AUTH-06`.
- **NFR *Live Verified* (`11`):** `NFR-PERF-01,03,04`; `NFR-SEC-03,07,08,11`; `NFR-UX-03,05`; `NFR-PRV-02,04`.
- **NFR *Unit Tested* (`23`):** `NFR-PERF-06`; `NFR-SEC-02,04,05,06,10,12,14,17,18,19`; `NFR-NET-05,07,08,09`; `NFR-UX-01,04`; `NFR-REL-01,02,04,05,07`; `NFR-PRV-06`.
- **NFR *Partial / Needs Alignment* (`5`):** `NFR-PERF-05`, `NFR-SEC-01`, `NFR-REL-03`, `NFR-REL-06`, `NFR-PRV-05`.
- **NFR *Inspected* (`7`):** `NFR-SEC-09,13,16`; `NFR-NET-04,06`; `NFR-PRV-01,03`.
- **NFR *Pending Live Verification* (`6`):** `NFR-PERF-02,07`; `NFR-NET-01,02,03`; `NFR-UX-02`.
- **NFR *Blocked / Not Implemented* (`2`):** `NFR-SEC-15` (`Blocked`), `NFR-UX-06` (`Not Implemented`).

---

## 5. `DOC-R02` Resolution — **`RESOLVED`** *(untuk pemetaan RTM ↔ DUPL §3/§5)*

Seluruh `TC-LIVE-01` sampai `TC-LIVE-10` pada [DUPL.md](../testing/DUPL.md) §3 diperiksa terhadap tujuan, data masukan, langkah pengujian, hasil yang diharapkan, hasil pengamatan, dan catatan batas bukti:

| ID Uji Live | Status di `DUPL.md` §3 | Requirement Baru / Dikoreksi di RTM | Pemetaan Eksisting Dipertahankan | Justifikasi Teknis & Batas Relevansi |
|---|---|---|---|---|
| **`TC-LIVE-01`** | `PASS historis (6 tabel); NOT RUN (14 tabel)` | **Ditambahkan:** `FR-DOC-09`, `FR-PROF-03`, `NFR-SEC-03`, `NFR-SEC-08`, `NFR-PRV-02` | `NFR-SEC-01` | Menjembatani bukti historis `QA-S3-01` (isolasi akun pemilik/Storage/RPC/anti-enumerasi `404` pada `6` tabel `v1.0.0`) ke ID `TC-LIVE-01`, sambil menegaskan bahwa uji isolasi `14` tabel `v2.0.0` tetap `NOT RUN`. `FR-AUTH-*`/`FR-DOC-*` lain yang hanya merupakan prasyarat login/CRUD tidak dipetakan massal secara membabi-buta. |
| **`TC-LIVE-02`** | `PASS historis saja` (`QA-S3-02/03`) | **Ditambahkan:** `FR-CHAT-01`, `FR-CHAT-04`, `FR-CHAT-07`, `FR-CHAT-09` *(catatan pra-`P0`)*, `NFR-SEC-11`, `NFR-REL-06`, `NFR-PRV-02` | — | Mencakup uji luar materi `10/10` (`FR-CHAT-04`), ketahanan `5/5` injeksi (`NFR-SEC-11`, `NFR-PRV-02`), dan sitasi bebas palsu (`FR-CHAT-07`, `NFR-REL-06`) pada Ollama `v1.0.0`. Pada `FR-CHAT-09` (`P0` sanitizer deterministik), ditegaskan secara eksplisit bahwa hasil `TC-LIVE-02` bersifat historis pra-`P0` dan uji ulang pasca-`P0` pada `main`/Cloud tetap `NOT RUN`. |
| **`TC-LIVE-03`** | `PASS historis v1.0.0; tidak direproduksi pada revisi ini` | **Ditambahkan:** `FR-SUM-01`, `FR-SUM-04`, `FR-CHAT-01`, `NFR-PERF-01`, `NFR-PERF-03`, `NFR-PERF-04`; **Catatan pengecualian pada:** `NFR-PERF-02` | — | Mengukur 20 chat hangat (`NFR-PERF-01`, `FR-CHAT-01`), ringkasan baru `24.227s` dan *cache* `0.591s` (`FR-SUM-01,04`, `NFR-PERF-03`), serta PDF 20 hal `6.929s` (`NFR-PERF-04`). **Temuan validasi:** `DUPL.md` §3 menulis rentang `NFR-PERF-01..04`, padahal kondisi awal `TC-LIVE-03` memakai model **warm**, sehingga `NFR-PERF-02` (*cold start* `<= 30s`) tidak terukur dan tetap `Pending Live Verification` dengan catatan pengecualian eksplisit. |
| **`TC-LIVE-04`** | `UNVERIFIED untuk rute P1/P2` (`QA-S3-06 historis`) | **Ditambahkan:** `FR-UI-01`, `NFR-UX-01`, `NFR-UX-02` *(inspeksi tema visual tanpa ukur rasio)*, `NFR-UX-03`, `NFR-UX-04` *(cakupan range; visual P1/P2 unverified)*, `NFR-UX-05` | — | Menautkan evaluasi `360px`, *dark mode*, fokus *keyboard*, dan kompatibilitas peramban lintas rute `v1.0.0` (historis `QA-S3-06`) sekaligus menyatakan seluruh rute `P1/P2` dan *mobile scroll* `h-dvh` masih `UNVERIFIED`. |
| **`TC-LIVE-05`** | `PARTIAL; subtes hosting NOT RUN` | **Ditambahkan:** `NFR-SEC-05` *(subtes hosting `/login` → `/admin` `NOT RUN`)* | `FR-ADM-01`, `FR-ADM-02`, `FR-ADM-03`, `FR-ADM-04` | Menutup hilangnya tautan `NFR-SEC-05` yang tercantum eksplisit pada kolom `Requirement ID` `TC-LIVE-05` di `DUPL.md` §3, dengan mempertahankan status `PARTIAL` / `NOT RUN` subtes *hosting*. |
| **`TC-LIVE-06`** | `PARTIAL; P2/stopwatch NOT RUN` (`Bukan bukti live akademik/kalender`) | **Dicabut dari:** **`FR-ACAD-03`**; **Ditambahkan:** `FR-DOC-15`; **Diperjelas batasnya pada:** `FR-TASK-19`, `FR-TASK-20`, `FR-PRIV-01` | `FR-PRIV-02`, `NFR-PRV-05` | `FR-ACAD-03` tidak lagi menunjuk `TC-LIVE-06`. `FR-DOC-15` (tercantum eksplisit di `DUPL.md` §3 `TC-LIVE-06`) ditambahkan dengan penanda `PARTIAL / UAT versi PDF P2 NOT RUN`. Pada `FR-TASK-19`, `FR-TASK-20`, dan `FR-PRIV-01`, rujukan `TC-LIVE-06` diberi catatan pembatas bahwa rujukan tersebut berasal dari eksekusi migrasi `202612260003` pada `test-case.md` (`v2.1.0`), sedangkan `DUPL.md` §3 membatasi `TC-LIVE-06` ke dokumen P2 dan hapus akun serta UAT UI fitur-fitur tersebut masih `NOT RUN`. |
| **`TC-LIVE-07`** | `NOT RUN` | **Ditambahkan:** `FR-AUTH-02` *(OAuth Google `NOT RUN`)* | — | Menautkan skenario Google OAuth PKCE eksternal ke `FR-AUTH-02` (`Partial / Needs Alignment`). |
| **`TC-LIVE-08`** | `NOT RUN` | **Ditambahkan:** `FR-TASK-14`, `FR-AI-01`, `NFR-PERF-05`, `NFR-PERF-06`, `NFR-PERF-07`, `NFR-REL-06` | — | Mencakup *benchmark* peramban `100` tugas + `50` agenda (`FR-TASK-14`, `NFR-PERF-05,06`) dan korpus nyata `5` PDF (`FR-AI-01`, `NFR-PERF-07`, `NFR-REL-06`) yang semuanya berstatus `NOT RUN`. |
| **`TC-LIVE-09`** | `BLOCKED audit dependency; NOT RUN lainnya` | **Ditambahkan:** `NFR-SEC-15` (`BLOCKED`), `NFR-NET-01`, `NFR-NET-02`, `NFR-NET-03`, `NFR-UX-02`, `NFR-UX-06`, `NFR-REL-03` | — | Menautkan seluruh `7` NFR target audit dependensi CVE, pembatasan port LAN, kontras WCAG / `axe-core`, dan uji tunggu pasif *cron* `pg_cron` >10 menit. |
| **`TC-LIVE-10`** | `NOT RUN` | **Ditambahkan:** `FR-ACAD-01`, `FR-ACAD-02`, **`FR-ACAD-03`** *(menggantikan `TC-LIVE-06`)*, `FR-ACAD-04`, `FR-PROD-01`, `FR-PROD-02` | — | Memulihkan keterlacakan Akademik, Kalender terintegrasi, deteksi kepadatan ujian `DT-06`, dan beban produktivitas ke `TC-LIVE-10` (`NOT RUN`). **Catatan auditor:** Langkah `TC-LIVE-10` di `DUPL.md` §3 baru menyebut CRUD semester/mata kuliah/kalender dan belum merinci rute `/produktivitas` secara khusus; keterbatasan skenario tersebut dicatat eksplisit pada `FR-PROD-01`. |

**Kepastian Anti-Inflasi Status:** Tidak satu pun dari 141 kolom `Status Verifikasi` di RTM diubah atau dinaikkan nilainya akibat penambahan ID `TC-LIVE-*`.

---

## 6. `DOC-R10` Path Correction — **`RESOLVED`** *(Butir Path `FR-ADM-01`; Bagian Tata Kelola `DEFERRED`)*

Pemeriksaan berkas aktual pada direktori `web/app/admin/` menghasilkan daftar berkas berikut:
- `web/app/admin/actions.ts` *(eksis)*
- `web/app/admin/loading.tsx` *(eksis)*
- `web/app/admin/page.tsx` *(eksis)*
- `web/app/admin/user-actions.ts` *(eksis; sudah ditautkan pada `FR-ADM-03`)*

Perbaikan dilakukan pada baris `FR-ADM-01` di [traceability-matrix.md](../testing/traceability-matrix.md) dan snapshot §5.1.2.5 [DUPL.md](../testing/DUPL.md):
- **Sebelum:** `` `web/app/admin/{actions,page}.ts*` ``
- **Sesudah:** `` `web/app/admin/actions.ts`, `web/app/admin/page.tsx` ``

Status implementasi dan status verifikasi `FR-ADM-01` (`Live Verified (/admin v1.2.0) + Unit Tested ... — Verifikasi Env Hosting Menunggu`) dipertahankan identik. Pemeriksaan di seluruh `141` baris RTM memastikan tidak ada lagi pola *brace glob* (`{...}`) pada kolom implementasi mana pun. Bagian lain dari `DOC-R10` asli pada [DOC-INDEPENDENT-REAUDIT-001.md](DOC-INDEPENDENT-REAUDIT-001.md) — yaitu penyelarasan status tata kelola `Draft` vs `Approved` lintas dokumen dan penambahan baris `Status` pada `api-contract.md` — berstatus **`DEFERRED`** karena berada di luar batas berkas yang diizinkan pada revisi ini.

---

## 7. DUPL Snapshot Synchronization — **`RESOLVED`**

Sesuai `GOV-TRC-001` ([TRACEABILITY_MAINTENANCE_GUIDELINES.md](../governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md)), RTM aktif merupakan *Single Source of Truth* (SSOT), sedangkan `DUPL.md` §5 merupakan *snapshot* yang wajib konsisten dengannya:

1. **Pembaruan Versi & Metadata:** Header [DUPL.md](../testing/DUPL.md) diperbarui menjadi versi dokumen **`2.5.0`** (`2026-12-29`, merujuk perubahan substantif sinkronisasi RTM `2.3.0` sesuai `GOV-VER-001`), tautan header ke RTM aktif ([traceability-matrix.md](../testing/traceability-matrix.md)) ditambahkan pada `**Dokumen terkait:**`, dan §6 `Riwayat revisi terkendali` ditambahkan entri `2.5.0`.
2. **Sinkronisasi Metadata & Ringkasan §5 / §5.1 / §5.1.1:** Referensi snapshot pada §5 diperbarui ke `traceability-matrix.md` versi **`2.3.0`** tanggal **`2026-12-29`**, riwayat revisi §5.1 ditambah entri `2.3.0`, dan seluruh tabel ringkasan serta catatan batas integritas label uji pada §5.1.1 disalin identik dari RTM §1.
3. **Sinkronisasi Baris `§5.1.2` (`87 FR`) dan `§5.1.3` (`54 NFR`):** Seluruh `25` baris FR/NFR yang mengalami koreksi pemetaan `TC-LIVE` atau path `FR-ADM-01` diselaraskan identik ke `DUPL.md` §5.
4. **Hasil Perbandingan Terstruktur RTM vs DUPL §5:** Perbandingan baris per baris terhadap seluruh **`141/141`** requirement (ID, ringkasan, UC/BR, rujukan DPPL, path implementasi, kasus uji, dan status verifikasi) serta tabel ringkasan §1 vs §5.1.1 menghasilkan **`0` perbedaan**.

---

## 8. Test Case ID Integrity Assessment — **`PARTIALLY RESOLVED`** *(Audit & Dokumentasi `RESOLVED`; Penyeragaman Katalog Uji `DEFERRED`)*

Seluruh label uji yang ditanyakan pada instruksi kerja telah diperiksa ke dokumen master testing, `test-case.md`, berkas QA sprint historis (`docs/qa/sprint-*.md`), `DUPL_PahaMIn_v2.0.0.docx`, dan source code uji (`web/tests/ruang-paham.test.mjs`). Tidak ada skenario fiktif yang ditambahkan, tidak ada ID yang dihapus, dan berkas `test-case.md` tetap tidak diubah.

| Label / Pola di RTM | Kemunculan di RTM | Keberadaan di `DUPL.md` §1–4 & `test-case.md` | Sumber Aktual / Sifat Label | Klasifikasi Integritas | Rekomendasi Penanganan Berikutnya |
|---|---|---|---|---|---|
| **`TC-NODE-02` s.d. `TC-NODE-14`** *(serta `TC-NODE-01`)* | `FR-AUTH-01,02,05`, `FR-TASK-02,03,07,14,15,19,20`, `FR-ACAD-01,04`, `FR-SUM-01`, `FR-CHAT-02,08`, `FR-PROF-04`, `FR-SET-02..04,07`, `FR-PRIV-01`, `NFR-PERF-05,06`, `NFR-SEC-04,10,17`, `NFR-PRV-05` *(catatan: `TC-NODE-04,05` tidak disebut eksplisit di RTM)* | Hanya didefinisikan sebagai **2 baris grup**: `TC-NODE-01..11` dan `TC-NODE-12..14` pada `DUPL.md` §2 dan `test-case.md` §1.2. | Merujuk secara berurutan ke 14 blok `test(...)` di `web/tests/ruang-paham.test.mjs`: `#01 chatRequestSchema`, `#02 sendChatQuestion`, `#03 processDocument/summaryRequestSchema`, `#04 CSRF` *(tak disebut di RTM)*, `#05 client summary helpers` *(tak disebut di RTM)*, `#06 auth schema`, `#07 profileSchema`, `#08 matrix schema/BR-01`, `#09 settings/feedback`, `#10 academic schemas`, `#11 lifecycle & 100-task`, `#12 P2 dependency/recurrence`, `#13 P2 calendar DT-06/100-task`, `#14 P2 export JSON/CSV`. | **Sub-kasus terindeks dalam grup uji (`Grup Pengujian Belum Dirinci Atomik di Katalog`)** | Pertahankan di RTM; saat revisi `test-case.md` dan `DUPL.md` §2 nanti diizinkan, pecah tabel menjadi `TC-NODE-01`..`TC-NODE-14` satu baris per blok `test()`. |
| **`TC-API-*`** | `NFR-REL-01` (`TC-API-*, vitest, tsc --noEmit`) | Tidak ada ID literal `TC-API-*` di `DUPL.md` §2 atau `test-case.md`; kedua katalog mendefinisikan `TC-API-01` s.d. `TC-API-07`. | Merujuk kolektif ke seluruh 7 grup uji Python/FastAPI (`api/tests/test_*.py`). | **Singkatan grup (*wildcard*)** | Pertahankan sementara; gantikan ke daftar eksplisit `TC-API-01..07` bila konsolidasi katalog dilakukan. |
| **`DUPL-01` & `DUPL-03`** | `FR-AUTH-02..05`, `FR-DOC-02,05,10,12`, `NFR-SEC-07`, `NFR-PRV-04` | `DUPL-01` disebut sepintas di `DUPL.md` §2.3 (baris GL03); `DUPL-03` hanya ada di RTM/DOCX; keduanya tidak ada di `test-case.md`. | Merujuk tabel pengujian integrasi `Pengujian DUPL-01` (Login & Pendaftaran) dan `Pengujian DUPL-03` (Unggah PDF) pada `DUPL_PahaMIn_v2.0.0.docx`. | **Referensi grup historis DOCX GL03** | Pertahankan sebagai jejak historis dokumen Word formal. |
| **`DUPL-01_01`** | `FR-AUTH-06`, `FR-AUTH-07` | Tidak ada di `DUPL.md` §1–4, `test-case.md`, `docs/qa/*`, maupun `DUPL_PahaMIn_v2.0.0.docx`. | Kemungkinan label sub-butir warisan dari skenario `DUPL-01` (opsi verifikasi email / lupa sandi) yang tidak ikut dimigrasi ke tabel `DUPL.md` atau `test-case.md`. | **Alias / ID warisan belum terdefinisi secara atomik** | Jangan dihapus; petakan resmi ke `TC-WEB-AUTH` / subkasus eksplisit saat audit `test-case.md`. |
| **`DUPL-21`** | `FR-TASK-06` (`TC-WEB-MAT (matrix-store.test.ts), DUPL-21`) | Tidak ada di `DUPL.md` §1–4, `test-case.md`, `docs/qa/*`, maupun `DUPL_PahaMIn_v2.0.0.docx`. | Kemungkinan label lama terkait aturan bisnis `BR-21` (*optimistic locking*) atau skenario uji Matriks Tugas warisan pra-konsolidasi. | **Alias / ID warisan belum terdefinisi secara atomik** | Jangan dihapus; konfirmasi atau padankan ke subkasus `TC-WEB-MAT` pada pemutakhiran katalog berikutnya. |
| **`DUPL-UX-06`** | `NFR-UX-06` (`TC-LIVE-09 ...; referensi historis DUPL-UX-06`) | Tidak ada di `DUPL.md` §1–4, `test-case.md`, `docs/qa/*`, maupun `DUPL_PahaMIn_v2.0.0.docx`. | Meniru penomoran ID kebutuhan `NFR-UX-06` (*audit `axe-core`*) sebagai penanda pengujian yang belum diimplementasikan. | **Alias / placeholder ID belum terdefinisi secara atomik** | Jangan dihapus; kini sudah dipasangkan ke `TC-LIVE-09` (`NOT RUN`). |
| **`QA-S1-03`** | `FR-AUTH-03` (`DUPL-01 (QA-S1-03)`) | Tidak terdaftar sebagai ID di tabel `DUPL.md` §2–3 maupun `test-case.md`. | Terdefinisi eksplisit di [sprint-1-auth-db-matriks-backend.md](../qa/sprint-1-auth-db-matriks-backend.md) baris 13: *"`QA-S1-03`: Login dengan kredensial salah / belum terkonfirmasi"* (`FR-AUTH-03`, `NFR-SEC-05`, `PASS`). | **Referensi historis kasus uji spesifik Sprint 1** | Valid dan dapat ditelusuri ke berkas `docs/qa/sprint-1-auth-db-matriks-backend.md`. |
| **`QA-S2-API`** | `NFR-SEC-14` (`TC-API-06, TC-API-07, QA-S2-API`) | Tidak terdaftar sebagai ID tunggal di `DUPL.md` §2–3 maupun `test-case.md`. | Awalan grup untuk `QA-S2-API-01` s.d. `QA-S2-API-05` di [sprint-2-integrasi-rag-e2e.md](../qa/sprint-2-integrasi-rag-e2e.md) baris 25–32 (`NFR-NET-08`, CSRF, `NFR-SEC-02`, `FR-CHAT-02`, `NFR-SEC-10`, `DD-04`, `NFR-SEC-03`). **Catatan auditor:** Daftar `QA-S2-API-01..05` pada dokumen Sprint 2 tersebut sebenarnya tidak menyebut `NFR-SEC-14` secara eksplisit di kolom targetnya (`NFR-SEC-14` teruji langsung oleh `TC-API-06,07`). | **Awalan grup referensi historis Sprint 2** | Pertahankan tanpa dihapus; klarifikasi keterkaitan persis `QA-S2-API-01..05` vs `NFR-SEC-14` saat konsolidasi QA berikutnya. |

*(Catatan tambahan: `Pengujian 4` / `Pengujian 4–5` pada `FR-PROF-01`, `FR-SET-02,03,07` merujuk daftar uji manual pada [sprint-3-rencana-uat-keamanan.md](../qa/sprint-3-rencana-uat-keamanan.md), sedangkan `Lampiran A` pada `FR-CHAT-06,07` dan `FR-PROF-02` merujuk lampiran tangkapan layar pada DOCX GL03.)*

---

## 9. Automated Validation Results

Skrip validasi Python deterministik dijalankan sesudah seluruh penyuntingan [traceability-matrix.md](../testing/traceability-matrix.md) dan [DUPL.md](../testing/DUPL.md) selesai:

| # | Kriteria Validasi (Bagian 9 Penugasan) | Hasil Terukur | Status Verifikasi |
|---|---|---|---|
| **1** | Tepat `87 FR` di RTM dan snapshot `DUPL.md` §5 | `87 FR` (`87` unik) di RTM; `87 FR` (`87` unik) di `DUPL.md` §5 | **VERIFIED** |
| **2** | Tepat `54 NFR` di RTM dan snapshot `DUPL.md` §5 | `54 NFR` (`54` unik) di RTM; `54 NFR` (`54` unik) di `DUPL.md` §5 | **VERIFIED** |
| **3** | Tidak ada ID ganda atau hilang | `0` duplikat FR; `0` duplikat NFR; urutan dan himpunan ID `141/141` identik antara RTM dan `DUPL.md` §5 | **VERIFIED** |
| **4** | Ringkasan status cocok dengan hasil perhitungan baris | `44/37/5/1` FR (`87`) dan `11/23/5/7/6/2` NFR (`54`) identik di RTM §1, `DUPL.md` §5.1.1, dan agregasi langsung `141` baris (`FR-ADM-02,04` di `Partial`; `NFR-UX-01` di `Unit Tested`; `NFR-REL-03` di `Partial`) | **VERIFIED** |
| **5** | `TC-LIVE-01` sampai `TC-LIVE-10` telah diperiksa dan tertaut | `TC-LIVE-01` (`6` baris), `TC-LIVE-02` (`7`), `TC-LIVE-03` (`6` tertaut + `1` catatan pengecualian *warm* di `NFR-PERF-02`), `TC-LIVE-04` (`6`), `TC-LIVE-05` (`5`), `TC-LIVE-06` (`6` — terdisambiguasi untuk P2 non-akademik), `TC-LIVE-07` (`1`), `TC-LIVE-08` (`6`), `TC-LIVE-09` (`7`), `TC-LIVE-10` (`6`) | **VERIFIED** |
| **6** | `FR-ACAD-03` tidak lagi menunjuk `TC-LIVE-06` | Baris `FR-ACAD-03` memuat `` `TC-WEB-SETPRIV` (`p2-calendar-export-i18n.test.ts`), `TC-WEB-MAT` (`p2-views.test.tsx`), `TC-LIVE-10` (`NOT RUN` — UAT UI/live kalender) ``; `0` kemunculan `TC-LIVE-06` | **VERIFIED** |
| **7** | Path `FR-ADM-01` eksplisit dan benar | Memuat `web/app/admin/actions.ts` dan `web/app/admin/page.tsx`; kedua berkas terverifikasi eksis di filesystem (`0` *brace glob* tersisa di seluruh 141 baris) | **VERIFIED** |
| **8** | Snapshot `DUPL.md` §5 identik dengan RTM | `0` perbedaan antar-baris dari `141/141` baris dan `0` perbedaan pada tabel ringkasan §1 vs §5.1.1 | **VERIFIED** |
| **9** | Tidak ada status pengujian yang dinaikkan tanpa bukti | Tidak satu pun kolom `Status Verifikasi` di `141` baris dinaikkan; seluruh `NOT RUN`, `UNVERIFIED`, `BLOCKED`, `Partial`, dan `PASS historis` tetap dipertahankan | **VERIFIED** |
| **10** | Tidak ada file di luar cakupan yang diedit | Dari seluruh berkas terlacak Git, hanya `docs/testing/traceability-matrix.md` dan `docs/testing/DUPL.md` yang disentuh (terkonfirmasi via stempel waktu); seluruh `6` tautan relatif di RTM dan `7` tautan relatif di DUPL valid (`0` rusak) | **VERIFIED** |
| **11** | Seluruh perubahan pengguna & berkas *untracked* dipertahankan | `SKPL.md`, `DPPL.md`, `RELEASE_BASELINE.md`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md`, serta `8` berkas/direktori *untracked* lama tetap utuh sesuai ukuran & stempel waktu pra-revisi | **VERIFIED** |

---

## 10. Remaining Issues and Evidence Gaps

Revisi terkontrol ini secara sengaja tidak menyentuh berkas di luar RTM dan `DUPL.md` Master Markdown. Oleh karena itu, temuan dan kesenjangan berikut tetap **terbuka / `DEFERRED`** di tingkat paket dokumentasi proyek:

1. **Ketidaksinkronan Berkas Turunan (`test-case.md` & `test-plan.md`, `DOC-R05`):** [test-case.md](../testing/test-case.md) (`v2.1.0`) belum memiliki entri `TC-LIVE-10`, masih menggabungkan fitur `P2` + akademik ke `TC-LIVE-06`, serta masih menandai `TC-LIVE-01` tanpa catatan eksplisit `NOT RUN` untuk `14` tabel; [test-plan.md](../testing/test-plan.md) (`v2.1.0`) masih berstatus `Approved` pada SHA `37d39cf`.
2. **Kontradiksi Internal `SKPL.md`, `DPPL.md`, `DUPL_PahaMIn_v2.0.0.docx`, dan `MANUAL-PENGGUNA.md` (`DOC-R03`, `DOC-R04`, `DOC-R06`, `DOC-R07`, `DOC-R08`, `DOC-R09`, bagian tata kelola `DOC-R10`):** Seluruh berkas tersebut dijaga tidak tersentuh pada revisi ini sesuai pembatasan cakupan (`SKPL.md` §9 vs §5, `DPPL.md` §5.3 `Logo 5x` & `13` tabel, `DUPL_PahaMIn_v2.0.0.docx` `2.4.0` + QA visual belum lengkap, tautan RTM salah di `MANUAL-PENGGUNA.md`, serta status `Draft` vs `Approved`).
3. **Kesenjangan Teknis Skenario Uji Live:**
   - `FR-TASK-19`, `FR-TASK-20`, dan `FR-PRIV-01` belum memiliki kasus uji `TC-LIVE-*` tersendiri setelah `DUPL.md` §3 memfokuskan `TC-LIVE-06` pada pembaruan versi PDF (`FR-DOC-15`) dan hapus akun (`FR-PRIV-02`, `NFR-PRV-05`) serta memisahkan Akademik/Kalender ke `TC-LIVE-10`.
   - `TC-LIVE-03` di `DUPL.md` §3 mencantumkan rentang `NFR-PERF-01..04`, namun skenario pengujiannya hanya dijalankan dengan model kondisi *warm* (sehingga `NFR-PERF-02` *cold start* `<= 30s` tetap belum teruji).
   - `TC-LIVE-10` di `DUPL.md` §3 mencantumkan `FR-PROD-01..02` di kolom *Requirement ID*, tetapi langkah pengujiannya belum merinci inspeksi langsung rute `/produktivitas`.
   - Ketiadaan pemetaan *acceptance criteria* secara atomik per baris (`SKPL` -> `RTM` -> `DUPL`) dan status `NOT RUN` / `UNVERIFIED` / `BLOCKED` pada uji `14` tabel dua akun (`TC-LIVE-01`), Google OAuth (`TC-LIVE-07`), *benchmark* 100 tugas/5 PDF (`TC-LIVE-08`), `npm/pip-audit`, port LAN, `axe-core`, *cron* >10 menit (`TC-LIVE-09`), UAT rute `P1/P2` (`TC-LIVE-04`, `TC-LIVE-10`), *hosting* `/login -> /admin` & `/maintenance` (`TC-LIVE-05`), *stopwatch* hapus akun (`TC-LIVE-06`), serta fallback live `FR-TASK-13` + keputusan `ADR-13` (`Proposed`).

---

## 11. Files Changed

Hanya dua berkas dalam cakupan yang disunting, plus satu laporan audit ini yang dibuat:

| Berkas | Aksi | Perubahan Versi | Ringkasan Perubahan |
|---|---|---|---|
| [docs/testing/traceability-matrix.md](../testing/traceability-matrix.md) | Diubah (*Modified*) | `2.2.0` → `2.3.0` | Koreksi tabel ringkasan §1 (`44/37/5/1` FR; `11/23/5/7/6/2` NFR), catatan integritas label kasus uji, pemetaan `TC-LIVE-01..10` termasuk `FR-ACAD-03 -> TC-LIVE-10`, serta pemecahan path `FR-ADM-01` ke `web/app/admin/actions.ts` dan `web/app/admin/page.tsx`. |
| [docs/testing/DUPL.md](../testing/DUPL.md) | Diubah (*Modified*) | `2.4.0` → `2.5.0` | Pembaruan metadata versi `2.5.0`, penambahan entri §6 `Riwayat revisi terkendali`, dan sinkronisasi penuh §5 (`§5.1`, `§5.1.1`, `§5.1.2`, `§5.1.3`) agar identik `141/141` baris dan ringkasan terhadap `traceability-matrix.md` `2.3.0`. |
| [docs/audit/DOC-RTM-DUPL-CONTROLLED-REVISION-001.md](DOC-RTM-DUPL-CONTROLLED-REVISION-001.md) | Dibuat (*Created*) | — | Laporan hasil revisi terkontrol, validasi, integritas ID uji, dan kondisi Git. |

---

## 12. Files Preserved

Seluruh berkas di luar batas revisi tetap utuh tanpa satu byte pun perubahan, meliputi:
- **Perubahan pengguna sebelumnya (`M`) yang tetap terjaga:** `docs/requirements/SKPL.md`, `docs/design/DPPL.md`, `docs/governance/RELEASE_BASELINE.md`, `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md`.
- **Berkas referensi & pengujian lain yang sengaja tidak disentuh:** `docs/testing/DUPL_PahaMIn_v2.0.0.docx`, `docs/testing/test-case.md`, `docs/testing/test-plan.md`, `docs/requirements/*.md`, `docs/design/*.md`, `docs/user-manual/*`, seluruh ADR, seluruh berkas `docs/audit/` sebelumnya, serta seluruh source code aplikasi, migrasi SQL, dan berkas unit test.

---

## 13. Final Verdict

| Ruang Lingkup Penilaian | Klasifikasi | Keterangan |
|---|---|---|
| **`DOC-R01` (Rekonsiliasi Ringkasan RTM & DUPL §5.1.1)** | **`RESOLVED`** | `44/37/5/1` FR (`87`) dan `11/23/5/7/6/2` NFR (`54`) cocok sempurna dengan baris aktual tanpa mengubah status individual. |
| **`DOC-R02` (Pemetaan `TC-LIVE-01..10` & Koreksi `FR-ACAD-03`)** | **`RESOLVED`** *(pada RTM & DUPL §5)* | Seluruh `10` `TC-LIVE-*` tertaut relevan; `FR-ACAD-03` menunjuk `TC-LIVE-10` (`NOT RUN`), bukan `TC-LIVE-06`; status tetap jujur. |
| **`DOC-R10` (Butir Path `FR-ADM-01`)** | **`RESOLVED`** | Path eksplisit `web/app/admin/actions.ts` dan `web/app/admin/page.tsx` terverifikasi di disk; aspek tata kelola `Draft/Approved` **`DEFERRED`**. |
| **Sinkronisasi Snapshot `DUPL.md` §5** | **`RESOLVED`** | `141/141` baris dan ringkasan §5.1.1 identik (`0` selisih) dengan RTM `v2.3.0`. |
| **Integritas ID Kasus Uji (`TC-NODE-*`, `TC-API-*`, `DUPL-*`, `QA-*`)** | **`PARTIALLY RESOLVED`** | Klasifikasi dan dokumentasi keterbatasan selesai di RTM §1, DUPL §5.1.1, dan laporan ini tanpa fabrikasi/penghapusan; perincian atomik di `DUPL.md` §2 & `test-case.md` tetap **`DEFERRED`**. |

**Verdict Pekerjaan Revisi Terkontrol Ini:** **`RESOLVED` (Memenuhi seluruh `11/11` kriteria keberhasilan revisi RTM–DUPL)** dengan catatan bahwa kelayakan final keseluruhan paket dokumentasi proyek untuk penyerahan akademik masih bergantung pada tindak lanjut terpisah atas temuan di luar cakupan revisi ini (`DOC-R03`–`DOC-R10` penuh serta bukti eksekusi uji live yang masih terbuka).
