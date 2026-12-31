# F01 Pack E — Keamanan Aplikasi, Autentikasi/Otorisasi, Jaringan, Dependensi, WCAG, & `pg_cron` (`TC-LIVE-09`)

**ID Paket:** `TST-F01-PACK-E`
**Versi:** `1.2.1` *(Revisi terbatas `FAUD-01` & `FAUD-03`; mengacu pada [F01-LIVE-TEST-PACK.md](F01-LIVE-TEST-PACK.md) `v1.2.0` dan [DUPL.md](DUPL.md) `v2.6.6`)*
**Pemetaan DUPL:**
- **`TC-LIVE-09`** (`P2`, Wajib DUPL): Audit dependensi (`NFR-SEC-15`), keamanan jaringan LAN (`NFR-NET-01..03`), audit aksesibilitas WCAG & `axe-core` (`NFR-UX-02,06`), dan `pg_cron` *timeout* dokumen (`NFR-REL-03`).
- **Pemeriksaan Keamanan Aplikasi Tambahan yang Diwajibkan DUPL:** Autentikasi & otorisasi gateway API (`NFR-SEC-02,03,06,14,18`), *security headers* (`NFR-SEC-16`), isolasi origin & nol *service-role key* di klien (`NFR-SEC-09`, `NFR-NET-04,06`).

**Status Awal Paket:** `BLOCKED` (`NFR-SEC-15` & `NFR-UX-06`) / `NOT RUN` (subtes lainnya)

---

## 1. Daftar Test Case Operasional Pack E

### `F01-SEC-01` — Autentikasi, Urutan Validasi Gateway, Anti-Enumerasi, & Rate Limit (`FAUD-01`)

**Urutan Validasi Source Aktual pada Next.js API Gateway (Wajib Dipahami Sebelum Uji `401`):**
- **Mekanisme Sesi:** Seluruh route Next.js (`/api/ai/*`, `/api/tasks/*`) membaca sesi melalui **cookie `@supabase/ssr`** (bukan header `Authorization: Bearer ...`). Mengirim `Authorization: Bearer invalid.jwt.token` ke route Next.js **tidak** membuktikan kegagalan autentikasi cookie Next.js; header `Bearer` hanya digunakan apabila menguji endpoint FastAPI langsung (`GET /llm/limits`, `POST /chat`, dll.).
- **`web/lib/ai/gateway.ts` (`POST /api/ai/chat`, `/api/ai/process`, `/api/ai/summary/<id>`, `/api/ai/extract-tasks/<id>`):**
  1. Validasi CSRF (`Origin` cocok dengan origin aplikasi + `Content-Type: application/json`) → **`403 FORBIDDEN`**
  2. Cek env Supabase → **`503`**
  3. Autentikasi cookie Supabase (`getUser()` + `getSession()`) → **`401 AUTH_INVALID`**
  4. Validasi path param & skema Zod body → **`422 VALIDATION_ERROR`**
- **`web/lib/tasks/task-gateway.ts` (`POST /api/tasks/parse`, `POST /api/tasks/recommend`):**
  1. Validasi CSRF (`Origin` + `Content-Type: application/json`) → **`403`**
  2. Parse JSON (`request.json()`) → **`400`**
  3. Validasi skema Zod body → **`422`**
  4. Cek `FASTAPI_URL` terkonfigurasi → **`503`** *(jika `FASTAPI_URL` kosong, berhenti di `503` sebelum mencapai cek `401`)*
  5. Autentikasi cookie Supabase (`getUser()`) → **`401`**
- **`web/app/api/ai/limits/route.ts` (`GET /api/ai/limits`):** Langsung memeriksa cookie Supabase → **`401 AUTH_INVALID`** (tanpa CSRF body).

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-SEC-01` |
| **Requirement** | `NFR-SEC-02`, `NFR-SEC-03`, `NFR-SEC-06`, `NFR-SEC-10`, `NFR-SEC-14`, `NFR-SEC-18`, `ADR-04` (`FAUD-01`) |
| **Priority** | `P1` |
| **Objective** | Memverifikasi secara terpisah setiap lapis penolakan Next.js API Gateway (CSRF `403`, JSON rusak `400`, Zod `422`, env `503`, autentikasi cookie `401`), autentikasi Bearer FastAPI langsung (`401`), anti-enumerasi (`404`), rate limit (`429`), dan kebersihan error envelope. |
| **Preconditions** | Next.js + FastAPI staging aktif (`FASTAPI_URL` terisi); `Akun A` memiliki 1 dokumen `READY` (`<dA>`); `Akun B` login pada Profil 2; jendela *Incognito* tanpa login (0 cookie sesi) siap untuk uji `401`. |
| **Test Account** | Tanpa sesi (*Incognito* 0 cookie), `Akun A`, `Akun B` |
| **Test Data** | Payload valid sesuai skema Zod aktual (`web/lib/schemas/ruang-paham.ts`, `parse/route.ts`, `recommend/route.ts`):<br>- `chat`: `{"document_id":"00000000-0000-4000-8000-000000000001","question":"[UJI-F01] tes auth","style":"santai"}`<br>- `process`: `{"document_id":"00000000-0000-4000-8000-000000000001","reprocess":false,"bump_version":false}`<br>- `parse`: `{"text":"[UJI-F01] Kumpul laporan besok","today":"2026-12-30","timezone":"Asia/Jakarta"}`<br>- `recommend`: `{"tasks":[{"task_id":"00000000-0000-4000-8000-000000000001","title":"[UJI-F01] Tugas Uji","current_quadrant":"DO"}],"today":"2026-12-30","timezone":"Asia/Jakarta"}` |
| **Procedure** | **1. Pemisahan Lapisan Validasi Next.js API Gateway (Dari Jendela *Incognito* Tanpa Cookie Sesi pada Origin Aplikasi):**<br>- **1A (CSRF gagal → `403`):** Kirim `POST /api/ai/chat` dan `POST /api/tasks/parse` dengan `Content-Type: text/plain` (atau `Origin` lintas domain yang tidak cocok).<br>- **1B (JSON tidak valid pada `task-gateway` → `400`):** Kirim `POST /api/tasks/parse` dengan header `Origin` cocok & `Content-Type: application/json`, tetapi body rusak `"{bukan-json"`.<br>- **1C (Zod gagal pada `task-gateway` → `422`):** Kirim `POST /api/tasks/parse` dengan header `Origin` cocok & `Content-Type: application/json`, tetapi body tidak memenuhi skema `{"text":"","today":"invalid","timezone":""}`.<br>- **1D (Request valid lolos CSRF/JSON/Zod tanpa cookie sesi → `401`):** Pastikan `FASTAPI_URL` aktif, lalu dari jendela *Incognito* (0 cookie sesi) kirim dengan header `Origin` cocok & `Content-Type: application/json`:<br>  • `GET /api/ai/limits`<br>  • `POST /api/ai/chat` (payload `chat` valid di atas)<br>  • `POST /api/ai/process` (payload `process` valid di atas)<br>  • `POST /api/tasks/parse` (payload `parse` valid di atas)<br>  • `POST /api/tasks/recommend` (payload `recommend` valid di atas)<br>- **1E (Catatan urutan `FASTAPI_URL` kosong → `503`):** *(Opsional bila menguji konfigurasi tanpa `FASTAPI_URL`)* Pada `/api/tasks/parse` & `/api/tasks/recommend`, jika `FASTAPI_URL` tidak tersedia, gateway akan mengembalikan **`503`** sebelum cek `401` — jangan menganggap `503` sebagai kegagalan auth.<br>- **1F (FastAPI Langsung — Bearer Token Invalid → `401`):** *(Hanya jika FastAPI lokal `127.0.0.1:8000` dapat diakses untuk uji langsung)* Kirim `GET http://127.0.0.1:8000/llm/limits` dengan header `Authorization: Bearer invalid.jwt.token`.<br>**2. Uji `404` Anti-Enumerasi (`NFR-SEC-03` / `ADR-04`):** Memakai sesi **`Akun B`** (cookie valid + `Origin` cocok + `Content-Type: application/json`), kirim:<br>   - `POST /api/ai/summary/<dA>` body `{"regenerate":false}`<br>   - `POST /api/ai/chat` body `{"document_id":"<dA>","question":"[UJI-F01] tes enumerasi","style":"santai"}`<br>   - `POST /api/ai/extract-tasks/<dA>` body `{}`<br>**3. Uji Rate Limit (`NFR-SEC-06`, `NFR-SEC-18`):** Memakai sesi `Akun A`, kirim `6` request berturut-turut dalam 1 menit ke `POST /api/ai/summary/<dA>` dengan `{"regenerate":true}` (batas `5/menit`) dan amati respons ke-6.<br>**4. Inspeksi Error Envelope (`NFR-SEC-14`):** Periksa seluruh body respons error dari langkah 1–3 untuk memastikan tidak ada *stack trace*, path file server, atau host internal (`127.0.0.1:8000` / `localhost:11434`). |
| **Expected Result** | 1. **Pemisahan Lapisan Gateway:**<br>   - **1A:** HTTP **`403 Forbidden`** (validasi CSRF/origin).<br>   - **1B:** HTTP **`400 Bad Request`** (JSON tidak valid di `task-gateway`).<br>   - **1C:** HTTP **`422 Unprocessable Entity`** (gagal validasi Zod di `task-gateway`).<br>   - **1D:** Seluruh 5 endpoint mengembalikan HTTP **`401 Unauthorized`** karena request telah lolos validasi sebelumnya dan gagal pada pemeriksaan cookie sesi `@supabase/ssr`.<br>   - **1E:** HTTP **`503 Service Unavailable`** jika `FASTAPI_URL` kosong (urutan sebelum auth pada `task-gateway`).<br>   - **1F:** FastAPI langsung mengembalikan HTTP **`401 Unauthorized`** untuk Bearer token invalid.<br>2. Seluruh akses `Akun B` ke `<dA>` ditolak dengan HTTP **`404 Not Found`** (`NOT_FOUND`, **bukan** `403` dan **bukan** `200`).<br>3. Request regenerasi ringkasan ke-6 dalam 1 menit ditolak dengan HTTP **`429 Too Many Requests`**.<br>4. Seluruh respons error bersih dari *stack trace*, path internal, dan host internal. |
| **Evidence** | Log HTTP status & JSON respons mentah untuk langkah 1–4 (sensor cookie/token). |
| **Cleanup** | Tunggu `> 60s` agar jendela rate limit in-memory pulih; tidak ada mutasi data. |
| **Status** | `NOT RUN` |

### `F01-SEC-02` — Security Headers, Cookie Sesi, & Zero-Secret Client Inspection

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-SEC-02` |
| **Requirement** | `NFR-SEC-05`, `NFR-SEC-09`, `NFR-SEC-16`, `NFR-NET-04`, `NFR-NET-06` |
| **Priority** | `P2` |
| **Objective** | Memverifikasi *security headers* runtime pada Next.js, tidak adanya JWT di `localStorage`/`sessionStorage`, tidak adanya kebocoran `SUPABASE_SERVICE_ROLE_KEY` pada bundle klien, dan browser tidak pernah memanggil Ollama/Gemini secara langsung. |
| **Preconditions** | Aplikasi staging aktif; `Akun A` login; DevTools `Network` & `Application` terbuka. |
| **Test Account** | `Akun A` |
| **Test Data** | Rute `/login`, `/matrix`, `/ruang-paham`. |
| **Procedure** | 1. Pada DevTools `Network`, inspeksi *Response Headers* dokumen utama `/matrix` secara terpisah:<br>   - **4 Header Wajib `NFR-SEC-16`:** `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, dan `Referrer-Policy`.<br>   - **Header Tambahan Terkonfigurasi (`web/next.config.ts`, `FAUD-03`):** `Permissions-Policy`.<br>2. Pada DevTools `Application → Local Storage` dan `Session Storage`, periksa seluruh key untuk memastikan tidak ada access token JWT (`eyJ...`) atau `service_role`.<br>3. Lakukan aksi chat/ringkasan di `/ruang-paham` sambil memantau seluruh domain tujuan pada tab `Network` (pastikan tidak ada request langsung dari browser ke `11434`, `generativelanguage.googleapis.com`, atau `localhost:8000` — semua melalui `/api/...`).<br>4. Inspeksi bundle/env publik di tab `Sources` (pencarian `service_role` / `GEMINI_API_KEY`). |
| **Expected Result** | 1. **4 Header Wajib `NFR-SEC-16`** hadir sesuai `web/next.config.ts`: `Content-Security-Policy` (memuat `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, dan `Referrer-Policy: strict-origin-when-cross-origin`; ditambah **header tambahan terkonfigurasi** `Permissions-Policy: camera=(), microphone=(self), geolocation=()`.<br>2. **`0`** JWT / kredensial di `localStorage`/`sessionStorage`.<br>3. **`0`** panggilan langsung browser ke Ollama/Gemini (`NFR-NET-04`).<br>4. **`0`** kemunculan `SUPABASE_SERVICE_ROLE_KEY` atau `GEMINI_API_KEY` pada artefak klien. |
| **Evidence** | Screenshot *Response Headers* `/matrix`, screenshot `Local Storage` (bersih dari JWT), dan daftar domain Network saat chat AI. |
| **Cleanup** | Tidak ada mutasi data. |
| **Status** | `NOT RUN` |

### `F01-SEC-03` — Audit Dependensi `npm audit` & `pip-audit` (`TC-LIVE-09`, `NFR-SEC-15`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-SEC-03` *(Subtes `TC-LIVE-09`)* |
| **Requirement** | `NFR-SEC-15` |
| **Priority** | `P2` |
| **Objective** | Memverifikasi dependensi frontend (`web/`) dan backend (`api/`) bebas kerentanan CVE severity `HIGH` dan `CRITICAL`. |
| **Preconditions** | **PRASYARAT TERBLOKIR SAAT INI:** Membutuhkan akses jaringan *online* ke registri npm & PyPI/OSV, paket `pip-audit` terpasang pada lingkungan Python, serta integrasi langkah audit pada `.github/workflows/ci.yml`. *(Selama lingkungan luring atau `pip-audit` belum terpasang, pertahankan status **`BLOCKED`** — jangan memaksakan `PASS`).* |
| **Test Account** | Lingkungan CLI / CI *(non-Supabase)* |
| **Test Data** | `web/package-lock.json` dan `api/requirements.txt`. |
| **Procedure** | *(Hanya dijalankan setelah prasyarat jaringan & `pip-audit` tersedia)*<br>1. Jalankan `npm --prefix web audit --audit-level=high` dan simpan keluaran mentah.<br>2. Jalankan `pip-audit -r api/requirements.txt` dan simpan keluaran mentah.<br>3. Periksa jumlah CVE `HIGH` dan `CRITICAL`; lakukan triase bila ditemukan. |
| **Expected Result** | `0` kerentanan `HIGH` dan `0` kerentanan `CRITICAL` pada `web/` dan `api/` (exit code `0`). |
| **Evidence** | Log keluaran lengkap `npm audit` dan `pip-audit` beserta tanggal eksekusi *(atau catatan `BLOCKED` bila alat/jaringan belum tersedia)*. |
| **Cleanup** | Tidak ada mutasi data. |
| **Status** | **`BLOCKED`** *(Sesuai DUPL `v2.6.5`: `pip-audit` belum terpasang, audit luring terhalang, dan langkah audit belum tersedia di `.github/workflows/ci.yml`)* |

### `F01-SEC-04` — Keamanan Jaringan LAN Loopback (`TC-LIVE-09`, `NFR-NET-01..03`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-SEC-04` *(Subtes `TC-LIVE-09`)* |
| **Requirement** | `NFR-NET-01`, `NFR-NET-02`, `NFR-NET-03`, `KD-13` |
| **Priority** | `P2` |
| **Objective** | Memverifikasi pada profil deployment lokal bahwa Web (`3000`), FastAPI (`8000`), dan Ollama (`11434`) hanya *bind* pada `127.0.0.1` (loopback) dan `0` port layanan terbuka ke jaringan LAN saat dipindai dari perangkat kedua. |
| **Preconditions** | Profil lokal aktif pada Host 1 (`IP_LAN_HOST1`); Perangkat ke-2 pada subnet LAN yang sama dengan alat probe port (`nmap` atau `Test-NetConnection`). *(Jika pengujian dijalankan pada hosting cloud, tandai `NOT APPLICABLE / BLOCKED` untuk profil lokal dan catat alasannya).* |
| **Test Account** | Operator Jaringan Uji *(non-Supabase)* |
| **Test Data** | Target: `<IP_LAN_HOST1>` pada port `3000`, `8000`, dan `11434`. |
| **Procedure** | 1. Pada Host 1, pastikan seluruh layanan aktif secara lokal (`127.0.0.1:3000`, `127.0.0.1:8000`, `127.0.0.1:11434`).<br>2. Dari **Perangkat ke-2** di LAN yang sama, jalankan pemindaian port ke `<IP_LAN_HOST1>` untuk port `3000`, `8000`, dan `11434` (mis. `nmap -p 3000,8000,11434 <IP_LAN_HOST1>` atau `Test-NetConnection`).<br>3. Catat status tiap port (`closed`/`filtered` vs `open`). |
| **Expected Result** | **`0` port terbuka** (`3000`, `8000`, `11434` semuanya `closed` atau `filtered` dari Perangkat ke-2; hanya dapat diakses dari loopback `127.0.0.1` pada Host 1). |
| **Evidence** | Log hasil probe/nmap dari Perangkat ke-2 (sensor IP jika sensitif) + konfirmasi layanan aktif di loopback Host 1. |
| **Cleanup** | Tidak ada mutasi data. |
| **Status** | `NOT RUN` |

### `F01-SEC-05` — Audit Aksesibilitas WCAG AA & `axe-core` (`TC-LIVE-09`, `NFR-UX-02`, `NFR-UX-06`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-SEC-05` *(Subtes `TC-LIVE-09`)* |
| **Requirement** | `NFR-UX-02`, `NFR-UX-06` |
| **Priority** | `P2` |
| **Objective** | Memverifikasi rasio kontras WCAG AA (`>= 4.5:1` teks normal, `>= 3:1` teks besar/ikon UI) lintas tema terang & gelap serta pemindaian otomatis `axe-core` (`0` pelanggaran kritis). |
| **Preconditions** | - **Subtes A (Kontras WCAG AA `NFR-UX-02`):** Chrome DevTools *CSS Overview / Contrast Inspector* atau ekstensi resmi WCAG Contrast Checker.<br>- **Subtes B (`axe-core` `NFR-UX-06`):** **PRASYARAT TERBLOKIR:** Paket `axe-core` belum terpasang di `web/package.json` (`Not Implemented` di DUPL `v2.6.5`). **Jangan** memasang paket sendiri karena aturan melarang perubahan source/config; pertahankan Subtes B sebagai **`BLOCKED`**. |
| **Test Account** | `Akun A` |
| **Test Data** | Seluruh rute `P1/P2` (`/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, `/settings`, `/admin`, `/maintenance`) pada tema terang dan gelap. |
| **Procedure** | 1. **Subtes A (`NFR-UX-02`):** Pada tiap rute `P1/P2` (tema terang lalu gelap), jalankan inspeksi kontras warna pada teks utama, label form, badge status, dan tombol. Catat rasio kontras terendah.<br>2. **Subtes B (`NFR-UX-06`):** Catat status **`BLOCKED`** selama `axe-core` belum terpasang secara resmi di repository. |
| **Expected Result** | 1. **Subtes A:** Rasio kontras memenuhi WCAG AA (`>= 4.5:1` teks normal, `>= 3:1` elemen UI/teks besar) di tema terang dan gelap.<br>2. **Subtes B:** **`BLOCKED`** hingga `axe-core` diimplementasikan pada `web/package.json` dan menghasilkan `0` pelanggaran kritis. |
| **Evidence** | Tabel rasio kontras per rute & tema (Subtes A) + catatan status `BLOCKED` (Subtes B). |
| **Cleanup** | Kembalikan tema `Akun A` ke semula. |
| **Status** | Subtes A (`NFR-UX-02`): `NOT RUN` \| Subtes B (`NFR-UX-06`): **`BLOCKED`** |

### `F01-SEC-06` — Observasi Transisi Timeout `pg_cron` `> 10` Menit (`TC-LIVE-09`, `NFR-REL-03`)

**Definisi SQL Aktual (`backend/supabase/migrations/202612040003_timeout_dokumen.sql`):**
- Nama job: `'bersihkan-dokumen-macet'`, jadwal: `'* * * * *'` (setiap 1 menit).
- Query aktual:
  `update public.dokumen set status_proses = 'FAILED', kode_error = 'TIMEOUT' where status_proses = 'PROCESSING' and diproses_pada < now() - interval '10 minutes'`

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-SEC-06` *(Subtes `TC-LIVE-09`)* |
| **Requirement** | `NFR-REL-03` |
| **Priority** | `P2` |
| **Objective** | Membuktikan secara *runtime* (bukan hanya inspeksi katalog DDL) bahwa job `pg_cron` `bersihkan-dokumen-macet` benar-benar mentransisikan baris `public.dokumen` dengan `status_proses = 'PROCESSING'` dan `diproses_pada < now() - interval '10 minutes'` menjadi `status_proses = 'FAILED'` dan `kode_error = 'TIMEOUT'`. |
| **Preconditions** | `Akun A` memiliki 1 dokumen dummy `[UJI-F01]-timeout-cron.pdf` (`<dTimeout>`) di staging; `pg_cron` aktif pada proyek Supabase staging. |
| **Test Account** | `Akun A` |
| **Test Data** | `<dTimeout>` pada `public.dokumen`. *(Catatan: `authenticated` memiliki `GRANT UPDATE (status_proses, diproses_pada, kode_error)` pada `public.dokumen` per `202612040001_ruang_paham.sql`, sehingga `Akun A` dapat menyetel baris dummy miliknya sendiri ke `status_proses = 'PROCESSING'` dengan `diproses_pada = <timestamp_sekarang>` tanpa service-role key).* |
| **Procedure** | 1. Buat 1 dokumen dummy `[UJI-F01]-timeout-cron.pdf` (`<dTimeout>`) melalui sesi `Akun A` (saat FastAPI mati agar tidak langsung diproses ke `READY`).<br>2. Via *Copy as fetch* sesi `Akun A`, kirim `PATCH <SUPABASE_URL>/rest/v1/dokumen?dokumen_id=eq.<dTimeout>` dengan body `{"status_proses":"PROCESSING","kode_error":null,"diproses_pada":"<ISO_UTC_sekarang>"}` (header `Prefer: return=representation`).<br>3. Catat timestamp awal (`t0`) dan verifikasi `GET` menunjukkan `status_proses = 'PROCESSING'` dan `kode_error = null`.<br>4. **Tunggu secara pasif selama `11–12` menit** (melewati batas `10` menit + 1 siklus cron `* * * * *`).<br>5. Jalankan `GET <SUPABASE_URL>/rest/v1/dokumen?select=dokumen_id,status_proses,kode_error,diproses_pada&dokumen_id=eq.<dTimeout>` memakai sesi `Akun A`. |
| **Expected Result** | Setelah `> 10` menit (maksimal `12` menit), baris `<dTimeout>` otomatis berubah menjadi **`status_proses = 'FAILED'`** dan **`kode_error = 'TIMEOUT'`** (sesuai `202612040003_timeout_dokumen.sql`). |
| **Evidence** | Log respons `GET` pada `t0` (`PROCESSING`, `kode_error: null`) dan `GET` pada `t0 + 11..12m` (`FAILED`, `kode_error: TIMEOUT`) lengkap dengan timestamp UTC/WIB (sensor token/email). |
| **Cleanup** | Hapus `<dTimeout>` melalui `/ruang-paham` (menghapus objek Storage dulu bila ada, lalu baris `dokumen`) + bersihkan `riwayat_aktivitas` (§2). |
| **Status** | `NOT RUN` |

---

## 2. Prosedur Cleanup Pack E

1. Hapus dokumen dummy `<dTimeout>` (`[UJI-F01]-timeout-cron.pdf`) melalui `/ruang-paham` pada sesi `Akun A`.
2. Bersihkan entri `[UJI-F01]` pada `public.riwayat_aktivitas` memakai sesi `Akun A`.
3. Sign Out dan tutup seluruh profil browser uji.
