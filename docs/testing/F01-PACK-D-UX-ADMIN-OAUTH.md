# F01 Pack D — UX/Responsif, Admin & Maintenance, Hapus Akun, OAuth, & Akademik/Produktivitas (`TC-LIVE-04`, `05`, `06B`, `07`, `10`, `F07`)

**ID Paket:** `TST-F01-PACK-D`
**Versi:** `1.2.2` *(Revisi terkontrol `FAUD-04B` & `ADM-01`; mengacu pada [F01-LIVE-TEST-PACK.md](F01-LIVE-TEST-PACK.md) `v1.2.0` dan [DUPL.md](DUPL.md) `v2.6.6`)*
**Pemetaan DUPL:**
- **`TC-LIVE-04`** (`P2`): Responsif `360px`, lintas browser (Chrome/Edge/Firefox), dark mode, indikator non-warna, dan navigasi keyboard rute `P1/P2` (`NFR-UX-01..05`). *(Dipindahkan dari Pack B ke Pack D agar sesuai 100% dengan definisi DUPL §3).*
- **`TC-LIVE-05`** (`P1`): Login admin *hosting* `/login -> /admin`, seluruh `FR-ADM-01..04` (`AUD-09`), monitoring, & `/maintenance` (`NFR-SEC-05`).
- **`TC-LIVE-06` Subtes B (`TC-LIVE-06B`, `P1`)**: Hapus akun mandiri `hapus-akun-mandiri` dengan *stopwatch* `<= 10s` dan `0` sisa (`FR-PRIV-02`, `NFR-PRV-05`). *(Subtes A versi PDF `FR-DOC-15` berada di [Pack B](F01-PACK-B-RAG-DOCUMENT.md)).*
- **`TC-LIVE-07`** (`P2`): Google OAuth PKCE *end-to-end* (`FR-AUTH-02`).
- **`TC-LIVE-10`** (`P1`): CRUD Akademik, Kalender (`DT-06`), & Produktivitas WIB (`FR-ACAD-01..04`, `FR-PROD-01..02`).
- **Tindak Lanjut `F07`** (`P2`): Prasyarat anti-siklus (`FR-TASK-19`), tugas berulang (`FR-TASK-20`), & ekspor riwayat aktivitas (`FR-PRIV-01`).

**Status Awal Paket:** `NOT RUN`

---

## 1. Daftar Test Case Operasional Pack D

### `F01-UX-01` — Browser, Responsif `360px`, Dark Mode, & Keyboard Rute `P1/P2` (`TC-LIVE-04`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-UX-01` *(Memetakan `TC-LIVE-04`)* |
| **Requirement** | `NFR-UX-01`, `NFR-UX-02`, `NFR-UX-03`, `NFR-UX-04`, `NFR-UX-05`, `FR-UI-01` |
| **Priority** | `P2` |
| **Objective** | Memverifikasi ketiadaan *horizontal overflow* pada viewport `360px`, konsistensi *dark mode*, indikator status non-warna, dan navigasi keyboard pada seluruh `7` rute `P1/P2` di Chrome, Edge, dan Firefox (2 versi terakhir). |
| **Preconditions** | Browser Chrome, Edge, dan Firefox terpasang; `Akun A` (dan `Akun Admin` untuk `/admin`) login pada staging. |
| **Test Account** | `Akun A` & `Akun Admin` |
| **Test Data** | Daftar 7 rute `P1/P2`: `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, `/settings`, `/admin`, `/maintenance`. |
| **Procedure** | 1. Pada masing-masing browser (Chrome, Edge, Firefox), buka setiap rute dari 7 rute `P1/P2` pada viewport desktop (`1280×800`) dan mobile (`360×800`).<br>2. Di DevTools Console pada viewport `360px`, jalankan `document.documentElement.scrollWidth <= window.innerWidth` dan catat nilai `scrollWidth` vs `innerWidth`.<br>3. Aktifkan tema **Dark Mode** di `/settings` lalu periksa keterbacaan teks, kartu, dialog, dan tombol pada ketujuh rute.<br>4. Uji navigasi keyboard (`Tab`, `Shift+Tab`, `Enter`, `Escape`) pada sidebar, form, dan dialog; pastikan *focus ring* terlihat jelas dan tidak ada *keyboard trap*.<br>5. Verifikasi seluruh status/galat (mis. `Terlambat`, `Selesai`, `FAILED`) menampilkan ikon + label teks non-warna (`NFR-UX-04`). |
| **Expected Result** | 1. `scrollWidth <= 360` (`0` *horizontal overflow*) pada seluruh 7 rute `P1/P2` di ketiga browser.<br>2. Dark mode merender rapi tanpa teks bertabrakan atau kontras tidak terbaca.<br>3. Navigasi keyboard berfungsi penuh dengan fokus terlihat jelas; indikator status tidak hanya bergantung warna. |
| **Evidence** | Tabel matriks 7 rute × 3 browser (`scrollWidth`, dark mode, keyboard) + screenshot mobile `360px` (terang & gelap) tanpa data sensitif. |
| **Cleanup** | Kembalikan preferensi tema `Akun A` ke kondisi semula di `/settings`. |
| **Status** | `NOT RUN` |

### `F01-ADM-01` — Login Admin Hosting, Monitoring, Manajemen Pengguna, Umpan Balik, & `/maintenance` (`TC-LIVE-05`, `AUD-09`)

> **PERINGATAN DESTRUCTIVE SEMENTARA:** Mengaktifkan **Mode Pemeliharaan** mengalihkan seluruh pengguna non-admin di staging ke `/maintenance`. Wajib matikan kembali segera setelah langkah uji selesai!

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-ADM-01` *(Memetakan `TC-LIVE-05`)* |
| **Requirement** | `FR-ADM-01`, `FR-ADM-02`, `FR-ADM-03`, `FR-ADM-04`, `BR-10`, `BR-19`, `BR-22`, `NFR-SEC-05` *(Seluruh `FR-ADM-01..04` diselaraskan dengan DUPL — `AUD-09`)* |
| **Priority** | `P1` |
| **Objective** | Memverifikasi alur admin penuh pada lingkungan *hosting* staging: penyatuan `/login -> /admin`, cookie `pahamin-admin` (`HttpOnly`), pencabutan klik logo `5x`, panel `ringkasan_admin`/`monitoring_admin`, pencarian & manajemen pengguna (`FR-ADM-03`), status umpan balik, aktivasi/penonaktifan `/maintenance`, dan `logoutAdmin()`. |
| **Preconditions** | Environment *hosting* staging memiliki `PAHAMIN_ADMIN_EMAIL` terkonfigurasi dan `Akun Admin` terdaftar di `public.admin_pahamin`; `Akun A` siap di profil browser terpisah; `1` akun dummy non-admin sekali pakai (`Akun D`) siap jika subtes hapus akun admin (`FR-ADM-03`) dijalankan. |
| **Test Account** | `Akun Admin` (Profil 1) & `Akun A` (Profil 2) |
| **Test Data** | Pesan maintenance dummy: `"[UJI-F01] Pemeliharaan staging sementara"`; kata kunci cari pengguna `[UJI-F01]`. |
| **Procedure** | 1. **`FR-ADM-01` (Login & Cookie):** Buka `/login`, masuk memakai `Akun Admin`. Verifikasi redirect otomatis ke `/admin`. Di DevTools `Application → Cookies`, cek cookie `pahamin-admin` memiliki flag `HttpOnly` dan tidak ada JWT di `localStorage`. Cek pula di halaman biasa bahwa klik logo `5x` tidak lagi membuka pintu admin.<br>2. **`FR-ADM-02` (Ringkasan & Monitoring):** Buka tab Ringkasan dan Monitoring di `/admin`; verifikasi `ringkasan_admin()`, `monitoring_admin()`, dan `/api/ai/limits` tampil akurat tanpa PII mahasiswa (tidak ada isi chat/PDF pribadi).<br>3. **`FR-ADM-03` (Pengguna):** Buka tab Pengguna (`pengguna_admin`), cari email/nama akun uji, pastikan akun admin lain terproteksi (tidak dapat dihapus), dan (opsional jika `Akun D` sekali pakai tersedia) uji buat/hapus akun non-admin bebas PDF via Edge Function `admin-pengguna`.<br>4. **`FR-ADM-04` (Umpan Balik & Maintenance):**<br>   - Filter umpan balik berdasarkan jenis/tanggal (`umpan_balik_admin`) dan uji perubahan status pada item uji (bila ada).<br>   - Aktifkan **Mode Pemeliharaan** dengan pesan `"[UJI-F01] Pemeliharaan staging sementara"` (`ubah_maintenance_admin`).<br>   - Pada Profil 2 (`Akun A`), muat `/matrix` dan `/ruang-paham` (tunggu `> 10s` jika cache `CACHE_TTL_MS = 10_000` belum kedaluwarsa) → verifikasi pengalihan ke `/maintenance` dengan pesan kustom.<br>   - Pada Profil 1 (`Akun Admin`), pastikan `/admin` tetap dapat diakses.<br>   - **SEGERA MATIKAN Mode Pemeliharaan** (`aktif = false`), tunggu `> 10s`, dan verifikasi `Akun A` kembali dapat mengakses `/matrix`.<br>5. **`logoutAdmin()`:** Klik keluar di `/admin`, pastikan cookie `pahamin-admin` terhapus dan akses langsung `/admin` ditolak/dialihkan.<br>6. **Rate Limit Login Admin `5/15m` (`FR-ADM-01` — `FAUD-04B`, WAJIB DIJALANKAN PALING AKHIR DI STAGING):**<br>   - *Catatan source aktual & risiko operasional (`web/lib/admin/rate-limit.ts` & `web/app/admin/actions.ts`, `ADM-01`):* Rate-limit key memakai IP klien (`x-forwarded-for` pertama / `x-real-ip` / `"unknown"`) pada `Map` in-memory server (`globalThis.__pahaminAdminLoginAttempts`, `MAX_FAILED_ATTEMPTS = 5`, `WINDOW_MS = 15 menit`) yang melindungi Server Action `loginAdmin(FormData)` pada form login `/admin`. **Perhatikan risiko berikut:** (a) jika header `x-forwarded-for` dan `x-real-ip` tidak tersedia, seluruh klien jatuh ke key tunggal **`"unknown"`**, sehingga percobaan gagal dari satu sesi dapat memengaruhi/mengunci klien admin staging lain selama 15 menit; (b) karena penyimpanan bersifat *in-memory*, pada hosting *serverless/multi-instance* state rate limiter dapat berbeda antar-instance sehingga hasil uji dapat berbeda bila request berpindah instance. **Wajib jalankan hanya pada lingkungan staging terisolasi dengan akun admin staging (DILARANG pada produksi) dan jalankan paling akhir setelah langkah 1–5 selesai.**<br>   - Pada form login `/admin` (setelah `logoutAdmin()`), masukkan sandi salah berformat valid (`>= 8` karakter, mis. `"SalahUjiF01!"`) sebanyak **`5` kali berturut-turut**.<br>   - Kirim percobaan **ke-6** dalam jendela 15 menit yang sama dan amati pesan respons UI serta tab `Network`.<br>   - *(Pemulihan)* Catat waktu pemulihan jendela 15 menit (atau restart server staging lokal bila diizinkan untuk membersihkan `Map` in-memory). |
| **Expected Result** | 1. `Akun Admin` diarahkan ke `/admin` dengan cookie `HttpOnly` dan `0` JWT di `localStorage`; `Akun A` yang mengakses `/admin` ditolak.<br>2. Metrik `ringkasan_admin` & `monitoring_admin` tampil tanpa PII.<br>3. Daftar pengguna & proteksi akun admin berfungsi sesuai `FR-ADM-03`.<br>4. Saat maintenance aktif, `Akun A` dialihkan ke `/maintenance` dengan pesan `"[UJI-F01] ..."` sementara `Akun Admin` tetap dapat mengakses `/admin`; setelah dimatikan, akses normal pulih.<br>5. `logoutAdmin()` menghapus sesi admin secara bersih.<br>6. **Rate Limit `5/15m`:** Percobaan gagal ke-1..5 mengembalikan pesan `"Password admin salah."` (atau `"Terlalu banyak percobaan. Coba lagi nanti."` bila Supabase Auth terlebih dahulu merespons `429`). Percobaan **ke-6** dalam 15 menit diblokir sebelum memanggil Supabase Auth dengan pesan tepat dari `loginAdmin`: **`"Terlalu banyak percobaan gagal. Coba lagi dalam beberapa menit."`** *(Catatan: karena `loginAdmin` adalah Next.js Server Action yang mengembalikan string error, status HTTP transport Server Action adalah `200`, bukan `429` — jangan mengharapkan HTTP `429` pada layer Server Action)*. Akses pulih kembali setelah 15 menit berlalu. |
| **Evidence** | Screenshot redirect `/admin`, atribut cookie `HttpOnly` (nilai disensor), screenshot tab Monitoring/Pengguna/Umpan Balik (PII disensor), screenshot `/maintenance` pada `Akun A`, konfirmasi `status_maintenance()` kembali `aktif: false`, serta screenshot pesan rate-limit percobaan ke-6 pada `/admin`. |
| **Cleanup** | Pastikan `maintenance_aktif = false` terverifikasi dan `logoutAdmin()` telah dijalankan; kembalikan status umpan balik uji jika diubah. |
| **Status** | `NOT RUN` |

### `F01-DEL-01` — Hapus Akun Mandiri `0` Sisa & Stopwatch `<= 10s` (`TC-LIVE-06B`)

> **PERINGATAN DESTRUCTIVE PERMANEN:** Hanya gunakan **`Akun C` sekali pakai khusus staging**! Jangan pernah menjalankan tes ini pada `Akun A`, `Akun B`, `Akun Admin`, atau akun nyata.

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-DEL-01` *(Memetakan `TC-LIVE-06` Subtes B: `FR-PRIV-02`, `NFR-PRV-05`)* |
| **Requirement** | `FR-PRIV-02`, `NFR-PRV-05`, `BR-11`, `ADR-12` |
| **Priority** | `P1` |
| **Objective** | Mengukur durasi penghapusan akun mandiri (`hapus-akun-mandiri`) dengan *stopwatch* (`<= 10s`) dan memverifikasi `0` sisa data di auth, tabel DB, dan bucket Storage `dokumen-pdf`. |
| **Preconditions** | `Akun C` (sekali pakai staging) sudah dibuat dan memiliki minimal `1` tugas `[UJI-F01] Hapus Akun` dan `1` dokumen PDF `[UJI-F01]-hapus-akun.pdf` di Storage `dokumen-pdf`. Catat `<user_id_C>` dan `<path_C>`. Siapkan *stopwatch* / DevTools `Network` Timing. |
| **Test Account** | `Akun C` (sekali pakai) |
| **Test Data** | Akun dummy `Akun C` berisi `1` tugas + `1` PDF `[UJI-F01]`. |
| **Procedure** | 1. Login `Akun C`, buka `/profile`, lalu buka dialog **Hapus Akun**.<br>2. Mulai *stopwatch* (dan pantau DevTools `Network`) tepat saat klik tombol konfirmasi akhir penghapusan akun.<br>3. Hentikan *stopwatch* saat proses selesai dan pengguna keluar/dialihkan ke halaman publik.<br>4. Coba login kembali menggunakan kredensial `Akun C` di `/login`.<br>5. *(Verifikasi Storage)* Memakai sesi `Akun A` atau `anon`, pastikan `<path_C>` tidak dapat diakses; bila ada konfirmasi operator staging, verifikasi `0` baris tersisa untuk `<user_id_C>` pada `auth.users`, `profil_pengguna`, `tugas`, `dokumen`, dan `storage.objects`. |
| **Expected Result** | 1. Proses penghapusan selesai dalam **`<= 10 detik`** (`NFR-PRV-05`).<br>2. Login ulang dengan `Akun C` ditolak (akun tidak lagi ada).<br>3. `0` sisa baris DB dan `0` file Storage tertinggal (`hapus-akun-mandiri` menghapus objek Storage terlebih dahulu sebelum menghapus `auth.users`). |
| **Evidence** | Log durasi *stopwatch* + DevTools Network Timing request penghapusan (ms), screenshot kegagalan login ulang `Akun C`, dan catatan verifikasi `0` sisa (sensor email/token). |
| **Cleanup** | Akun C sudah terhapus permanen; tutup profil browser uji. |
| **Status** | `NOT RUN` |

### `F01-OAUTH-01` — Google OAuth PKCE End-to-End (`TC-LIVE-07`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-OAUTH-01` *(Memetakan `TC-LIVE-07`)* |
| **Requirement** | `FR-AUTH-02`, `FR-AUTH-05`, `BR-02` |
| **Priority** | `P2` |
| **Objective** | Memverifikasi alur autentikasi Google OAuth PKCE *end-to-end* mulai dari `/login`, layar konsen Google, pertukaran kode di `/auth/callback`, pembentukan sesi, hingga sinkronisasi `public.profil_pengguna`. |
| **Preconditions** | Provider **Google OAuth** aktif di Supabase Auth staging dengan Redirect URI sesuai URL aplikasi staging; akun Google uji staging tersedia. *(Jika provider Google belum dikonfigurasi di staging, tandai **`BLOCKED`**).* |
| **Test Account** | Akun Google Uji Staging |
| **Test Data** | Redirect tujuan default pasca-login: `/ruang-paham?new=1`. |
| **Procedure** | 1. Buka `/login` pada profil browser *Incognito* dengan DevTools `Network` (*Preserve log*) aktif.<br>2. Klik tombol **Masuk dengan Google**.<br>3. Selesaikan layar konsen Google dengan akun uji staging.<br>4. Amati callback ke `/auth/callback?code=...` dan redirect akhir.<br>5. Buka `/profile` dan jalankan `GET <SUPABASE_URL>/rest/v1/profil_pengguna?select=user_id,dibuat_pada,preferensi` memakai sesi aktif.<br>6. Lakukan `F5` (pastikan sesi bertahan), lalu klik **Keluar** (`Sign Out`) dan verifikasi akses `/matrix` dialihkan kembali ke `/login`. |
| **Expected Result** | 1. Pertukaran kode PKCE di `/auth/callback` berhasil tanpa error dan mengalihkan ke `/ruang-paham?new=1`.<br>2. Baris `public.profil_pengguna` otomatis terbentuk (via trigger `saat_akun_dibuat`) dan tampil di `/profile`.<br>3. Sesi bertahan pasca-`F5` dan berakhir bersih saat Sign Out. |
| **Evidence** | Screenshot alur redirect `/auth/callback` → `/ruang-paham?new=1` (sensor kode OAuth, email, dan token), respons `profil_pengguna`, dan bukti redirect `/login` pasca-Sign Out. |
| **Cleanup** | Sign Out dan tutup jendela *Incognito*. |
| **Status** | `NOT RUN` |

### `F01-ACAD-01` — Akademik, Kalender (`DT-06`), & Produktivitas WIB (`TC-LIVE-10`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-ACAD-01` *(Memetakan `TC-LIVE-10`)* |
| **Requirement** | `FR-ACAD-01`, `FR-ACAD-02`, `FR-ACAD-03`, `FR-ACAD-04`, `FR-PROD-01`, `FR-PROD-02`, `BR-05`, `BR-06`, `BR-07`, `BR-09`, `BR-18` |
| **Priority** | `P1` |
| **Objective** | Memverifikasi CRUD positif/negatif semester, mata kuliah, agenda akademik, peringatan kepadatan ujian (`DT-06`), filter/hapus lintas modul, klasifikasi tepat waktu vs terlambat batas hari WIB (`23:55` vs `00:05`), `activeOverdue`, dan `WeeklyWorkloadCard` di `/produktivitas` termasuk persistensi pasca-`F5`. |
| **Preconditions** | Login `Akun A` pada staging. Tentukan tanggal acuan `H` (WIB) dan tanggal ujian `U` (dalam 7 hari ke depan). |
| **Test Account** | `Akun A` |
| **Test Data** | - **Negatif:** Nama semester/agenda kosong `"   "`, `tanggal_selesai <= tanggal_mulai`, 2 mata kuliah bernama sama `[UJI-F01] SBD` dalam 1 semester, `selesai_pada < mulai_pada`.<br>- **Positif:** `1` semester `[UJI-F01] Ganjil 2026`, `2` mata kuliah (`[UJI-F01] SBD`, `[UJI-F01] PBO`), `1` agenda `uts` `[UJI-F01] UTS SBD` pada tanggal `U`, `>= 3` tugas aktif `[UJI-F01]` bertenggat dalam `[U, U+2]`, `1` tugas selesai `H 23:55 WIB` (`tenggat = H`), `1` tugas selesai `(H+1) 00:05 WIB` (`tenggat = H`), `1` tugas aktif `TODO` bertenggat `< todayWib` (`activeOverdue`), `1` tugas `ARCHIVED`, serta tugas aktif ber-`estimasi_menit` total `>= 1200` menit dalam `[startWib, startWib+6]`. |
| **Procedure** | 1. **Uji Negatif `/mata-kuliah` & `/kalender`:** Kirim seluruh input negatif di atas dan pastikan sistem menolak dengan pesan ramah tanpa korup DB.<br>2. **Uji Positif Akademik & Kalender:** Buat semester, 2 mata kuliah, agenda `UTS` pada tanggal `U`, dan `>= 3` tugas aktif dalam `[U, U+2]`. Buka `/kalender` dan periksa peringatan kepadatan ujian (`DT-06`).<br>3. **Filter & Hapus Lintas Modul:** Uji filter mata kuliah/semester pada `/matrix`, `/kalender`, dan filter `7d`/`30d`/`all` + `semesterId` pada `/produktivitas`; uji hapus 1 agenda & 1 tugas lalu pastikan hitungan ikut terbarui.<br>4. **Rekap `/produktivitas`:** Verifikasi tugas selesai `H 23:55 WIB` masuk `completedOnTime`, `(H+1) 00:05 WIB` masuk `completedLate`, nilai **`activeOverdue`** menghitung tugas aktif melalui tenggat, dan distribusi 4 kuadran akurat.<br>5. **`WeeklyWorkloadCard`:** Verifikasi tugas `DONE`/`ARCHIVED` dikecualikan, total menit `>= 1200` memicu `overloadWarning`, `unestimatedTaskCount` akurat, dan peringatan dekat ujian `[U, U+2]` tampil.<br>6. **Persistensi `F5`:** Ubah status/`estimasi_menit` 1 tugas lalu lakukan *hard reload* (`F5`) pada `/produktivitas` dan `/kalender`. |
| **Expected Result** | Seluruh input negatif ditolak dengan aman; peringatan `DT-06` muncul akurat; filter & hapus lintas modul konsisten; batas hari `Asia/Jakarta` (`23:55` vs `00:05`), `activeOverdue`, `WeeklyWorkloadCard` (`>= 1200` menit, pengecualian `DONE`/`ARCHIVED`) akurat 100% dan bertahan pasca-`F5`. |
| **Evidence** | Screenshot penolakan negatif, screenshot `/kalender` dengan peringatan `DT-06`, screenshot `/produktivitas` & `WeeklyWorkloadCard` sebelum dan sesudah `F5`. |
| **Cleanup** | Hapus seluruh tugas, agenda, mata kuliah, dan semester `[UJI-F01]` via UI + bersihkan `riwayat_aktivitas` (§2). |
| **Status** | `NOT RUN` |

### `F01-F07-01` — Tindak Lanjut `F07`: Prasyarat Anti-Siklus, Tugas Berulang, & Ekspor Riwayat Aktivitas

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-F07-01` *(Tindak lanjut cakupan `F07`)* |
| **Requirement** | `FR-TASK-19`, `FR-TASK-20`, `FR-PRIV-01`, `BR-08`, `BR-23` |
| **Priority** | `P2` |
| **Objective** | Memverifikasi prasyarat tugas anti-siklus (`cegah_siklus_tugas`) + dialog override, pembuatan otomatis tepat `1` tugas `TODO` periode berikutnya untuk tugas berulang, dan ekspor JSON/CSV `/riwayat-aktivitas` (`<= 5s`, bebas token & vektor). |
| **Preconditions** | Login `Akun A` di staging. |
| **Test Account** | `Akun A` |
| **Test Data** | Tugas `[UJI-F01] Prasyarat A`, `[UJI-F01] Prasyarat B` (prasyarat = A), dan tugas berulang `[UJI-F01] Mingguan` (`frekuensi: "mingguan"`, tenggat `H`). |
| **Procedure** | 1. **`FR-TASK-19`:** Buat tugas A & B (set prasyarat B = A). Coba set prasyarat A = B → amati penolakan siklus (`CYCLIC_DEPENDENCY`). Lalu coba tandai B selesai saat A belum selesai → amati `PrerequisiteOverrideDialog` dan uji konfirmasi override.<br>2. **`FR-TASK-20`:** Buat tugas `[UJI-F01] Mingguan` dengan aturan ulang `mingguan` dan tenggat `H`. Tandai selesai → verifikasi muncul tepat **`1` tugas baru** berstatus `TODO` dengan tenggat `H+7` hari, dan bertahan pasca-`F5`.<br>3. **`FR-PRIV-01`:** Buka `/riwayat-aktivitas`, periksa entri aktivitas `[UJI-F01]`, lalu klik ekspor **JSON** dan **CSV** sambil ukur durasi (`<= 5s`). Buka kedua file hasil ekspor dan periksa tidak ada token JWT, password, maupun vektor `embedding`. |
| **Expected Result** | 1. Siklus A ↔ B ditolak; dialog override muncul saat prasyarat belum selesai.<br>2. Menyelesaikan tugas berulang menciptakan tepat `1` tugas `TODO` periode berikutnya (`H+7`).<br>3. Ekspor JSON & CSV selesai `<= 5s`, berisi data pengguna terstruktur, dan `0` kebocoran token/password/vektor `embedding`. |
| **Evidence** | Screenshot penolakan siklus & dialog override, screenshot tugas berulang baru pasca-`F5`, waktu ekspor, dan cuplikan hasil ekspor (PII disensor). |
| **Cleanup** | Hapus seluruh tugas `[UJI-F01]` di `/matrix`, hapus file ekspor lokal dari komputer uji, dan bersihkan `riwayat_aktivitas` (§2). |
| **Status** | `NOT RUN` |

---

## 2. Prosedur Cleanup Pack D

1. Pastikan `maintenance_aktif = false` dan `logoutAdmin()` selesai (untuk `F01-ADM-01`).
2. Hapus seluruh data `[UJI-F01]` di `/matrix`, `/kalender`, `/mata-kuliah`, dan bersihkan `public.riwayat_aktivitas` memakai sesi `Akun A`.
3. Hapus berkas ekspor JSON/CSV sementara dari folder Downloads mesin uji.
4. Sign Out dari seluruh akun uji dan tutup profil browser.
