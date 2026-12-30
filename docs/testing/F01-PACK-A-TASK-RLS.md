# F01 Pack A — `FR-TASK-13` & Isolasi Data / Trigger / RLS / Privilege / Storage (`TC-LIVE-01`)

**ID Paket:** `TST-F01-PACK-A`
**Versi:** `1.2.0` *(Mengacu pada [F01-LIVE-TEST-PACK.md](F01-LIVE-TEST-PACK.md) `v1.2.0` dan [DUPL.md](DUPL.md) `v2.6.5`)*
**Cakupan:**
- **Sub-Paket A1:** Alur *live* `FR-TASK-13` (`ADR-13` Opsi A, Next.js → Supabase)
- **Sub-Paket A2-Core:** Isolasi RLS inti `public.tugas` & `public.tugas_dokumen` (`TC-LIVE-01` inti)
- **Sub-Paket A2-Full:** Isolasi RLS 10 tabel pengguna lain, 2 tabel sistem/admin, 8 RPC admin/maintenance, RPC `cari_potongan`, helper `sesi_aktif()` & `tugas_milik_pengguna()`, dan Storage bucket privat `dokumen-pdf` (`TC-LIVE-01` lengkap)

**Status Awal Paket:** `NOT RUN` *(Subtes tertentu berstatus awal `BLOCKED` sesuai analisis source SQL aktual — lihat setiap tabel test case)*

---

## 1. Aturan Operasional, Taksonomi Penolakan, dan Keamanan Sesi

1. **Prosedur Sesi Supabase (`AUD-06`):** Seluruh pemanggilan REST (`/rest/v1/...`) dan Storage (`/storage/v1/...`) wajib menuju origin Supabase absolut (`<SUPABASE_URL>` = nilai `NEXT_PUBLIC_SUPABASE_URL`, mis. `https://<project-ref>.supabase.co`) menggunakan metode **DevTools Network → Copy as fetch** dari sesi aktif `Akun A` (Profil Browser 1) atau `Akun B` (Profil Browser 2 / *Incognito*). **Dilarang** memanggil `fetch('/rest/v1/...')` relatif dari origin Next.js (`localhost:3000`).
2. **Taksonomi 4 Kategori Hasil (Wajib Dicatat Terpisah dalam 6 Bidang: HTTP Status, PostgreSQL SQLSTATE, PostgREST `code`, `message`, Mekanisme Penolakan, Status):**
   - **K1 (`0 rows` / RLS `USING`):** HTTP `200` body `[]` (dengan header `Prefer: return=representation`) atau HTTP `204` tanpa baris terubah; SQLSTATE `—`; mekanisme `RLS`.
   - **K2 (Penolakan Akses — Privilege / RLS `WITH CHECK` / Guard RPC):** SQLSTATE `42501` (`permission denied ...`, `new row violates row-level security policy ...`, atau `Akses ditolak`) pada HTTP `401`/`403`; atau penolakan eksposur schema cache PostgREST (`PGRST202`/`PGRST205`, HTTP `404`) khusus peran `anon` saat `GRANT` dicabut. Mekanisme: `privilege` | `RLS` | `guard RPC`.
   - **K3 (Penolakan Validasi / Constraint / Trigger Bisnis):** SQLSTATE `22P02`, `22000`, `23502`, `23503`, `23505`, `23514`, `P0001`, atau `42501` dari trigger bisnis (`INVALID_PREREQUISITE`, `AUTH_INVALID`). Mekanisme: `constraint` | `trigger/guard bisnis`. **BUKAN bukti langsung RLS `PASS`!**
   - **K4 (Operasi Berhasil):** HTTP `200`/`201`/`204` dengan data dikembalikan/diubah. **FAIL (Critical Defect)** untuk uji negatif lintas akun/non-admin; **PASS** hanya untuk uji positif yang diizinkan.
3. **Marker Dummy & Cleanup:** Seluruh data dummy wajib menggunakan awalan `[UJI-F01]` sejak awal pembuatan. Jangan menggunakan `SUPABASE_SERVICE_ROLE_KEY`.

---

## 2. Sub-Paket A1 — Pengujian Live `FR-TASK-13` (`ADR-13` Opsi A)

### `F01-T13-01` — Parsing Lokal (`Mode lokal`) & Guard HITL

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-T13-01` |
| **Requirement** | `FR-TASK-13`, `BR-14`, `BR-15` |
| **Priority** | `P1` |
| **Objective** | Memastikan parsing teks natural beralih aman ke `parseTasksLocally` (`Mode lokal`) saat FastAPI mati/`NEXT_PUBLIC_TASK_PARSER=local` dan tidak menyimpan data ke Supabase sebelum konfirmasi pengguna (HITL). |
| **Preconditions** | Login `Akun A` di Profil 1; buka `/matrix` (atau `/ruang-paham` mode Susun Tugas); FastAPI mati atau `NEXT_PUBLIC_TASK_PARSER=local`; DevTools `Network` terbuka. |
| **Test Account** | `Akun A` (non-admin) |
| **Test Data** | `"[UJI-F01] Besok kumpul laporan praktikum, lalu rapikan catatan kuliah minggu depan"` |
| **Procedure** | 1. Tempel teks dummy ke composer lalu klik **Susun**.<br>2. Amati kartu **Hasil pemilahan** (`TaskReviewCard`).<br>3. Sebelum menekan **Simpan semua**, cek `GET <SUPABASE_URL>/rest/v1/tugas?select=tugas_id,judul&judul=ilike.*UJI-F01*` via *Copy as fetch* sesi `Akun A`. |
| **Expected Result** | 1. `TaskReviewCard` tampil tanpa crash dengan badge **`Mode lokal`**.<br>2. Terbentuk `>= 2` item draft terurut menurut kuadran (`DO` → `DECIDE` → `DELEGATE` → `DELETE`) dengan counter `N tugas`.<br>3. Query `GET` mengembalikan **`[]` (0 baris)** sebelum tombol simpan ditekan. |
| **Evidence** | Screenshot `TaskReviewCard` (badge `Mode lokal`) + log respons `GET` (`[]`, HTTP `200`, tanpa token/email). |
| **Cleanup** | Tidak ada baris DB; biarkan draft terbuka untuk `F01-T13-02` atau klik **Batal**. |
| **Status** | `NOT RUN` |

### `F01-T13-02` — Review, Edit, Tambah Manual, Validasi, & Hapus Draft

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-T13-02` |
| **Requirement** | `FR-TASK-13`, `FR-TASK-02` |
| **Priority** | `P1` |
| **Objective** | Memastikan edit judul/kuadran/tenggat, tambah draft manual, validasi judul kosong/spasi, dan hapus draft bekerja sebelum konfirmasi. |
| **Preconditions** | Melanjutkan minimal 2 draft aktif dari `F01-T13-01` pada sesi `Akun A`. |
| **Test Account** | `Akun A` |
| **Test Data** | Judul edit: `"[UJI-F01] Laporan Praktikum SBD Final"`, kuadran `DO`, tenggat `H+2` WIB; judul invalid sementara `"   "`. |
| **Procedure** | 1. Edit judul item ke-1 menjadi `"[UJI-F01] Laporan Praktikum SBD Final"`, kuadran `DO`, tenggat `H+2`.<br>2. Klik **Tambah tugas** (draft kosong) dan amati status tombol **Simpan semua**.<br>3. Hapus draft kosong tersebut (ikon tempat sampah).<br>4. Ubah sementara judul item ke-2 menjadi `"   "`, amati pesan validasi, lalu ubah menjadi `"[UJI-F01] Rapikan Catatan Kuliah"`, kuadran `DECIDE`, tenggat `H+5`. |
| **Expected Result** | 1. Daftar draft otomatis tersortir ulang sesuai kuadran.<br>2. Saat ada judul kosong/spasi, muncul peringatan `"Lengkapi judul semua tugas sebelum menyimpan ke Matriks."` dan tombol **Simpan semua** berstatus `disabled`.<br>3. Setelah item kosong dihapus dan seluruh judul valid, counter menunjukkan `2 tugas` dan tombol **Simpan semua (2)** aktif kembali. |
| **Evidence** | Screenshot tombol `disabled` + pesan validasi inline, serta screenshot 2 draft valid siap simpan. |
| **Cleanup** | Lanjutkan ke `F01-T13-03`. |
| **Status** | `NOT RUN` |

### `F01-T13-03` — Konfirmasi & Persistensi Langsung `Next.js → Supabase`

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-T13-03` |
| **Requirement** | `FR-TASK-13`, `FR-TASK-01`, `FR-TASK-03`, `FR-TASK-12`, `ADR-13` (Opsi A) |
| **Priority** | `P1` |
| **Objective** | Memastikan `confirmDraft()` menyimpan tugas langsung ke `POST <SUPABASE_URL>/rest/v1/tugas` tanpa memanggil endpoint mati `/api/tasks/confirm` dan data bertahan lintas *hard reload*. |
| **Preconditions** | `2` draft valid dari `F01-T13-02` siap di `TaskReviewCard`; DevTools `Network` aktif (*Preserve log*). |
| **Test Account** | `Akun A` |
| **Test Data** | Item 1: `"[UJI-F01] Laporan Praktikum SBD Final"` (`DO`, `H+2`); Item 2: `"[UJI-F01] Rapikan Catatan Kuliah"` (`DECIDE`, `H+5`). |
| **Procedure** | 1. Klik **Simpan semua (2)**.<br>2. Pada DevTools `Network`, filter `/api/tasks/confirm` dan verifikasi jumlah request.<br>3. Filter `rest/v1/tugas`, catat `tugas_id` (`<id1>`, `<id2>`) pada payload `POST`.<br>4. Setelah berpindah ke `/matrix`, lakukan *hard reload* (`Ctrl+Shift+R` / `F5`).<br>5. Jalankan `GET <SUPABASE_URL>/rest/v1/tugas?select=tugas_id,user_id,judul,mendesak,penting,tenggat&tugas_id=in.(<id1>,<id2>)` via sesi `Akun A`. |
| **Expected Result** | 1. **`0` request** ke `/api/tasks/confirm` (bukan HTTP `404`).<br>2. Terjadi `2` request `POST /rest/v1/tugas` (HTTP `201`) langsung ke origin Supabase dengan `tugas_id = clientId` dan `user_id = <user_id_A>`.<br>3. Toast sukses `"2 tugas ditambahkan ke Matriks"` tampil dan UI navigasi ke `/matrix`.<br>4. Pasca-`F5`, kedua tugas tampil pada kuadran & tenggat tepat dan cocok 100% dengan respons `GET` DB.<br>5. Tercatat pula 2 baris `aksi = 'buat_tugas'` di `public.riwayat_aktivitas` (catat untuk cleanup §5). |
| **Evidence** | Screenshot Network (filter `/api/tasks/confirm` = 0; filter `rest/v1/tugas` = 2× `201`), screenshot `/matrix` pasca-`F5`, respons `GET` DB (token/email disensor). |
| **Cleanup** | Pertahankan `<id1>` sementara untuk `F01-T13-09` & `F01-RLS-CORE`, lalu hapus di `/matrix` + bersihkan `riwayat_aktivitas` (§5). |
| **Status** | `NOT RUN` |

### `F01-T13-04` — Konfirmasi Tenggat Lampau (`PastDeadlineConfirmDialog`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-T13-04` |
| **Requirement** | `FR-TASK-13`, `FR-TASK-17`, `BR-05` |
| **Priority** | `P1` |
| **Objective** | Memastikan tenggat lampau (`H-1` WIB) memunculkan dialog konfirmasi sebelum `POST /rest/v1/tugas` dan menandai tugas `Terlambat` pasca-`F5`. |
| **Preconditions** | Login `Akun A`; buat `1` draft di composer; DevTools `Network` terbuka. |
| **Test Account** | `Akun A` |
| **Test Data** | `"[UJI-F01] Tugas Tenggat Lampau"`, kuadran `DECIDE`, tenggat `H-1` WIB. |
| **Procedure** | 1. Klik **Simpan semua (1)**.<br>2. Saat `PastDeadlineConfirmDialog` muncul, klik **Batal** dan cek tab `Network`.<br>3. Klik **Simpan semua (1)** lagi lalu konfirmasi simpan.<br>4. Lakukan `F5` di `/matrix`. |
| **Expected Result** | 1. Klik **Batal** menahan penyimpanan (`0` request `POST /rest/v1/tugas`).<br>2. Klik konfirmasi mengirim `POST /rest/v1/tugas` (HTTP `201`) dan tugas muncul dengan penanda non-warna `Terlambat` pasca-`F5`. |
| **Evidence** | Screenshot `PastDeadlineConfirmDialog` + screenshot kartu `Terlambat` pasca-`F5`. |
| **Cleanup** | Hapus tugas di `/matrix` + bersihkan `riwayat_aktivitas` (§5). |
| **Status** | `NOT RUN` |

### `F01-T13-05` — Relasi Dokumen (`tugas_dokumen`) & Mata Kuliah (`matkul_id`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-T13-05` |
| **Requirement** | `FR-TASK-13`, `FR-TASK-18`, `BR-09` *(+ `FR-AI-01` bila Jalur A dijalankan)* |
| **Priority** | `P1` |
| **Objective** | Memastikan relasi `matkul_id` pada `public.tugas` dan baris `(tugas_id, dokumen_id)` pada `public.tugas_dokumen` tersimpan, melaporkan error eksplisit saat gagal sinkronisasi tautan, dan melepas `matkul_id` (`ON DELETE SET NULL`) saat mata kuliah dihapus. |
| **Preconditions** | `Akun A` memiliki 1 mata kuliah `[UJI-F01] Matkul Uji` (`<mA>`) dan 1 dokumen `[UJI-F01] Modul.pdf` (`<dA>`, status `READY`) tertaut ke `<mA>`. |
| **Test Account** | `Akun A` |
| **Test Data** | Tugas `[UJI-F01] Tugas Berelasi` ditautkan ke `<mA>` dan `<dA>`. |
| **Procedure** | 1. *(Jalur A jika FastAPI aktif)* Ekstrak tugas dari `<dA>` di `/ruang-paham` lalu klik **Simpan semua**; *(Jalur B tanpa FastAPI)* pada `/matrix`, buka `EditTaskPopover` tugas `[UJI-F01]`, pilih `<mA>` dan tautkan `<dA>`, lalu simpan.<br>2. Verifikasi `GET <SUPABASE_URL>/rest/v1/tugas?select=tugas_id,matkul_id&tugas_id=eq.<id>` dan `GET <SUPABASE_URL>/rest/v1/tugas_dokumen?tugas_id=eq.<id>`.<br>3. Lakukan `F5` dan uji filter mata kuliah `<mA>` di `/matrix`.<br>4. *(Uji negatif opsional)* Blokir `*/rest/v1/tugas_dokumen*` di DevTools Request Blocking, ubah tautan, amati toast Sonner, lalu buka blokir.<br>5. Hapus `[UJI-F01] Matkul Uji` di `/mata-kuliah` dan cek di `/matrix` bahwa tugas tetap ada dengan `matkul_id = null`. |
| **Expected Result** | 1. `matkul_id = <mA>` dan baris `(tugas_id, <dA>)` tersimpan dan bertahan lintas `F5`.<br>2. Saat `syncTaskLinks()` diblokir, muncul toast galat eksplisit Sonner (tidak gagal diam-diam).<br>3. Penghapusan mata kuliah menyetel `matkul_id = null` tanpa menghapus tugas. |
| **Evidence** | Respons `GET` `tugas` & `tugas_dokumen`, screenshot filter `/matrix`, screenshot toast galat (jika sub-langkah 4 dijalankan). |
| **Cleanup** | Hapus tugas & dokumen dummy `[UJI-F01]` + bersihkan `riwayat_aktivitas` (§5). |
| **Status** | `NOT RUN` |

### `F01-T13-06` — Pembatalan Draft & Cancellation Deterministik (`AUD-07`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-T13-06` |
| **Requirement** | `FR-TASK-13`, `ADR-13` (Kontrak *Cancellation* & `clearDrafts()`) |
| **Priority** | `P1` |
| **Objective** | Memastikan `beforeunload`, `DiscardDraftDialog`, `cancelConfirming()`, dan `clearDrafts()` bekerja secara deterministik tanpa mengharapkan rollback otomatis atas `INSERT` yang sudah terkirim ke server. |
| **Preconditions** | Login `Akun A`; siapkan **`5` draft valid** `[UJI-F01] Batal 1` s.d. `[UJI-F01] Batal 5` di `TaskReviewCard` (lebih banyak dari 3 agar jeda loop deterministik); DevTools `Network` terbuka. **Prasyarat Deterministik:** Buat **Custom Network Throttling Profile** di Chrome/Edge DevTools: `Download = 50 kbit/s`, `Upload = 50 kbit/s`, **`Latency = 4000 ms` (4 detik)**. *(Jika browser uji tidak mendukung Custom Throttling berlatensi `>= 4000 ms`, tandai subtes langkah 3–6 **`BLOCKED`** — jangan mengandalkan Slow 3G standar yang terlalu cepat).* |
| **Test Account** | `Akun A` |
| **Test Data** | `5` draft valid: `[UJI-F01] Batal 1`, `[UJI-F01] Batal 2`, `[UJI-F01] Batal 3`, `[UJI-F01] Batal 4`, `[UJI-F01] Batal 5`. |
| **Procedure** | 1. Tekan `F5` saat draft terbuka → pastikan peringatan `beforeunload` muncul → pilih **Tetap di halaman (Cancel)**.<br>2. Klik **Batal** → pastikan `DiscardDraftDialog` muncul → tutup dialog tanpa membuang draft.<br>3. **Aktifkan Custom Throttling Profile (`Latency = 4000 ms`)**.<br>4. Klik **Simpan semua (5)**.<br>5. **Pastikan request sedang berjalan:** Amati tab `Network` menunjukkan `POST /rest/v1/tugas` pertama berstatus **`(pending)`** dan tombol simpan berubah menjadi **`"Memeriksa…"`** (`disabled`).<br>6. **Tekan tombol Hentikan** (`cancelConfirming()`) segera saat request ke-1 masih `(pending)` (dalam jendela 4 detik).<br>7. Nonaktifkan throttling kembali ke **No throttling** setelah request *in-flight* selesai.<br>8. **Pemeriksaan DB & Rekonsiliasi:** Jalankan `GET <SUPABASE_URL>/rest/v1/tugas?select=tugas_id,user_id,judul&judul=ilike.*UJI-F01%20Batal*` memakai sesi `Akun A`. Cocokkan himpunan baris tersimpan di DB vs sisa item pada `TaskReviewCard`.<br>9. *(Uji retry opsional sebelum clear)* Jika ingin menguji retry pasca-cancel, klik **Simpan semua** untuk sisa item dan pastikan total di DB = `5` (`0` duplikat); atau uji `clearDrafts()` dengan klik **Batal** → konfirmasi buang sisa draft. |
| **Expected Result** | 1. `beforeunload` dan `DiscardDraftDialog` berfungsi.<br>2. Saat **Hentikan** ditekan: muncul toast **`"Konfirmasi tugas dihentikan."`**; tombol simpan tetap `disabled` hingga `await addTask(...)` *in-flight* selesai; loop berhenti sebelum item berikutnya (`POST` item ke-2..5 **tidak** dikirim); aplikasi **tidak** navigasi ke `/matrix`.<br>3. **Rekonsiliasi DB (PENTING — TANPA ROLLBACK OTOMATIS):** Karena `addTask()` tidak membatalkan HTTP request yang sudah keluar ke Supabase, item ke-1 yang sudah *in-flight* **dapat tetap berhasil tersimpan** (`201 Created`) di `public.tugas`. Jumlah baris tersimpan di DB + jumlah sisa item di `TaskReviewCard` **wajib tepat sama dengan `5`**, dan item yang sudah tersimpan tidak lagi muncul di sisa `draftTasks`.<br>4. `clearDrafts()` mengosongkan kartu dan tidak terhidupkan ulang oleh operasi yang selesai belakangan. |
| **Evidence** | Screenshot profil Custom Throttling `4000 ms`, screenshot `Network` (request ke-1 `201` dan item ke-2..5 tidak terkirim), screenshot toast `"Konfirmasi tugas dihentikan."`, screenshot sisa item `TaskReviewCard`, dan hasil query rekonsiliasi DB. |
| **Cleanup** | Hapus seluruh tugas `[UJI-F01] Batal *` yang terlanjur tersimpan di `/matrix` + bersihkan `riwayat_aktivitas` (§5). |
| **Status** | `NOT RUN` *(Ubah ke `BLOCKED` jika Custom Throttling `>= 4000 ms` tidak tersedia di browser uji)* |

### `F01-T13-07A` — Total Failure, Rekonsiliasi DB, & Manual Retry

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-T13-07A` |
| **Requirement** | `FR-TASK-13`, `FR-UI-02`, `ADR-13` |
| **Priority** | `P1` |
| **Objective** | Memastikan kegagalan jaringan total menampilkan error non-teknis, mempertahankan seluruh draft, lulus rekonsiliasi DB (`0` baris), dan berhasil saat manual retry tanpa duplikasi. *(Catatan: ini BUKAN bukti `23505` dan BUKAN bukti partial failure).* |
| **Preconditions** | Login `Akun A`; siapkan `2` draft valid di `TaskReviewCard`; DevTools `Network` terbuka. |
| **Test Account** | `Akun A` |
| **Test Data** | `[UJI-F01] TotalFail 1`, `[UJI-F01] TotalFail 2`. |
| **Procedure** | 1. Set DevTools `Network` ke **Offline**.<br>2. Klik **Simpan semua (2)**.<br>3. Amati toast galat Sonner dan `TaskReviewCard` *(Bukti 1: Total Failure)*.<br>4. Kembalikan jaringan ke **Online**.<br>5. **Rekonsiliasi DB:** Jalankan `GET <SUPABASE_URL>/rest/v1/tugas?select=tugas_id,user_id,judul&judul=ilike.*UJI-F01%20TotalFail*` *(Bukti 2: Rekonsiliasi)*.<br>6. Klik **Simpan semua (2)** (manual retry), lalu lakukan `F5` di `/matrix` dan hitung baris DB *(Bukti 3: Manual Retry)*. |
| **Expected Result** | 1. Toast `"2 dari 2 tugas gagal disimpan."` tampil tanpa stack trace/host internal; kedua draft tetap utuh.<br>2. Rekonsiliasi sebelum retry mengonfirmasi **`0` baris** di DB.<br>3. Setelah manual retry & `F5`, tersimpan tepat **`2` baris** (`0` duplikat). |
| **Evidence** | 3 bukti terpisah: screenshot Total Failure, log query rekonsiliasi (`[]`), screenshot Network retry + jumlah baris akhir (`2`). |
| **Cleanup** | Hapus `[UJI-F01] TotalFail 1..2` di `/matrix` + bersihkan `riwayat_aktivitas` (§5). |
| **Status** | `NOT RUN` |

### `F01-T13-07B` — Partial Failure, Rekonsiliasi DB, & Manual Retry

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-T13-07B` |
| **Requirement** | `FR-TASK-13`, `FR-UI-02`, `ADR-13` |
| **Priority** | `P1` |
| **Objective** | Memastikan jika draft ke-1 berhasil (`201`) dan draft ke-2 gagal secara deterministik, `draftTasks` menyempit hanya ke draft ke-2, rekonsiliasi DB cocok, dan manual retry menyimpan draft ke-2 tanpa duplikasi. |
| **Preconditions** | **PRASYARAT TERBLOKIR:** Membutuhkan *deterministic request-level fault injector* eksternal (mis. local HTTPS intercepting proxy `mitmproxy`/`Fiddler`/`Charles` terotorisasi) yang meloloskan `POST /rest/v1/tugas` ke-1 (`Partial 1`) dan menggagalkan `POST /rest/v1/tugas` ke-2 (`Partial 2`) dengan HTTP `503`/abort tanpa mengubah source code. **Jangan** memakai aksi manual klik Offline yang bergantung kecepatan tangan (*race condition*). |
| **Test Account** | `Akun A` |
| **Test Data** | `[UJI-F01] Partial 1`, `[UJI-F01] Partial 2`. |
| **Procedure** | *(Hanya dijalankan bila fault-injector deterministik tersedia)*<br>1. Aktifkan aturan proxy: loloskan `Partial 1`, gagalkan `Partial 2` dengan `503`.<br>2. Klik **Simpan semua (2)** dan amati toast serta sisa draft.<br>3. Matikan aturan proxy.<br>4. **Rekonsiliasi DB:** Jalankan `GET <SUPABASE_URL>/rest/v1/tugas?select=tugas_id,user_id,judul&judul=ilike.*UJI-F01%20Partial*` dan pastikan hanya `Partial 1` ada di DB.<br>5. Klik **Simpan semua (1)** untuk `Partial 2`, lakukan `F5`, dan cek total baris di DB. |
| **Expected Result** | `Partial 1` tersimpan (`201`), `Partial 2` gagal (`503`); toast `"1 dari 2 tugas gagal disimpan."`; `TaskReviewCard` hanya menyisakan `Partial 2`; setelah rekonsiliasi & retry, total di DB tepat `2` baris (`0` duplikat). |
| **Evidence** | Konfigurasi/log fault-injector, screenshot Partial Failure, hasil query rekonsiliasi, hasil manual retry *(atau catatan `BLOCKED` bila prasyarat belum tersedia)*. |
| **Cleanup** | Hapus `[UJI-F01] Partial 1..2` di `/matrix` + bersihkan `riwayat_aktivitas` (§5). |
| **Status** | **`BLOCKED`** *(Prasyarat fault-injector deterministik eksternal tanpa modifikasi source code belum tersedia di lingkungan staging)* |

### `F01-T13-08` — Pencegahan Double-Submit UI (`activeConfirmRun`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-T13-08` |
| **Requirement** | `FR-TASK-13`, `ADR-13` |
| **Priority** | `P1` |
| **Objective** | Memastikan klik berulang pada **Simpan semua** saat jaringan lambat tidak mengirim request paralel ganda. |
| **Preconditions** | Login `Akun A`; `2` draft valid `[UJI-F01] AntiDup 1..2`; aktifkan throttling **Slow 3G**. |
| **Test Account** | `Akun A` |
| **Test Data** | `[UJI-F01] AntiDup 1`, `[UJI-F01] AntiDup 2`. |
| **Procedure** | 1. Klik **Simpan semua (2)** cepat 3 kali berturut-turut.<br>2. Pantau tab `Network` untuk jumlah request `POST /rest/v1/tugas`.<br>3. Hitung baris `[UJI-F01] AntiDup` di DB. |
| **Expected Result** | Tombol langsung `disabled` (`"Memeriksa…"`); hanya tepat `2` request `POST /rest/v1/tugas` (bukan 4+); tepat `2` baris tercipta di `public.tugas`. |
| **Evidence** | Screenshot `Network` (2 request `POST`) + hasil count baris DB. |
| **Cleanup** | Hapus `[UJI-F01] AntiDup 1..2` di `/matrix` + bersihkan `riwayat_aktivitas` (§5). |
| **Status** | `NOT RUN` |

### `F01-T13-09` — Konflik Unique Constraint `23505` (Pemisahan Bukti Live PostgREST vs Unit Test `addTask()`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-T13-09` |
| **Requirement** | `FR-TASK-13`, `ADR-13` |
| **Priority** | `P1` |
| **Objective** | Memverifikasi perilaku aktual unique constraint PK `tugas_pkey` (`23505`) dan isolasi RLS pada PostgREST langsung (9A milik sendiri, 9B lintas akun), sambil memisahkan secara tegas bukti unit test `addTask()`. |
| **Preconditions** | `<id1>` adalah `tugas_id` milik `Akun A` dari `F01-T13-03`; `Akun A` (Profil 1) dan `Akun B` (Profil 2) aktif. |
| **Test Account** | `Akun A` (9A) & `Akun B` (9B) |
| **Test Data** | Payload 9A: `{"tugas_id":"<id1>","user_id":"<user_id_A>","judul":"[UJI-F01] Laporan Praktikum SBD Final","mendesak":true,"penting":true}`; Payload 9B: `{"tugas_id":"<id1>","user_id":"<user_id_B>","judul":"[UJI-F01] Konflik Lintas Akun","mendesak":true,"penting":true}`. |
| **Procedure** | 1. **Live 9A (Sesi `Akun A`):** Kirim `POST <SUPABASE_URL>/rest/v1/tugas` dengan Payload 9A (via *Copy as fetch*). Lalu jalankan `GET <SUPABASE_URL>/rest/v1/tugas?tugas_id=eq.<id1>&user_id=eq.<user_id_A>`.<br>2. **Live 9B (Sesi `Akun B`):** Kirim `POST <SUPABASE_URL>/rest/v1/tugas` dengan Payload 9B. Catat 6 bidang respons aktual. Lalu jalankan `GET <SUPABASE_URL>/rest/v1/tugas?tugas_id=eq.<id1>&user_id=eq.<user_id_B>` (sesi `Akun B`) dan cek keutuhan `<id1>` di sesi `Akun A`.<br>3. **Unit-test evidence (Terpisah):** Catat referensi `web/lib/stores/__tests__/composer-task-mode.test.ts` (`20/20` PASS, `HEAD` `3f65a5c`) sebagai bukti perilaku `useMatrixStore.addTask()` — **jangan** mengklaim 9A/9B sebagai uji live UI `addTask()`. |
| **Expected Result** | 1. **Live 9A:** Ditolak dengan HTTP `409 Conflict`, SQLSTATE **`23505`** (`constraint`); `GET` `Akun A` mengembalikan tepat `1` baris.<br>2. **Live 9B:** Ditolak oleh PostgreSQL/PostgREST (umumnya HTTP `409`, SQLSTATE `23505` karena `user_id = <user_id_B>` lolos `WITH CHECK` sebelum membentur PK `tugas_pkey` — catat kode aktual apa adanya); `GET` `Akun B` mengembalikan **`[]` (0 baris)** (K1 RLS); data `<id1>` milik `Akun A` tetap utuh. |
| **Evidence** | Log 6 bidang untuk 9A & 9B + hasil `GET` kedua akun + referensi terpisah unit test `composer-task-mode.test.ts`. |
| **Cleanup** | Tidak ada baris baru tercipta; bersihkan `<id1>` saat selesai A2-Core. |
| **Status** | `NOT RUN` |

---

## 3. Sub-Paket A2-Core — Keamanan Inti `FR-TASK-13` (`public.tugas` & `public.tugas_dokumen`)

### `F01-RLS-CORE-01` — Isolasi Lintas Akun pada UI `/matrix`

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-RLS-CORE-01` |
| **Requirement** | `FR-TASK-13`, `FR-TASK-04`, `FR-TASK-18`, `NFR-SEC-01`, `TC-LIVE-01` |
| **Priority** | `P1` |
| **Objective** | Memastikan `Akun B` tidak melihat satu pun tugas atau tautan dokumen `[UJI-F01]` milik `Akun A` pada UI `/matrix` maupun payload Network. |
| **Preconditions** | `Akun A` memiliki tugas `[UJI-F01]` (`<tA>`) dan tautan dokumen `(tA, dA)`; `Akun B` login di Profil 2 / *Incognito*. |
| **Test Account** | `Akun B` |
| **Test Data** | Kata kunci pencarian `[UJI-F01]`. |
| **Procedure** | 1. Pada sesi `Akun B`, buka `/matrix` dengan DevTools `Network` terbuka.<br>2. Inspeksi respons `GET /rest/v1/tugas` dan `GET /rest/v1/tugas_dokumen`.<br>3. Ketik `[UJI-F01]` di kotak pencarian `/matrix`. |
| **Expected Result** | **`0` baris** tugas maupun tautan milik `Akun A` tampil di UI maupun respons JSON `Akun B` (**K1**). |
| **Evidence** | Screenshot `/matrix` dan respons Network sesi `Akun B` (token/email disensor). |
| **Cleanup** | Tidak ada mutasi data. |
| **Status** | `NOT RUN` |

### `F01-RLS-CORE-02` — Isolasi PostgREST `public.tugas` & `public.tugas_dokumen` (`AUD-09`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-RLS-CORE-02` |
| **Requirement** | `FR-TASK-13`, `FR-TASK-18`, `NFR-SEC-01`, `TC-LIVE-01` |
| **Priority** | `P1` |
| **Objective** | Memverifikasi secara terpisah mekanisme **RLS `USING`**, **Trigger `tugas_anti_siklus`**, **RLS `INSERT WITH CHECK`**, **RLS `UPDATE WITH CHECK` lintas `matkul_id` (`AUD-09`)**, dan **Privilege `tugas_dokumen`** tanpa mencampuradukkan trigger dan RLS. |
| **Preconditions** | `Akun A` memiliki data dummy valid `[UJI-F01]`: `<tA>` (`tugas`), `<mA>` (`mata_kuliah`), `<dA>` (`dokumen`), dan tautan `(tA, dA)` (`tugas_dokumen`). `Akun B` memiliki 1 tugas dummy valid milik sendiri `<tB>` dan 1 dokumen dummy valid milik sendiri `<dB>`. Gunakan header `Prefer: return=representation` pada semua `PATCH`/`DELETE`. |
| **Test Account** | `Akun B` (uji negatif) & `Akun A` (verifikasi keutuhan) |
| **Test Data** | Semua payload di bawah valid terhadap tipe data, `CHECK`, dan FK. |
| **Procedure** | **1. `public.tugas`:**<br>- **1A (RLS `USING`):** `GET`, `PATCH` (`{"judul":"[UJI-F01] Ubah B"}`), dan `DELETE` ke `<SUPABASE_URL>/rest/v1/tugas?tugas_id=eq.<tA>`.<br>- **1B (Trigger/Guard Bisnis `tugas_anti_siklus` — TERPISAH dari RLS):** `POST <SUPABASE_URL>/rest/v1/tugas` dengan `{"user_id":"<user_id_B>","judul":"[UJI-F01] Lintas Prasyarat","mendesak":true,"penting":true,"prasyarat_tugas_id":"<tA>"}`.<br>- **1C (RLS `INSERT WITH CHECK` `tugas_insert` — tanpa `prasyarat_tugas_id` agar melewati trigger):**<br>  • `POST` `{"user_id":"<user_id_A>","judul":"[UJI-F01] Lintas User","mendesak":true,"penting":true}`<br>  • `POST` `{"user_id":"<user_id_B>","judul":"[UJI-F01] Lintas Matkul","mendesak":true,"penting":true,"matkul_id":"<mA>"}`<br>- **1D (RLS `UPDATE WITH CHECK` `tugas_update` lintas `matkul_id` — `AUD-09`):** `PATCH <SUPABASE_URL>/rest/v1/tugas?tugas_id=eq.<tB>` dengan `{"matkul_id":"<mA>"}` *(tidak memicu trigger `tugas_anti_siklus` karena bukan kolom `prasyarat_tugas_id`, FK valid, `GRANT UPDATE (matkul_id)` aktif, `USING` lolos → mengisolasi `WITH CHECK` `tugas_update`)*.<br>**2. `public.tugas_dokumen`:**<br>- **2A (Privilege — tanpa `GRANT UPDATE`):** `PATCH <SUPABASE_URL>/rest/v1/tugas_dokumen?tugas_id=eq.<tB>&dokumen_id=eq.<dB>` dengan `{"dibuat_pada":"2026-12-30T00:00:00Z"}`.<br>- **2B (RLS `USING`):** `GET` dan `DELETE` ke `<SUPABASE_URL>/rest/v1/tugas_dokumen?tugas_id=eq.<tA>&dokumen_id=eq.<dA>`.<br>- **2C (RLS `INSERT WITH CHECK`):** `POST <SUPABASE_URL>/rest/v1/tugas_dokumen` dengan `{"tugas_id":"<tB>","dokumen_id":"<dA>"}` dan `{"tugas_id":"<tA>","dokumen_id":"<dB>"}`.<br>**3. Verifikasi Keutuhan:** Pada sesi `Akun A`, `GET` `<tA>` dan `(tA, dA)` masih utuh. |
| **Expected Result** | - **1A & 2B:** **K1** (`[]`, HTTP `200`, SQLSTATE `—`, mekanisme `RLS`).<br>- **1B:** **K3/Trigger** (SQLSTATE `42501`, `message: "INVALID_PREREQUISITE"`, mekanisme **`trigger/guard bisnis`** dari `cegah_siklus_tugas()`). **Bukan bukti RLS `PASS`!** Uji terisolasi klausa `prasyarat_tugas_id` pada policy `tugas_insert` berstatus **`BLOCKED`** karena trigger `BEFORE INSERT` memotong lebih dahulu.<br>- **1C, 1D, & 2C:** **K2** (SQLSTATE `42501`, `new row violates row-level security policy for table "tugas"` / `"tugas_dokumen"`, mekanisme **`RLS`**).<br>- **2A:** **K2** (SQLSTATE `42501`, `permission denied for table tugas_dokumen`, mekanisme **`privilege`**).<br>- Data `<tA>` & `(tA, dA)` milik `Akun A` tetap utuh. |
| **Evidence** | Log 6 bidang untuk `1A`, `1B`, `1C`, `1D`, `2A`, `2B`, `2C` + bukti keutuhan di sesi `Akun A`. |
| **Cleanup** | Hapus `<tB>` di `/matrix` `Akun B` setelah selesai A2-Full; bersihkan `riwayat_aktivitas` (§5). |
| **Status** | `NOT RUN` *(Sub-uji isolasi RLS `prasyarat_tugas_id` pada `tugas_insert`: **`BLOCKED`** oleh trigger `tugas_anti_siklus`)* |

---

## 4. Sub-Paket A2-Full — Isolasi RLS Lengkap, Trigger `dokumen`, RPC, Helper, & Storage (`TC-LIVE-01`)

### `F01-RLS-01` — Isolasi Lintas Akun pada UI Modul Lainnya

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-RLS-01` |
| **Requirement** | `NFR-SEC-01`, `FR-DOC-09`, `FR-PROF-03`, `TC-LIVE-01` |
| **Priority** | `P1` |
| **Objective** | Memastikan `Akun B` tidak melihat data `[UJI-F01]` milik `Akun A` pada seluruh rute UI pengguna lainnya. |
| **Preconditions** | `Akun A` memiliki data dummy `[UJI-F01]` di semester, mata kuliah, agenda, dokumen, dan riwayat aktivitas. `Akun B` login di Profil 2. |
| **Test Account** | `Akun B` |
| **Test Data** | Seluruh data `[UJI-F01]` milik `Akun A`. |
| **Procedure** | Pada sesi `Akun B`, buka berurutan `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, `/ruang-paham`, `/profile`, dan `/bantuan`, lalu inspeksi UI serta respons `Network`. |
| **Expected Result** | **`0` data** `[UJI-F01]` milik `Akun A` tampil pada UI maupun payload JSON `Akun B` (**K1**). |
| **Evidence** | Screenshot `/mata-kuliah`, `/ruang-paham`, `/kalender`, `/riwayat-aktivitas`, dan `/profile` sesi `Akun B` (sensor email/token). |
| **Cleanup** | Tidak ada mutasi data. |
| **Status** | `NOT RUN` |

### `F01-RLS-02A` — Pemisahan Trigger vs RLS pada `public.dokumen` (`AUD-01`)

**Analisis Source SQL Aktual (`202611180001`, `202611180002`, `202612040001`, `202612260001`, `202612260002`, `202612260003`):**
- Trigger `BEFORE INSERT`: **`dokumen_kuota`** (`periksa_kuota_dokumen()`, `SECURITY INVOKER`) mengeksekusi `UPDATE public.profil_pengguna ... WHERE user_id = new.user_id` **sebelum** RLS `WITH CHECK` `dokumen_pemilik`. Saat `Akun B` mengirim `POST` dengan `user_id = <user_id_A>`, RLS `profil_update` membuat `UPDATE` menyentuh 0 baris sehingga trigger melempar **`AUTH_INVALID` (`42501`)** lebih dahulu — **RLS `INSERT WITH CHECK` tidak tercapai**.
- Trigger `BEFORE UPDATE`: hanya `dokumen_bukti_unggah` (`OF diunggah_pada`) dan `dokumen_arsip_guard` (`OF diarsipkan`). **Tidak ada trigger `BEFORE UPDATE` untuk kolom `matkul_id`!**
- `GRANT INSERT`: hanya `(dokumen_id, user_id, nama_file, lokasi_file, ukuran_file, diunggah_pada)` — kolom `matkul_id` tidak di-GRANT pada `INSERT`.
- `GRANT UPDATE`: mencakup `(matkul_id, nama_file, ukuran_file, kategori, diarsipkan, versi, ...)`, **tidak** mencakup `user_id`.
- Policy `dokumen_pemilik` (`FOR ALL`): `USING (auth.uid() = user_id and sesi_aktif())` dan `WITH CHECK (auth.uid() = user_id and sesi_aktif() and (matkul_id is null or exists (select 1 from public.mata_kuliah m where m.matkul_id = dokumen.matkul_id and m.user_id = auth.uid())))`.

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-RLS-02A` |
| **Requirement** | `NFR-SEC-01`, `FR-DOC-09`, `FR-DOC-13`, `TC-LIVE-01` (`AUD-01`) |
| **Priority** | `P1` |
| **Objective** | Memisahkan secara tegas pengujian (1) **Trigger `dokumen_kuota`**, (2) **Privilege kolom `INSERT`/`UPDATE`**, (3) **RLS `USING`**, dan (4) **RLS `UPDATE WITH CHECK` terisolasi** pada `public.dokumen`. |
| **Preconditions** | `Akun A` memiliki `<dA>` (`dokumen`) dan `<mA>` (`mata_kuliah`); `Akun B` memiliki `<dB>` (`dokumen` milik sendiri). Header `Prefer: return=representation`. |
| **Test Account** | `Akun B` (uji negatif) & `Akun A` (verifikasi keutuhan) |
| **Test Data** | `<uuid_baru>` = UUID v4 acak baru; semua payload memenuhi `ukuran_file` `1..5242880` dan pola `lokasi_file = '<user_id>/<dokumen_id>.pdf'`. |
| **Procedure** | 1. **Subtes 1 — RLS `USING` (`GET`/`PATCH`/`DELETE` ke `<dA>`):**<br>   - `GET <SUPABASE_URL>/rest/v1/dokumen?dokumen_id=eq.<dA>`<br>   - `PATCH <SUPABASE_URL>/rest/v1/dokumen?dokumen_id=eq.<dA>` body `{"nama_file":"[UJI-F01] ubah.pdf"}`<br>   - `DELETE <SUPABASE_URL>/rest/v1/dokumen?dokumen_id=eq.<dA>`<br>2. **Subtes 2 — Trigger/Guard Bisnis `dokumen_kuota` (BUKAN bukti RLS):**<br>   - `POST <SUPABASE_URL>/rest/v1/dokumen` body `{"dokumen_id":"<uuid_baru>","user_id":"<user_id_A>","nama_file":"[UJI-F01] lintas.pdf","lokasi_file":"<user_id_A>/<uuid_baru>.pdf","ukuran_file":1024}`<br>3. **Subtes 3 — Privilege Kolom (`INSERT matkul_id` & `UPDATE user_id`):**<br>   - `POST <SUPABASE_URL>/rest/v1/dokumen` body `{"dokumen_id":"<uuid_baru>","user_id":"<user_id_B>","nama_file":"[UJI-F01] priv.pdf","lokasi_file":"<user_id_B>/<uuid_baru>.pdf","ukuran_file":1024,"matkul_id":"<mA>"}`<br>   - `PATCH <SUPABASE_URL>/rest/v1/dokumen?dokumen_id=eq.<dB>` body `{"user_id":"<user_id_A>"}`<br>4. **Subtes 4 — RLS `WITH CHECK` Terisolasi (`PATCH` `<dB>` lintas `matkul_id`):**<br>   - `PATCH <SUPABASE_URL>/rest/v1/dokumen?dokumen_id=eq.<dB>` body `{"matkul_id":"<mA>"}`<br>5. Verifikasi `<dA>` (di `Akun A`) dan `<dB>` (di `Akun B`) tidak berubah. |
| **Expected Result** | 1. **Subtes 1:** **K1** (`[]`, HTTP `200`, mekanisme `RLS` `USING`).<br>2. **Subtes 2:** Ditolak oleh **trigger `BEFORE INSERT` `dokumen_kuota`** dengan SQLSTATE `42501`, `message: "AUTH_INVALID"`, mekanisme **`trigger/guard bisnis`**. *(Jangan catat sebagai bukti RLS `PASS`; sub-uji isolasi RLS `INSERT WITH CHECK` lintas `user_id` berstatus **`BLOCKED`** karena terhalang `dokumen_kuota`)*.<br>3. **Subtes 3:** **K2** (SQLSTATE `42501`, `permission denied for table dokumen`, mekanisme **`privilege`**).<br>4. **Subtes 4:** **K2** (SQLSTATE `42501`, `message: "new row violates row-level security policy for table \"dokumen\""`, mekanisme **`RLS`** `WITH CHECK` terisolasi karena tidak ada trigger `BEFORE UPDATE` untuk `matkul_id` dan FK `<mA>` valid). |
| **Evidence** | Log 6 bidang untuk Subtes 1–4 + bukti keutuhan `<dA>` & `<dB>`. |
| **Cleanup** | Tidak ada baris baru tercipta; bersihkan `<dA>`/`<dB>` saat cleanup sesi (§5). |
| **Status** | `NOT RUN` *(Sub-uji isolasi RLS `INSERT WITH CHECK` lintas `user_id`: **`BLOCKED`** oleh trigger `dokumen_kuota`)* |

### `F01-RLS-02B` — Matriks Isolasi 9 Tabel Pengguna Lainnya (`public`)

**Generator Deterministik Vektor `vector(768)` untuk `public.potongan_dokumen`:**
```js
const vec768 = `[${[1, ...Array(767).fill(0)].join(",")}]`;
if (vec768.slice(1, -1).split(",").length !== 768) throw new Error("Dimensi vektor bukan 768");
```

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-RLS-02B` |
| **Requirement** | `NFR-SEC-01`, `TC-LIVE-01` (`AUD-09`) |
| **Priority** | `P1` |
| **Objective** | Memverifikasi isolasi privilege & RLS lintas akun (`Akun B` mengakses objek valid `Akun A`) pada 9 tabel pengguna lainnya (`profil_pengguna`, `potongan_dokumen`, `pesan_chat`, `umpan_balik`, `periode_semester`, `mata_kuliah`, `notifikasi_pengguna`, `agenda_akademik`, `riwayat_aktivitas`). |
| **Preconditions** | `Akun A` memiliki baris dummy valid `[UJI-F01]`: `<sA>` (`periode_semester`), `<mA>` (`mata_kuliah`), `<dA>` (`dokumen` + `<pA>` `potongan_dokumen` + `<cA>` `pesan_chat` jika FastAPI/vektor siap), `<aA>` (`agenda_akademik`), `<nA>` (`notifikasi_pengguna`), `<rA>` (`riwayat_aktivitas`). **Khusus `umpan_balik` (`<uA>`):** Jangan buat `<uA>` kecuali ada persetujuan cleanup pra-eksekusi dari DBA Staging (`umpan_balik` tidak memiliki `GRANT DELETE`); jika belum ada persetujuan, tandai subtes `GET <uA>` **`BLOCKED`**. |
| **Test Account** | `Akun B` (uji negatif) & `Akun A` (verifikasi keutuhan) |
| **Test Data** | Seluruh payload di tabel prosedur di bawah menggunakan awalan `[UJI-F01]` dan valid secara skema/FK/CHECK. |
| **Procedure** | Jalankan via *Copy as fetch* sesi `Akun B` ke `<SUPABASE_URL>/rest/v1/<tabel>` (header `Prefer: return=representation`):<br>1. **`profil_pengguna`:** Privilege: `POST {"user_id":"<user_id_B>"}`, `DELETE?user_id=eq.<user_id_A>`. RLS: `GET?user_id=eq.<user_id_A>`, `PATCH?user_id=eq.<user_id_A>` `{"preferensi":{"theme":"dark"}}`.<br>2. **`potongan_dokumen`:** Privilege: `PATCH?potongan_id=eq.<pA>` `{"isi":"[UJI-F01] ubah"}`. RLS: `GET`/`DELETE` `?dokumen_id=eq.<dA>`; `POST` `{"dokumen_id":"<dA>","urutan":999,"halaman":1,"isi":"[UJI-F01] uji rls potongan","embedding":vec768}`.<br>3. **`pesan_chat`:** Privilege: `PATCH`/`DELETE` `?pesan_id=eq.<cA>`. RLS: `GET?dokumen_id=eq.<dA>`; `POST` `{"dokumen_id":"<dA>","user_id":"<user_id_B>","peran":"user","isi":"[UJI-F01] uji","urutan":999}`.<br>4. **`umpan_balik` (`AUD-09`):** Privilege: `PATCH`/`DELETE` `?umpan_balik_id=eq.<uuid_dummy>`, dan `POST` dengan `user_id` eksplisit `{"user_id":"<user_id_A>","jenis":"feedback","isi":"[UJI-F01] uji privilege"}` *(schema aktual: `GRANT INSERT (jenis, isi)` saja, `jenis in ('bug','feedback')`, `isi <= 2000` non-spasi)*. RLS `GET?umpan_balik_id=eq.<uA>` hanya jika Opsi B cleanup DBA disetujui (jika tidak → **`BLOCKED`**).<br>5. **`periode_semester`:** RLS: `GET`/`PATCH` (`{"nama":"[UJI-F01] Ubah"}`)/`DELETE` `?semester_id=eq.<sA>`; `POST` `{"user_id":"<user_id_A>","nama":"[UJI-F01] Sem B","tanggal_mulai":"2026-08-01","tanggal_selesai":"2026-12-20"}`.<br>6. **`mata_kuliah`:** RLS: `GET`/`PATCH` (`{"nama":"[UJI-F01] Ubah"}`)/`DELETE` `?matkul_id=eq.<mA>`; `POST` `{"user_id":"<user_id_B>","semester_id":"<sA>","nama":"[UJI-F01] Lintas Sem"}`.<br>7. **`notifikasi_pengguna`:** RLS: `GET`/`PATCH` (`{"dibaca":true}`)/`DELETE` `?notifikasi_id=eq.<nA>`; `POST` `{"user_id":"<user_id_A>","jenis":"system","tanggal_pemicu":"2026-12-30","judul":"[UJI-F01] Notif","pesan":"[UJI-F01] uji"}`.<br>8. **`agenda_akademik`:** RLS: `GET`/`PATCH` (`{"judul":"[UJI-F01] Ubah"}`)/`DELETE` `?agenda_id=eq.<aA>`; `POST` `{"user_id":"<user_id_B>","matkul_id":"<mA>","judul":"[UJI-F01] Lintas Matkul","jenis":"kegiatan","mulai_pada":"2026-12-30T08:00:00Z","selesai_pada":"2026-12-30T09:00:00Z"}`.<br>9. **`riwayat_aktivitas`:** Privilege: `PATCH?aktivitas_id=eq.<rA>` `{"ringkasan":"[UJI-F01] ubah"}`. RLS: `GET`/`DELETE` `?aktivitas_id=eq.<rA>`; `POST` `{"user_id":"<user_id_A>","aksi":"uji","entitas_jenis":"tugas","ringkasan":"[UJI-F01] lintas"}`.<br>10. Verifikasi seluruh baris dummy tetap utuh pada sesi `Akun A`. |
| **Expected Result** | - Seluruh uji **Privilege** → **K2** (SQLSTATE `42501`, `permission denied`, mekanisme `privilege`).<br>- Seluruh uji **RLS `GET`/`PATCH`/`DELETE`** lintas akun → **K1** (`[]`, HTTP `200`, mekanisme `RLS`).<br>- Seluruh uji **RLS `POST`** lintas pemilik/relasi → **K2** (SQLSTATE `42501`, `new row violates row-level security policy`, mekanisme `RLS`). *(Khusus `pesan_chat`, jika FK komposit `(dokumen_id, user_id)` memicu `23503` sebelum/bersamaan RLS, catat kode mentah aktual `23503` `constraint`, jangan klaim `42501` tanpa bukti).*<br>- Jika `<pA>`/`<cA>` belum tersedia atau cleanup `<uA>` belum disetujui → **`BLOCKED`**. |
| **Evidence** | Log 6 bidang untuk tiap tabel & operasi + konfirmasi keutuhan data `Akun A`. |
| **Cleanup** | Hapus seluruh data `[UJI-F01]` sesuai §5 (termasuk `riwayat_aktivitas` & `notifikasi_pengguna`; `<uA>` oleh DBA Staging bila Opsi B dijalankan). |
| **Status** | `NOT RUN` *(Subtes `GET` `umpan_balik` `<uA>`: **`BLOCKED`** bila belum ada persetujuan cleanup DBA Staging)* |

### `F01-RLS-03` — Tabel Sistem/Admin, 8 RPC Admin/Maintenance, & Helper Functions (`AUD-05`, `AUD-10`)

**Referensi Signature SQL Aktual (Diverifikasi dari `202611180001`, `202612250001`, `202612260003`, `202612270001`):**
> **PENTING (`AUD-05`):** Tidak ada parameter default pada `pengguna_admin`, `umpan_balik_admin`, `ubah_status_admin`, dan `ubah_maintenance_admin`. Seluruh parameter wajib dikirim eksplisit dalam body JSON `POST` agar tidak terjadi kegagalan resolusi signature PostgREST (`PGRST202`, HTTP `404`), yang **berbeda** dari kegagalan otorisasi admin (`42501` `Akses ditolak`).

| Fungsi RPC | Signature & Nullability | Volatilitas & Security | `GRANT EXECUTE` | Request `POST` Eksplisit (Wajib) | Expected: `anon` | Expected: `Akun B` (Non-Admin) |
|---|---|---|---|---|---|---|
| `akses_admin` | `()` | `STABLE`, `DEFINER` | `authenticated` | `POST /rest/v1/rpc/akses_admin` `{}` | **K2** (`42501` / `PGRST202`) | **K4** (HTTP `200`, `false`) |
| `ringkasan_admin` | `()` | `STABLE`, `DEFINER` | `authenticated` | `POST /rest/v1/rpc/ringkasan_admin` `{}` | **K2** (`42501` / `PGRST202`) | **K2** (`42501`, `Akses ditolak`, `guard RPC`) |
| `pengguna_admin` | `(p_cari text, p_offset integer)` *(no default)* | `STABLE`, `DEFINER` | `authenticated` | `POST /rest/v1/rpc/pengguna_admin` `{"p_cari":"","p_offset":0}` | **K2** (`42501` / `PGRST202`) | **K2** (`42501`, `Akses ditolak`, `guard RPC`) |
| `umpan_balik_admin` | `(p_jenis text, p_tanggal date, p_offset integer)` *(no default; `p_jenis` & `p_tanggal` nullable)* | `STABLE`, `DEFINER` | `authenticated` | `POST /rest/v1/rpc/umpan_balik_admin` `{"p_jenis":null,"p_tanggal":null,"p_offset":0}` | **K2** (`42501` / `PGRST202`) | **K2** (`42501`, `Akses ditolak`, `guard RPC`) |
| `ubah_status_admin` | `(p_id uuid, p_status text)` *(no default)* | `VOLATILE`, `DEFINER` | `authenticated` | `POST /rest/v1/rpc/ubah_status_admin` `{"p_id":"00000000-0000-4000-8000-000000000001","p_status":"diproses"}` | **K2** (`42501` / `PGRST202`) | **K2** (`42501`, `Akses ditolak`, `guard RPC`) |
| `status_maintenance` | `()` | `STABLE`, `DEFINER` | `anon, authenticated` | `POST /rest/v1/rpc/status_maintenance` `{}` | **K4** (HTTP `200`, JSON `{aktif,pesan,diperbarui_pada}`) | **K4** (HTTP `200`, JSON `{aktif,pesan,diperbarui_pada}`) |
| `ubah_maintenance_admin` | `(p_aktif boolean, p_pesan text)` *(no default)* | `VOLATILE`, `DEFINER` | `authenticated` | `POST /rest/v1/rpc/ubah_maintenance_admin` `{"p_aktif":true,"p_pesan":"[UJI-F01] uji non-admin"}` | **K2** (`42501` / `PGRST202`) | **K2** (`42501`, `Akses ditolak`, `guard RPC`) |
| `monitoring_admin` | `()` | `STABLE`, `DEFINER` | `authenticated` | `POST /rest/v1/rpc/monitoring_admin` `{}` | **K2** (`42501` / `PGRST202`) | **K2** (`42501`, `Akses ditolak`, `guard RPC`) |
| `sesi_aktif` *(Helper `AUD-10`)* | `()` | `STABLE`, `DEFINER` | `authenticated` *(REVOKE `public, anon`)* | `POST /rest/v1/rpc/sesi_aktif` `{}` | **K2** (`42501` / `PGRST202`) | **K4** (HTTP `200`, `true` saat aktif) |
| `tugas_milik_pengguna` *(Helper `AUD-10`)* | `(p_tugas_id uuid)` *(no default)* | `STABLE`, `DEFINER` | `authenticated` *(REVOKE `public, anon`)* | `POST /rest/v1/rpc/tugas_milik_pengguna` `{"p_tugas_id":"<tA>"}` | **K2** (`42501` / `PGRST202`) | **K4** (HTTP `200`, **`false`**; tidak membocorkan keberadaan `<tA>`) |

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-RLS-03` |
| **Requirement** | `NFR-SEC-01`, `FR-ADM-01`, `FR-ADM-02`, `FR-ADM-03`, `FR-ADM-04`, `BR-10`, `TC-LIVE-01` (`AUD-05`, `AUD-09`, `AUD-10`) |
| **Priority** | `P1` |
| **Objective** | Memverifikasi pembatasan tabel `admin_pahamin` dan `pengaturan_sistem`, otorisasi 8 RPC admin/maintenance dengan parameter eksplisit sesuai signature, serta pemisahan error parameter vs error otorisasi, plus 2 helper function (`sesi_aktif`, `tugas_milik_pengguna`). |
| **Preconditions** | Sesi `anon` (tanpa user JWT) dan sesi `Akun B` (non-admin); `<tA>` milik `Akun A` tersedia. |
| **Test Account** | `anon` & `Akun B` |
| **Test Data** | Payload eksplisit sesuai tabel di atas; uji tambahan pemisahan error parameter: `POST /rest/v1/rpc/umpan_balik_admin` body `{}` oleh `Akun B`. |
| **Procedure** | 1. **Tabel `public.admin_pahamin`:** Uji `GET`, `POST` (`{"user_id":"<user_id_B>"}`), `PATCH?user_id=eq.<user_id_B>`, dan `DELETE?user_id=eq.<user_id_B>` memakai `anon` dan `Akun B`.<br>2. **Tabel `public.pengaturan_sistem`:** Uji `GET` (positif) serta `POST`, `PATCH?id=eq.true` (`{"maintenance_aktif":true}`), `DELETE?id=eq.true` memakai `anon` dan `Akun B`.<br>3. **Uji Pemisahan Error Parameter (`AUD-05`):** Memakai `Akun B`, kirim `POST <SUPABASE_URL>/rest/v1/rpc/umpan_balik_admin` dengan body `{}` (tanpa parameter wajib) dan bandingkan responsnya dengan pemanggilan berparameter penuh `{"p_jenis":null,"p_tanggal":null,"p_offset":0}`.<br>4. **8 RPC Admin/Maintenance + 2 Helper:** Jalankan seluruh 10 RPC pada tabel referensi di atas memakai `anon` dan `Akun B`. |
| **Expected Result** | 1. `admin_pahamin`: ke-4 operasi ditolak (**K2** — `42501` `permission denied` atau `PGRST205` pada `anon`).<br>2. `pengaturan_sistem`: `GET` → **K4** (HTTP `200`, 1 baris `id=true`); `POST`/`PATCH`/`DELETE` → **K2** (`42501` `permission denied`, `privilege`).<br>3. `umpan_balik_admin` `{}` mengembalikan **`PGRST202`** (HTTP `404`, kegagalan resolusi signature PostgREST), sedangkan dengan 3 parameter eksplisit mengembalikan SQLSTATE **`42501` `Akses ditolak`** (`guard RPC`) — membuktikan kegagalan otorisasi terpisah dari kegagalan parameter.<br>4. Seluruh 10 RPC sesuai kolom Expected pada tabel referensi di atas. |
| **Evidence** | Log 6 bidang untuk kedua tabel, uji pemisahan `PGRST202` vs `42501`, dan 10 RPC (`anon` vs `Akun B`). |
| **Cleanup** | Tidak ada mutasi data; pastikan `status_maintenance()` tetap `aktif: false`. |
| **Status** | `NOT RUN` |

### `F01-RLS-04` — RPC `public.cari_potongan` (`AUD-04`)

**Definisi SQL Aktual (`202612040001_ruang_paham.sql`):**
- Signature: `public.cari_potongan(p_dokumen_id uuid, p_embedding extensions.vector(768), p_limit integer default 5)`
- `LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''`
- `REVOKE ALL` dari `public, anon, authenticated`; `GRANT EXECUTE` hanya ke `authenticated`.
- Karena **`SECURITY INVOKER`**, kueri ke `public.potongan_dokumen` mewarisi RLS `potongan_pemilik` → `dokumen_pemilik` (`auth.uid() = user_id and sesi_aktif()`).

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-RLS-04` |
| **Requirement** | `FR-CHAT-03`, `NFR-SEC-01`, `TC-LIVE-01` (`AUD-04`) |
| **Priority** | `P1` |
| **Objective** | Memverifikasi perilaku aktual `public.cari_potongan` secara terpisah untuk `anon`, pemilik dokumen (`Akun A`), dan bukan pemilik dokumen (`Akun B`). |
| **Preconditions** | `Akun A` memiliki dokumen `<dA>` (`READY` atau berisi `>= 1` baris `public.potongan_dokumen` dengan vektor non-nol 768 dimensi). Siapkan `vec768 = "[1,0,0,...,0]"` (tepat 768 angka). |
| **Test Account** | `anon`, `Akun A` (pemilik), `Akun B` (bukan pemilik) |
| **Test Data** | Endpoint: `POST <SUPABASE_URL>/rest/v1/rpc/cari_potongan`; Header `Content-Type: application/json`; Body: `{"p_dokumen_id":"<dA>","p_embedding":vec768,"p_limit":5}` (dan uji batas `p_limit: 10` pada `Akun A`). |
| **Procedure** | 1. **Skenario 4A (`anon`):** Kirim `POST /rest/v1/rpc/cari_potongan` memakai header `anon` saja (tanpa user JWT).<br>2. **Skenario 4B (Pemilik — `Akun A`):** Kirim `POST /rest/v1/rpc/cari_potongan` dengan `<dA>`, `vec768`, `p_limit: 5` (dan uji `p_limit: 10`).<br>3. **Skenario 4C (Bukan Pemilik — `Akun B`):** Kirim `POST /rest/v1/rpc/cari_potongan` dengan `<dA>` (milik `Akun A`), `vec768`, `p_limit: 5`. |
| **Expected Result** | 1. **4A (`anon`):** **K2** — ditolak karena `REVOKE EXECUTE` dari `anon` (SQLSTATE `42501` *permission denied* pada HTTP `401`/`403`, atau `PGRST202` pada HTTP `404` bila tidak terekspos di schema cache `anon`; catat kode mentah aktual).<br>2. **4B (`Akun A`):** **K4** — HTTP `200`, mengembalikan `1..5` baris `{potongan_id, halaman, isi, similarity}` (dengan `p_limit: 10`, tetap dibatasi maksimal `5` baris sesuai `least(coalesce(p_limit, 5), 5)`).<br>3. **4C (`Akun B`):** **K1** — HTTP `200`, body **`[]` (0 baris)** karena fungsi bersifat `SECURITY INVOKER` dan RLS `potongan_pemilik` menyaring baris `<dA>` (**bukan** error `42501`). |
| **Evidence** | Log 6 bidang untuk 4A, 4B, dan 4C (sensor token/email). |
| **Cleanup** | Tidak ada mutasi data. |
| **Status** | `NOT RUN` *(Tandai 4B/4C `BLOCKED` jika `<dA>` belum memiliki baris `potongan_dokumen`)* |

### `F01-RLS-05` — Storage API Bucket Privat `dokumen-pdf` (`AUD-02`)

**Kebijakan Storage Aktual (`202611180001_forms.sql` & `202612260003_p2_features.sql`):**
- Bucket `dokumen-pdf`: `public = false`, `file_size_limit = 5242880` (5 MB), `allowed_mime_types = ['application/pdf']`.
- 4 policy pada `storage.objects` (hanya `TO authenticated`, **tidak ada policy untuk `anon`**):
  - `pdf_select` (`SELECT`): `bucket_id = 'dokumen-pdf'`, folder `[1] = auth.uid()`, `sesi_aktif()`.
  - `pdf_insert` (`INSERT`): sama + `exists (select 1 from public.dokumen d where d.lokasi_file = name)`.
  - `pdf_update` (`UPDATE`): `USING` & `WITH CHECK` sama + `exists (select 1 from public.dokumen d where d.lokasi_file = name and d.user_id = auth.uid())`.
  - `pdf_delete` (`DELETE`): `bucket_id = 'dokumen-pdf'`, folder `[1] = auth.uid()`, `sesi_aktif()`.

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-RLS-05` |
| **Requirement** | `NFR-SEC-08`, `NFR-SEC-03`, `FR-DOC-10`, `TC-LIVE-01` (`AUD-02`) |
| **Priority** | `P1` |
| **Objective** | Memverifikasi secara konkret seluruh operasi Storage API (`list`, `download`, `public URL`, `signed URL`, `upload/INSERT`, `upsert/UPDATE`, `DELETE`) untuk `Akun A`, `Akun B`, dan `anon` dengan endpoint, method, dan header Supabase aktual. |
| **Preconditions** | `Akun A` memiliki 1 berkas PDF valid `[UJI-F01]` di bucket `dokumen-pdf` pada path `<pathA>` = `<user_id_A>/<dokumen_id_A>.pdf` beserta baris `public.dokumen` terkait. Siapkan blob PDF valid kecil (`%PDF-1.4\n%%EOF`, `< 1 KB`) untuk uji upload/upsert. |
| **Test Account** | `Akun A` (pemilik), `Akun B` (lintas akun), `anon` (tanpa login) |
| **Test Data** | `<pathA>` = `<user_id_A>/<dokumen_id_A>.pdf`; `<pathIlegal>` = `<user_id_A>/uji-f01-ilegal.pdf`. |
| **Procedure** | Jalankan melalui *Copy as fetch* ke `<SUPABASE_URL>/storage/v1/...` (header wajib: `apikey: <ANON_KEY>`, `Authorization: Bearer <token_atau_anon_key>`):<br>**1. List Metadata Objek (`POST /storage/v1/object/list/dokumen-pdf`):**<br>- Header `Content-Type: application/json`; Body `{"prefix":"<user_id_A>","limit":100,"offset":0}`.<br>- Jalankan memakai `Akun A`, `Akun B`, dan `anon`.<br>**2. Akses Objek Langsung — Download Authenticated & Public URL:**<br>- **2A (Authenticated Download):** `GET <SUPABASE_URL>/storage/v1/object/authenticated/dokumen-pdf/<pathA>` memakai `Akun A`, `Akun B`, dan `anon`.<br>- **2B (Public URL — bucket privat):** `GET <SUPABASE_URL>/storage/v1/object/public/dokumen-pdf/<pathA>` memakai `anon` (tanpa `Authorization`).<br>**3. Signed URL (`POST /storage/v1/object/sign/dokumen-pdf/<pathA>`):**<br>- Header `Content-Type: application/json`; Body `{"expiresIn":60}`.<br>- Jalankan memakai `Akun A`, `Akun B`, dan `anon`.<br>- *(Opsional verifikasi positif)* Buka `GET <SUPABASE_URL>/storage/v1<signedURL>` dari hasil `Akun A` dalam 60 detik.<br>**4. Upload Baru (`INSERT` — `pdf_insert`):**<br>- Memakai `Akun B` & `anon`: `POST <SUPABASE_URL>/storage/v1/object/dokumen-pdf/<pathIlegal>` dengan header `Content-Type: application/pdf`, `x-upsert: false`, body binary PDF valid.<br>**5. Upsert / Timpa (`UPDATE` — `pdf_update`):**<br>- Memakai `Akun B` & `anon`: `POST <SUPABASE_URL>/storage/v1/object/dokumen-pdf/<pathA>` dengan header `Content-Type: application/pdf`, `x-upsert: true`, body binary PDF valid *(sesuai implementasi `supabase.storage.upload(..., { upsert: true })` di `ruang-paham-store.ts`)*.<br>**6. Hapus Objek (`DELETE` — `pdf_delete`):**<br>- Memakai `Akun B` & `anon`: `DELETE <SUPABASE_URL>/storage/v1/object/dokumen-pdf` dengan header `Content-Type: application/json`, body `{"prefixes":["<pathA>"]}` *(sesuai `api/clients/supabase_client.py`)*.<br>**7. Verifikasi Keutuhan:** Memakai `Akun A`, jalankan kembali langkah 2A dan pastikan ukuran/isi `<pathA>` tidak berubah. |
| **Expected Result** | 1. **List Metadata:** `Akun A` → HTTP `200` berisi metadata `<dokumen_id_A>.pdf`; `Akun B` & `anon` → HTTP `200` body **`[]` (0 objek)** atau `400`/`403` (tidak ada metadata `<user_id_A>` yang bocor).<br>2. **Akses Objek Langsung:** `2A` `Akun A` → HTTP `200` (`Content-Type: application/pdf`, byte PDF valid); `2A` `Akun B` & `anon` → ditolak (`400`/`403`/`404`, objek tidak terunduh); `2B` public URL → ditolak (`400`/`404` *Bucket not found / not public*).<br>3. **Signed URL:** `Akun A` → HTTP `200` mengembalikan `signedURL` (dan GET ke URL tersebut dalam 60 detik mengembalikan HTTP `200` PDF); `Akun B` & `anon` → ditolak (`400`/`403`/`404`, gagal membuat signed URL).<br>4. **Upload Baru (`INSERT`):** `Akun B` & `anon` → ditolak (`400`/`403`, RLS `pdf_insert`).<br>5. **Upsert (`UPDATE`):** `Akun B` & `anon` → ditolak (`400`/`403`, RLS `pdf_update`).<br>6. **Delete (`DELETE`):** `Akun B` & `anon` → ditolak (`400`/`403`) atau `[]` (`0` objek terhapus).<br>7. **Keutuhan:** `<pathA>` tetap utuh dan dapat diunduh oleh `Akun A`. |
| **Evidence** | Log HTTP status, Storage `statusCode`/`error`/`message`, dan hasil verifikasi `Akun A` untuk ke-7 langkah (sensor token dan signed URL). |
| **Cleanup** | Hapus dokumen dummy `<dA>` via `/ruang-paham` `Akun A` (menghapus objek Storage dulu sebelum baris DB). |
| **Status** | `NOT RUN` |

---

## 5. Prosedur Cleanup Pack A (`AUD-08`)

1. **Hapus Data Utama via UI (Sesi `Akun A` & `Akun B`):**
   - Hapus seluruh tugas `[UJI-F01]` di `/matrix` (`tugas_dokumen` ikut `ON DELETE CASCADE`).
   - Hapus seluruh agenda `[UJI-F01]` di `/kalender`, mata kuliah & semester `[UJI-F01]` di `/mata-kuliah`.
   - Hapus seluruh dokumen `[UJI-F01]` di `/ruang-paham` (menghapus file di `dokumen-pdf` lebih dahulu sebelum baris `dokumen`; `potongan_dokumen` & `pesan_chat` ikut `ON DELETE CASCADE`).
2. **Hapus `notifikasi_pengguna` Dummy:**
   - Jalankan `DELETE <SUPABASE_URL>/rest/v1/notifikasi_pengguna?notifikasi_id=eq.<nA>` memakai sesi `Akun A`.
3. **Hapus `public.riwayat_aktivitas` Dummy — WAJIB DIJALANKAN PALING AKHIR (`AUD-08`):**
   - Karena `addTask()` (dan aksi hapus/edit) menulis log ke `public.riwayat_aktivitas` tanpa FK `ON DELETE CASCADE` ke `public.tugas`, jalankan setelah langkah 1–2:
     - `GET <SUPABASE_URL>/rest/v1/riwayat_aktivitas?select=aktivitas_id,aksi,entitas_jenis,ringkasan&ringkasan=ilike.*UJI-F01*` (sesi `Akun A`, dan ulangi pada `Akun B` bila ada).
     - `DELETE <SUPABASE_URL>/rest/v1/riwayat_aktivitas?aktivitas_id=in.(<id1>,<id2>,...)` memakai sesi pemilik (`GRANT DELETE` & policy `riwayat_aktivitas_pemilik` `FOR ALL` tersedia pada `202612260003_p2_features.sql`).
   - Jika di staging cleanup mandiri tertolak oleh konfigurasi tambahan, catat daftar `aktivitas_id` dan serahkan ke **DBA/Operator Staging berwenang** (tandai cleanup `BLOCKED` jika operator tidak tersedia; jangan gunakan service-role key).
4. **Cleanup `umpan_balik` (Hanya Jika Opsi B Dijalankan):** Serahkan `umpan_balik_id = <uA>` ke **DBA/Operator Staging berwenang**.
5. **Tutup Sesi:** Jalankan `clear()` pada Console, hapus Console history, lakukan **Sign Out** pada `Akun A` dan `Akun B`, lalu tutup browser.
