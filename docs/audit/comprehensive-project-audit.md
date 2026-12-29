# Laporan Audit Komprehensif Proyek PahaMIn

**ID Dokumen:** `AUD-COMP-001`  
**Versi Dokumen:** `1.0.0`  
**Tanggal Audit:** `2026-12-27`  
**Baseline Git Diperiksa:** Branch `main` pada `f164186` *(tag lokal `v2.0.0` di objek anotasi `b47b626` yang menunjuk commit `c8a3011`; status working tree sebelum penulisan laporan ini: bersih tanpa modifikasi)*  
**Peran Pelaksana Audit:** Senior Software Architect, Principal Software Engineer, Technical Auditor, Quality Assurance Engineer, Security Reviewer, dan Technical Documentation Auditor  
**Acuan Otoritatif:** [`AGENTS.md`](../../AGENTS.md), [`.cursorrules`](../panduan/.cursorrules), [`SKPL.md`](../requirements/SKPL.md), [`DPPL.md`](../design/DPPL.md), [`GOV-EDT-001`](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md), [`GOV-CHK-001`](../governance/DOCUMENTATION_REVIEW_CHECKLIST.md), serta kode sumber dan migrasi aktual  
**Sifat Audit:** *Read-only* terhadap kode sumber, konfigurasi, ketergantungan (*dependency*), basis data, riwayat Git, dan dokumen sumber yang ada  

---

## Daftar Isi

- [A. Executive Summary](#a-executive-summary)
- [B. Project Inventory](#b-project-inventory)
- [C. Audit Findings](#c-audit-findings)
- [D. Cross-Reference and Traceability Analysis](#d-cross-reference-and-traceability-analysis)
- [E. Technical Debt Register](#e-technical-debt-register)
- [F. Improvement Opportunities](#f-improvement-opportunities)
- [G. Audit Coverage](#g-audit-coverage)
- [H. Recommended Improvement Roadmap](#h-recommended-improvement-roadmap)
- [I. Final Assessment](#i-final-assessment)

---

## A. Executive Summary

### 1. Gambaran Kondisi Keseluruhan
Proyek **PahaMIn** berada pada kondisi arsitektur dan rekayasa yang **matang secara struktural dan disiplin pada batas keamanan dasar**, dengan seluruh cakupan fitur rilis `v2.0.0` (`Paket P0 + P1 + P2`, `/admin`, `hapus-akun-mandiri`, dan penyelarasan pasca-tag hingga `f164186`) telah diimplementasikan secara nyata di `web/`, `api/`, dan `backend/`. Eksekusi ulang seluruh rangkaian uji lokal pada audit ini mengonfirmasi **209/209 kasus uji unit dan kontrak lulus** (`46/46` Python `unittest`, `14/14` Node `node --test`, `149/149` Vitest pada `37` berkas), disertai `tsc --noEmit` keluar `0`, `eslint` `0` *error* (`3` peringatan `no-img-element`), `python -m compileall -q api` keluar `0`, dan rata-rata kompleksitas siklomatik backend pada peringkat `A` (`3.29`).

Namun demikian, audit lintas lapisan mengungkap **celah integrasi nyata, cacat pemulihan kegagalan mutasi (*mutation failure handling*), ketimpangan keamanan gerbang (*gateway*), serta keretakan sinkronisasi dokumentasi dan verifikasi *live*** yang perlu diselesaikan sebelum sistem dinyatakan siap produksi penuh tanpa pengawasan manual.

### 2. Kekuatan Proyek (*Verified Strengths*)
1. **Kepatuhan Pemisahan Arsitektur Inti (`DD-01` / `ADR-01` dan `ADR-02`):** Seluruh operasi CRUD Matriks Tugas, Profil, Periode Semester, Mata Kuliah, Kalender Akademik, Notifikasi, dan Umpan Balik berjalan langsung dari Next.js melalui `@supabase/ssr` dan dilindungi *Row Level Security* (RLS), sedangkan ekstraksi teks PDF (`PyMuPDF`), pemecahan teks (*chunking*), penyematan vektor (*embedding*), pencarian semantik, ringkasan, dan asistensi AI terpusat di backend FastAPI melalui gerbang server Next.js (`web/app/api/*`) dengan abstraksi `AiClient` (`Ollama` lokal bawaan vs `Gemini` cloud opsional).
2. **Isolasi Kredensial Istimewa dan Keamanan Basis Data (`ADR-02` dan `ADR-12`):** `SUPABASE_SERVICE_ROLE_KEY` tidak ditemukan di `web/` maupun `api/`; rahasia tersebut terisolasi di dua Edge Functions Deno (`admin-pengguna` dan `hapus-akun-mandiri`). Seluruh `14` tabel pada `11` migrasi SQL mengaktifkan `ENABLE ROW LEVEL SECURITY`, pembatasan sesi (`sesi_aktif()`), hak akses tingkat kolom (`grant update (...)`), fungsi `SECURITY DEFINER` ber-`search_path = ''`, pemicu anti-siklus `cegah_siklus_tugas`, kunci atomik `claim_document_processing`, dan bucket Storage privat `dokumen-pdf`.
3. **Disiplin Modularitas Antarmuka dan Tipe Statis:** Batas ukuran berkas `.tsx <= 200 baris` dari `.cursorrules` dipatuhi **100%** pada seluruh `167` berkas `.tsx` (maksimum `200` baris pada `select.tsx` dan `task-review-card.tsx`), terdapat `0` deklarasi tipe eksplisit `any` di `web/`, `0` komentar deskriptif pembuka pada kode produksi TypeScript/Python, `0` fungsi Python non-uji yang kekurangan anotasi tipe atau melebihi `100` baris, serta rata-rata Radon `Maintainability Index` di `api/` seluruhnya berada pada peringkat `A` (`22.05`–`100.00`).
4. **Kepatuhan Editorial Dokumen Aktif (`GOV-EDT-001`):** Seluruh dokumen standar aktif (`requirements/`, `design/`, `testing/`, `diagrams/`, `governance/`, `decisions/`, `panduan/`) bersih dari ampersand naratif (` & `) dan memiliki `0` tautan relatif berkas rusak di antara seluruh `94` berkas `.md` di `docs/`. Dokumentasi pengujian (`DUPL.md` dan `traceability-matrix.md`) juga memisahkan secara transparan antara uji lokal berbasis *mock* dan item berstatus `Pending Live Verification` atau `Blocked`.

### 3. Kelemahan Utama dan Risiko Paling Penting
1. **Kehilangan Data PDF v1 saat Penggantian Versi/Unggah Ulang Gagal (`F-01`, `P1`):** `replacePdfHelper` menimpa berkas Storage `{userId}/{docId}.pdf` dengan `upsert: true` dan mengubah metadata sebelum backend memvalidasi PDF; jika PDF baru rusak/terenkripsi/tanpa teks, `DocumentProcessingService.prepare_processing` menghapus objek Storage tersebut sehingga PDF versi sebelumnya yang sudah `READY` ikut terhapus permanen.
2. **Desinkronisasi Sesi Admin dan Pemblokiran Login saat Mode Pemeliharaan (`F-05`, `P1`):** Cookie `pahamin-admin` menyimpan token JWT statis yang tidak diperbarui oleh mekanisme refresh `@supabase/ssr`, dan `MAINTENANCE_BYPASS_PREFIXES` di `web/proxy.ts` tidak mengizinkan `/login` maupun `/auth/callback` saat mode pemeliharaan aktif.
3. **Kesenjangan Kebutuhan Fungsional dan Konsistensi Data Klien (`F-02`, `F-03`, `F-04`, `F-06`, `P1`):** Status laporan `umpan_balik` (`baru`, `diproses`, `selesai`) belum dikueri atau ditampilkan pada `/bantuan` (`FR-SET-07`); pemetaan kesalahan PostgreSQL `P0001` di `ruang-paham-store.ts` menyamakan semua `P0001` (termasuk `ARCHIVE_QUOTA_EXCEEDED` `30` dokumen dan `ARCHIVE_REQUIRES_READY`) menjadi galat kuota `10` dokumen; `setTaskStatus` (spawn tugas berulang), `syncTaskLinks`, dan `deleteTask` (`BR-25`) belum menjaga konsistensi serta penguncian optimistis secara menyeluruh; dan 5 halaman SSR sekunder kehilangan kolom kategori/matkul/arsip/versi dokumen pada *sidebar*.
4. **Celah Gerbang API, Keamanan Dependensi, dan Kesenjangan Layanan Nyata (`F-07`, `F-08`, `F-09`, `F-10`, `P1`–`P2`):** `POST /api/tasks/confirm` terus memicu HTTP `404` ke FastAPI (`POST /tasks/confirm` tidak ada di backend); `task-gateway.ts` dan `/api/ai/limits` bersifat `fail-open` ketika env Supabase kosong serta tanpa `X-Request-ID`/`Cache-Control`; `.github/workflows/ci.yml` belum menjalankan `npm audit` atau `pip-audit` (`NFR-SEC-15`); dan pengujian terhadap Supabase/Ollama/Gemini/browser nyata belum terverifikasi selama audit luring ini.

---

## B. Project Inventory

### 1. Struktur Repositori dan Jumlah Berkas Aktual
Pemindaian berkas repositori (mengecualikan `.venv`, `node_modules`, `.next`, `__pycache__`, dan `.git`) mencatat komposisi berikut:

| Direktori | Jumlah Berkas | Peran Utama |
|---|---:|---|
| `web/` | `291` | Aplikasi frontend Next.js (`App Router`), gerbang API Next.js, *store* Zustand, validasi Zod, gaya Tailwind CSS v4, dan unit test |
| `api/` | `33` | Mesin backend AI FastAPI, protokol `AiClient` (`Ollama`/`Gemini`), klien PostgREST/Storage, layanan ekstraksi PDF/RAG/rekomendasi, dan `unittest` |
| `backend/` | `16` | `11` berkas migrasi SQL Supabase (`202611180001`–`202612270001`), `2` Edge Functions Deno (`admin-pengguna`, `hapus-akun-mandiri`), dan `1` skrip SQL `verifikasi_crud_dan_rls.sql` *(ditambah aset terkait di `backend/`)* |
| `docs/` | `151` | `94` dokumen Markdown (termasuk `requirements/`, `design/`, `diagrams/`, `decisions/`, `testing/`, `governance/`, `audit/`, `panduan/`, `prompts/`, `perancangan/`, `qa/`, `spesifikasi/`, `arsip/`, `design-reference/`) dan aset gambar PNG/JPG |
| `.github/` | `1` | Alur CI GitHub Actions (`.github/workflows/ci.yml`) |
| **Root** | — | `README.md`, `CHANGELOG.md`, `AGENTS.md`, `.cursorrules`, `.gitignore`, `docker-compose.yml` |

### 2. Tumpukan Teknologi (*Technology Stack*) dan Dependensi Terverifikasi
| Komponen | Teknologi / Paket Terverifikasi | Sumber Berkas |
|---|---|---|
| **Frontend Web (`web@2.0.0`)** | `next: 16.5.3`, `react: 19.2.8`, `react-dom: 19.2.8`, `typescript: ^5` (`strict: true`), `@supabase/ssr: ^0.12.7`, `@supabase/supabase-js: ^2.117.0`, `zustand: ^5.0.15`, `zod: ^4.6.5`, `react-hook-form: ^7.88.0`, `@hookform/resolvers: ^5.9.1`, `@hello-pangea/dnd: ^18.0.1`, `@base-ui/react: ^1.8.0`, `lucide-react: ^1.47.0`, `sonner: ^2.0.8`, `next-themes: ^0.4.6`, `shadcn: ^4.21.0`, `cn: ^0.4.0`, `clsx: ^2.1.1`, `tailwind-merge: ^3.7.0`, `tailwindcss: ^4`, `vitest: ^4.1.12`, `eslint: ^9` | [`web/package.json`](../../web/package.json), [`web/tsconfig.json`](../../web/tsconfig.json) |
| **Backend AI (`PahaMIn AI API 2.0.0`)** | `fastapi==0.141.1`, `uvicorn[standard]==0.53.0`, `python-dotenv==1.2.3`, `pymupdf==1.28.2`, modul bawaan Python (`urllib.request`, `json`, `asyncio`, `unittest`) serta pustaka lokal `.venv` (`radon`, `lizard`) | [`api/requirements.txt`](../../api/requirements.txt), [`api/main.py`](../../api/main.py) |
| **Basis Data dan Edge (`Supabase`)** | PostgreSQL dengan ekstensi `vector` (`pgvector` `768d`, indeks HNSW *cosine*) dan `pg_cron` (`bersihkan-dokumen-macet`), Storage bucket privat `dokumen-pdf` (`5 MB`, `application/pdf`), serta Deno Edge Functions (`@supabase/supabase-js@2.117.0`, `zod@4.6.5`) | [`backend/supabase/migrations/`](../../backend/supabase/migrations/), [`backend/supabase/functions/`](../../backend/supabase/functions/) |
| **Penyedia AI (`AiClient`)** | Lokal bawaan: `Ollama` (`http://127.0.0.1:11434`, chat `qwen2.5:3b`, embed `nomic-embed-text`, `LLM_CONTEXT_TOKENS=4096`). Cloud opsional: `Gemini` (`https://generativelanguage.googleapis.com/v1beta`, chat `gemini-2.5-flash`, embed `gemini-embedding-001` `768d` dinormalisasi L2) | [`api/core/config.py`](../../api/core/config.py), [`api/clients/ai_client.py`](../../api/clients/ai_client.py) |

### 3. Peta Rute, Titik Masuk (*Entry Point*), dan Komponen Utama
- **Halaman App Router Next.js (`18` berkas `page.tsx` di `web/app/`):** `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/maintenance`, `/ruang-paham`, `/matrix`, `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, `/profile`, `/settings`, `/pengaturan`, `/pengaturan/chat`, `/bantuan`, `/admin` *(selain itu [`web/proxy.ts`](../../web/proxy.ts) juga mengatur pengalihan `/masuk` ke `/login` dan `/daftar` ke `/register`)*.
- **Route Handler Next.js (`9` berkas `route.ts`):** `/auth/callback`, `/api/ai/chat`, `/api/ai/extract-tasks/[document_id]`, `/api/ai/limits`, `/api/ai/process`, `/api/ai/summary/[document_id]`, `/api/tasks/confirm`, `/api/tasks/parse`, `/api/tasks/recommend`.
- **Titik Akhir (*Endpoint*) FastAPI (`8` rute terimplementasi):** `GET /health` (`routers/health.py`), `GET /llm/limits` dan `POST /chat` (`routers/chat.py`), `POST /documents/process`, `POST /documents/{document_id}/summary`, dan `POST /documents/{document_id}/extract-tasks` (`routers/documents.py`), serta `POST /tasks/parse` dan `POST /tasks/recommend` (`routers/tasks.py`).
- **Store Zustand (`6` *store*):** `matrix-store.ts`, `ruang-paham-store.ts`, `task-draft-store.ts`, `academic-store.ts`, `calendar-store.ts`, `notification-store.ts`.
- **Tabel Publik Basis Data (`14` tabel ber-RLS):** `profil_pengguna`, `tugas`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `umpan_balik`, `admin_pahamin`, `periode_semester`, `mata_kuliah`, `tugas_dokumen`, `notifikasi_pengguna`, `agenda_akademik`, `riwayat_aktivitas`, `pengaturan_sistem`.
- **Dokumentasi Aktif dan Arsip (`94` berkas `.md`):** `requirements/` (`7`), `design/` (`10`), `diagrams/` (`7`), `decisions/` (`16`, `ADR-01..15` + indeks), `testing/` (`4`), `governance/` (`7`), `audit/` (`4` audit sebelumnya), `panduan/` (`7`), `prompts/` (`8`), `design-reference/` (`2`), ditambah folder historis/arsip (`arsip/` `3`, `perancangan/` `4`, `qa/` `12`, `spesifikasi/` `3`).

---

## C. Audit Findings

Seluruh temuan diberi klasifikasi tegas: `Defect`, `Non-compliance`, `Inconsistency`, `Technical debt`, `Improvement opportunity`, atau `Unverified`, dengan prioritas `P0` (kritis/hentikan rilis) hingga `P3` (minor/pemeliharaan). **Tidak ditemukan temuan berklasifikasi `P0` yang membocorkan rahasia atau meniadakan seluruh lapis otorisasi**, namun terdapat **8 temuan `P1`** yang berdampak langsung pada integritas data, alur pengguna, otentikasi/pemeliharaan, dan kontrol CI/gerbang.

---

### `F-01` — Penghapusan Destruktif PDF Versi Sebelumnya Saat Pembaruan Versi atau Unggah Ulang Gagal
- **Klasifikasi:** `Defect`
- **Kategori:** Keandalan Data, Konkurensi, dan Siklus Dokumen (`FR-DOC-05`, `FR-DOC-16`, `BR-13`)
- **Lokasi berkas:** [`web/lib/stores/ruang-paham-store.ts`](../../web/lib/stores/ruang-paham-store.ts#L363-L391), [`api/services/pdf_service.py`](../../api/services/pdf_service.py#L155-L195)
- **Bukti:**
  - `web/lib/stores/ruang-paham-store.ts:363-387` (`replacePdfHelper`): mengeksekusi `.upload(storagePath, file, { contentType: "application/pdf", upsert: true })` lalu memperbarui `nama_file`, `ukuran_file` di tabel `dokumen` **sebelum** FastAPI memvalidasi isi PDF.
  - `api/services/pdf_service.py:155-189` (`DocumentProcessingService.prepare_processing`): menaikkan `claim_fields["versi"] = max(1, current_ver) + 1` dan mereset `claim_fields["ringkasan"] = None` melalui `claim_document_processing(...)` pada `L155-165`, lalu mengunduh biner (`L177`) dan memanggil `validate_and_extract_pages` (`L186`); apabila gagal, `L188` memanggil `self.supabase.delete_storage_file(storage_path)`.
- **Kondisi aktual:** Mengunggah berkas PDF versi ke-2 yang terenkripsi, korup, atau berupa pindai tanpa teks (`NO_TEXT`) akan menimpa objek `{userId}/{docId}.pdf` di Storage, menaikkan nomor versi serta menghapus ringkasan tersimpan di basis data, kemudian menghapus biner di Storage sehingga dokumen versi `1` yang semula berstatus `READY` musnah dan tidak dapat dipulihkan.
- **Kondisi yang diharapkan:** Unggahan versi baru semestinya masuk ke jalur/kunci objek staging sementara terlebih dahulu (atau divalidasi/diekstrak di server sebelum menimpa berkas utama dan sebelum menaikkan `versi`/menghapus `ringkasan` versi sebelumnya), sehingga kegagalan validasi membatalkan versi ke-2 tanpa merusak versi ke-1 yang valid.
- **Dampak dan risiko:** Kehilangan data dokumen mahasiswa yang telah `READY` disertai ketidakcocokan `versi` dan hilangnya ringkasan tersimpan; memerlukan unggah ulang dari perangkat pengguna.
- **Rekomendasi:** Pisahkan jalur staging Storage sementara untuk pembaruan versi (`{userId}/{docId}-v{next}.pdf`) dan hanya mutasikan `lokasi_file`, `versi`, serta `ringkasan = null` setelah `validate_and_extract_pages` berhasil dan proses *embedding* selesai (atau minimal setelah validasi PDF lolos), lalu bersihkan berkas lama/staging secara aman.
- **Prioritas:** `P1`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (diverifikasi langsung melalui pembacaan alur lintas klien-server pada kedua berkas; eksekusi Storage Supabase langsung belum dijalankan selama audit *read-only* luring).

---

### `F-02` — Penyempitan Pemetaan Error PostgreSQL `P0001` Menyembunyikan Batas Kuota Arsip `30` dan Status `ARCHIVE_REQUIRES_READY`
- **Klasifikasi:** `Defect`
- **Kategori:** Basis Data, Logika Bisnis, dan Penanganan Galat (`BR-03`, `FR-DOC-10`)
- **Lokasi berkas:** [`web/lib/stores/ruang-paham-store.ts`](../../web/lib/stores/ruang-paham-store.ts#L988-L995), [`web/lib/stores/ruang-paham-store.ts`](../../web/lib/stores/ruang-paham-store.ts#L1212-L1219), [`backend/supabase/migrations/202612260002_p1_features.sql`](../../backend/supabase/migrations/202612260002_p1_features.sql#L183-L213)
- **Bukti:**
  - `202612260002_p1_features.sql:191-194`: trigger `periksa_kuota_dokumen` melempar `raise exception 'QUOTA_EXCEEDED' using errcode = 'P0001'` (`>= 10` aktif) dan `raise exception 'ARCHIVE_QUOTA_EXCEEDED' using errcode = 'P0001'` (`>= 30` total). `L204-209`: `periksa_arsip_dokumen` melempar `'ARCHIVE_REQUIRES_READY'` dan `'QUOTA_EXCEEDED'`, keduanya juga memakai `errcode = 'P0001'`.
  - `ruang-paham-store.ts:1212-1219` (`sendMessage` cabang unggah): `const isQuota = insertError.code === "P0001" || insertError.message?.includes("QUOTA_EXCEEDED");` memetakan semua `P0001` menjadi `"Batas maksimal 10 dokumen per akun telah tercapai."`.
  - `ruang-paham-store.ts:988-994` (`toggleArchiveDocument`): kondisi `error.code === "P0001" || error.message?.includes("QUOTA_EXCEEDED")` juga menangkap `ARCHIVE_REQUIRES_READY` menjadi pesan penuh `10` dokumen aktif jika lolos pemeriksaan klien.
- **Kondisi aktual:** Karena `error.code === "P0001"` dievaluasi dengan operator `||` sebelum memeriksa string pesan PostgreSQL, pengguna yang mencapai batas total `30` dokumen arsip (`ARCHIVE_QUOTA_EXCEEDED`) mendapatkan pesan keliru bahwa batas `10` dokumen tercapai, padahal pengguna tersebut mungkin hanya memiliki sedikit dokumen aktif.
- **Kondisi yang diharapkan:** Kode kesalahan `ARCHIVE_QUOTA_EXCEEDED`, `QUOTA_EXCEEDED`, dan `ARCHIVE_REQUIRES_READY` dari pesan `P0001` dipetakan secara spesifik ke pesan kesalahan yang sesuai bagi pengguna.
- **Dampak dan risiko:** Pesan kesalahan menyesatkan yang menyebabkan pengguna menghapus dokumen aktif padahal batas yang terlampaui adalah kuota arsip total `30` dokumen.
- **Rekomendasi:** Periksa `error.message?.includes("ARCHIVE_QUOTA_EXCEEDED")` dan `error.message?.includes("ARCHIVE_REQUIRES_READY")` lebih dahulu sebelum mengevaluasi `QUOTA_EXCEEDED` atau fallback generik `P0001`.
- **Prioritas:** `P1`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (terbukti langsung di DDL trigger SQL dan handler *store*; *mock* unit test belum menyimulasikan pesan `ARCHIVE_QUOTA_EXCEEDED`).

---

### `F-03` — Status Laporan Umpan Balik (`baru`/`diproses`/`selesai`) Tidak Dikueri maupun Ditampilkan pada `/bantuan`
- **Klasifikasi:** `Defect`
- **Kategori:** Kesesuaian Kebutuhan dengan Implementasi (`FR-SET-07`)
- **Lokasi berkas:** [`web/app/bantuan/page.tsx`](../../web/app/bantuan/page.tsx#L35-L49), [`web/components/settings/feedback-history-panel.tsx`](../../web/components/settings/feedback-history-panel.tsx#L21-L46), [`web/types/domain.ts`](../../web/types/domain.ts#L44-L49)
- **Bukti:**
  - `docs/requirements/functional-requirements.md:132` (`FR-SET-07`): *"Mengirim laporan bug/feedback (`5..2000` char) ke `umpan_balik` dan memantau histori statusnya (`baru`, `diproses`, `selesai`)."*
  - `web/app/bantuan/page.tsx:37`: `.select("umpan_balik_id, jenis, isi, dibuat_pada")`.
  - `web/types/domain.ts:44-49`: tipe `FeedbackEntry` hanya berisi `umpan_balik_id`, `jenis`, `isi`, `dibuat_pada` (tanpa properti `status`).
  - `web/components/settings/feedback-history-panel.tsx:27-45`: hanya merender badge `entry.jenis` dan tanggal `entry.dibuat_pada.slice(0, 10)`.
- **Kondisi aktual:** Meskipun administrator dapat mengubah kolom `umpan_balik.status` (`baru`, `diproses`, `selesai`) di panel `/admin` melalui `ubah_status_admin()`, mahasiswa pengirim laporan di `/bantuan` tidak pernah melihat status tindak lanjut tersebut.
- **Kondisi yang diharapkan:** Kueri `umpan_balik` pada `/bantuan` mengambil kolom `status`, tipe `FeedbackEntry` menyertakannya, dan `FeedbackHistoryPanel` menampilkan lencana status (`Baru`, `Diproses`, `Selesai`) di setiap riwayat kiriman.
- **Dampak dan risiko:** Kebutuhan fungsional `FR-SET-07` tidak terpenuhi di antarmuka pengguna meskipun kolom basis data dan sisi admin sudah dibangun; menurunkan transparansi penanganan laporan bug.
- **Rekomendasi:** Tambahkan `status` pada kueri `bantuan/page.tsx`, skema `FeedbackEntry`, *optimistic append* di `HelpView` (bawaan `"baru"`), serta tampilan badge di `FeedbackHistoryPanel`.
- **Prioritas:** `P1`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (diverifikasi langsung pada seluruh jalur tipe, SSR page, dan komponen panel).

---

### `F-04` — Ketidakutuhan Rollback Mutasi Tugas Berulang, Tautan Dokumen Tugas, dan Penghapusan Tanpa Penguncian Optimistis
- **Klasifikasi:** `Defect`
- **Kategori:** Integritas Data, Konkurensi (`BR-21`, `BR-25`), dan State Management
- **Lokasi berkas:** [`web/lib/stores/matrix-store.ts`](../../web/lib/stores/matrix-store.ts#L760-L789), [`web/lib/stores/matrix-store.ts`](../../web/lib/stores/matrix-store.ts#L1079-L1081), [`web/lib/stores/matrix-store.ts`](../../web/lib/stores/matrix-store.ts#L1138-L1143)
- **Bukti:**
  - `matrix-store.ts:777-788` (`setTaskStatus`): setelah `const spawnRes = await insertTaskRow(supabase, spawnPayload);`, cabang hanya mengecek `if (!spawnRes.error && spawnRes.diperbaruiPada)`. Jika `spawnRes.error` bernilai *truthy*, tugas baru tidak pernah dihapus dari state Zustand dan `toast.success(...)` tetap dipanggil pada `L786`.
  - `matrix-store.ts:1079-1081` (`updateTaskDetails`): `await get().syncTaskLinks(taskId, nextLinkedDocs);` mengabaikan nilai balik `boolean` dari `syncTaskLinks` dan tidak memulihkan state `linkedDocIds` atau mengembalikan `false` bila gagal.
  - `matrix-store.ts:1138-1143` (`deleteTask`): menjalankan `supabase.from("tugas").delete().eq("tugas_id", taskId)` tanpa filter `.eq("diperbarui_pada", deletedTarget.diperbaruiPada)` (`BR-25`).
- **Kondisi aktual:** Kegagalan penyisipan tugas berulang menghasilkan tugas fiktif di UI yang hilang saat muat ulang; kegagalan sinkronisasi `tugas_dokumen` luput dari alur hasil `updateTaskDetails`; dan penghapusan tugas di tab usang tetap menimpa/menghapus suntingan tab lain secara diam-diam.
- **Kondisi yang diharapkan:** Kegagalan `insertTaskRow` untuk `spawnedTask` membatalkan tugas fiktif tersebut di state dan menampilkan `toast.error`; `updateTaskDetails` memeriksa hasil `syncTaskLinks`; dan `deleteTask` menyertakan kunci `.eq("diperbarui_pada", ...)` dengan deteksi konflik seperti mutasi tugas lainnya.
- **Dampak dan risiko:** Inkonsistensi state klien vs basis data PostgreSQL serta potensi kehilangan data akibat penghapusan konkuren tanpa peringatan.
- **Rekomendasi:** Periksa `spawnRes.error` secara eksplisit di `setTaskStatus`, periksa hasil `syncTaskLinks` di `updateTaskDetails`, dan terapkan filter `diperbarui_pada` serta penanganan `0 rows affected` pada `deleteTask`.
- **Prioritas:** `P1`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (diverifikasi langsung pada implementasi `matrix-store.ts`; pengujian Vitest yang ada tidak memicu kegagalan khusus cabang `spawnRes.error`).

---

### `F-05` — Cookie `pahamin-admin` Menyimpan JWT Statis Tanpa Refresh serta Jalur `/login` dan `/auth/callback` Terblokir Saat Mode Pemeliharaan
- **Klasifikasi:** `Defect`
- **Kategori:** Keamanan Sesi, Autentikasi Admin (`FR-ADM-01`, `FR-ADM-04`), dan Ketersediaan
- **Lokasi berkas:** [`web/app/admin/actions.ts`](../../web/app/admin/actions.ts#L128-L131), [`web/app/auth/callback/route.ts`](../../web/app/auth/callback/route.ts#L45-L48), [`web/lib/supabase/admin.ts`](../../web/lib/supabase/admin.ts#L37-L58), [`web/proxy.ts`](../../web/proxy.ts#L24-L50)
- **Bukti:**
  - `admin/actions.ts:128-131` dan `auth/callback/route.ts:45-48`: menyimpan nilai token akses awal `session.access_token` ke dalam cookie `pahamin-admin` dengan `maxAge: session.expires_in`. `web/proxy.ts` hanya memanggil `supabase.auth.getClaims()` untuk cookie `@supabase/ssr` tanpa menyinkronkan ulang cookie `pahamin-admin`.
  - `web/lib/supabase/admin.ts:47`: `verifyAdminToken(token)` memvalidasi `client.auth.getUser(token)` memakai nilai JWT statis dari `pahamin-admin`.
  - `web/proxy.ts:24,36-50`: `MAINTENANCE_BYPASS_PREFIXES` hanya memuat `["/admin", "/maintenance", "/api"]`; jalur `/login` dan `/auth/callback` tidak termasuk pengecualian pemeliharaan.
- **Kondisi aktual:** (1) Setelah JWT akses awal kedaluwarsa (umumnya 1 jam di Supabase Auth) meskipun cookie refresh SSR masih valid, admin akan ditolak oleh `verifyAdminToken()` saat memuat ulang `/admin` atau melewati guard maintenance. (2) Ketika mode pemeliharaan diaktifkan, admin yang belum memiliki cookie `pahamin-admin` terblokir ketika mencoba masuk lewat `/login` atau callback OAuth (`/auth/callback`) dan langsung diarahkan ke `/maintenance`.
- **Kondisi yang diharapkan:** Verifikasi sesi admin SSR memanfaatkan mekanisme sesi `@supabase/ssr` yang dapat di-*refresh* (atau memperbarui cookie `pahamin-admin` saat token akses disegarkan), dan `/login` serta `/auth/callback` tetap dapat diakses selama pemeliharaan agar alur masuk admin terpadu berfungsi.
- **Dampak dan risiko:** Admin dapat terkunci keluar dari panel `/admin` atau kehilangan hak bypass di tengah sesi aktif, dan penyatuan login `/login -> /admin` tidak dapat dipakai saat pemeliharaan aktif.
- **Rekomendasi:** Pertimbangkan membaca sesi SSR aktif (`supabase.auth.getUser()` + verifikasi `isConfiguredAdminEmail` + `akses_admin()`) atau melakukan refresh token saat `pahamin-admin` mendekati kedaluwarsa, serta tambahkan `/login` dan `/auth/callback` pada pengecualian pemeliharaan di `proxy.ts` (tetap memblokir navigasi akun non-admin sesudahnya).
- **Prioritas:** `P1`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (terbukti langsung melalui pembacaan `proxy.ts`, `admin.ts`, `actions.ts`, dan `callback/route.ts`).

---

### `F-06` — Lima Rute Sekunder Kehilangan Metadata Dokumen (`kategori`, `matkul_id`, `diarsipkan`, `versi`) dan Aksi Sidebar
- **Klasifikasi:** `Inconsistency`
- **Kategori:** Integrasi Lintas Halaman Frontend dan Konsistensi UI
- **Lokasi berkas:** [`web/app/matrix/page.tsx`](../../web/app/matrix/page.tsx#L44-L51), [`web/app/mata-kuliah/page.tsx`](../../web/app/mata-kuliah/page.tsx#L39-L44), [`web/app/kalender/page.tsx`](../../web/app/kalender/page.tsx#L45-L50), [`web/app/produktivitas/page.tsx`](../../web/app/produktivitas/page.tsx#L43-L48), [`web/app/riwayat-aktivitas/page.tsx`](../../web/app/riwayat-aktivitas/page.tsx#L49-L54), [`web/lib/hooks/use-workspace-sidebar-actions.ts`](../../web/lib/hooks/use-workspace-sidebar-actions.ts#L14-L15), [`web/components/layout/workspace-shell.tsx`](../../web/components/layout/workspace-shell.tsx#L21-L48)
- **Bukti:**
  - Kelima halaman SSR di atas hanya melakukan `.select("dokumen_id, nama_file, status_proses, lokasi_file, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada")`, berbeda dari `web/app/ruang-paham/page.tsx:66` yang menyertakan `kategori, matkul_id, diarsipkan, versi`.
  - `use-workspace-sidebar-actions.ts:14-15`: `const sidebarDocuments = documents && documents.length > 0 ? documents : storeDocuments;`.
  - `workspace-shell.tsx:38-48`: `AppSidebar` tidak menerima `onDeleteDoc`, `hasMoreDocuments`, atau `onLoadMoreDocuments`.
- **Kondisi aktual:** Ketika pengguna berada di `/matrix`, `/mata-kuliah`, `/kalender`, `/produktivitas`, atau `/riwayat-aktivitas`, item `dokumen` yang dikirim ke sidebar memprioritaskan prop SSR yang kehilangan kolom `kategori`, `matkulId`, `archived`, dan `versi`, serta tidak memiliki aksi hapus dokumen atau muat lebih banyak dokumen dari sidebar.
- **Kondisi yang diharapkan:** Seluruh halaman ruang kerja memakai *helper* pemuatan dokumen terpadu (dengan kolom lengkap) sehingga filter kategori, mata kuliah, arsip, serta perilaku sidebar konsisten di setiap rute.
- **Dampak dan risiko:** Pengalaman filter sidebar berubah-ubah saat berpindah rute, dan duplikasi kueri `dokumen` tersebar di `6` halaman SSR.
- **Rekomendasi:** Ekstrak *helper* bersama `fetchUserSidebarDocuments(supabase, userId)` di `web/lib/supabase/` dan gunakan seragam pada semua rute SSR serta evaluasi sinkronisasi `useRuangPahamStore`.
- **Prioritas:** `P1`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (terbukti langsung dari pembandingan seluruh kueri `.from("dokumen")` di `web/app/**/page.tsx`).

---

### `F-07` — Asimetri Gerbang Layanan (`task-gateway.ts` dan `/api/ai/limits`) dan Endpoint Yatim `POST /tasks/confirm`
- **Klasifikasi:** `Inconsistency` (juga menyentuh keandalan gerbang)
- **Kategori:** Arsitektur Lintas Layanan dan Kontrak API (`DD-01`, `FR-TASK-13`, `ADR-13`, `ADR-14`)
- **Lokasi berkas:** [`web/lib/tasks/task-gateway.ts`](../../web/lib/tasks/task-gateway.ts#L67-L124), [`web/app/api/ai/limits/route.ts`](../../web/app/api/ai/limits/route.ts#L5-L13), [`web/app/api/tasks/confirm/route.ts`](../../web/app/api/tasks/confirm/route.ts#L8-L16), [`api/routers/tasks.py`](../../api/routers/tasks.py)
- **Bukti:**
  - `task-gateway.ts:68-71` dan `/api/ai/limits/route.ts:6-9`: jika `NEXT_PUBLIC_SUPABASE_URL` atau `NEXT_PUBLIC_SUPABASE_ANON_KEY` kosong, pemeriksaan `supabase.auth.getUser()` dilewati dan permintaan tetap diteruskan ke `FASTAPI_URL` (`task-gateway.ts` tanpa header `X-Request-ID`, `Cache-Control: no-store`, `Retry-After`, serta mengembalikan skema error `{ detail }` berbeda dari `gateway.ts` `{ status, code, message, request_id }`).
  - `web/app/api/tasks/confirm/route.ts:11`: meneruskan permintaan ke `/tasks/confirm`, sementara `api/routers/tasks.py` hanya memiliki `POST /tasks/parse` dan `POST /tasks/recommend`.
- **Kondisi aktual:** Alur konfirmasi tugas natural di klien terus melakukan satu panggilan jaringan ke `/api/tasks/confirm` yang selalu dibalas `404` oleh FastAPI sebelum jatuh ke fallback klien `addTask()`. Selain itu, standar keamanan dan observabilitas gerbang tugas tertinggal dari gerbang AI.
- **Kondisi yang diharapkan:** Gerbang Next.js bersikap `fail-closed` ketika env Supabase tidak dikonfigurasi di non-pengembangan, seluruh gerbang memakai amplop galat dan header `X-Request-ID` / `Cache-Control: no-store` yang seragam, dan status kontrak `/tasks/confirm` diselesaikan (`ADR-13`: diimplementasikan di FastAPI atau dihapus rutenya apabila penyimpanan memang langsung ke Supabase sesuai aturan CRUD).
- **Dampak dan risiko:** Menambah latensi gagal `404` yang tidak perlu pada konfirmasi tugas, menyulitkan pelacakan *request* pada `/api/tasks/*`, serta membuka peluang konfigurasi salah lingkungan (*fail-open*) pada lapis Next.js (walaupun FastAPI tetap menolak tanpa Bearer JWT valid).
- **Rekomendasi:** Terapkan `ADR-13` (disarankan: hapus proxy yatim `/api/tasks/confirm` atau implementasikan endpoint ringan di FastAPI jika memang diwajibkan kontrak) dan `ADR-14` pada `task-gateway.ts` serta `/api/ai/limits`.
- **Prioritas:** `P1`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (diverifikasi langsung di kode router, gerbang, dan terdokumentasi di `api-contract.md` dan `ADR-13`/`ADR-14`).

---

### `F-08` — Ketiadaan Audit CVE (`npm audit` dan `pip-audit`) di CI serta Konfigurasi Kontainer Bersifat Development
- **Klasifikasi:** `Non-compliance`
- **Kategori:** CI/CD, Konfigurasi Deployment, dan Keamanan Dependensi (`NFR-SEC-15`)
- **Lokasi berkas:** [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml), [`api/requirements.txt`](../../api/requirements.txt), [`api/Dockerfile`](../../api/Dockerfile#L15), [`web/Dockerfile`](../../web/Dockerfile#L12), [`docker-compose.yml`](../../docker-compose.yml#L28)
- **Bukti:**
  - `.github/workflows/ci.yml`: menjalankan `compileall`, `unittest`, `node --test`, `vitest`, `next typegen`, `tsc`, `eslint`, dan `next build`, tetapi **tidak ada** langkah `pip-audit` maupun `npm audit`. Di virtualenv `api/.venv`, `Test-Path api\.venv\Scripts\pip-audit.exe` bernilai `False`.
  - `api/requirements.txt`: hanya `4` baris paket utama (`fastapi`, `uvicorn[standard]`, `python-dotenv`, `pymupdf`) tanpa berkas kunci dependensi transitif (*pinned lockfile*).
  - `api/Dockerfile:15` memakai `CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]`; `web/Dockerfile:12` memakai `CMD ["npm", "run", "dev", "--", "-H", "0.0.0.0", "-p", "3000"]`. `docker-compose.yml:28` menunjuk `./web/.env` sedangkan `RUNBOOK_LOKAL.md` menunjuk `web/.env.local`.
- **Kondisi aktual:** Kerentanan CVE tingkat tinggi/kritis pada dependensi Python maupun npm tidak terdeteksi secara otomatis dalam pipeline CI, dan kedua *Dockerfile* mengemas perintah mode *dev* yang mem-bind `0.0.0.0`.
- **Kondisi yang diharapkan:** CI menjalankan audit kerentanan secara non-interaktif (`NFR-SEC-15`), dependensi backend dapat direproduksi secara deterministik, dan konfigurasi kontainer memisahkan target *development* dari *production image* (`next build`/`next start`, `uvicorn` tanpa `--reload`).
- **Dampak dan risiko:** Risiko rilis dengan paket ber-CVE terbuka, perbedaan versi dependensi transitif antar lingkungan Python, serta potensi kebingungan apabila `Dockerfile` dipakai langsung di klaster produksi.
- **Rekomendasi:** Tambahkan langkah `npm audit` dan `pip-audit` ke `.github/workflows/ci.yml`, ekspor kunci versi backend (`requirements.lock`), perjelas `.env` Docker vs `.env.local`, dan tambahkan profil/stage produksi pada `Dockerfile`.
- **Prioritas:** `P1`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi pada berkas konfigurasi; dampak aktual CVE pada paket terpasang berstatus `Unverified` karena tidak ada akses jaringan di sandbox audit.

---

### `F-09` — Kelemahan Penanganan Eksepsi, Validasi Tanggal, dan Pengurutan Rekomendasi Prioritas AI
- **Klasifikasi:** `Defect`
- **Kategori:** Kualitas Backend AI, Observability, dan Kesesuaian Fitur (`FR-AI-02`, `BR-24`)
- **Lokasi berkas:** [`api/services/recommend_service.py`](../../api/services/recommend_service.py#L38-L178), [`api/schemas.py`](../../api/schemas.py#L85-L151), [`web/components/matrix/ai-recommend-dialog.tsx`](../../web/components/matrix/ai-recommend-dialog.tsx#L92-L105)
- **Bukti:**
  - `recommend_service.py:132-133`: `except Exception:` langsung mengembalikan `_local_fallback_recommendations(payload)` tanpa panggilan `logger.warning` atau pencatatan `request_id`.
  - `recommend_service.py:39`: `today_date: date = date.fromisoformat(payload.today)` tidak dibungkus `try/except ValueError`, padahal `schemas.py:150` (`TaskRecommendRequest.today`) dan `L85` (`TaskParseRequest.today`) hanya memvalidasi regex `^\d{4}-\d{2}-\d{2}$` (string seperti `"2026-02-30"` lolos Pydantic `422` lalu memicu `500` saat `date.fromisoformat`).
  - `recommend_service.py:135-171`: `recommend_tasks_with_ai` hanya mengurutkan berdasarkan `suggested_order` mentah keluaran LLM; tugas dengan `prerequisite_done=False` tetap dapat berada di urutan `#1` (`BR-24`), dan tugas masukan yang tidak dikembalikan oleh LLM tidak otomatis dilengkapi ke daftar saran.
  - `ai-recommend-dialog.tsx:99-102`: `if (!task || getTaskQuadrant(task) === rec.recommended_quadrant) continue;` dan `onApplyUpdate(task.id, { judul, quadrant, tenggat })` tidak pernah mengubah urutan (`posisi`) tugas.
- **Kondisi aktual:** Kegagalan upstream Gemini/Ollama pada fitur rekomendasi tidak terekam di log server; input tanggal non-kalender memicu `500`; dan saran urutan prioritas (`suggested_order`) dari AI tidak pernah mengubah urutan di UI.
- **Kondisi yang diharapkan:** Kegagalan LLM dicatat secara terstruktur bebas PII; tipe tanggal pada skema Pydantic divalidasi sebagai tanggal kalender sah; backend menjamin aturan `BR-24` (`prerequisite_done=False` di akhir); dan UI menerapkan pembaruan kuadran maupun urutan `posisi` bila disetujui pengguna.
- **Dampak dan risiko:** Hilangnya sinyal observabilitas insiden AI, inkonsistensi rekomendasi tugas prasyarat, serta ketidaksesuaian antara pesan toast `"Urutan & kuadran"` dan tindakan aktual di UI.
- **Rekomendasi:** Gunakan tipe `date` atau validator `date.fromisoformat` pada skema Pydantic, tambahkan `logger.warning` terstruktur di `recommend_tasks_with_ai`, terapkan pengurutan deterministik pasca-LLM untuk `prerequisite_done=False` (`BR-24`), dan pertimbangkan dukungan perubahan `posisi` di `AiRecommendDialog`.
- **Prioritas:** `P2`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (diverifikasi langsung pada kode Python dan komponen React terkait).

---

### `F-10` — Ketidakseragaman Sanitasi `<konteks>` RAG Chat, Pembatas Laju In-Memory, Header `x-forwarded-*`, dan CSP `'unsafe-inline'`
- **Klasifikasi:** `Non-compliance`
- **Kategori:** Keamanan Aplikasi, Ketahanan *Prompt Injection*, dan Arsitektur Deployment (`NFR-SEC-06,11,16,18,19`)
- **Lokasi berkas:** [`api/services/rag_service.py`](../../api/services/rag_service.py#L311-L322), [`api/core/security.py`](../../api/core/security.py#L45-L92), [`web/lib/admin/rate-limit.ts`](../../web/lib/admin/rate-limit.ts), [`web/lib/ai/csrf.ts`](../../web/lib/ai/csrf.ts#L8-L15), [`web/next.config.ts`](../../web/next.config.ts#L22-L24)
- **Bukti:**
  - `rag_service.py:311-322` (`RagChatService.answer_question`): menyisipkan teks potongan dokumen mentah ke `<konteks>\n{context_blocks}\n</konteks>` tanpa JSON *escaping* terhadap tag `<`/`>` sebagaimana diterapkan pada `_format_summary_context` (`SummaryService`) dan `_escape_prompt_json` (`recommend_service.py`).
  - `api/core/security.py:45-92`: `_rate_buckets` bersifat dalam memori per proses; `require_summary_user` (`L89-92`) didefinisikan namun tidak pernah digunakan (`SummaryService.get_summary` memanggil `enforce_rate_limit` secara internal). Hal serupa berlaku untuk `web/lib/admin/rate-limit.ts` (`globalThis` Map) pada deployment serverless multi-instans.
  - `web/lib/ai/csrf.ts:8-15`: `const host = headers.xForwardedHost ?? headers.host;` dan `headers.xForwardedProto` dipakai langsung membentuk `expectedOrigin`.
  - `web/next.config.ts:22-24`: CSP menyertakan `'unsafe-inline'` pada `script-src` (karena inisialisasi skrip tema di `layout.tsx`) dan `style-src`, serta mengizinkan `https://cdn.jsdelivr.net` pada `img-src`.
- **Kondisi aktual:** Terdapat celah inkonsistensi batas *prompt* pada RAG chat apabila PDF mengandung string `</konteks>`, pembatas laju tidak terkoordinasi lintas proses/*worker*, pengenalan origin bergantung pada header proxy hulu agar tidak dipalsukan, dan CSP masih mengizinkan skrip *inline* tanpa *nonce*.
- **Kondisi yang diharapkan:** Sanitasi batas tag LLM seragam di semua layanan AI, batasan arsitektur pembatas laju didokumentasikan atau memakai store bersama di multi-worker produksi, `x-forwarded-*` divalidasi dengan daftar host tepercaya, dan skrip *inline* memakai *nonce* bila memadai.
- **Dampak dan risiko:** Menurunkan pertahanan berlapis pada *prompt injection* dan pembatasan laju serta CSP di deployment produksi multi-worker.
- **Rekomendasi:** Terapkan sanitasi/`_format_summary_context` pada `RagChatService`, hapus *dead helper* `require_summary_user`, dokumentasikan/tingkatkan store rate-limit untuk multi-worker (`ADR-14`), dan batasi host tepercaya pada `resolveExpectedOrigin`.
- **Prioritas:** `P2`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (diverifikasi langsung di berkas sumber; dampak eksploitasi di Vercel/proxy bergantung pada sanitasi header platform hosting).

---

### `F-11` — Pemetaan Error HTTP PostgREST `4xx` ke `503` di FastAPI dan HTTP `200` pada Error Bisnis Edge Function `admin-pengguna`
- **Klasifikasi:** `Inconsistency`
- **Kategori:** Penanganan Galat dan Kontrak HTTP (`DES-ERR-001`)
- **Lokasi berkas:** [`api/clients/supabase_client.py`](../../api/clients/supabase_client.py#L61-L68), [`backend/supabase/functions/admin-pengguna/index.ts`](../../backend/supabase/functions/admin-pengguna/index.ts#L32-L59)
- **Bukti:**
  - `supabase_client.py:64-68`: pada `except OSError as exc: if isinstance(exc, HTTPError):`, hanya `exc.code in (401, 403)` yang melempar `AppError(401, "AUTH_INVALID", ...)`; kode `400`, `404`, `409`, atau `422` dari PostgREST langsung jatuh ke `raise AppError(503, "UPSTREAM_UNAVAILABLE", "Layanan data sedang tidak tersedia.")`.
  - `admin-pengguna/index.ts:33,45,50,55,58`: mengembalikan `Response.json({ message: "..." })` (HTTP `200 OK`) untuk kegagalan validasi Zod (`L33`), email duplikat (`L45`), proteksi akun admin (`L50`), serta prasyarat PDF kosong (`L55`), berbeda dari `hapus-akun-mandiri/index.ts` yang memakai `400`/`403`/`500` dengan `{ ok, message }`.
- **Kondisi aktual:** Kesalahan klien/skema di PostgREST tersamar seolah gangguan layanan Supabase (`503`), dan pemanggil eksternal Edge Function `admin-pengguna` tidak dapat membedakan error validasi/bisnis dari sukses hanya melalui HTTP status code.
- **Kondisi yang diharapkan:** Kesalahan `4xx` PostgREST dicatat dan dibedakan secara tepat (tidak semuanya menjadi `503`), dan `admin-pengguna` mengembalikan status `400`/`403`/`409`/`422` yang semantik apabila operasi gagal.
- **Dampak dan risiko:** Memperlambat triase insiden backend (semua anomali PostgREST terlihat seperti *outage* `503`) dan melemahkan kejelasan kontrak REST Edge Function.
- **Rekomendasi:** Petakan HTTP `400`/`404`/`409`/`422` di `_request_json` dengan klasifikasi `AppError` yang tepat serta samakan konvensi status HTTP Edge Function `admin-pengguna` bersama caller di `web/app/admin/user-actions.ts`.
- **Prioritas:** `P2`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (terbukti langsung pada kode klien dan kedua Edge Functions).

---

### `F-12` — Kompleksitas Siklomatik Tinggi (`CCN > 15`) dan Konsentrasi Logika di Sejumlah Store dan Komponen Inti
- **Klasifikasi:** `Technical debt`
- **Kategori:** Kualitas Kode, Modularitas, dan Keterpeliharaan Jangka Panjang
- **Lokasi berkas:** [`web/lib/stores/ruang-paham-store.ts`](../../web/lib/stores/ruang-paham-store.ts), [`web/lib/stores/matrix-store.ts`](../../web/lib/stores/matrix-store.ts), [`web/components/ruang-paham/document-status-banner.tsx`](../../web/components/ruang-paham/document-status-banner.tsx), [`web/components/layout/sidebar-nav.tsx`](../../web/components/layout/sidebar-nav.tsx), [`web/components/ruang-paham/chat-workspace.tsx`](../../web/components/ruang-paham/chat-workspace.tsx), [`api/services/pdf_service.py`](../../api/services/pdf_service.py#L110), [`api/services/recommend_service.py`](../../api/services/recommend_service.py#L98)
- **Bukti:**
  - Hasil alat `radon cc api -i .venv,tests -s -a`: `147` blok dianalisis, rata-rata `A (3.29)`, namun terdapat `5` blok grade `C`: `DocumentProcessingService.prepare_processing` (`C / 20`), `recommend_tasks_with_ai` (`C / 20`), `_local_fallback_recommendations` (`C / 13`), `parse_tasks_with_ai` (`C / 11`), dan `RagChatService.answer_question` (`C / 11`).
  - Hasil alat `lizard` (`api`, `web/app`, `web/lib`, `web/components`, tanpa tests/venv/`node_modules`): **33 fungsi/komponen** memicu peringatan ambang kompleksitas (`CCN > 15`), puncaknya pada `DocumentStatusBanner` (`54 CCN`, `103 NLOC`), `ruang-paham-store.ts` `sendMessage` (`47 CCN`, `238 NLOC`, panjang `347` baris), `SidebarNav` (`42 CCN`, `128 NLOC`), `matrix-store.ts` `updateTaskDetails` (`42 CCN`, `204 NLOC`), `setTaskStatus` (`37 CCN`), `ChatWorkspace` (`36 CCN`), dan `matrix-store.ts` `addTask` (`31 CCN`).
- **Kondisi aktual:** Meskipun jumlah baris per berkas `.tsx` dipaksa <= `200` baris, banyak logika kondisional menumpuk di dalam *store* Zustand (`1.611` baris di `ruang-paham-store.ts` dan `1.278` baris di `matrix-store.ts`) dan komponen tertentu (`DocumentStatusBanner`), menyulitkan pembacaan cabang kesalahan.
- **Kondisi yang diharapkan:** Fungsi orkestrasi besar dipecah menjadi fungsi pembantu tunggal-tujuan (*single-responsibility*) ber-*nesting* dangkal dengan batas `NLOC` dan `CCN` moderat (`<= 15` untuk layanan inti).
- **Dampak dan risiko:** Risiko regresi tinggi saat menyentuh mutasi tugas atau alur pengiriman pesan/PDF baru (seperti terlihat pada temuan `F-01`, `F-02`, dan `F-04`).
- **Rekomendasi:** Dekomposisi bertahap atas `sendMessage`, `updateTaskDetails`, `setTaskStatus`, `DocumentStatusBanner`, `prepare_processing`, dan `recommend_tasks_with_ai` ke *helper* teruji terpisah.
- **Prioritas:** `P2`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (diukur langsung dengan eksekusi `radon cc` dan `lizard`).

---

### `F-13` — Ketidakpatuhan Lokal terhadap Standar `.cursorrules` (`utils.ts`, Inline `style={{}}`, Silent `catch`, Komentar, dan `canUseSupabase`)
- **Klasifikasi:** `Non-compliance`
- **Kategori:** Konsistensi Standar Pemrograman ([`.cursorrules`](../panduan/.cursorrules))
- **Lokasi berkas:** [`web/lib/utils.ts`](../../web/lib/utils.ts#L1), [`web/package.json`](../../web/package.json#L19-L30), [`web/components/academic/course-badge.tsx`](../../web/components/academic/course-badge.tsx#L40), [`web/components/productivity/productivity-view.tsx`](../../web/components/productivity/productivity-view.tsx#L164), [`web/lib/admin/maintenance.ts`](../../web/lib/admin/maintenance.ts#L76), [`web/lib/ai/server-limits.ts`](../../web/lib/ai/server-limits.ts#L40), [`web/components/providers/app-preferences-provider.tsx`](../../web/components/providers/app-preferences-provider.tsx#L36), [`web/lib/profile/profile-actions.ts`](../../web/lib/profile/profile-actions.ts#L77), [`web/eslint.config.mjs`](../../web/eslint.config.mjs#L8-L10), [`web/lib/stores/calendar-store.ts`](../../web/lib/stores/calendar-store.ts#L103-L135)
- **Bukti:**
  - `web/lib/utils.ts:1`: `export { cn } from "cn"` alih-alih menggabungkan `clsx` dan `tailwind-merge` sebagaimana disyaratkan `.cursorrules:114` (akibatnya `clsx` dan `tailwind-merge` terpasang di `web/package.json` tanpa dipakai).
  - Terdapat `2` penggunaan inline style yang dilarang `.cursorrules:124`: `course-badge.tsx:40` (`style={{ backgroundColor: course.warna }}`) dan `productivity-view.tsx:164` (`style={{ width: ... }}`).
  - Sejumlah `catch` menelan pengecualian tanpa log maupun umpan balik (`maintenance.ts:76`, `server-limits.ts:40`, `app-preferences-provider.tsx:36`, `profile-actions.ts:77`, serta `.catch(() => null)` di `profile/actions.ts:71`).
  - `web/eslint.config.mjs:8,10` masih berisi 2 baris komentar deskriptif bawaan template Next.js.
  - `calendar-store.ts:103,135` (`updateAgenda`, `deleteAgenda`) memanggil `canUseSupabase()` tanpa meneruskan parameter `userId` (inkonsisten dengan `addAgenda`).
- **Kondisi aktual:** Mayoritas `.cursorrules` dipatuhi sangat ketat, namun terdapat sejumlah pengecualian lokal dan ketergantungan `cn` yang menyimpang dari spesifikasi standar proyek.
- **Kondisi yang diharapkan:** Utilitas `cn()` memakai `twMerge(clsx(inputs))`, nilai dinamis bar/warna menggunakan kelas CSS/SVG atau aturan yang direkonsiliasi di `.cursorrules`, setiap blok `catch` minimal mencatat log terstruktur bila terjadi kegagalan sistem, dan `calendar-store.ts` mengecek kondisi konfigurasi secara seragam.
- **Dampak dan risiko:** Konflik kelas utilitas Tailwind v4 tidak terselesaikan jika `cn` tidak melakukan *merge* Tailwind sebagaimana mestinya, serta hilangnya jejak log saat fetch server gagal di `maintenance.ts` dan `server-limits.ts`.
- **Rekomendasi:** Perbaiki `web/lib/utils.ts` menggunakan `clsx` + `tailwind-merge`, tambahkan `console.warn`/`console.error` pada *catch* yang menelan error server, evaluasi pemakaian `style={{}}` pada elemen dinamis berbasis data (atau izinkan secara eksplisit di `.cursorrules` untuk progres bar/warna matkul), dan seragamkan `canUseSupabase()` di `calendar-store.ts`.
- **Prioritas:** `P2`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (seluruh `66` `catch`, `2` `style={{`, `utils.ts`, dan `eslint.config.mjs` dipindai langsung dari disk).

---

### `F-14` — Skrip Verifikasi SQL (`verifikasi_crud_dan_rls.sql`) Belum Mencakup `8` Tabel Tambahan `v1.2–P2`
- **Klasifikasi:** `Inconsistency`
- **Kategori:** Pengujian Basis Data dan Keamanan RLS (`NFR-SEC-01`)
- **Lokasi berkas:** [`backend/supabase/queries/verifikasi_crud_dan_rls.sql`](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql#L1-L151), [`docs/testing/traceability-matrix.md`](../../docs/testing/traceability-matrix.md#L155)
- **Bukti:**
  - `verifikasi_crud_dan_rls.sql:93-147`: hanya menguji operasi CRUD dan isolasi `2` akun pengguna pada `6` tabel awal (`profil_pengguna`, `tugas`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `umpan_balik`).
  - Delapan tabel tambahan (`admin_pahamin`, `periode_semester`, `mata_kuliah`, `tugas_dokumen`, `notifikasi_pengguna`, `agenda_akademik`, `riwayat_aktivitas`, `pengaturan_sistem`) tidak diuji di skrip tersebut.
- **Kondisi aktual:** Meskipun seluruh `14` migrasi memiliki `ENABLE ROW LEVEL SECURITY` dan kebijakan SQL, belum ada pengujian transaksi lintas `2` akun terautomasi/skrip yang memverifikasi isolasi baca-tulis serta *policy* `matkul_id`/`dokumen_id`/`prasyarat_tugas_id` milik akun lain pada `8` tabel baru.
- **Kondisi yang diharapkan:** Skrip verifikasi RLS mencakup seluruh `14` tabel (termasuk uji lintas pengguna untuk relasi FK silang akun serta penolakan mutasi `anon`/`authenticated` ke `admin_pahamin` dan `pengaturan_sistem`).
- **Dampak dan risiko:** Celah kebijakan RLS halus pada tabel `P1`/`P2` (misalnya `tugas_dokumen` atau `pengaturan_sistem`) berisiko tidak terdeteksi oleh skrip regresi SQL.
- **Rekomendasi:** Perluas `verifikasi_crud_dan_rls.sql` untuk menguji ke-`14` tabel secara menyeluruh dalam blok transaksi `BEGIN ... ROLLBACK`.
- **Prioritas:** `P2`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (diverifikasi langsung pada berkas SQL migrasi dan kueri verifikasi).

---

### `F-15` — Ketidakkonsistenan Dokumentasi Aktif, Diagram Sequence, Panduan Pengguna, `.cursorrules`, dan Baseline Git `HEAD`
- **Klasifikasi:** `Inconsistency`
- **Kategori:** Konsistensi Dokumentasi, Diagram, dan Manajemen Rilis (`GOV-CHK-001`)
- **Lokasi berkas dan bukti terverifikasi:**
  1. **Jejak Git vs Dokumen Rilis:** [`docs/governance/RELEASE_BASELINE.md`](../../docs/governance/RELEASE_BASELINE.md#L14) (`Approved`) dan [`CHANGELOG.md`](../../CHANGELOG.md#L5) masih menunjuk `main` di `36f7198`, padahal `HEAD` aktual adalah `f164186`. Lebih jauh, tag lokal `v2.0.0` (anotasi `b47b626`) mengarah ke commit `c8a3011`, sementara `RELEASE_BASELINE.md:33` mencatat tag `v2.0.0` di `origin` pada `37d39cf`.
  2. **Versi Runtime Kontainer dan CI:** [`docs/design/deployment-design.md`](../../docs/design/deployment-design.md#L55-L60) menulis `node:22-alpine` dan `Python 3.12`, padahal aktual [`web/Dockerfile`](../../web/Dockerfile#L1) memakai `node:20-alpine` dan [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml#L22) memakai `python-version: "3.10"`.
  3. **Sisa Angka `13` Tabel:** [`docs/testing/traceability-matrix.md`](../../docs/testing/traceability-matrix.md#L155) (`NFR-SEC-01`, dokumen `Approved`) masih menulis `seluruh 13 tabel`, `13/13 tabel rls=true dan 17 policy public`, serta `Uji 2-Akun 13 Tabel`, bertentangan dengan Bagian 1 dokumen yang sama (`L17`: `14 tabel`, `18 policy public`); [`docs/panduan/README.md`](../../docs/panduan/README.md#L20) juga masih menyebut `database-design (13 tabel)`.
  4. **Folder Terhapus di `component-design.md`:** [`docs/design/component-design.md`](../../docs/design/component-design.md#L34) (`CMP-WEB-06`) masih mencantumkan `components/{profile,settings,pengaturan,admin}/*`, padahal `web/components/pengaturan/` telah dihapus pada refaktor `7c08c88`.
  5. **Diagram Sequence Tidak Konsisten:** [`docs/diagrams/sequence/core-flows.md`](../../docs/diagrams/sequence/core-flows.md#L100-L115) berjudul `4. Hapus Akun Mandiri (hapus-akun-mandiri) dan Ekstraksi AI (FR-AI-01)`, namun diagram Mermaid di bawahnya hanya menggambar alur `hapus-akun-mandiri` (dengan partisipan `ProfileView / ActiveDocumentBar`) dan tidak menggambarkan `extract-tasks` sama sekali.
  6. **Panduan Pengguna (`USER_MANUAL.md`) Tertinggal:** [`docs/panduan/USER_MANUAL.md`](../../docs/panduan/USER_MANUAL.md#L99-L236) Bagian 4 masih mencerminkan versi lama `v1.0.0` pada sejumlah poin: melewatkan `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, dan fitur hapus akun mandiri; menyebut `3` statistik profil alih-alih `4` (`L196`); serta masih menyebut label antarmuka lama (`"Login"`, `"Forgot Password?"`, `"Semua / Aktif / Selesai"`, `"English (Preview)"`).
  7. **Contoh Usang pada `.cursorrules`:** [`docs/panduan/.cursorrules`](../panduan/.cursorrules#L221-L260) mencantumkan variabel `OLLAMA_HOST` (`L221`, aktual `OLLAMA_URL`), tabel `document_chunks` (`L238`, aktual `potongan_dokumen`), dan model fiktif `QuizResponse` (`L259-260`).
  8. **Status `Draft` vs `Approved`:** Dokumen induk `SKPL.md`, `DPPL.md`, `DUPL.md`, `test-plan.md`, dan `traceability-matrix.md` berstatus `Approved`, sementara seluruh `6` subdokumen `requirements/*.md` lain, `9` subdokumen `design/*.md` lain, `test-case.md`, dan `3` dokumen tata kelola (`CHANGE_MANAGEMENT_PROCEDURE.md`, `DOCUMENTATION_VERSIONING_POLICY.md`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md`) masih berstatus `Draft`.
- **Kondisi aktual:** Dokumen induk `v2.1.0` sudah jauh lebih rapi setelah audit sebelumnya, tetapi masih menyisakan perbedaan lintas subdokumen, diagram, panduan operasional, dan baseline commit.
- **Kondisi yang diharapkan:** Seluruh dokumen aktif, diagram Mermaid, `USER_MANUAL.md`, `.cursorrules`, dan baseline rilis mencerminkan fakta kode mutakhir tanpa sisa angka/jalur usang, serta status persetujuan subdokumen selaras dengan induknya.
- **Dampak dan risiko:** Memicu kebingungan kontributor/auditor baru (`OLLAMA_HOST` vs `OLLAMA_URL`, `13` vs `14` tabel, jalur folder usang) serta potensi kesalahan deployment versi runtime.
- **Rekomendasi:** Mutakhirkan ke-8 butir inkonsistensi dokumentasi di atas dan pertimbangkan penetapan tag patch baru (`v2.0.1`) sebagaimana disarankan `RELEASE_BASELINE.md` tanpa menimpa tag remote historis.
- **Prioritas:** `P2`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (seluruh nomor baris dan isi teks telah dibandingkan langsung dengan berkas kode dan Git).

---

### `F-16` — Sisa Kemunculan Ampersand Naratif (` & `) di Arsip/Audit serta Cakupan Terjemahan `FR-SET-04` Parsial
- **Klasifikasi:** `Non-compliance`
- **Kategori:** Bahasa, Terminologi, Editorial (`GOV-EDT-001`), dan Lokalisasi UI (`FR-SET-04`)
- **Lokasi berkas:** [`docs/audit/post-editorial-integrity-audit.md`](../../docs/audit/post-editorial-integrity-audit.md#L136), [`docs/design-reference/design-brief.md`](../../docs/design-reference/design-brief.md#L190), dokumen historis di `docs/perancangan/` (`53` baris), `docs/qa/` (`120` baris), `docs/spesifikasi/` (`16` baris), serta [`web/lib/i18n/translations.ts`](../../web/lib/i18n/translations.ts)
- **Bukti:**
  - Pemindaian Python di luar blok kode dan backtick atas seluruh `94` berkas `.md` di `docs/` menghasilkan `191` kemunculan ` & `, yang terdiri dari `1` kemunculan pada dokumen audit pasca-editorial (`post-editorial-integrity-audit.md:136`), `1` pada referensi desain historis (`design-brief.md:190` dalam nama menu lama `"Setelan & bantuan"`), dan `189` pada dokumen arsip/historis yang dikecualikan dari penyuntingan retroaktif. Dokumen aktif inti (`requirements/`, `design/`, `testing/`, `diagrams/`, `governance/`, `decisions/`, `panduan/`) mencatat `0` kemunculan ` & `.
  - Di kode frontend, kamus `translations.ts` hanya memetakan sebagian label inti (`8` berkas UI menurut `CHANGELOG.md`); sebagian besar teks halaman (`matrix`, `mata-kuliah`, `kalender`, `produktivitas`, `riwayat-aktivitas`, `bantuan`, `admin`) masih hard-coded berbahasa Indonesia meskipun `LanguagePreference` memilih `"en"`.
- **Kondisi aktual:** Kepatuhan `GOV-EDT-001` pada dokumentasi aktif sudah sangat tinggi (hanya tertinggal 1 baris pada `post-editorial-integrity-audit.md`), sedangkan fitur alih bahasa `FR-SET-04` (`English`) baru bersifat parsial di UI.
- **Kondisi yang diharapkan:** Seluruh dokumen aktif non-arsip bersih `0` dari ` & ` naratif, dan cakupan terjemahan `FR-SET-04` dikomunikasikan jelas atau dilengkapi hingga mencakup rute `P1`/`P2`.
- **Dampak dan risiko:** Dampak editorial sangat kecil; dampak UX pada `FR-SET-04` menyebabkan antarmuka tampil campur bahasa (`ID`/`EN`) saat pengguna memilih bahasa Inggris.
- **Rekomendasi:** Perbaiki baris `136` pada `post-editorial-integrity-audit.md` dan jadwalkan pelengkapan kamus `translations.ts` sebagai pekerjaan pasca-`v2.0.0`.
- **Prioritas:** `P2`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (dipindai langsung pada 100% berkas `.md` di `docs/`).

---

### `F-17` — Artefak Tak Terpakai (*Dead Code*), Prefiks Rute Hantu di `proxy.ts`, dan Peringatan ESLint/Node
- **Klasifikasi:** `Technical debt` / `Non-compliance`
- **Kategori:** Kebersihan Repositori, Konfigurasi Proxy, dan Standar Kode
- **Lokasi berkas:** [`web/proxy.ts`](../../web/proxy.ts#L11-L17), [`api/core/security.py`](../../api/core/security.py#L89-L92), [`web/components/auth/social-auth-buttons.tsx`](../../web/components/auth/social-auth-buttons.tsx#L21-L45), [`web/package.json`](../../web/package.json#L19-L30)
- **Bukti:**
  - `web/proxy.ts:11,17`: `PROTECTED_PREFIXES` mendaftarkan `"/tugas"` dan `"/profil"`, namun tidak ada rute halaman `/tugas` ataupun `/profil` di `web/app/`.
  - `api/core/security.py:89-92`: `require_summary_user` didefinisikan namun tidak pernah direferensikan di router (`api/routers/documents.py:63` memakai `get_current_user`).
  - `web/components/auth/social-auth-buttons.tsx:21,33,45`: menghasilkan `3` peringatan ESLint `@next/next/no-img-element` karena memakai tag `<img>` yang mengambil ikon dari CDN eksternal `https://cdn.jsdelivr.net`.
  - Menjalankan `node --test web\tests\ruang-paham.test.mjs` mengeluarkan peringatan `[MODULE_TYPELESS_PACKAGE_JSON]` pada `web/package.json`.
  - `clsx` dan `tailwind-merge` tercantum di `web/package.json` namun tak terpakai oleh `web/lib/utils.ts` (`F-13`).
- **Kondisi aktual:** Kode dan konfigurasi mengandung sisa referensi rute, dependency pembantu `security.py` tak terpakai, serta ketergantungan aset ikon eksternal untuk tombol OAuth.
- **Kondisi yang diharapkan:** Rute di `proxy.ts` sesuai dengan rute nyata atau diberi pengalihan eksplisit; *dead code* dan paket tak terpakai dibersihkan; ikon SVG OAuth di-*hosting* lokal untuk menghilangkan risiko ketersediaan CDN pihak ketiga dan peringatan ESLint.
- **Dampak dan risiko:** Risiko rendah langsung terhadap operasi harian, tetapi menambah noise build/CI dan ketergantungan ikon tombol login pada CDN eksternal (`cdn.jsdelivr.net`).
- **Rekomendasi:** Bersihkan `require_summary_user`, putuskan pengalihan/penghapusan `/tugas` dan `/profil` di `proxy.ts`, dan bundel ikon OAuth SVG secara lokal (sekaligus memperketat `img-src` CSP).
- **Prioritas:** `P3`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (diverifikasi melalui keluaran langsung `eslint`, `node --test`, dan inspeksi kode).

---

### `F-18` — Kesenjangan Lingkungan Uji Browser DOM Nyata pada Vitest (`environment: "node"`) dan Absennya E2E Otomatis
- **Klasifikasi:** `Technical debt`
- **Kategori:** Kualitas dan Cakupan Pengujian Otomatis
- **Lokasi berkas:** [`web/vitest.config.mts`](../../web/vitest.config.mts#L14), [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)
- **Bukti:** `web/vitest.config.mts:14` menetapkan `environment: "node"` dan tidak menggunakan `jsdom`/`happy-dom`, maupun Playwright/`axe-core` untuk merender interaksi DOM, *drag-and-drop*, fokus keyboard, atau audit kontras WCAG 2.2 AA (`NFR-UX-06`).
- **Kondisi aktual:** `149` pengujian Vitest berjalan sangat cepat (`6.61s`), namun seluruh pengujian komponen `.tsx` mengandalkan simulasi/render statis atau mock di Node tanpa verifikasi DOM interaktif sebenarnya.
- **Kondisi yang diharapkan:** Pengujian unit logika tetap cepat di Node, dilengkapi lapisan E2E minimal (*smoke test* Playwright dan `axe-core`) untuk rute inti (`/login`, `/ruang-paham`, `/matrix`, `/admin`, `/maintenance`, viewport `360px`).
- **Dampak dan risiko:** Regresi tata letak responsif (`h-dvh`), manajemen fokus dialog/drawer, dan kontras WCAG tidak terdeteksi oleh pipeline CI otomatis.
- **Rekomendasi:** Tambahkan integrasi uji Playwright ringan dan `axe-core` (minimal pada jalur kritis) sebagai tahap verifikasi UI otomatis sebelum rilis minor/mayor berikutnya.
- **Prioritas:** `P3`
- **Tingkat keyakinan dan keterbatasan verifikasi:** Tinggi (dikonfirmasi langsung dari `web/vitest.config.mts` dan daftar tes di `web/`).

---

### Temuan Berstatus `Unverified` (Batas Verifikasi Eksternal dan Lingkungan Audit Luring)

| ID | Klasifikasi | Kategori | Lokasi Terkait | Kondisi dan Alasan Belum Dapat Diverifikasi | Prioritas Tindak Lanjut |
|---|---|---|---|---|---|
| **`U-01`** | `Unverified` | Basis Data Live, RLS, dan Edge Functions (`NFR-SEC-01`, `FR-ADM-01..04`, `FR-PRIV-02`) | `backend/supabase/migrations/*`, `backend/supabase/functions/*`, `verifikasi_crud_dan_rls.sql` | Audit bersifat *read-only* dan luring tanpa koneksi ke proyek Supabase live; eksekusi *trigger*, RLS 14 tabel lintas 2 akun, `pg_cron` timeout, serta invocation Edge Functions tidak dapat diuji langsung. Catatan `Live Verified` di `DUPL.md` dan `traceability-matrix.md` (`2026-12-27`) berasal dari catatan laporan repositori sebelumnya, bukan eksekusi auditor pada sesi ini. | `P1` |
| **`U-02`** | `Unverified` | Performa dan Akurasi Model AI Live (`Ollama` dan `Gemini`, `NFR-PERF-01..04,07`, `NFR-REL-06`) | `api/clients/ollama_client.py`, `api/clients/gemini_client.py`, `api/services/*` | Seluruh `46` pengujian Python `unittest` menyuntikkan mock `AiClient` dan `SupabaseClient`; latensi cold-start, ketepatan RAG pada 5 korpus PDF riil pasca-`P2`, serta pemakaian `Gemini API` Cloud belum terverifikasi di runtime nyata. | `P1` |
| **`U-03`** | `Unverified` | Browser Nyata, OAuth Google, Responsif `360px`, dan WCAG 2.2 AA `axe-core` (`NFR-UX-01..06`, `NFR-PERF-05`) | `web/app/**`, `web/components/**`, `web/app/auth/callback/route.ts` | Tidak ada runner browser (`Playwright`) atau pemindai `axe-core` terpasang; rendering `360px`, alur `/login -> /admin` saat hosting, perilaku *scroll* `h-dvh`, *timeout* cold start, dan OAuth Google eksternal tidak diverifikasi di browser live. | `P2` |
| **`U-04`** | `Unverified` | Kerentanan Dependensi (`pip-audit`, `npm audit`) dan Header Produksi (`NFR-SEC-15,16`) | `api/requirements.txt`, `web/package-lock.json`, `web/next.config.ts` | Sandbox audit tertutup dari internet sehingga `npm audit` dan instalasi/eksekusi `pip-audit` tidak dapat dilakukan, begitu pula verifikasi HTTP header dari deployment Vercel/Render produksi. | `P1` |

---

## D. Cross-Reference and Traceability Analysis

### 1. Keterlacakan Arsitektur dan Pemisahan Tanggung Jawab
| Aturan Wajib Arsitektur | Jalur Implementasi Aktual | Status Kepatuhan | Catatan Lintas Lapisan |
|---|---|---|---|
| **CRUD Matriks Tugas dan Profil langsung Next.js -> Supabase (`@supabase/ssr` + RLS)** | `matrix-store.ts`, `academic-store.ts`, `calendar-store.ts`, `notification-store.ts`, `profile-actions.ts`, `profile/page.tsx`, `fetch-tasks.ts`, `fetch-academic.ts`, `fetch-calendar.ts`, `fetch-export-data.ts` | **Patuh** *(dengan cacat lokal `F-04`, `F-06`)* | Tidak ada rute CRUD tugas/profil yang melewati FastAPI. Catatan: `POST /api/tasks/confirm` (`F-07`) mencoba menghubungi FastAPI dan jatuh kembali ke `useMatrixStore.addTask()`. |
| **Pemrosesan berat (ekstraksi teks PDF dan LLM) via Backend AI (`FastAPI`)** | `web/app/api/ai/*` dan `/api/tasks/{parse,recommend}` -> `gateway.ts` / `task-gateway.ts` -> FastAPI `routers/{documents,chat,tasks}.py` -> `pymupdf` dan `AiClient` (`Ollama`/`Gemini`) | **Patuh** | Browser tidak memanggil FastAPI langsung (`api/main.py` tanpa `CORSMiddleware`). Validasi ganda Zod (Next) dan `StrictModel` (FastAPI) beserta Bearer JWT terpasang *(terkecuali fail-open env kosong pada `task-gateway.ts`, lihat `F-07`)*. |
| **Isolasi `SUPABASE_SERVICE_ROLE_KEY`** | Hanya dibaca melalui `Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")` pada `backend/supabase/functions/{admin-pengguna,hapus-akun-mandiri}/index.ts` | **Patuh** | Verifikasi statis `web/` dan `api/` bersih dari `SERVICE_ROLE_KEY`. |

### 2. Pemetaan Matriks Lintas Lapisan (`Requirement` -> `Desain` -> `Implementasi` -> `Database` -> `API` -> `Pengujian`)
| Domain (`SKPL`) | Cakupan FR | Berkas Implementasi dan Skema Utama | Bukti Uji Lokal Lulus (`Sesi Ini`) | Celah Keterlacakan dan Inkonsistensi Lintas Lapisan |
|---|---|---|---|---|
| **Autentikasi dan Admin (`AUTH`, `ADM`)** | `FR-AUTH-01..07`, `FR-ADM-01..04` | `proxy.ts`, `authApi.ts`, `auth/callback/route.ts`, `admin/{page,actions,user-actions}.ts`, `202612250001_admin.sql`, `202612270001`, `admin-pengguna/index.ts`, `routers/chat.py` (`/llm/limits`) | `validators.test.ts`, `password-strength-checklist.test.tsx`, `proxy.test.ts`, `actions.test.ts`, `admin.test.ts`, `test_llm_limits.py`, `ruang-paham.test.mjs` | Cookie `pahamin-admin` statis tidak ikut *refresh* dan `/login` terblokir saat maintenance (`F-05`); Edge Function `admin-pengguna` mengembalikan HTTP `200` saat gagal validasi (`F-11`); Google OAuth `Unverified` (`U-03`). |
| **Ruang Paham PDF, Ringkasan, dan RAG (`DOC`, `SUM`, `CHAT`)** | `FR-DOC-01..17`, `FR-SUM-01..05`, `FR-CHAT-01..09` | `ruang-paham/page.tsx`, `ruang-paham-store.ts`, `pdf_service.py`, `rag_service.py`, `rag_retrieval.py`, `202611180001`, `202612040001/0003`, `202612260001..0003` | `test_rag_pipeline.py`, `test_p0_guards.py`, `test_gemini_client.py`, `ruang-paham-store.test.ts`, `ruang-paham*.test.tsx`, `p0-ux-guards.test.tsx` | `replacePdfHelper` menimpa Storage sebelum validasi (`F-01`); `P0001` arsip salah terpetakan ke kuota 10 (`F-02`); 5 SSR lain kehilangan kolom kategori/arsip/versi (`F-06`); `<konteks>` RAG Chat belum di-*escape* (`F-10`); inferensi Ollama/Gemini nyata `Unverified` (`U-02`). |
| **Matriks Tugas, Perencanaan, dan AI Tugas (`TASK`, `AI`)** | `FR-TASK-01..20`, `FR-AI-01..02` | `matrix/page.tsx`, `matrix-store.ts`, `task-draft-store.ts`, `matrix.ts`, `extraction_service.py`, `recommend_service.py`, `routers/tasks.py`, `202611180001`, `202612240001`, `202612260002/0003` | `matrix-store.test.ts`, `composer-task-mode.test.ts`, `p1-matrix-and-views.test.tsx`, `p2-views.test.tsx`, `test_p1_extraction.py`, `test_p2_features.py`, `ruang-paham.test.mjs` | `spawnRes.error`, `syncTaskLinks`, dan `deleteTask` (`F-04`); `POST /tasks/confirm` belum ada di FastAPI (`F-07`); `recommend_service.py` silent exception, validasi tanggal, `BR-24`, dan pengabaian `suggested_order` di UI (`F-09`). |
| **Akademik, Kalender, Produktivitas, Privasi, Profil, Setelan (`ACAD`, `PROD`, `PRIV`, `PROF`, `SET`)** | `FR-ACAD-01..04`, `FR-PROD-01..02`, `FR-PRIV-01..03`, `FR-PROF-01..04`, `FR-SET-01..08` | `mata-kuliah/`, `kalender/`, `produktivitas/`, `riwayat-aktivitas/`, `profile/`, `settings/`, `bantuan/`, `hapus-akun-mandiri/index.ts`, `export-user-data.ts`, `202612260002/0003` | `academic-store.test.ts`, `p2-calendar-export-i18n.test.ts`, `notification-reminders-sync.test.ts`, `profile-stats-and-delete.test.tsx`, `chat-style-persist.test.ts`, `ruang-paham.test.mjs` | `umpan_balik.status` hilang dari `/bantuan` (`F-03`); `calendar-store.ts` `canUseSupabase()` inkonsisten (`F-13`); i18n `FR-SET-04` parsial (`F-16`); `verifikasi_crud_dan_rls.sql` belum menguji 8 tabel baru (`F-14`). |

---

## E. Technical Debt Register

| ID Debt | Area dan Lokasi | Penyebab Teknis | Dampak Pemeliharaan | Usulan Penyelesaian | Prioritas |
|---|---|---|---|---|---|
| **`TD-01`** | `web/lib/stores/ruang-paham-store.ts` (`sendMessage`, `replacePdfHelper`) dan `matrix-store.ts` (`updateTaskDetails`, `setTaskStatus`, `addTask`) | Pertumbuhan fitur P0, P1, dan P2 menumpuk dalam dua berkas store raksasa (`>1.250` baris/berkas, `CCN` `31`–`47`) | Risiko tinggi timbul bug state parsial/`rollback` tak lengkap (`F-01`, `F-02`, `F-04`) saat modifikasi fitur baru | Pecah mutasi per domain ke modul *action handler* terpisah dan tambahkan unit test khusus kegagalan cabang parsial | `P1` |
| **`TD-02`** | `web/components/ruang-paham/document-status-banner.tsx` (`54 CCN`) dan `components/layout/sidebar-nav.tsx` (`42 CCN`) | Kondisi UI untuk status PDF, arsip, versi, ringkasan, dan navigasi P1/P2 digabung dalam satu komponen presentasi | Sulit diuji tanpa *regresi* visual pada variasi kombinasi status | Ekstrak sub-komponen aksi per status PDF dan konfigurasi item navigasi berbasis array data | `P2` |
| **`TD-03`** | `web/app/{matrix,mata-kuliah,kalender,produktivitas,riwayat-aktivitas}/page.tsx` | Kueri SSR `dokumen` disalin-tempel di 6 berkas alih-alih satu modul query | Penambahan kolom (`kategori`, `matkul_id`, `diarsipkan`, `versi`) tertinggal di 5 halaman (`F-06`) | Konsolidasikan ke satu fungsi `fetchUserSidebarDocuments()` | `P1` |
| **`TD-04`** | `web/app/api/tasks/confirm/route.ts` dan `web/lib/tasks/task-gateway.ts` | Gateway tugas dibuat terpisah dengan pola `api/ai/gateway.ts` dan kontrak `/tasks/confirm` belum diselesaikan | Asimetri keamanan/log/header dan panggilan `404` konstan saat konfirmasi tugas (`F-07`) | Implementasikan `ADR-13` dan `ADR-14` (`gateway` seragam dan resolusi `/tasks/confirm`) | `P1` |
| **`TD-05`** | `api/core/security.py` (`_rate_buckets`) dan `web/lib/admin/rate-limit.ts` | Pembatas laju dibangun di memori proses untuk profil lokal sederhana | Tidak melindungi secara global pada deployment multi-*worker* atau serverless (`F-10`), serta `require_summary_user` tak terpakai (`F-17`) | Hapus dead helper dan pertimbangkan Redis/PostgreSQL rate-limit saat scaling produksi | `P2` |
| **`TD-06`** | `web/lib/utils.ts` vs `web/package.json` | Ekspor `cn` dari paket `"cn"` alih-alih memakai `clsx` dan `tailwind-merge` | Dependensi ganda tak terpakai dan perilaku merge kelas Tailwind v4 tidak terjamin (`F-13`) | Gunakan `twMerge(clsx(...))` dan hapus paket `"cn"` bila tak dibutuhkan | `P2` |
| **`TD-07`** | `api/requirements.txt`, `api/Dockerfile`, `web/Dockerfile`, `docker-compose.yml` | Konfigurasi awal ditujukan untuk kemudahan development lokal | Tidak ada lockfile transitif backend, kontainer menjalankan mode `dev`/`--reload`, dan `.env` vs `.env.local` berbeda (`F-08`) | Tambah multi-stage build produksi pada Dockerfile, pin dependensi Python, dan selaraskan `.env` | `P2` |
| **`TD-08`** | `backend/supabase/queries/verifikasi_crud_dan_rls.sql` | Skrip tidak ikut diperbarui seiring migrasi `202612250001` sampai `202612270001` | Verifikasi transaksi lintas 2 akun baru menyentuh `6` dari `14` tabel (`F-14`) | Tambahkan blok uji untuk ke-`8` tabel tersisa dan kebijakan Storage `pdf_update` | `P2` |
| **`TD-09`** | `docs/requirements/*.md`, `docs/design/*.md`, `docs/panduan/{USER_MANUAL.md,.cursorrules}` | Penambahan `P2`, refaktor `7c08c88`, dan penambahan tabel ke-`14` tidak merembet ke seluruh subdokumen | Inkonsistensi antar dokumen, status masih `Draft` pada subdokumen teruji, dan contoh `.cursorrules` usang (`F-15`) | Jalankan satu siklus pembaruan dokumentasi terpusat mengikuti `GOV-CHK-001` | `P2` |
| **`TD-10`** | `web/vitest.config.mts` (`environment: "node"`) dan absennya E2E browser | Fokus awal proyek adalah kecepatan unit test logika murni | Interaksi DOM, drag-and-drop, fokus dialog, dan aksesibilitas tidak teruji otomatis (`F-18`) | Tambah *smoke test* Playwright dan pemeriksaan `axe-core` | `P3` |

---

## F. Improvement Opportunities

Butir berikut bukan cacat atau pelanggaran aturan mendesak, melainkan peluang peningkatan nilai rekayasa dan keandalan operasional di masa depan:

1. **Penyatuan Jalur Observability End-to-End:** Menggunakan format amplop JSON seragam beserta `X-Request-ID` hingga ke log Next.js Server Actions (`admin`, `profile`, `bantuan`), Edge Functions, dan `task-gateway.ts` akan memangkas waktu penelusuran insiden lintas layanan secara signifikan.
2. **Jejak Audit Server-Side untuk Tindakan Sensitif (`ADR-15`):** Memindahkan sebagian pencatatan `riwayat_aktivitas` ke pemicu basis data dan mencatat jejak perubahan administratif (`audit_admin` untuk tambah/hapus pengguna, ubah status umpan balik, dan aktif/nonaktif maintenance) sebagaimana diusulkan pada [`ADR-15`](../decisions/architecture-decision-records/ADR-15-proposed-accountability-audit-trails.md) dan aturan `BR-22`–`BR-23`.
3. **Ekstraksi Kueri Supabase Server Bersama dengan Tipe Baris Ketat:** Menghasilkan tipe basis data PostgreSQL (`supabase gen types typescript`) dan memusatkan kueri server pada helper bersama di `web/lib/supabase/` agar inkonsistensi pemilihan kolom seperti `F-06` dan `F-03` langsung terdeteksi oleh TypeScript (`tsc`) saat kompilasi.
4. **Pelengkapan Kamus I18n (`FR-SET-04`) dan Pengikatan Aset Ikon Lokal:** Mengganti ikon penyedia OAuth berbasis URL eksternal (`cdn.jsdelivr.net`) dengan SVG lokal pada `web/components/auth/social-auth-buttons.tsx` untuk memperketat `img-src 'self'` di `Content-Security-Policy` sekaligus melenyapkan 3 peringatan ESLint, serta melengkapi kunci terjemahan bahasa Inggris bagi rute P1/P2.
5. **Pengujian Kontrak Skema Lintas-Bahasa (Zod vs Pydantic):** Menambahkan uji otomatis yang memverifikasi kesesuaian konstan batas (seperti panjang pertanyaan `1000`, ukuran file `5 MB`, daftar nilai enum `QuadrantKey`, `DocumentCategory`, `status`) antara skema Zod dan Pydantic secara langsung agar tidak pernah menyimpang di masa depan.

---

## G. Audit Coverage

### 1. Pengujian dan Pemeriksaan Otomatis yang Benar-Benar Dijalankan Selama Audit (`2026-12-27`)
| Pemeriksaan / Suite | Perintah yang Dijalankan | Hasil Terobservasi Nyata | Sifat dan Cakupan Pengujian |
|---|---|---|---|
| **Backend Unit Tests (`Python`)** | `$env:PYTHONPATH='api'; api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v` | **`46/46` OK (`0.143s`)**, exit code `0` across `7` berkas uji (`test_gemini_client.py`, `test_llm_limits.py`, `test_p0_guards.py`, `test_p1_extraction.py`, `test_p2_features.py`, `test_rag_pipeline.py`, `test_supabase_client.py`) | **Menggunakan mock** (`AiClient` dan `SupabaseClient` dipalsukan); tidak menguji jaringan/DB/LLM nyata. |
| **Kompilasi Bytecode Python** | `api\.venv\Scripts\python.exe -m compileall -q api` | **Lulus**, exit code `0` | Pemeriksaan sintaks statis seluruh modul `api/`. |
| **Frontend Contract Tests (`Node`)** | `node --test web\tests\ruang-paham.test.mjs` | **`14/14` pass, `0` fail, `0` skipped (`399.232ms`)**, exit code `0` | Uji skema Zod, CSRF, alur helper klien murni; terdapat peringatan `[MODULE_TYPELESS_PACKAGE_JSON]`. |
| **Frontend Unit Tests (`Vitest`)** | `npm --prefix web test` | **`37/37` test files, `149/149` tests passed (`6.61s`)**, exit code `0` | Berjalan di **`environment: "node"`** dengan mock store/API/Supabase. |
| **Total Uji Unit Lokal Dijalankan** | Akumulasi 3 suite di atas | **`209/209` lulus (`0` gagal, `0` dilewati)** | Seluruhnya uji lokal dan mock; **bukan** bukti integrasi live. |
| **TypeScript Typecheck** | `.\web\node_modules\.bin\tsc.cmd --noEmit --incremental false -p web\tsconfig.json` | **Lulus**, exit code `0` (`0` galat tipe) | Pemeriksaan statis tipe di `web/` tanpa `next build`. |
| **ESLint (`web/`)** | `npm --prefix web run lint` | **`0` errors, `3` warnings** (`@next/next/no-img-element` pada `social-auth-buttons.tsx:21,33,45`) | Pemeriksaan statis kode dan aturan React/Next. |
| **Metrik Kompleksitas (`Radon` dan `Lizard`)** | `radon cc api -i .venv,tests -s -a`; `radon mi api -i .venv,tests -s`; `lizard api web\app web\lib web\components -x "*node_modules*" -x "*.venv*" -x "*\tests\*" -w` | Radon CC: `147` blok, rata-rata `A (3.29)`, `5` blok grade C; Radon MI: `19/19` berkas `A`; Lizard: `33` blok memicu peringatan `>15 CCN` / `>100 NLOC` (`exit 1` karena `-w`) | Analisis kompleksitas statis lintas Python dan TypeScript. |
| **Inspeksi Statis `.cursorrules` dan `GOV-EDT-001`** | Skrip inspeksi Python read-only pada `web/`, `api/`, `backend/`, dan `94` berkas `.md` di `docs/` | `.tsx <= 200`: `167/167` lulus (`max 200`); TS `any`: `0`; tautan berkas relatif rusak di `docs/`: `0`; hits ` & ` naratif: `1` di audit aktif (`191` total incl. arsip); `style={{`: `2` | Audit statis penuh pada kode sumber dan dokumentasi. |

### 2. Pengujian yang Tersedia di Repositori tetapi Tidak Dijalankan / Tertunda
- **`backend/supabase/queries/verifikasi_crud_dan_rls.sql`:** Tersedia di disk (`6` tabel), **tidak dijalankan** karena ketiadaan instans PostgreSQL/Supabase live di lingkungan audit read-only.
- **Produksi Build (`npm --prefix web run build`):** Terkonfigurasi di `.github/workflows/ci.yml` dengan variabel env *placeholder*; tidak dijalankan pada sesi ini guna menghormati larangan penulisan direktori `.next/` selama audit *read-only*.

### 3. Ringkasan Cakupan Aspek Audit (`1`–`13`)
| Status Pemeriksaan | Aspek Ruang Lingkup | Keterangan Ringkas |
|---|---|---|
| **Berhasil Diperiksa Penuh** | Arsitektur dan keterkaitan komponen (`2`), kualitas kode dan standar `.cursorrules` (`3`), struktur repositori (`4`), konsistensi dokumen/diagram/kontrak/skema (`5`), konsistensi bahasa/editorial `GOV-EDT-001`/`GOV-CHK-001` (`6`), kesalahan/log/observability statis (`10`), Git workflow/rilis/migrasi (`12`), dan technical debt (`13`) | Seluruh berkas inti di `web/`, `api/`, `backend/`, `.github/`, root, dan `docs/` diperiksa langsung beserta riwayat tag/commit Git. |
| **Sebagian Diperiksa** | Kesesuaian requirement vs implementasi (`1`), keamanan aplikasi dan data (`7`), performa dan efisiensi (`8`), pengujian (`9`), dan konfigurasi/environment/deployment (`11`) | Lapisan kode, validasi statis, skema SQL, konfigurasi header, dan `209/209` unit test lokal diperiksa penuh; perilaku runtime di PostgreSQL/Storage Supabase, Ollama/Gemini, header CDN produksi, browser DOM nyata (`360px` dan WCAG `axe-core`), serta pemindaian CVE jaringan eksternal (`pip-audit`/`npm audit`) **belum dapat diverifikasi** (`U-01` s.d. `U-04`). |

---

## H. Recommended Improvement Roadmap

| Urutan dan Prioritas | Paket Kerja Perbaikan | Temuan Terkait | Dependensi dan Prasyarat | Manfaat dan Dampak Penurunan Risiko |
|---|---|---|---|---|
| **Tahap 1 — `P1` (Segera sebelum rilis produksi berikutnya)** | **1. Amankan Pembaruan Versi PDF dan Pemetaan Error `P0001`:**<br>- Gunakan path staging sementara sebelum menimpa objek Storage dan mereset `versi`/`ringkasan` di `replacePdfHelper` dan `prepare_processing`.<br>- Bedakan pesan `ARCHIVE_QUOTA_EXCEEDED`, `ARCHIVE_REQUIRES_READY`, dan `QUOTA_EXCEEDED`. | `F-01`, `F-02` | Tidak ada dependensi eksternal; siapkan unit test simulasi gagal validasi v2 dan `P0001` spesifik. | Menghilangkan risiko kehilangan berkas PDF valid (`READY`) yang dimiliki mahasiswa serta galat kuota menyesatkan. |
| **Tahap 2 — `P1` (Keandalan Data Klien, Admin Auth, dan `FR-SET-07`)** | **2. Perbaiki Integritas Mutasi Tugas, Sesi Admin/Maintenance, Status Feedback, dan Sidebar 5 Rute:**<br>- Tangani kegagalan `spawnRes` berulang, `syncTaskLinks`, dan tambahkan penguncian `diperbarui_pada` pada `deleteTask`.<br>- Selaraskan cookie/sesi `/admin` terhadap refresh SSR serta izinkan `/login` dan `/auth/callback` selama maintenance.<br>- Tampilkan `umpan_balik.status` di `/bantuan` (`FR-SET-07`) dan samakan kueri SSR dokumen di 5 rute sekunder. | `F-03`, `F-04`, `F-05`, `F-06` | Perubahan terlokalisasi di `web/` tanpa migrasi SQL baru. | Memastikan sinkronisasi state Matriks, mencegah admin terkunci saat pemeliharaan/refresh token, memenuhi `FR-SET-07`, dan menyamakan pengalaman sidebar. |
| **Tahap 3 — `P1` (Gerbang API dan Security CI)** | **3. Harmonisasi Gateway, Resolusi `/tasks/confirm`, dan Audit CVE CI:**<br>- Terapkan `ADR-13` (putuskan penghapusan proxy `/api/tasks/confirm` atau backendnya) dan `ADR-14` (`fail-closed` di non-dev, `X-Request-ID`, `Cache-Control: no-store` di `task-gateway.ts` dan `/api/ai/limits`).<br>- Tambahkan `pip-audit` dan `npm audit` ke `.github/workflows/ci.yml` serta pin versi transitif backend. | `F-07`, `F-08` | Keputusan tim pada `ADR-13` dan akses runner CI ke PyPI/npm registry. | Menutup celah deteksi CVE otomatis di pipeline CI dan menghilangkan `404` konstan serta fail-open konfigurasi gerbang. |
| **Tahap 4 — `P2` (Hardening AI, Edge Function, Kualitas Kode, dan Verifikasi Live)** | **4. Penguatan Backend/Security, Pengurangan Debt, dan Uji Integrasi Nyata:**<br>- Perbaiki `recommend_service.py` (logging, validasi tanggal kalender, `BR-24`, urutan di UI).<br>- Seragamkan JSON-escape `<konteks>` RAG Chat, evaluasi `x-forwarded-*`, HTTP status `admin-pengguna`, error mapping PostgREST `4xx`, dan `utils.ts` (`clsx` dan `tailwind-merge`).<br>- Perluas `verifikasi_crud_dan_rls.sql` ke `14` tabel dan eksekusi pengujian live (`U-01` s.d. `U-04`). | `F-09`, `F-10`, `F-11`, `F-12`, `F-13`, `F-14`, `U-01`–`U-04` | Memerlukan proyek Supabase staging, Ollama/Gemini aktif, serta koordinasi UI-API untuk status HTTP `admin-pengguna`. | Menghapus status `Unverified` utama, mencegah regresi pada store kompleks, dan memverifikasi keamanan dan performa lintas lapisan secara empiris. |
| **Tahap 5 — `P2`–`P3` (Dokumentasi, E2E Browser, dan Hygiene)** | **5. Sinkronisasi Dokumen Final, Penambahan E2E/A11y, dan Pembersihan Rilis:**<br>- Mutakhirkan `traceability-matrix.md` (`14` tabel), `docs/panduan/README.md`, `component-design.md`, `core-flows.md`, `deployment-design.md`, `USER_MANUAL.md`, `.cursorrules`, serta satu baris `post-editorial-integrity-audit.md`.<br>- Bersihkan dead code (`require_summary_user`, `proxy.ts`), lokalkan ikon OAuth SVG, lengkapi i18n `FR-SET-04`, tambah Playwright/`axe-core`, dan tetapkan tag patch `v2.0.1` bila perbaikan mendarat. | `F-15`, `F-16`, `F-17`, `F-18` | Setelah perubahan teknis Tahap 1–4 stabil agar dokumen langsung mencerminkan kondisi pasca-perbaikan. | Memastikan keterlacakan `100%` konsisten, memverifikasi responsif dan aksesibilitas WCAG 2.2 AA otomatis, serta melancarkan onboarding pengembang. |

---

## I. Final Assessment

Secara keseluruhan, **PahaMIn memiliki fondasi arsitektur, pemisahan kewenangan, keamanan basis data (RLS), dan keteraturan tipe kode yang kuat** untuk skala aplikasi asisten produktivitas dan pembelajaran berbasis AI. Disiplin kepatuhan terhadap batas file `.tsx <= 200 baris`, ketiadaan kebocoran `SUPABASE_SERVICE_ROLE_KEY`, abstraksi dual-provider `Ollama`/`Gemini`, serta `209/209` uji unit lokal menunjukkan kualitas rekayasa yang terstruktur jauh di atas rata-rata purwarupa mahasiswa.

Dari sudut pandang kesiapan rilis produksi tanpa pendampingan (*unattended production readiness*), proyek ini berada pada status **"Layak untuk Uji Terkendali / Pengembangan Lanjut, Belum Direkomendasikan untuk Rilis Produksi Penuh Sebelum Perbaikan `P1` dan Verifikasi Live"** karena tiga alasan faktual:
1. Masih terdapat cacat pemulihan dan integritas data pada alur kritikal (`F-01` penggantian versi PDF destruktif, `F-02` pemetaan galat arsip `P0001`, `F-04` mutasi tugas berulang tanpa rollback, serta `F-05` kedaluwarsa cookie admin dan blokade `/login` saat maintenance).
2. Terdapat pemutusan pemenuhan `FR-SET-07` pada tampilan status umpan balik (`F-03`) serta celah CI pemindaian kerentanan `NFR-SEC-15` (`F-08`).
3. Seluruh verifikasi otomatis yang dapat dibuktikan pada sesi ini masih terbatas pada pengujian lokal/mocked dan analisis statis; pembuktian runtime pada Supabase `14` tabel live, inferensi AI (`Ollama`/`Gemini`), serta pengujian browser/`axe-core` (`U-01` s.d. `U-04`) belum tervalidasi langsung di lingkungan live.

Setelah paket perbaikan **`P1`** (Tahap 1–3) dan verifikasi live (`U-01`, `U-02`, `U-04`) diselesaikan serta didokumentasikan ulang sesuai `GOV-CHK-001`, PahaMIn akan berada dalam posisi yang kokoh dan terpelihara untuk pemakaian operasional jangka panjang.
