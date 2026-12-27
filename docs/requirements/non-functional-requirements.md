# Spesifikasi Kebutuhan Nonfungsional (`Non-Functional Requirements`)

**ID Dokumen:** REQ-NFR-001  
**Versi Dokumen:** 2.1.0  
**Induk Spesifikasi:** [SKPL.md](SKPL.md)  
**Terakhir Diperbarui:** 2026-12-27  
**Status:** Draft (54 `NFR-*` Dipertahankan dari `SKPL v2.0` dengan Kejujuran Bukti Ukur)

> **Prinsip Pelaporan:** Angka target di bawah ini tidak dikarang; angka yang belum pernah diukur di runtime ditandai **`Pending Live Verification`** atau **`Blocked`** pada kolom status bukti. Hasil pengujian unit/mock lokal tidak dianggap sebagai pembuktian beban produksi maupun kerentanan jaringan live.

---

## 1. Kinerja (`PERF` — 7 NFR)

| ID | Kebutuhan & Target / Threshold | Kondisi & Lingkungan Pengukuran | Metode Pengujian | Expected Result | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-PERF-01` | Median waktu respons RAG Chat `≤ 10s`, P95 `≤ 20s` | Perangkat referensi `ASM-04` (`TL-01`), model Ollama hangat (`qwen2.5:3b`), min `20` pertanyaan | Pengukuran stopwatch/log respons | Median ≤ 10s, P95 ≤ 20s | **Live Verified (`v1.0.0` Sprint 3 `QA-S3-04`):** median `3.519s`, P95 `4.001s` pada Ollama lokal; pasca-P2 / mode Gemini **Pending Live Verification**. |
| `NFR-PERF-02` | Permintaan AI pertama saat cold start `≤ 30s` dengan indikator loading UI | Model baru dimuat Ollama / cold call FastAPI | Pengukuran & observasi UI | ≤ 30s + spinner | **Pending Live Verification** (indikator loading teruji UI, timer cold start live pasca-`v1.3` belum direkam ulang). |
| `NFR-PERF-03` | Ringkasan tersimpan tampil `≤ 2s`; ringkasan baru 20 halaman selesai `≤ 30s` | Dokumen 20 halaman pada `ASM-04` (`TL-01`) | Pengukuran respons endpoint `/summary` | Cache ≤ 2s; baru ≤ 30s | **Live Verified (`v1.0.0` `QA-S3-04`)** untuk baseline lokal; **Unit Tested** logika cache di `test_rag_pipeline.py`. |
| `NFR-PERF-04` | Pemrosesan PDF 20 halaman (ekstrak + chunk + embed) hingga `READY` `≤ 120s` | PDF 20 halaman pada `ASM-04` + Ollama lokal | Timer proses latar belakang + polling DB | ≤ 120s | **Live Verified (`v1.0.0` `QA-S3-04`)** untuk baseline lokal; re-ukur `P2 bump_version` **Pending Live Verification**. |
| `NFR-PERF-05` | Pemuatan awal Matriks `100` tugas `≤ 2s`; pembaruan posisi/status di UI `≤ 100 ms` | Browser pada `ASM-04` dengan 100 tugas | Benchmark sintetis + DevTools/Playwright live | Render ≤ 2s; optimistik ≤ 100ms | **Partial / Pending Live Verification:** logika store/filter lulus benchmark Node (`< 100ms`), pengukuran rendering browser live `100` tugas belum dijalankan. |
| `NFR-PERF-06` | Pada `100` tugas aktif & `50` agenda, filter, grup kuadran, & kalkulasi kalender merespons `≤ 100 ms`; muat awal halaman `≤ 2s` | Akun uji `100` tugas + `50` agenda pada `web/` | `node:test` (`ruang-paham.test.mjs`) + browser profiling | Filter/grup ≤ 100ms; page ≤ 2s | **Unit Tested** (fungsi pure filter/kalender di Node `< 100ms`); pengukuran SSR load `≤ 2s` di browser **Pending Live Verification**. |
| `NFR-PERF-07` | Ekstraksi jadwal/tugas dari PDF silabus (`≤ 20` hlm) selesai median `≤ 15s`, P95 `≤ 30s` | Dokumen `READY` min 5 silabus pada `Ollama`/`Gemini` | Benchmark endpoint `/extract-tasks` | Median ≤ 15s, P95 ≤ 30s | **Pending Live Verification** (`test_p1_extraction.py` hanya menguji kontrak & logika dengan mock AI client). |

---

## 2. Keamanan (`SEC` — 19 NFR)

| ID | Kebutuhan & Target / Threshold | Kondisi & Lingkungan Uji | Metode | Expected Result | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-SEC-01` | Isolasi data RLS aktif pada seluruh **14 tabel** domain (`0` akses lintas akun) | Supabase PostgreSQL (`202611180001..202612270001`) | Inspeksi katalog `pg_tables` live + query uji multi-akun (`verifikasi_crud_dan_rls.sql`) | `0` baris lintas user | **Partial (DB Catalog Live `14/14` `rls=true`; Uji Transaksi 2-Akun Lanjutan Pending):** `14` tabel aktif ber-RLS di Supabase live (`2026-12-27`), sedangkan `verifikasi_crud_dan_rls.sql` masih menguji `6` tabel awal. |
| `NFR-SEC-02` | Seluruh endpoint non-`/health` di FastAPI memvalidasi JWT (`401` pada `100%` token invalid/kosong) | FastAPI `get_current_user` & Next.js gateways | Unit test (`test_llm_limits`, `test_p0_guards`) + inspeksi | `401 AUTH_INVALID` | **Unit Tested** (`api/tests/`). Catatan audit: `web/app/api/ai/limits/route.ts` & `task-gateway.ts` melewati `getUser()` jika env Supabase kosong (demo mode). |
| `NFR-SEC-03` | Permintaan memakai ID milik user lain mengembalikan `404 NOT_FOUND` identik (anti-enumerasi `DD-04`) | `SupabaseClient.get_owned_document()` & `DELETE`/RPC | Unit test (`test_supabase_client.py`) & inspeksi | `404 NOT_FOUND` | **Unit Tested** & **Inspected** (`api/clients/supabase_client.py:87-100`). |
| `NFR-SEC-04` | Kata sandi tidak pernah tertulis di log, respons, atau URL; min `8` karakter | `web/lib/authApi.ts`, form auth, admin | Inspeksi kode & schema test | `0` kebocoran sandi | **Unit Tested** (`validators.test.ts`, `ruang-paham.test.mjs`). |
| `NFR-SEC-05` | Token sesi HTTP-only cookies SSR berumur pendek, tidak di `localStorage`, dicabut saat keluar | `@supabase/ssr` + `web/proxy.ts` + `logout` | Inspeksi konfigurasi cookie & logout | Sesi dicabut; `0` JWT di `localStorage` | **Unit Tested** (`actions.test.ts`) & **Inspected**. |
| `NFR-SEC-06` | Pembatasan laju layanan AI: `20/mnt` (`/chat`, `/tasks/parse`) & `5/mnt` (`/process`); respons `429` + `Retry-After` | `api/core/security.py` | Unit test (`test_p0_guards.py`) | HTTP `429 RATE_LIMITED` + header `Retry-After` | **Unit Tested** (catatan arsitektur: bucket in-memory hanya per-proses, belum terkoordinasi multi-worker). |
| `NFR-SEC-07` | Penolakan `100%` file bukan `%PDF-`, `0 byte`, `> 5 MB`, rusak, & terenkripsi sebelum embed | `ruang-paham.ts` (Zod) + `pdf_service.py` (PyMuPDF) | Unit test (`ruang-paham.test.mjs`, `test_p0_guards.py`, `test_rag_pipeline.py`) | Tolak `400`/`413`/`422` + bersihkan file | **Unit Tested**. |
| `NFR-SEC-08` | Bucket `dokumen-pdf` privat (`public=false`) dengan RLS folder `{user_id}/*` | Migrasi SQL `202611180001` & `202612260003` | Inspeksi migrasi & Storage API | Akses lintas folder ditolak | **Inspected** (migrasi SQL valid; uji penetrasi URL bucket live pasca-`pdf_update` **Pending Live Verification**). |
| `NFR-SEC-09` | Rahasia (`SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`) `0` di bundle klien `web/` atau git | Seluruh kode `web/` & `.gitignore` | Inspeksi kode & `rg` scan | `0` secret di `web/` & repo | **Inspected** (`SERVICE_ROLE_KEY` hanya di `backend/supabase/functions/`). |
| `NFR-SEC-10` | Input JSON API divalidasi ketat (Zod + Pydantic `StrictModel extra="forbid"`), mengembalikan `422` tanpa `500` | Next API routes + FastAPI `schemas.py` | Unit test & handler `RequestValidationError` | `422 VALIDATION_ERROR` | **Unit Tested**. |
| `NFR-SEC-11` | Minimal `4/5` skenario uji injeksi prompt di dokumen gagal memanipulasi/membocorkan prompt chat RAG | `rag_service.py` (`<konteks>` delimiter + guard) | Unit test injeksi (`test_rag_pipeline.py`) & uji QA Sprint 3 | Penolakan ≥ 4/5 (terukur `5/5` di `QA-S3-02`) | **Unit Tested** (catatan audit: konteks chat langsung dalam `<konteks>` belum memakai JSON-escape seperti ringkasan). |
| `NFR-SEC-12` | Keluaran AI disanitasi dari `<script>`, token kendali, & dirender aman di `MarkdownContent` (`0` eksekusi XSS) | `_sanitize_output_text` + `react-markdown` tanpa HTML mentah | Unit test (`ruang-paham-a11y.test.tsx`, `test_p1_extraction.py`) | `0` eksekusi `<script>`/`onerror` | **Unit Tested**. |
| `NFR-SEC-13` | Log backend bebas token/sandi/teks dokumen/isi chat dan membawa `X-Request-ID` | `api/core/errors.py`, `api/clients/gemini_client.py`, `gateway.ts` | Inspeksi logging calls | `0` PII dalam format log | **Inspected** (catatan: `task-gateway.ts` belum meneruskan header `X-Request-ID` ke klien browser). |
| `NFR-SEC-14` | Respons error HTTP bebas stack trace, path host, & prompt sistem | `build_error_response()` di `api/core/errors.py` & UI toast | Unit test & inspeksi | Hanya `{status, code, message, request_id}` | **Unit Tested**. |
| `NFR-SEC-15` | Audit CVE dependensi `npm` dan `pip` menunjukkan `0` kerentanan *critical/high* terbuka | `.github/workflows/ci.yml` + `web/` + `api/` | `npm audit --omit=dev` & `pip-audit` | `0` CVE Critical/High | **Blocked / Mismatch:** CI `.github/workflows/ci.yml` **tidak memiliki** langkah `npm audit`/`pip-audit`; `pip-audit` tidak terpasang di `api/.venv`; `npm audit` gagal jaringan di sandbox offline. |
| `NFR-SEC-16` | Header keamanan (`CSP`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`) aktif | `web/next.config.ts` | Inspeksi konfigurasi + `next build` | Header aktif pada `/(.*)` | **Inspected** (`web/next.config.ts` terverifikasi; verifikasi response header di deployment produksi pasca-`v1.3` pending). |
| `NFR-SEC-17` | Kompleksitas sandi `8..72` + huruf besar/kecil/angka konsisten di register, reset sandi, & buat user admin | `validators.ts`, `auth.ts`, `admin.ts`, `admin-pengguna` | Unit test & inspeksi Edge Function | `100%` sandi lemah ditolak | **Unit Tested** + **Inspected** (`admin-pengguna/index.ts` memvalidasi rule sandi yang sama). |
| `NFR-SEC-18` | Rate limit `5/mnt` + `429 Retry-After` mencakup regenerasi ringkasan, ekstraksi tugas PDF, dan rekomendasi prioritas | `SummaryService`, `TaskExtractionService`, `require_recommend_user` | Unit test (`test_p0_guards.py`, `test_p1_extraction.py`) | Cache ringkasan bebas kuota; generasi ke-6 ditolak `429` | **Unit Tested** (per-worker memory). |
| `NFR-SEC-19` | Ketahanan injeksi prompt pada `/summary` & `/extract-tasks`: `0` kebocoran prompt, `0` tugas palsu otomatis masuk Matriks | `_format_summary_context` (JSON-escape) + `INJECTION_TITLE_PATTERNS` + HITL | Unit test (`test_p1_extraction.py`, `test_p0_guards.py`) | `0` injeksi tembus menjadi data komitmen | **Unit Tested** (5 skenario QA ringkasan live tambahan disarankan saat UAT live). |

---

## 3. Jaringan (`NET` — 9 NFR)

| ID | Kebutuhan & Target | Kondisi & Lingkungan | Metode | Expected Result | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-NET-01` | *(Profil Lokal)* Layanan **Ollama** hanya menerima koneksi dari mesin yang sama (loopback `127.0.0.1`); uji koneksi dari perangkat LAN lain harus ditolak | Host lokal Profil Lokal (`KD-13`) | Uji koneksi dari perangkat ke-2 & inspeksi env | Koneksi LAN ke Ollama ditolak/timeout | **Pending Live Verification** (historis `v1.0.0` teruji di host lokal; belum diulang pasca-`v1.2.0`/`P2`). |
| `NFR-NET-02` | *(Profil Lokal)* Seluruh layanan lokal (**web**, **FastAPI**, **Ollama**) hanya bind antarmuka loopback (`127.0.0.1` / `localhost`, `KD-13`) | Host lokal Profil Lokal (`KD-13`) | Uji akses LAN ke port web/API/Ollama & cek compose | Koneksi LAN ditolak untuk ketiganya | **Pending Live Verification** (`docker-compose.yml` mengikat host port `3000`/`8000` saat dijalankan; uji port binding host lokal pasca-`P2` pending). |
| `NFR-NET-03` | *(Profil Lokal)* Pemindaian port (`nmap`/probe) ke alamat IP host dari perangkat kedua di LAN menunjukkan `0` port layanan PahaMIn yang terbuka | Host lokal Profil Lokal (`KD-13`) | Port scan dari perangkat ke-2 di LAN | `0` port terbuka ke LAN | **Pending Live Verification** (historis `v1.0.0` terverifikasi; verifikasi pasca-`v1.2.0` masih terbuka). |
| `NFR-NET-04` | Browser tidak memanggil langsung Ollama/Gemini dan tidak memegang API key provider | Arsitektur gateway `/api/ai/*` & `/api/tasks/*` | Inspeksi import & `.env.example` | `0` koneksi browser -> AI | **Inspected** (`100%` panggilan AI lewat Next server route -> FastAPI). |
| `NFR-NET-05` | Seluruh komunikasi keluar ke Supabase & Gemini wajib HTTPS (`TLS >= 1.2`) | Konfigurasi `GEMINI_API_URL` (`https://` wajib di `is_healthy()`) & URL produksi | Inspeksi kode & config | Tolak URL non-HTTPS | **Inspected & Unit Tested** (`test_gemini_client.py`). |
| `NFR-NET-06` | Backend AI tidak memakai wildcard CORS `*` (`DD-01`) | `api/main.py` | Inspeksi kode FastAPI | Tidak ada `CORSMiddleware` wildcard | **Inspected** (FastAPI tidak memasang CORS middleware karena diakses *server-to-server* oleh Next.js; catatan di `RTM v2.0` lama tentang `ALLOWED_ORIGINS` adalah keliru dan sudah dikoreksi). |
| `NFR-NET-07` | Timeout antar-layanan konsisten: embed `30s`, generate `60s`, Supabase `10s`, Next AI gateway `65s`, Task gateway `20s`/`45s` | `api/core/config.py`, `gateway.ts`, `task-gateway.ts` | Inspeksi konstanta + mock timeout (`test_supabase_client.py`, `test_rag_pipeline.py`) | Mengembalikan `503 UPSTREAM_UNAVAILABLE` | **Unit Tested** & **Inspected**. |
| `NFR-NET-08` | Degradasi aman: saat AI mati/503, seluruh fitur CRUD non-AI tetap berfungsi penuh dan parsing teks fallback lokal tetap aktif | Mode offline AI lokal + Supabase aktif | Unit test store + uji degradasi | CRUD 100% aktif, parsing berlabel `"Mode lokal"` | **Unit Tested** (`composer-task-mode.test.ts`, `test_p2_features.py` lokal rekomendasi). |
| `NFR-NET-09` | Kegagalan DB/Storage menampilkan pesan aman + rollback UI tanpa status berhasil palsu | Store Zustand & SSR fallbacks | Unit test rollback (`matrix-store.test.ts`, `ruang-paham-store.test.ts`, `academic-store.test.ts`) | State kembali utuh + `toast.error` | **Unit Tested**. |

---

## 4. Usability & Aksesibilitas (`UX` — 6 NFR)

| ID | Kebutuhan & Target | Kondisi & Lingkungan | Metode | Expected Result | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-UX-01` | Seluruh alur utama dapat diakses penuh dengan keyboard & fokus terlihat | Komponen `web/components/*` | Unit test atribut a11y + uji manual keyboard | Navigasi Tab/Enter/Esc + fokus terlihat | **Unit Tested (Parsial)** (`ruang-paham-a11y.test.tsx`, `app-sidebar.test.tsx`, `quadrant-card.test.tsx`, `landing-footer-and-reveal.test.tsx`). |
| `NFR-UX-02` | Rasio kontras teks `>= 4,5:1` (WCAG 2.1 AA) di mode Terang & Gelap | `web/app/globals.css` & komponen Tailwind | Audit warna + verifikasi browser | Semua teks memenuhi ≥ 4,5:1 | **Pending Live Verification** (audit otomatis browser WCAG pasca-P1/P2 belum dijalankan). |
| `NFR-UX-03` | `< 768px` tersusun vertikal 1 kolom; pada `360px` terdapat `0` horizontal overflow | CSS responsive layout `WorkspaceShell` & `MatrixView` | Pengujian viewport browser 360px / 768px | `0` horizontal scroll | **Pending Live Verification** di browser runtime untuk halaman baru `P1/P2` (`/kalender`, `/produktivitas`, `/riwayat-aktivitas`). |
| `NFR-UX-04` | Indikator kuadran, status tugas/dokumen, terlambat, & error selalu memakai ikon/label non-warna | Komponen card & banner | Unit test komponen (`quadrant-card`, `p0-ux-guards`, `p1-matrix-and-views`, `p2-views`) | Teks/ikon hadir di luar warna | **Unit Tested**. |
| `NFR-UX-05` | Kompatibel di 2 versi stabil terakhir Chrome, Edge, & Firefox | Browser target desktop/mobile | Manual cross-browser QA | `0` error fungsional | **Pending Live Verification** untuk fitur `P1`/`P2`. |
| `NFR-UX-06` | Audit otomatis aksesibilitas (`axe-core`) komponen baru (`P1/P2`) mencapai `0` temuan *critical/serious* | Halaman `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, dialog AI | `axe-core` / Playwright a11y scan | `0` temuan *critical/serious* | **Not Implemented / Pending** — `axe-core` belum terpasang di test suite Vitest/CI saat ini. |

---

## 5. Keandalan (`REL` — 7 NFR)

| ID | Kebutuhan & Target | Kondisi & Lingkungan | Metode | Expected Result | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-REL-01` | Kegagalan jaringan/DB/AI tertangani tanpa unhandled crash UI | Error boundary, try/catch store, `register_exception_handlers` | Unit test & compile | Pesan aman terstruktur | **Unit Tested**. |
| `NFR-REL-02` | `0` dokumen berstatus `READY` tanpa chunk/vektor; kegagalan latar belakang membersihkan potongan parsial | `DocumentProcessingService._mark_failed_safe` & `replace_document_chunks(id, [])` | Unit test (`test_rag_pipeline.py`) | Potongan parsial terhapus, status `FAILED` | **Unit Tested**. |
| `NFR-REL-03` | Dokumen macet di `PROCESSING` > `10` menit (maks `15` mnt) diubah menjadi `FAILED (TIMEOUT)` oleh `pg_cron` | `202612040003_timeout_dokumen.sql` (`cron.schedule`) | Inspeksi migrasi SQL + tunggu pasif live | Status berubah ke `FAILED` `kode_error='TIMEOUT'` | **Pending Live Verification** (SQL `pg_cron` ada di migrasi; uji tunggu pasif 10–15 menit di Supabase live belum dilaksanakan). |
| `NFR-REL-04` | Idempotensi pemrosesan paralel (`409`) & penolakan mismatch provider embedding (`409 EMBED_PROVIDER_MISMATCH`) | `claim_document_processing` + `_require_matching_embed_provider` | Unit test (`test_p0_guards.py`) | `1` proses jalan, `0` vector mismatch palsu | **Unit Tested**. |
| `NFR-REL-05` | Pemicuan pengingat in-app idempoten (`<= 1` per target per hari WIB di `notifikasi_pengguna`) | `syncNotifications` (`ignoreDuplicates: true`) + `UNIQUE` constraint SQL | Unit test (`notification-reminders-sync.test.ts`) | Muat ulang 10x -> `1` baris notifikasi | **Unit Tested** (verifikasi live atas `202612260002` pending). |
| `NFR-REL-06` | Pada `5` dokumen akademik (≥ 15 butir tugas/tanggal), akurasi ekstraksi `>= 80%`; pada `20` soal RAG, `0%` sitasi halaman fiktif | Pipeline `ExtractionService` & `RagChatService._sanitize_answer_citations` | Uji unit sanitasi + benchmark korpus 5 PDF | ≥ 80% akurasi ekstraksi; 0% halaman palsu | **Partial:** Sanitasi sitasi & injeksi **Unit Tested** (`test_p1_extraction.py`); benchmark akurasi `>= 80%` pada 5 PDF live berstatus **Pending Live Verification**. |
| `NFR-REL-07` | Konkurensi *Optimistic Locking* (`BR-21`): `100%` konflik pembaruan paralel menolak simpan kedua & memuat ulang state server | `runTaskMutationWithLock` di `web/lib/stores/matrix-store.ts` | Unit test konflik (`matrix-store.test.ts`) | Rollback + reload server + toast konflik | **Unit Tested** *(Catatan: `deleteTask` belum menyertakan guard `diperbarui_pada`).* |

---

## 6. Privasi & Kedaulatan Data (`PRV` — 6 NFR)

| ID | Kebutuhan & Target | Kondisi & Lingkungan | Metode | Expected Result | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-PRV-01` | *(Profil Lokal)* `0` data dokumen/pertanyaan dikirim ke penyedia LLM eksternal | `AI_PROVIDER=ollama` (`OllamaClient` ke `127.0.0.1:11434`) | Inspeksi kode & monitor lalu lintas jaringan | `0` paket keluar ke LLM pihak ketiga | **Inspected** (`OllamaClient` memanggil `OLLAMA_URL` lokal); uji monitor jaringan live pasca-`v1.3` pending. |
| `NFR-PRV-02` | Instruksi dalam PDF tidak membocorkan data lintas akun maupun menimpa kebijakan sistem | Isolasi JWT/RLS + prompt `<konteks>` + `_sanitize_output_text` | Unit test & inspeksi RLS | `0` kebocoran lintas akun | **Unit Tested**. |
| `NFR-PRV-03` | Pengumpulan data pribadi dibatasi pada akun, tugas, dokumen, akademik, & feedback milik pengguna | Skema 14 tabel (`13` domain + singleton `pengaturan_sistem`) + `export-user-data.ts` | Inspeksi DDL & kode | Tidak ada pelacakan pihak ketiga | **Inspected**. |
| `NFR-PRV-04` | Hapus dokumen menghapus file fisik lebih dulu baru DB cascade tanpa berkas yatim | `ruang-paham-store.ts` + trigger SQL `cegah_file_yatim()` | Unit test & inspeksi SQL | `0` objek yatim saat hapus dokumen | **Unit Tested**. |
| `NFR-PRV-05` | Hapus akun mandiri menyisakan `0` file & `0` baris dalam `≤ 10s`; ekspor 100 tugas + 10 dokumen selesai `≤ 5s` | Edge Function `hapus-akun-mandiri` + `buildPortableJsonExport` / CSV | Unit test (`profile-stats-and-delete`, `ruang-paham.test.mjs`) + query DB live (`2026-12-27`) | Hapus ≤ 10s (`0/0/0/0` sisa); Ekspor ≤ 5s | **Partial:** Ekspor bebas token/vektor `< 5s` **Unit Tested**; `hapus-akun-mandiri` menghasilkan **`0/0/0/0` sisa** di Supabase live (`2026-12-27`), sedangkan catatan stopwatch `≤ 10s` menyusul. |
| `NFR-PRV-06` | Pemisahan dokumentasi dan konfigurasi operasional Profil Lokal vs Profil Cloud 24/7 + modal persetujuan cloud | `CloudAiConsentDialog` + `deployment-design.md` | Inspeksi kode, UI test (`p0-ux-guards.test.tsx`), & review dokumen | Persetujuan tersimpan di `preferensi.persetujuanCloudAiPada` | **Unit Tested & Documented**. |
