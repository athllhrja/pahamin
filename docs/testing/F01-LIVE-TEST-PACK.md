# F01 Live Testing Pack — PahaMIn (Indeks & Panduan Orkestrasi)

**ID Dokumen:** `TST-F01-PACK-001`
**Versi Dokumen:** `1.2.1` *(Revisi terkontrol berbasis audit independen `v1.1.1` `AUD-01`–`AUD-10` — belum dieksekusi)*
**Baseline Kode (HEAD):** `3f65a5c9814bc4596ee3002650addc88aeb95101` *(branch `main`, pasca-resolusi `F02` & `F05` `ADR-13` `Accepted` Opsi A; automated test `224/224` PASS)*
**Tanggal Revisi:** `2026-12-31`
**Status Paket:** `Ready for Independent Execution (With Documented Limitations)` *(Status `F01` pada `DUPL.md` dan `traceability-matrix.md` tetap `OPEN` / `NOT RUN` sampai seluruh pengujian wajib DUPL dieksekusi dan buktinya diverifikasi)*
**Status Git Dokumen F01:** File induk ini (`docs/testing/F01-LIVE-TEST-PACK.md`) dan kelima paket modular (`F01-PACK-A` s.d. `F01-PACK-E`) telah di-commit pada `HEAD` `6699c04` (`docs: add F01 live testing documentation pack`).
**Single Source of Truth (SSOT):** [DUPL.md](DUPL.md) (`v2.6.6`) | [traceability-matrix.md](traceability-matrix.md) (`v2.4.2`) | [ADR-13](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md) (`Accepted`, Opsi A)

---

## 1. Tujuan, Ruang Lingkup, dan Hubungan dengan DUPL

Dokumen ini adalah **indeks dan panduan orkestrasi** paket pengujian *live* **F01** untuk **tester independen** pada proyek PahaMIn. Seluruh prosedur operasional rinci dipecah ke dalam **5 paket modular independen (`Pack A`–`Pack E`)** agar setiap paket dapat dijalankan secara mandiri tanpa tester harus menebak endpoint, HTTP method, header, payload, urutan tindakan, *expected result*, bukti, atau prosedur *cleanup*.

### 1.1 Hubungan dengan DUPL (Single Source of Truth)

1. **[DUPL.md](DUPL.md) (`v2.6.6`) adalah satu-satunya Single Source of Truth** untuk status pengujian, prioritas (`P1`/`P2`), kewajiban penutupan `F01`, dan cakupan `TC-LIVE-01` sampai `TC-LIVE-10`.
2. **Pemisahan paket hanya mengatur urutan dan modularitas pelaksanaan, TIDAK mengurangi kewajiban DUPL.** Tidak ada skenario wajib (`mandatory`) yang diubah menjadi opsional (`optional`).
3. **Aturan `BLOCKED` dan `NOT RUN`:** Jika suatu skenario atau subtes belum dapat dijalankan secara deterministik tanpa mengubah source code atau belum memiliki prasyarat alat/lingkungan, statusnya wajib tetap **`BLOCKED`** atau **`NOT RUN`** beserta alasan teknisnya.
4. **Batasan Ketat Sesi Revisi Ini:** Tidak ada live test yang dijalankan, tidak ada mutasi database/Supabase, tidak ada perubahan source code/SQL migration/RLS/konfigurasi, dan berkas DOCX tidak disentuh.

### 1.2 Penyesuaian Pemetaan `TC-LIVE-01..10` Terhadap DUPL

Berdasarkan verifikasi langsung terhadap [DUPL.md](DUPL.md) §3 (`v2.6.5`), pemetaan `TC-LIVE` ke paket modular disesuaikan agar 100% akurat terhadap definisi DUPL:

- **`TC-LIVE-04`** pada DUPL adalah pengujian **Responsif `360px`, Browser (Chrome/Edge/Firefox), Dark Mode, dan Navigasi Keyboard (`NFR-UX-01..05`)**, bukan dokumen/RAG. Oleh karena itu, `TC-LIVE-04` ditempatkan pada **Pack D (`F01-PACK-D-UX-ADMIN-OAUTH.md`)**, bukan Pack B.
- **`TC-LIVE-06`** pada DUPL mencakup dua kewajiban berbeda: (a) pembaruan versi PDF **`FR-DOC-15` (`bump_version`)** dan (b) hapus akun mandiri **`FR-PRIV-02` + *stopwatch* `<= 10s` (`NFR-PRV-05`)**. Untuk menjaga kohesi eksekusi tanpa menghilangkan kewajiban, subtes **`TC-LIVE-06A` (`FR-DOC-15` Versi PDF)** ditempatkan pada **Pack B** dan subtes **`TC-LIVE-06B` (`FR-PRIV-02`, `NFR-PRV-05` Hapus Akun Mandiri)** ditempatkan pada **Pack D**. Keduanya wajib lulus agar `TC-LIVE-06` dapat ditutup.
- **`TC-LIVE-03`** pada DUPL mencakup *benchmark* RAG (*warm*: `NFR-PERF-01,03,04`) dan catatan *cold start* (`NFR-PERF-02`). Skenario ini ditempatkan pada **Pack B** (terikat langsung ke pipeline RAG/dokumen) dan dirujuk silang dari **Pack C** untuk agregasi metrik performa.

### 1.3 Batas Requirement (Skenario yang Tidak Diwajibkan)

1. **`POST /api/tasks/confirm` dan `POST ${FASTAPI_URL}/tasks/confirm` TIDAK diuji sebagai endpoint aktif.** Rute tersebut telah dihapus secara resmi berdasarkan `ADR-13` (`Accepted`, Opsi A). Tester wajib memverifikasi **0 request** ke `/api/tasks/confirm` pada DevTools Network.
2. **Lokalisasi penuh Bahasa Inggris (`FR-SET-04`)** berstatus `Partial` di SKPL/RTM (hanya 8 komponen UI inti) sehingga tidak diwajibkan lintas 18 rute.
3. **Alat yang belum terpasang (`pip-audit` untuk `NFR-SEC-15` luring dan `axe-core` untuk `NFR-UX-06`)** tidak dipaksakan lulus; catat `BLOCKED` selama prasyarat alat belum tersedia.

---

## 2. Daftar Paket Pengujian Modular

| Paket | File Dokumen | Cakupan Utama | `TC-LIVE` / Kewajiban DUPL | Prioritas DUPL |
|---|---|---|---|---|
| **Pack A** | [F01-PACK-A-TASK-RLS.md](F01-PACK-A-TASK-RLS.md) | `FR-TASK-13` (`A1`), RLS Inti `tugas` & `tugas_dokumen` (`A2-Core`), RLS Lengkap 10 tabel pengguna + 2 tabel sistem/admin + 8 RPC admin/maintenance + `cari_potongan` + helper `sesi_aktif()`/`tugas_milik_pengguna()` + Storage `dokumen-pdf` (`A2-Full`) | `FR-TASK-13` (`F01`), `TC-LIVE-01` | `P1` (Wajib) |
| **Pack B** | [F01-PACK-B-RAG-DOCUMENT.md](F01-PACK-B-RAG-DOCUMENT.md) | Upload, validasi PDF, parsing, ekstraksi, chunking, embedding, pencarian vektor (`cari_potongan`), ketahanan RAG (luar materi, prompt injection, anti-sitasi palsu), *benchmark* RAG *warm* & *cold start*, dan pembaruan versi PDF (`bump_version`) | `TC-LIVE-02`, `TC-LIVE-03` (`NFR-PERF-01..04`), `TC-LIVE-06A` (`FR-DOC-15`) | `P1` (Wajib) |
| **Pack C** | [F01-PACK-C-PERFORMANCE-RELIABILITY.md](F01-PACK-C-PERFORMANCE-RELIABILITY.md) | Beban *browser* `100` tugas & `50` agenda, validasi batas PDF (`> 5 MB`, `> 20` halaman, PDF hasil scan `< 100` karakter), *retry* & *error handling*, rekomendasi prioritas AI (`FR-AI-02`), akurasi ekstraksi korpus `5` PDF (*ground truth*), metrik & bukti performa | `TC-LIVE-08` *(+ rujukan silang metrik `TC-LIVE-03`)* | `P2` (Wajib DUPL) |
| **Pack D** | [F01-PACK-D-UX-ADMIN-OAUTH.md](F01-PACK-D-UX-ADMIN-OAUTH.md) | Browser & responsif `360px` rute `P1/P2`, aksesibilitas keyboard/visual, login admin *hosting* `/login -> /admin`, monitoring & `/maintenance`, hapus akun mandiri `<= 10s`, Google OAuth PKCE, CRUD Akademik/Kalender/Produktivitas, serta tindak lanjut `F07` (`FR-TASK-19,20`, `FR-PRIV-01`) | `TC-LIVE-04`, `TC-LIVE-05`, `TC-LIVE-06B` (`FR-PRIV-02`, `NFR-PRV-05`), `TC-LIVE-07`, `TC-LIVE-10`, tindak lanjut `F07` | `P1` (`05,06,10`), `P2` (`04,07`) |
| **Pack E** | [F01-PACK-E-SECURITY.md](F01-PACK-E-SECURITY.md) | Keamanan aplikasi, autentikasi & otorisasi lintas endpoint/gateway, security headers & atribut cookie sesi *(termasuk catatan `AUD-01` pada `NFR-SEC-05`)*, audit dependensi (`npm audit`/`pip-audit`), keamanan jaringan LAN (`NFR-NET-01..03`), audit WCAG/`axe-core`, dan `pg_cron` *timeout* dokumen (`> 10` menit → `FAILED`/`TIMEOUT`) | `TC-LIVE-09` *(+ verifikasi keamanan lintas modul)* | `P2` (Wajib DUPL) |

---

## 3. Prasyarat Umum, Akun, dan Environment

> **PERINGATAN PENGUJIAN DESTRUCTIVE:** Seluruh paket F01 **HANYA BOLEH dijalankan pada lingkungan Staging/Development** menggunakan akun uji khusus dan data dummy berawalan **`[UJI-F01]`**. **DILARANG KERAS** menjalankan paket ini pada produksi atau akun pengguna asli.

### 3.1 Prasyarat Environment (Entry Criteria)

1. **Baseline Kode:** Branch `main` commit `HEAD` `3f65a5c` (tanpa modifikasi source code, test code, SQL migration, RLS, atau DUPL/RTM).
2. **Database Staging:** Seluruh `11` migrasi di `backend/supabase/migrations/` (`202611180001_forms.sql` s.d. `202612270001_admin_monitoring_maintenance.sql`) sudah diterapkan pada proyek Supabase staging.
3. **Konfigurasi Lokal (`web/.env.local`) Tanpa Service-Role Key:**
   - `NEXT_PUBLIC_SUPABASE_URL` = URL proyek Supabase staging (mis. `https://<project-ref>.supabase.co`).
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = Anon/Publishable key proyek staging.
   - `FASTAPI_URL` = URL backend FastAPI staging (diperlukan untuk Pack B, Pack C, sebagian Pack D/E; untuk uji mode lokal Pack A1, matikan FastAPI atau set `NEXT_PUBLIC_TASK_PARSER=local`).
   - `PAHAMIN_ADMIN_EMAIL` = email akun admin staging (khusus Pack D `TC-LIVE-05`).
   - **LARANGAN MUTLAK:** Jangan pernah memasukkan, meminta, atau menggunakan `SUPABASE_SERVICE_ROLE_KEY` pada `web/.env.local`, script uji, REST client, atau laporan.
4. **Akun Uji Terpisah (Dikelola Mandiri — Sensor Semua Kredensial & PII pada Bukti):**
   - **Akun A:** Mahasiswa non-admin (Profil Browser 1).
   - **Akun B:** Mahasiswa non-admin berbeda (Profil Browser 2 / *Incognito*).
   - **Akun Admin:** Akun staging non-produksi yang terdaftar pada `PAHAMIN_ADMIN_EMAIL` dan tabel `public.admin_pahamin` (khusus Pack D `TC-LIVE-05`).
   - **Akun C (Sekali Pakai):** Akun dummy staging khusus uji hapus akun permanen `hapus-akun-mandiri` (khusus Pack D `TC-LIVE-06B`).
   - **Sesi `anon`:** Request HTTP tanpa token pengguna (hanya `apikey: <NEXT_PUBLIC_SUPABASE_ANON_KEY>` dan `Authorization: Bearer <NEXT_PUBLIC_SUPABASE_ANON_KEY>`).

### 3.2 Prosedur Aman Menggunakan Sesi Supabase untuk Uji PostgREST & Storage (`AUD-06`)

> **PERINGATAN ORIGIN:** Endpoint PostgREST (`/rest/v1/...`) dan Storage (`/storage/v1/...`) berada pada **origin Supabase (`https://<project-ref>.supabase.co`)**, **BUKAN** pada origin Next.js (`http://localhost:3000`). **DILARANG** menjalankan `fetch('/rest/v1/...')` dengan path relatif dari origin Next.js karena request akan masuk ke server Next.js (`404 Not Found`), bukan ke Supabase.

**Prosedur Operasional yang Benar dan Aman:**
1. Gunakan **profil browser khusus staging** yang terpisah: Profil 1 untuk `Akun A`, Profil 2 (atau jendela *Incognito*) untuk `Akun B`.
2. Buka **Chrome/Edge DevTools → tab `Network`** (aktifkan *Preserve log* bila perlu, matikan sebelum tangkapan layar akhir jika mengandung header rahasia).
3. Lakukan satu tindakan UI normal yang memicu request ke Supabase (mis. muat `/matrix` untuk request `GET https://<project-ref>.supabase.co/rest/v1/tugas?...` atau buka `/ruang-paham` untuk request dokumen/Storage).
4. Klik kanan pada request Supabase yang sesuai di tab `Network` → pilih **Copy → Copy as fetch**.
5. Tempel pada tab **Console** di jendela DevTools yang sama. Request hasil *Copy as fetch* sudah memuat URL origin Supabase penuh, header `apikey`, dan `Authorization: Bearer <access_token_sesi>` secara sementara di memori Console.
6. **Modifikasi hanya bagian yang diperlukan skenario:**
   - URL endpoint absolut (`https://<project-ref>.supabase.co/rest/v1/...` atau `/storage/v1/...`);
   - `method` (`GET`, `POST`, `PATCH`, `PUT`, `DELETE`);
   - `headers` tambahan bila diperlukan (mis. `"Prefer": "return=representation"` untuk `PATCH`/`DELETE`, `"Content-Type": "application/json"` atau `"application/pdf"`, `"x-upsert": "true"` untuk Storage upsert);
   - `body` JSON/binary sesuai skenario.
7. Untuk uji sesi **`anon`**, ganti nilai header `Authorization` menjadi `"Bearer <NEXT_PUBLIC_SUPABASE_ANON_KEY>"` (tanpa user JWT) pada profil *Incognito* yang belum login.
8. **Aturan Kerahasiaan Kredensial (WAJIB):**
   - **Dilarang** menampilkan header `Authorization`, `apikey`, cookie sesi, email, atau identitas pribadi pada screenshot (lipat bagian *Request Headers* atau sensor total sebelum menyimpan bukti).
   - **Dilarang** menyalin access token ke chat, tiket, email, atau file dokumen laporan.
   - **Dilarang** menyimpan access token dalam file lokal, collection REST client, environment file, atau file HAR mentah tanpa sensor.
   - **Penutupan Sesi:** Setelah selesai, jalankan `clear()` pada Console, hapus Console history, lakukan **Sign Out** pada `Akun A` dan `Akun B`, lalu tutup jendela/profil browser uji.

---

## 4. Urutan Pelaksanaan yang Direkomendasikan

1. **Tahap 1 — Pack A (`F01-PACK-A-TASK-RLS.md`):**
   - Jalankan **A1 (`FR-TASK-13`)** terlebih dahulu (Mode lokal / Next.js → Supabase), lanjutkan **A2-Core** (`tugas` & `tugas_dokumen`), lalu **A2-Full** (10 tabel pengguna lain, tabel sistem/admin, 8 RPC admin/maintenance, `cari_potongan`, helper functions, dan Storage `dokumen-pdf`).
2. **Tahap 2 — Pack B (`F01-PACK-B-RAG-DOCUMENT.md`):**
   - Nyalakan backend FastAPI + provider AI (`Ollama` / `Gemini`). Jalankan alur dokumen & RAG (`TC-LIVE-02`), *benchmark* `TC-LIVE-03` (termasuk *cold start* `NFR-PERF-02`), dan pembaruan versi PDF `TC-LIVE-06A` (`FR-DOC-15`).
3. **Tahap 3 — Pack C (`F01-PACK-C-PERFORMANCE-RELIABILITY.md`):**
   - Jalankan uji beban browser (`100` tugas + `50` agenda), validasi batas PDF (`> 5 MB`, `> 20` halaman, scan `< 100` karakter), *retry*/*error handling*, rekomendasi AI (`FR-AI-02`), dan akurasi korpus `5` PDF (`TC-LIVE-08`).
4. **Tahap 4 — Pack D (`F01-PACK-D-UX-ADMIN-OAUTH.md`):**
   - Jalankan `TC-LIVE-10` (Akademik, Kalender, Produktivitas), `TC-LIVE-04` (Browser & Responsif `360px` rute `P1/P2`), `TC-LIVE-07` (Google OAuth), `TC-LIVE-05` (Admin *hosting* & `/maintenance` — **wajib matikan maintenance segera**), tindak lanjut `F07` (`FR-TASK-19,20`, `FR-PRIV-01`), dan terakhir `TC-LIVE-06B` (hapus akun mandiri `Akun C` `<= 10s`).
5. **Tahap 5 — Pack E (`F01-PACK-E-SECURITY.md`):**
   - Jalankan verifikasi keamanan aplikasi, otorisasi, dependensi (`npm audit`/`pip-audit`), jaringan LAN (`NFR-NET-01..03`), aksesibilitas WCAG/`axe-core`, dan observasi `pg_cron` *timeout* `> 10` menit (`TC-LIVE-09`).
6. **Tahap 6 — Cleanup Menyeluruh & Verifikasi Akhir:**
   - Jalankan prosedur pembersihan pada §6 di bawah dan pada setiap paket sebelum menutup sesi.

---

## 5. Matriks Status `TC-LIVE-01..10` dan Kewajiban F01

Status awal berikut diselaraskan 100% dengan [DUPL.md](DUPL.md) (`v2.6.5`) §3–§4:

| ID DUPL | Nama Skenario | Requirement Terkait | Prioritas | Paket Modular | Status DUPL (`v2.6.5`) | Status Sesi F01 Saat Ini |
|---|---|---|---|---|---|---|
| `FR-TASK-13` (`F01`) | Persistensi *live* `FR-TASK-13` (`ADR-13` Opsi A) | `FR-TASK-13,01..03,12,17,18`, `FR-UI-02` | `P1` | [Pack A](F01-PACK-A-TASK-RLS.md) (`A1`) | `NOT RUN` *(F05 unit PASS)* | `NOT RUN` *(`F01-T13-07B` `BLOCKED`)* |
| `TC-LIVE-01` | Isolasi RLS 2 akun `14` tabel `public` + RPC + Storage | `NFR-SEC-01,08`, `FR-AUTH-*`, `FR-DOC-*`, `FR-ADM-01..04` | `P1` | [Pack A](F01-PACK-A-TASK-RLS.md) (`A2-Core` & `A2-Full`) | `PARTIAL` *(6 tabel historis; 14 tabel `NOT RUN`)* | `NOT RUN` *(subtes terisolasi tertentu `BLOCKED` per `AUD-01`)* |
| `TC-LIVE-02` | Ketahanan RAG *live* (luar materi, injeksi, anti-sitasi palsu) | `FR-CHAT-*`, `NFR-SEC-11`, `NFR-REL-06` | `P1` | [Pack B](F01-PACK-B-RAG-DOCUMENT.md) | `PASS historis` (`v1.0.0`); `NOT RUN` pada `main`/Cloud | `NOT RUN` |
| `TC-LIVE-03` | *Benchmark* RAG *warm* + *cold start* `NFR-PERF-02` | `NFR-PERF-01,02,03,04` | `P1` | [Pack B](F01-PACK-B-RAG-DOCUMENT.md) *(rujukan silang Pack C)* | `PASS historis` *warm*; `NFR-PERF-02` `NOT RUN` | `NOT RUN` |
| `TC-LIVE-04` | Responsif `360px`, browser (Chrome/Edge/Firefox), dark mode, keyboard rute `P1/P2` | `NFR-UX-01..05` | `P2` | [Pack D](F01-PACK-D-UX-ADMIN-OAUTH.md) | `UNVERIFIED` rute `P1/P2` *(5 rute awal historis)* | `NOT RUN` |
| `TC-LIVE-05` | Login admin *hosting* `/login -> /admin`, monitoring, & `/maintenance` | `FR-ADM-01..04`, `NFR-SEC-05` | `P1` | [Pack D](F01-PACK-D-UX-ADMIN-OAUTH.md) | `PARTIAL` *(subtes hosting & `/maintenance` `NOT RUN`)* | `NOT RUN` |
| `TC-LIVE-06` | Versi PDF `FR-DOC-15` (`bump_version`) & hapus akun mandiri `<= 10s` | `FR-DOC-15`, `FR-PRIV-02`, `NFR-PRV-05` | `P1` | [Pack B](F01-PACK-B-RAG-DOCUMENT.md) (`06A`) & [Pack D](F01-PACK-D-UX-ADMIN-OAUTH.md) (`06B`) | `PARTIAL` *(0-sisa tercatat; `FR-DOC-15` & *stopwatch* `NOT RUN`)* | `NOT RUN` |
| `TC-LIVE-07` | Google OAuth PKCE *end-to-end* | `FR-AUTH-02` | `P2` | [Pack D](F01-PACK-D-UX-ADMIN-OAUTH.md) | `NOT RUN` | `NOT RUN` |
| `TC-LIVE-08` | Beban browser `100` tugas/`50` agenda, validasi PDF, retry/error, `FR-AI-02`, korpus `5` PDF | `NFR-PERF-05..07`, `NFR-REL-06`, `FR-DOC-02..11`, `FR-AI-01..02`, `FR-TASK-14` | `P2` | [Pack C](F01-PACK-C-PERFORMANCE-RELIABILITY.md) | `NOT RUN` | `NOT RUN` |
| `TC-LIVE-09` | Audit dependensi, keamanan jaringan LAN, WCAG/`axe-core`, `pg_cron` *timeout* | `NFR-SEC-15`, `NFR-NET-01..03`, `NFR-UX-02,06`, `NFR-REL-03` | `P2` | [Pack E](F01-PACK-E-SECURITY.md) | `BLOCKED` (`NFR-SEC-15`, `NFR-UX-06`); `NOT RUN` (LAN, WCAG, `pg_cron`) | `BLOCKED` / `NOT RUN` |
| `TC-LIVE-10` | Akademik, Kalender (`DT-06`), & Produktivitas (WIB, `activeOverdue`, `WeeklyWorkloadCard`) | `FR-ACAD-01..04`, `FR-PROD-01..02` | `P1` | [Pack D](F01-PACK-D-UX-ADMIN-OAUTH.md) | `NOT RUN` | `NOT RUN` |
| Tindak Lanjut `F07` | Prasyarat anti-siklus, tugas berulang, & ekspor riwayat aktivitas | `FR-TASK-19`, `FR-TASK-20`, `FR-PRIV-01` | `P2` | [Pack D](F01-PACK-D-UX-ADMIN-OAUTH.md) | Belum memiliki `TC-LIVE-*` aktif di DUPL §3 | `NOT RUN` |

---

## 6. Standar Bukti, Taksonomi Error, dan Aturan Cleanup

### 6.1 Standar Pencatatan Bukti Pengujian Database/API

Setiap pengujian database, PostgREST, RPC, atau Storage **wajib mencatat 6 bidang terpisah**:
1. **HTTP Status** (mis. `200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `413`, `422`, `429`);
2. **PostgreSQL SQLSTATE** (mis. `42501`, `P0001`, `22P02`, `23502`, `23503`, `23505`, `23514`, atau `—` jika tidak ada error SQL);
3. **PostgREST / Storage `code`** (field `code` mentah pada JSON respons, mis. `PGRST202`, `PGRST205`, atau kode Storage);
4. **Error `message`** mentah;
5. **Mekanisme Penolakan** (`privilege` | `RLS` | `trigger/guard bisnis` | `constraint` | `validasi aplikasi` | `guard RPC` | `tidak ditolak`);
6. **Status Akhir** (`PASS` | `FAIL` | `BLOCKED` | `NOT RUN`).

**Larangan Klasifikasi Keliru (MUTLAK):**
- **Jangan menyamakan** HTTP `401` dengan SQLSTATE `42501`.
- **Jangan menyamakan** penolakan **trigger** (mis. `dokumen_kuota` `AUTH_INVALID` atau `tugas_anti_siklus` `INVALID_PREREQUISITE`) dengan bukti **RLS**.
- **Jangan menyamakan** pelanggaran **constraint** (`22P02`/`23502`/`23503`/`23514`) dengan kegagalan otorisasi.
- **Jangan menyamakan** **`0 rows` (`[]`)** dengan *permission denied*.
- **Jangan menyamakan** error **PostgREST schema cache** (`PGRST202` *Could not find the function*) dengan kegagalan otorisasi di dalam body fungsi RPC.

### 6.2 Aturan Data Dummy dan Cleanup Menyeluruh (`AUD-08`, `AUD-09`)

1. **Penanda Wajib:** Seluruh data dummy di setiap tabel dan file uji wajib memakai awalan **`[UJI-F01]`** sejak awal pembuatan.
2. **Rencana Cleanup Pra-Eksekusi:** Jangan membuat data dummy di tabel mana pun sebelum memastikan mekanisme cleanup-nya sah sesuai `GRANT` dan RLS:
   - **`public.tugas`, `public.tugas_dokumen`, `public.agenda_akademik`, `public.mata_kuliah`, `public.periode_semester`:** `GRANT DELETE` aktif untuk `authenticated`; hapus via UI memakai sesi pemilik (`tugas_dokumen` ikut `ON DELETE CASCADE`).
   - **`storage.objects` (`dokumen-pdf`), `public.dokumen`, `public.potongan_dokumen`, `public.pesan_chat`:** Hapus via `/ruang-paham` memakai sesi pemilik (menghapus objek Storage dulu sesuai trigger `cegah_file_yatim`, lalu baris `dokumen`; `potongan_dokumen` & `pesan_chat` ikut `ON DELETE CASCADE`).
   - **`public.notifikasi_pengguna`:** `GRANT DELETE` aktif; hapus via `DELETE <SUPABASE_URL>/rest/v1/notifikasi_pengguna?notifikasi_id=eq.<id>` memakai sesi pemilik.
   - **`public.riwayat_aktivitas` (`AUD-08`):** `addTask()` dan aksi lain secara otomatis menulis baris ke `public.riwayat_aktivitas` (kolom `entitas_id` **tidak memiliki FK / `ON DELETE CASCADE`** ke `public.tugas`, sehingga menghapus tugas tidak otomatis menghapus log aktivitasnya). Berdasarkan migrasi `202612260003_p2_features.sql`, `authenticated` memiliki **`GRANT DELETE`** dan policy `riwayat_aktivitas_pemilik` (`FOR ALL`). Jalankan cleanup `riwayat_aktivitas` **paling akhir setelah seluruh tugas/dokumen/agenda dummy dihapus**:
     1. Query `GET <SUPABASE_URL>/rest/v1/riwayat_aktivitas?select=aktivitas_id,aksi,entitas_jenis,entitas_id,ringkasan&ringkasan=ilike.*UJI-F01*` memakai sesi `Akun A` (dan `Akun B` jika membuat data).
     2. Hapus baris-baris tersebut dengan `DELETE <SUPABASE_URL>/rest/v1/riwayat_aktivitas?aktivitas_id=in.(<id1>,<id2>,...)` memakai sesi pemilik.
     3. Jika di lingkungan staging tertentu cleanup mandiri gagal karena pembatasan tambahan, catat daftar `aktivitas_id` dan serahkan ke **DBA/Operator Staging berwenang** (jangan gunakan service-role key; tandai cleanup `BLOCKED` jika tidak ada operator berwenang).
   - **`public.umpan_balik`:** **TIDAK memiliki `GRANT DELETE`** bagi `authenticated`. Dilarang membuat data dummy `<uA>` tanpa persetujuan cleanup pra-eksekusi dari **DBA/Operator Staging berwenang**; jika tidak tersedia, tandai subtes `GET <uA>` sebagai **`BLOCKED`**.
   - **`public.pengaturan_sistem`:** Wajib mengembalikan `maintenance_aktif = false` dan menjalankan `logoutAdmin()` segera setelah `TC-LIVE-05`.

---

## 7. Kriteria Penyelesaian F01 (Exit Criteria)

Temuan **`F01` tetap berstatus `OPEN` / `NOT RUN`** dan **TIDAK BOLEH ditutup (`CLOSED` / `PASS`)** sampai seluruh kriteria berikut terpenuhi:
1. Seluruh skenario `P1` wajib DUPL (`FR-TASK-13` live, `TC-LIVE-01`, `TC-LIVE-02`, `TC-LIVE-03` termasuk `NFR-PERF-02`, `TC-LIVE-05`, `TC-LIVE-06A/06B`, `TC-LIVE-10`) telah dieksekusi dengan bukti lengkap bebas kredensial dan berstatus `PASS` (atau memiliki disposisi resmi atas subtes `BLOCKED`).
2. Seluruh skenario `P2` wajib DUPL (`TC-LIVE-04`, `TC-LIVE-07`, `TC-LIVE-08`, `TC-LIVE-09`) telah dieksekusi atau memiliki disposisi formal atas item `BLOCKED` (`NFR-SEC-15`, `NFR-UX-06`).
3. Tidak ada defect berseverity `CRITICAL` atau `HIGH` yang masih terbuka.
4. Seluruh prosedur cleanup data `[UJI-F01]`, `riwayat_aktivitas`, Storage, dan mode maintenance telah terverifikasi bersih.
5. Hasil eksekusi resmi telah direkonsiliasi kembali ke [DUPL.md](DUPL.md) dan [traceability-matrix.md](traceability-matrix.md) melalui proses revisi terkontrol terpisah.


**Catatan revisi 1.2.1**

Rujukan versi DUPL pada `1.1` dan `1.2` diselaraskan ke v2.6.6 pada 2026-12-31. Status eksekusi F01 tetap OPEN / NOT RUN.
