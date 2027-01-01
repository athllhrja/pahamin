# Deskripsi Perancangan Perangkat Lunak (DPPL) PahaMIn

**ID Dokumen:** `DES-DPPL-001`  
**Judul:** Deskripsi Perancangan Perangkat Lunak PahaMIn (*Dokumen Induk DPPL — IEEE 1016*)  
**Versi Dokumen:** `2.6.1`\
**Referensi Rilis Aplikasi:** `PahaMIn v2.0.0`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus. Penetapan ini tidak mengklaim persetujuan dosen.)*\
**Peran Penanggung Jawab:** Arsitek Perangkat Lunak Senior\
**Terakhir Diperbarui:** `2027-01-01`\
**Baseline Referensi:** [Pemetaan Baseline Rilis](../governance/RELEASE_BASELINE.md) | [Kebijakan Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)  
**Dokumen Kebutuhan Induk:** [SKPL.md](../requirements/SKPL.md) (`v2.6.1`)\
**Dokumen Perancangan Turunan:**
- [architecture.md](architecture.md) — Arsitektur sistem, aliran data, batas kepercayaan (*trust boundaries*), ketergantungan, dan toleransi kegagalan
- [component-design.md](component-design.md) — Dekomposisi modul Next.js, Zustand, gerbang layanan (*gateway*), FastAPI Service/Client, dan Edge Functions
- [database-design.md](database-design.md) — Skema aktual **14 tabel** `public` (`14` aktivasi RLS, `18` *policy* `public`, `4` Storage, `13` *trigger* aktif, `21` fungsi SQL unik/`9` RPC; laporan cek katalog historis `2026-12-27`; uji isolasi 2 akun 14 tabel `NOT RUN`)
- [api-contract.md](api-contract.md) — Kontrak nyata **8 *endpoint* FastAPI**, **8 rute penangan Next.js**, **9 RPC API**, **2 Edge Functions** *(rute `/api/tasks/confirm` dihapus per `ADR-13` `Accepted` Opsi A)*
- [process-design.md](process-design.md) — Alur proses inti, *pipeline* RAG, pemecahan teks (*chunking*), vektor semantik (*embedding*), dan sinkronisasi *state*
- [security-design.md](security-design.md) — Autentikasi, RLS, CSRF, sanitasi XSS/*prompt injection*, kerahasiaan, dan batasan kontrol aktual
- [ui-design.md](ui-design.md) — Tata letak responsif, token Figma/Tailwind v4, *state* antarmuka pengguna, aksesibilitas, dan cakupan i18n
- [error-handling.md](error-handling.md) — Strategi penanganan **12 skenario galat** lengkap beserta kode HTTP, pemulihan UI, log, dan pengulangan (*retry*)
- [deployment-design.md](deployment-design.md) — Topologi Lokal (`Ollama`) vs *Cloud* (`Gemini`/Vercel/Render), variabel lingkungan aman, migrasi, pencadangan, dan pemulihan ke versi sebelumnya (*rollback*)
- [traceability-matrix.md](../testing/traceability-matrix.md) dan [DUPL.md](../testing/DUPL.md) — Keterlacakan (*traceability*) dan bukti pengujian
- [Indeks ADR](../decisions/architecture-decision-records/README.md) — Catatan keputusan arsitektur (`ADR-01` s.d. `ADR-13` `Accepted`; `ADR-14` s.d. `ADR-15` `Proposed`)

---

## Riwayat Revisi

| Versi | Tanggal | Peran / Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `1.0` – `1.3` | 6–7 Okt 2026 | Tim INTERCORP | Rancangan awal pemisahan CRUD vs AI, `DD-01..05`, ERD, dan RLS dasar. |
| `1.4` | 20–26 Des 2026 | Tim INTERCORP | Baseline historis `v1.0.0`–`v1.2.0` (`DD-01..08`, `7` tabel, dual-provider `AiClient`, panel `/admin`). Diarsipkan di [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md). |
| `2.0` | 26 Des 2026 | Tim INTERCORP | Blueprint delta `v2.0` (`P0+P1+P2`, `DD-09..12`, `13` tabel, `/tasks/*`, `extract-tasks`, `hapus-akun-mandiri`). |
| **`2.1.0`** | **27 Des 2026** | **Arsitek Perangkat Lunak Senior / Auditor dan Pemilik Proyek** | **Konsolidasi Mandiri, Rekonsiliasi Kode, dan Catatan Rilis `v2.0.0` (Historis):** (1) menggabungkan desain inti `v1.4` dan `v2.0` ke 10 dokumen terstruktur di `docs/design/`; (2) menyinkronkan DDL verbatim dari `11` migrasi SQL aktual (catatan historis menyebut aktif `14` tabel `rls=true`, `18` *policy* `public`, `12` *trigger*, `12` RPC, dan `pg_cron` — hitungan *trigger* dan fungsi/RPC dikoreksi pada `v2.4.0`); (3) mengoreksi dokumen API terhadap kode aktual (`POST /tasks/confirm` *Planned / Client-Fallback-Only*, `recommend_service.py`, estimator `int(words * 1.3)`, ketiadaan `useProductivityStore` dan `CORSMiddleware` di FastAPI); (4) mendokumentasikan `dashboardAdmin` (`pengaturan_sistem`, `/maintenance`, `AdminMonitoring`), `error-handling.md` 12 kondisi, `deployment-design.md`, `docs/diagrams/`, serta `ADR-01..15`; dan (5) catatan historis mengklaim `Approved` untuk `v2.0.0` (dikembalikan ke status `Draft` sejak konsolidasi audit `v2.2.0`–`v2.4.0`). |
| **`2.2.0`** | **28 Des 2026** | **Arsitek Perangkat Lunak / Dokumentasi** | Konsolidasi arsitektur, komponen, data, API, keamanan, proses, deployment dan diagram pada satu DPPL mandiri. Status aktual dan Planned dipertahankan. Dasar: audit dokumentasi branch main `f1641865fc9946b404d636727b74964e85f21675`. |
| **`2.3.0`** | **28 Des 2026** | **Arsitek Perangkat Lunak / Documentation Auditor** | Memperjelas batas konfigurasi RLS dan bukti isolasi dua akun; merekonsiliasi baseline aplikasi, baseline desain, dan baseline audit; memperjelas status fallback FR-TASK-13 dan cakupan 13 entitas domain ditambah singleton `pengaturan_sistem`. Dasar: DOC-CONSISTENCY-AUDIT-001 dan pemeriksaan migrasi/kode pada HEAD `f1641865fc9946b404d636727b74964e85f21675`. |
| **`2.4.0`** | **29 Des 2026** | **Senior Software Architect dan Configuration Reviewer** | **Controlled Revision Tahap 3 (`DOC-R04`, `DOC-C01`, `DOC-C03`, `DOC-R10`):** (1) menghapus pemicu usang `Logo 5x`, menambahkan rute `/maintenance` serta alur `/login -> /admin` dan `/auth/callback -> /admin` beserta bypass pemeliharaan `web/proxy.ts` di `§3.7`, `§5.3`, dan `§5.8.1`; (2) memutakhirkan DFD Level 0/1 ke `14` tabel termasuk *singleton* `pengaturan_sistem` (`D10`) dan menambahkan kelas/operasi *maintenance* dan *monitoring* pada `§5.2`–`§5.7` (`13` entitas domain ditambah `1` *singleton* `SystemSettings`); (3) mengklasifikasikan objek SQL hasil replay 11 migrasi secara eksak: `13` *trigger* aktif (`12 public + 1 auth.users`) dan `21` fungsi SQL unik dari `22` deklarasi (`9` fungsi *trigger*, `3` *helper* RLS/internal, `9` RPC) pada `§3.3` dan `§3.4.4.2`; (4) memisahkan klaim cek katalog historis `2026-12-27` dari uji 2-akun `14` tabel (`NOT RUN`), memperjelas status fallback `FR-TASK-13`/`POST /tasks/confirm` (`404` / fallback klien *live* `UNVERIFIED`), dan merinci status `ADR-01..12` (`Accepted`) vs `ADR-13..15` (`Proposed`) di `§3.6` serta `§4` sambil menjaga status dokumen `Draft`. Dasar: `DOC-INDEPENDENT-REAUDIT-001` dan `DOCUMENTATION-AUDIT-REGISTER.md` pada `HEAD` `f1641865fc9946b404d636727b74964e85f21675`. |
| **`2.4.1`** | **29 Des 2026** | **Senior Software Architect dan Technical Documentation Engineer** | **Controlled Correction Tahap 3.1 (`VER-DPPL-001` s.d. `VER-DPPL-006`):** (1) membedakan `6` fungsi *trigger* ber-`REVOKE ALL` eksplisit vs `3` tanpa `REVOKE ALL` serta peluang paparan RPC `sesi_aktif()`/`tugas_milik_pengguna()` pada `§3.3`; (2) memisahkan sub-alur guard maintenance `web/proxy.ts`, login admin (`establishAdminSessionFromLogin()` mengembalikan `boolean` dan redirect `LoginForm`), dan render `RuangPahamPage` (`SELECT dokumen`) vs `/admin` pada `§5.8.1`; (3) memperbaiki notasi DFD Level 1 `§5.3` agar aliran `D10 -> M` melalui `P1` (`web/proxy.ts`) dan `D5 -> D1` melalui `P4`; (4) menyelaraskan metadata subbagian aktif `§3` dan `§5` ke `2.4.1` / `2026-12-29` tanpa mengubah tanggal historis; (5) merinci risiko *partial save* dan selisih skema *fallback* sekuensial `FR-TASK-13` (`ADR-13` tetap `Proposed`); dan (6) memisahkan Python `3.10` (`.github/workflows/ci.yml`) dari `python:3.12-slim` (`api/Dockerfile`) pada `§3.9.3`. Dasar: `DOC-DPPL-INDEPENDENT-VERIFICATION-001.md`. |
| **`2.4.2`** | **29 Des 2026** | **Senior Software Architect dan Technical Documentation Engineer** | **Controlled Correction Tahap 3.2 (`VER-DPPL-005` dan `VER-DPPL-RV-001` s.d. `VER-DPPL-RV-003`):** (1) meluruskan perilaku aktual `confirmDraft()` pada `§3.4` 2.9, `§3.5` 2, `§3.14` 4b, dan `§4` (`ADR-13` tetap `Proposed`): perulangan *fallback* `useMatrixStore.addTask()` sekuensial tidak berhenti saat satu item gagal, `syncTaskLinks()` hanya dipanggil bila `failedItems.length === 0` (diabaikan pada *partial save* dan nilai kembali `false` tidak diperiksa), cabang `catch`/`cancelConfirming()` menjaga seluruh `draftTasks`, dan `idempotencyKey` tidak dipakai pada jalur *fallback* (hanya guard `status === "confirming"` saat aktif, sehingga retry sesi sama/muat ulang berisiko UUID/baris ganda); (2) memperjelas cabang `?next=`, `NODE_ENV === "development"` mode demo, dan pemanggilan RPC `/admin` sesuai sesi dan tab `filter.menu` pada `§5.8.1`; (3) menyeimbangkan serta membalik arah panah DFD Level 1 `§5.3` (`D4 -> P4`, `D2 & D3 -> P7`, keluaran `P3/P5/P7 -> M` dan `P6 -> ADM`, `D1/D2/D5/D8 -> P8`, serta label berorientasi data); dan (4) mengoreksi catatan rujukan `9` berkas modular `docs/design/*.md` dari `v2.2.0` menjadi `v2.1.0` sambil menegaskan `DPPL.md` (`v2.4.2`) sebagai dokumen induk. Dasar: `DOC-DPPL-INDEPENDENT-REVERIFICATION-001.md`. |
| **`2.5.0`** | **31 Des 2026** | **Senior Software Architect & Independent Documentation Auditor** | **Fast-Track Audit & Penyelarasan (`HEAD 6699c04`, selaras `SKPL.md v2.5.0` dan `DUPL.md v2.6.5`):** (1) menyelaraskan baseline pengujian otomatis pada `§4` dan `§5.9` dengan checkpoint `F05` (`224/224 PASS` pada `45` berkas: `46` Python + `14` Node + `164` Vitest per `2026-12-30`; `F01` tetap `OPEN / NOT RUN`); (2) memisahkan secara eksplisit konfigurasi model AI pada `§3.1`, `§3.9`, `§3.12`, dan `§5.8.3` antara default repository (`gemini-2.5-flash`), konfirmasi deployment hosting Vercel (`Gemini 3.5 Flash Lite` di luar repository), embedding default (`gemini-embedding-001`), dan Ollama untuk pengembangan lokal (`qwen2.5:3b` + `nomic-embed-text`); (3) menghapus sisa rujukan usang pasca-`ADR-13` `Accepted` Opsi A (`*confirm*` pada `task-gateway.ts` di `§3.4` dan `confirmTasks()` pada DFD `§5.1.3`), serta menyelaraskan `useTaskDraftStore` di `§3.7`; (4) memutakhirkan hitungan audit berkas `.tsx` (`0` pelanggaran dari `171` berkas `.tsx` per `2026-12-31`) serta versi rujukan `SKPL.md v2.5.0` dan metadata subbagian `DPPL.md v2.5.0` sambil mempertahankan catatan berkas modular `docs/design/*.md` (`metadata 2.4.2`, baseline isi `v2.1.0`). |
| **`2.5.1`** | **31 Des 2026** | **Senior Software Architect & Security Documentation Engineer** | **Remediasi Dokumentasi `AUD-01` (Atribut Cookie Sesi `NFR-SEC-05`):** mencabut klaim `httpOnly` untuk cookie sesi Supabase pengguna biasa (`@supabase/ssr`) pada `TB-1` (`§3.1`) dan `§3.6` (`Autentikasi dan Sesi`), memisahkan secara tegas tiga jenis cookie (sesi pengguna biasa `@supabase/ssr` default `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari, `Secure` tidak eksplisit; cookie admin `pahamin-admin` `httpOnly: true`, `SameSite=strict`, `Path=/`, `Secure` prod, `Max-Age=session.expires_in`; dan cookie demo lokal `pahamin-admin-demo`), menambahkan celah keamanan **`G-SEC-08`** (`NFR-SEC-05` / `AUD-01`), serta menyelaraskan `security-design.md` dan `architecture.md` (`v2.5.1`) tanpa mengubah kode maupun mengklaim verifikasi *header* *runtime* hosting. |
| **`2.5.2`** | **31 Des 2026** | **Dokumenter Teknis** | Menyederhanakan penjelasan pembuka dan ringkasan desain agar lebih mudah dibaca. Tidak mengubah arsitektur, kontrak, skema, ID, atau status verifikasi. |
| **`2.6.0`** | **1 Jan 2027** | **Dokumenter Teknis** | Penyederhanaan struktur, pelengkapan antarmuka, dan penetapan status `Final Januari 2027`: menambahkan daftar isi dan penomoran bab berurutan (`1.`–`13.`), menambahkan uraian terstruktur 7 modul utama (`§3.1`–`§3.7`), menambahkan 8 tangkapan layar aplikasi aktual (`§8.5`) beserta keterangan rancangan awal Figma dan keterlacakan `FR-UI-01`/`FR-UI-02` (`§8.6`), menyederhanakan rujukan rilis menjadi `PahaMIn v2.0.0`, serta mempertahankan seluruh `19` diagram Mermaid, skema `14` tabel, kontrak API, keamanan, dan deployment tanpa mengubah ID atau status verifikasi. |
| `2.6.1` | `2027-01-01` | Pemeriksaan dokumentasi pascacommit | Memperbarui rujukan SKPL ke `v2.6.1` agar sesuai dengan koreksi pascacommit. Tidak mengubah rancangan teknis, diagram, kontrak, atau status. | Pemeriksaan pascacommit `8dbe9c5` |

---

## Daftar Isi

1. [Pendahuluan, Peta Artefak, dan Prinsip Arsitektur](#1-pendahuluan-peta-artefak-dan-prinsip-arsitektur)
2. [Perancangan Arsitektur Sistem](#2-perancangan-arsitektur-sistem)
3. [Perancangan Modul dan Komponen Sistem](#3-perancangan-modul-dan-komponen-sistem)
4. [Perancangan Basis Data (`14` Tabel Public dan Storage)](#4-perancangan-basis-data-14-tabel-public-dan-storage)
5. [Kontrak Antarmuka API, Edge Functions, dan RPC](#5-kontrak-antarmuka-api-edge-functions-dan-rpc)
6. [Perancangan Alur Proses dan Pipeline AI](#6-perancangan-alur-proses-dan-pipeline-ai)
7. [Perancangan Keamanan dan Privasi](#7-perancangan-keamanan-dan-privasi)
8. [Perancangan Antarmuka Pengguna](#8-perancangan-antarmuka-pengguna)
9. [Perancangan Penanganan Galat](#9-perancangan-penanganan-galat)
10. [Perancangan Penerapan Sistem dan Operasi](#10-perancangan-penerapan-sistem-dan-operasi)
11. [Diagram Sistem Lengkap (`19` Diagram Mermaid)](#11-diagram-sistem-lengkap-19-diagram-mermaid)
12. [Status Desain, Keputusan Arsitektur (ADR), dan Keterlacakan](#12-status-desain-keputusan-arsitektur-adr-dan-keterlacakan)
13. [Pemodelan Kelas, Prosedur (DFD/PSPEC), dan Navigasi](#13-pemodelan-kelas-prosedur-dfdpspec-dan-navigasi)

---

## 1. Pendahuluan, Peta Artefak, dan Prinsip Arsitektur

Dokumen Deskripsi Perancangan Perangkat Lunak (DPPL) ini menjelaskan rancangan teknis PahaMIn berdasarkan kebutuhan pada [SKPL.md](../requirements/SKPL.md) (`v2.6.1`). Isinya mencakup arsitektur sistem, perancangan modul, basis data, kontrak API, alur proses, keamanan, antarmuka, penanganan galat, penerapan sistem (*deployment*), serta pemodelan kelas dan prosedur.

### 1.1 Peta Artefak Perancangan (`DES-DPPL-001`)

*Dokumen induk [`DPPL.md`](DPPL.md) berada pada versi metadata **`2.6.0`** (`Status: Final Januari 2027`). Header metadata 2 berkas modular (`architecture.md`, `security-design.md`) berada pada **`2.5.1`**, sedangkan 7 berkas modular lainnya di `docs/design/*.md` masih berada pada **`2.4.2`**; `v2.1.0` yang tetap disebut di bawah adalah **baseline isi teknis** modular, bukan versi metadata berkas.*

| Dokumen Perancangan | Tanggung Jawab Utama | Perubahan / Koreksi Audit Utama (`v2.1.0`–`v2.5.0`) |
|---|---|---|
| [architecture.md](architecture.md) | Konteks sistem, komponen lapis demi lapis, batas kepercayaan (*trust boundaries*), dan batas kegagalan (*failure boundaries*) | Penyelarasan dengan arsitektur wajib (`Next.js ↔ Supabase` dan `Next.js → FastAPI → AiClient`) serta status implementasi `P2`. |
| [component-design.md](component-design.md) | 12 modul komponen `web/`, `api/`, dan `backend/` (input, keluaran, dependensi, kepemilikan) | Menghapus referensi fiktif (`summary_service.py`, `task_ai_service.py`, `useProductivityStore`) ke nama berkas nyata. |
| [database-design.md](database-design.md) | DDL aktual `14` tabel `public`, `11` migrasi, indeks, `13` *trigger* aktif, `21` fungsi unik (`9` RPC), Storage, `pg_cron` | Verbatim terhadap `202611180001` s.d. `202612270001` (`14/14` RLS pada migrasi; laporan katalog historis `2026-12-27`; uji isolasi 2 akun `NOT RUN`). |
| [api-contract.md](api-contract.md) | Spesifikasi lengkap `8` *endpoint* FastAPI, `8` penangan rute Next.js, `2` Edge Functions, dan `9` RPC | Menghapus rute *proxy* mati `/api/tasks/confirm` sesuai `ADR-13` (`Accepted`, Opsi A; jalur resmi `Next.js → Supabase`) dan mendokumentasikan selisih `task-gateway.ts`. |
| [process-design.md](process-design.md) | Alur Auth, Matriks, Kalender, Unggah/Ekstrak PDF, *Embedding*, RAG, Rekomendasi, dan Admin | Menegaskan estimator token `int(words * 1.3)` (`pdf_service.py`) serta batas ekstrak `16` *chunk*/`20` item. |
| [security-design.md](security-design.md) | Kontrol keamanan aktif vs rekomendasi (RLS, CSRF, CORS, pembatas laju, rahasia, penjaga AI) | Meluruskan isu `pip-audit` CI, `_rate_buckets` dalam memori, `CORS`, dan mode demo saat env kosong. |
| [ui-design.md](ui-design.md) | Kerangka Figma, token Tailwind v4, responsivitas, i18n, komponen, dan store *state* Zustand | Mencatat i18n `FR-SET-04` aktif pada `8` komponen inti (`P2`) serta batas `0` `.tsx > 200` baris. |
| [error-handling.md](error-handling.md) | Penanganan terstruktur 12 kondisi galat (kode HTTP, pemulihan UI, log, pengulangan) | Menyertakan celah blok `except Exception` diam di `recommend_service.py`. |
| [deployment-design.md](deployment-design.md) | Profil Lokal (`Ollama`) vs *Cloud* (`Gemini`), `.env`, migrasi, pencadangan, dan insiden | Menyelaraskan daftar env aktual (`api/core/config.py` dan `web/.env.example`) serta urutan 11 migrasi. |

---

### 1.2 Prinsip dan Batasan Arsitektural Mengikat

Seluruh rancangan PahaMIn mengikuti **5 aturan arsitektur utama**:
1. **CRUD Matriks, Akademik, Kalender, Notifikasi, Profil, Preferensi, Umpan Balik, dan Metadata Dokumen** berjalan langsung melalui `Next.js Frontend ↔ Supabase` (`@supabase/ssr` dan *Row Level Security* / RLS, yaitu pembatasan akses data per pengguna di tingkat baris basis data).
2. **Ekstraksi PDF, Pemecahan Teks (*Chunking*), Pembuatan Vektor (*Embedding*), Pencarian RAG (*Retrieval-Augmented Generation*, yaitu menjawab pertanyaan berdasarkan potongan dokumen), Ringkasan, Ekstraksi Tugas/Jadwal PDF, *Parsing* Tugas Natural, dan Rekomendasi Prioritas AI** wajib melewati `Next.js Server Gateway → FastAPI Backend → AiClient`.
3. **Pemisahan Penyedia AI melalui `AiClient`:** `OllamaClient` dipakai sebagai bawaan untuk pengembangan lokal, sedangkan `GeminiClient` dipakai sebagai alternatif *cloud* 24/7.
4. **Tanpa Kunci Istimewa di Lapisan Aplikasi:** `SUPABASE_SERVICE_ROLE_KEY` tidak disimpan di `web/` maupun `api/`. Operasi admin dan hapus akun mandiri diisolasi ke `Supabase Edge Functions`.
5. **Konfigurasi Tunggal (`api/core/config.py` dan `web/lib/schemas/`):** Batas ukuran berkas, jumlah halaman, token, karakter, dan pembatas laju dijaga sama antara *frontend* dan *backend*.

---

## 2. Perancangan Arsitektur Sistem

**ID Dokumen Bagian:** `DES-ARC-001`  
**Versi Bagian (Konsolidasi Induk):** `2.6.0` *(metadata dokumen induk `2.6.0`; [architecture.md](architecture.md) modular `2.5.1`)*\
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Diagram Terkait:** [system-architecture.md](../diagrams/architecture/system-architecture.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

---

### 2.1 Gambaran Konteks Sistem (*System Context*)

PahaMIn terdiri atas dua aplikasi utama: frontend Next.js di `web/` dan backend AI FastAPI di `api/`. Keduanya menggunakan Supabase untuk autentikasi dan penyimpanan data. Backend dapat mengirim permintaan AI ke Ollama lokal atau Google Gemini melalui layanan cloud. Diagram berikut menunjukkan hubungan antarkomponen dan batas aksesnya.

```mermaid
flowchart TB
    subgraph ClientTier["Trust Zone 1 — Browser Klien"]
        UI["Next.js React 19 UI + Zustand Stores + Zod"]
    end

    subgraph EdgeWebTier["Trust Zone 2 — Next.js Server & SSR (Node.js)"]
        PROXY["web/proxy.ts (getClaims Auth Guard)"]
        SSR["App Router Server Components & Admin Actions"]
        GW_AI["/api/ai/* (web/lib/ai/gateway.ts)"]
        GW_TASK["/api/tasks/* (web/lib/tasks/task-gateway.ts)"]
    end

    subgraph BackendAiTier["Trust Zone 3 — FastAPI AI Backend (Python 3)"]
        FAST["FastAPI Routers (/documents, /chat, /tasks, /llm/limits, /health)"]
        SVC["Services (PDF, RAG, Extraction, Parser, Recommend)"]
        CLIENT["AiClient Protocol & SupabaseClient REST/RPC"]
    end

    subgraph SupabaseTier["Trust Zone 4 — Supabase Platform"]
        AUTH["Supabase Auth (Email/Sandi + OAuth PKCE)"]
        DB["PostgreSQL + pgvector + RLS (14 Tabel) + pg_cron"]
        STG["Private Bucket (dokumen-pdf)"]
        EF["Edge Functions (admin-pengguna, hapus-akun-mandiri)"]
    end

    subgraph AiProviderTier["Trust Zone 5 — AI Providers"]
        OLLAMA["Ollama Loopback — Pengembangan Lokal (qwen2.5:3b + nomic-embed-text)"]
        GEMINI["Google Gemini HTTPS (Default Repo: gemini-2.5-flash; Hosting Vercel*: Gemini 3.5 Flash Lite + gemini-embedding-001)"]
    end

    UI <-->|"HTTPS Cookie SSR / WebSocket Realtime"| PROXY
    UI <-->|"CRUD Langsung + JWT RLS"| DB
    UI <-->|"Upload/Delete PDF Privat"| STG
    UI -->|"JSON + CSRF Header"| GW_AI
    UI -->|"JSON + CSRF Header"| GW_TASK
    SSR -->|"JWT + PAHAMIN_ADMIN_EMAIL + RPC"| DB
    SSR -->|"JWT + Privileged Actions"| EF
    GW_AI -->|"Bearer JWT + X-Request-ID (65s)"| FAST
    GW_TASK -->|"Bearer JWT (20s/45s)"| FAST
    FAST --> SVC --> CLIENT
    CLIENT <-->|"JWT User + PostgREST/RPC + Storage GET/DEL"| DB
    CLIENT -->|"Download PDF Terautentikasi"| STG
    CLIENT <-->|"AI_PROVIDER=ollama"| OLLAMA
    CLIENT <-->|"AI_PROVIDER=gemini (HTTPS TLS)"| GEMINI
    EF <-->|"SUPABASE_SERVICE_ROLE_KEY Terisolasi"| AUTH
    EF <-->|"Bersihkan Storage"| STG
```

> **Catatan Konfigurasi Model AI (`SKPL.md v2.5.0`):** Untuk pengembangan lokal (`AI_PROVIDER=ollama`), sistem menggunakan Ollama (`qwen2.5:3b` dan `nomic-embed-text` `768d`). Untuk profil *cloud* (`AI_PROVIDER=gemini`), *default* repository pada `api/core/config.py` menetapkan model generatif `gemini-2.5-flash` dan *embedding* `gemini-embedding-001` (`768d` + normalisasi L2), sedangkan berdasarkan konfirmasi pengguna, *deployment* hosting Vercel menggunakan **Gemini 3.5 Flash Lite** (dikonfigurasi melalui variabel lingkungan *deployment* di luar repository Git).

---

### 2.2 Batas Kepercayaan (*Trust Boundaries*) dan Kontrol Keamanan

| Batas (*Boundary*) | Antarpihak | Mekanisme Pengamanan Aktual di Kode |
|---|---|---|
| **TB-1: Browser ↔ Gerbang Layanan Next.js (`/api/ai/*`, `/api/tasks/*`)** | Browser → Server Next.js | Sistem memeriksa `Origin === Host` dan `Content-Type: application/json` (`validateCsrfRequestHeaders` di `web/lib/ai/csrf.ts`), *cookie* sesi SSR pengguna biasa (`@supabase/ssr`), serta `supabase.auth.getUser()`. **Catatan keterbatasan cookie sesi:** cookie sesi pengguna biasa belum memakai `httpOnly: true` (default `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari, `Secure` belum diatur eksplisit, dan *header* *runtime* hosting belum diverifikasi). *(Catatan audit: `/api/ai/limits` dan `task-gateway.ts` melewati `getUser()` jika env Supabase kosong)*. |
| **TB-2: Browser/Gateway ↔ Data dan Storage Supabase** | Browser / Server → PostgreSQL dan Storage | Akses dibatasi oleh JWT pengguna, `public.sesi_aktif()`, dan RLS pada seluruh **14 tabel** (termasuk `pengaturan_sistem` baca-saja) serta bucket `dokumen-pdf`. `SUPABASE_SERVICE_ROLE_KEY` tidak disimpan di `web/` atau `api/`. |
| **TB-3: Server Next.js ↔ FastAPI (`api/`)** | Penangan Rute Next.js → FastAPI | Browser **tidak pernah** memanggil FastAPI langsung (`DD-01`). Next.js mengirim `Authorization: Bearer <user JWT>` (dan `X-Request-ID` pada `gateway.ts`) ke `FASTAPI_URL`. FastAPI memverifikasi ulang JWT ke `/auth/v1/user` (`verify_supabase_token`). |
| **TB-4: FastAPI ↔ Penyedia AI (`Ollama` / `Gemini`)** | Backend AI → Model LLM dan Embedding | Komunikasi memakai protokol `AiClient` (`api/clients/ai_client.py`). Konteks PDF dibungkus dalam tag `<konteks>` / `<data>`, dipisahkan dari instruksi sistem, dan disanitasi ulang sebelum disimpan atau dikirim ke UI. |
| **TB-5: Next.js Admin/Profil ↔ Edge Functions** | Server Action → Edge Function Deno | Hanya `/admin` (`admin-pengguna`) dan hapus akun mandiri (`/profile` → `hapus-akun-mandiri`) yang memanggil Edge Function terisolasi dengan `SUPABASE_SERVICE_ROLE_KEY`. |
| **TB-6: Panel Admin (`/admin`) ↔ Data Pribadi Mahasiswa** | Admin Actions → RPC SQL | Panel admin memakai *cookie* terpisah `pahamin-admin` (`httpOnly: true`, `sameSite=strict`, `path=/`, `secure: true` saat `NODE_ENV=production`, `maxAge=session.expires_in`; berbeda dari cookie sesi `@supabase/ssr` pengguna biasa dan cookie demo lokal `pahamin-admin-demo`), batas login `5/15m`, cek `PAHAMIN_ADMIN_EMAIL`, dan RPC `akses_admin()`. Tidak ada kueri admin yang membaca isi PDF, potongan vektor, riwayat *chat*, atau tugas mahasiswa. |

---

### 2.3 Aliran Data Utama (*Data Flow*)

1. **Alur data aplikasi:** Browser mengirim perubahan tugas, data akademik, notifikasi, profil, atau umpan balik melalui komponen dan *store* Zustand. Antarmuka diperbarui lebih dahulu. Supabase menyimpan perubahan dan memeriksa hak akses melalui RLS. *Trigger* basis data menjaga konsistensi data.
2. **Alur pemrosesan PDF (`Ruang Paham`):** Jika memakai Gemini, browser lebih dahulu memeriksa pilihan pengguna untuk menggunakan AI cloud. Pemeriksaan di server belum tersedia ([catatan tindak lanjut persetujuan Cloud AI](../audit/AUD-03-follow-up.md)). Sistem membuat baris `dokumen`; fungsi `periksa_kuota_dokumen` membatasi jumlah menjadi maksimal 10 dokumen aktif dan 30 dokumen total. Browser mengunggah PDF ke Storage dengan jalur `dokumen-pdf/{user_id}/{dokumen_id}.pdf`, lalu meminta pemrosesan melalui Next.js dan FastAPI.

   FastAPI mengunduh PDF menggunakan JWT pemilik, lalu memeriksa tanda `%PDF-`, enkripsi, jumlah halaman, dan panjang teks minimum 100 karakter. Setelah lolos validasi, sistem memecah teks per halaman dan membuat vektor semantik berukuran `768d`. Pemrosesan berjalan di `BackgroundTasks`, kecuali jika `PROCESS_PDF_SYNC=true`, yang menjalankannya secara sinkron. Sistem menyimpan hasil ke `potongan_dokumen` dan mengubah `status_proses` menjadi `READY`, beserta `embed_provider` dan `embed_model`. Browser memeriksa status setiap `2 detik`.

3. **Alur RAG dan fitur AI:** Browser mengirim permintaan `chat`, `summary`, `extract-tasks`, `parse`, atau `recommend` ke gerbang Next.js (`/api/ai/*` atau `/api/tasks/*`). Gerbang memeriksa CSRF, Zod, dan JWT, lalu meneruskan permintaan ke FastAPI. FastAPI memvalidasi data dengan Pydantic `StrictModel` dan menerapkan pembatas laju permintaan.

   FastAPI mengambil dokumen dan potongan milik pengguna, atau menerima data tugas aktif, lalu memanggil `AiClient`. Sistem memeriksa dan membersihkan keluaran sebelum menyimpannya atau mengirimkannya ke browser. Jawaban `/chat` disimpan sebagai riwayat percakapan, hasil `/summary` dapat disimpan sebagai *cache*, sedangkan hasil ekstraksi tugas dikirim sebagai draf dengan `persisted=false`. Pengguna tetap meninjau draf sebelum menyimpannya (*Human-in-the-Loop*).

---

### 2.4 Batas Kegagalan (*Failure Boundaries*) dan Ketahanan Layanan

| Titik Kegagalan (*Failure Point*) | Dampak Sistem | Batas Isolasi (*Blast Radius*) |
|---|---|---|
| **Ollama / Gemini Mati atau Timeout** | `/documents/process`, `/summary` (non-*cache*), `/chat`, `/extract-tasks`, dan parser LLM mengembalikan `503 UPSTREAM_UNAVAILABLE`. | **Terkendali:** CRUD Matriks, Akademik, Kalender, Profil, baca ringkasan *cache*, baca histori *chat*, *parsing* tugas cadangan lokal (`"Mode lokal"`), dan rekomendasi cadangan lokal tetap berjalan 100%. |
| **FastAPI Backend Tidak Berjalan (`ECONNREFUSED`)** | Gerbang `/api/ai/*` dan `/api/tasks/*` gagal menghubungi `FASTAPI_URL`. | `/api/tasks/parse` dan `/api/ai/limits` tetap memakai cadangan aman. Konfirmasi draf (`ADR-13` `Accepted` Opsi A), Matriks, Kalender, Profil, dan Admin non-LLM tetap terhubung langsung ke Supabase. |
| **Basis Data atau Storage Supabase Tidak Terjangkau** | Autentikasi SSR dan penyimpanan basis data gagal. *Store* Zustand langsung melakukan *rollback* optimistik. | Browser mengembalikan tampilan ke kondisi sebelum gagal disertai *toast* kesalahan non-teknis tanpa data rusak. *(Mode demo SSR hanya aktif bila env var tidak disetel)*. |
| **Kegagalan di Tengah Pemrosesan Latar Belakang PDF** | `DocumentProcessingService.run_processing` menangkap `AppError`/`Exception`. | `replace_document_chunks(id, [])` menghapus potongan parsial dan menandai dokumen `FAILED` (`INTERNAL_ERROR` / kode aman). Tidak ada dokumen yang menjadi `READY` setengah jadi. |
| **Konflik Edit Tugas Bersamaan (2 Tab)** | Pembaruan kedua mendapati `diperbarui_pada` di basis data sudah berubah. | `runTaskMutationWithLock` menolak pembaruan kedua, memuat ulang data terbaru dari server, dan menjaga perubahan sesi pertama tetap aman (`BR-21`). |

## 3. Perancangan Modul dan Komponen Sistem

**ID Dokumen Bagian:** `DES-CMP-001`  
**Versi Bagian (Konsolidasi Induk):** `2.6.0` *(metadata dokumen induk `2.6.0`; [component-design.md](component-design.md) modular `2.4.2` dengan baseline isi teknis `v2.1.0`)*\
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

Bagian ini menguraikan `7` modul fungsional utama PahaMIn (tujuan, fungsi utama, alur kerja, dan hubungan antarmodul), diikuti inventaris komponen teknis pada lapisan backend FastAPI, frontend Next.js, dan Supabase Edge Functions.

### 3.1 Modul Autentikasi dan Proteksi Sesi

**Tujuan:** Mengelola pendaftaran, masuk, keluar, pemulihan kata sandi, dan pembatasan akses halaman terlindungi bagi mahasiswa maupun administrator.

**Fungsi utama:**
- Mendaftarkan akun mahasiswa dan membuat profil awal otomatis.
- Memvalidasi kekuatan kata sandi (`8..72` karakter, huruf besar, huruf kecil, dan angka).
- Memproses login email/kata sandi dan OAuth PKCE.
- Mengalihkan pengguna tanpa sesi ke `/login` dan memverifikasi keamanan jalur tujuan (*safe redirect*).
- Mendeteksi akun admin saat login untuk menerbitkan cookie `pahamin-admin` dan mengarahkan ke `/admin`.

**Alur kerja:**
1. Pengguna mengisi formulir `/login`, `/register`, atau `/reset-password`.
2. Klien memvalidasi masukan lalu mengirim permintaan ke Supabase Auth.
3. Setelah sesi terbentuk, sistem menyinkronkan waktu pembaruan profil dan memeriksa apakah akun adalah admin.
4. `web/proxy.ts` memeriksa sesi dan status pemeliharaan pada setiap permintaan halaman terlindungi.

**Hubungan dengan modul lain:** Menjadi pintu masuk seluruh modul mahasiswa dan terhubung langsung ke Modul Panel Administrator untuk pemeriksaan sesi admin serta *bypass* mode pemeliharaan.

### 3.2 Modul Matriks Tugas (`/matrix`)

**Tujuan:** Membantu mahasiswa mencatat, mengelompokkan, memprioritaskan, dan menyelesaikan tugas kuliah pada papan Matriks Eisenhower.

**Fungsi utama:**
- Menambah, mengubah, mengarsipkan, dan menghapus tugas pada 4 kuadran (`DO`, `DECIDE`, `DELEGATE`, `DELETE`).
- Memindahkan tugas lewat seret-lepas (*drag-and-drop*) maupun kontrol klik/papan ketik dengan penguncian optimistis (*optimistic locking*).
- Mengelola tenggat, prasyarat anti-siklus, estimasi durasi, tugas berulang, serta tautan dokumen dan mata kuliah.
- Menguraikan teks bahasa natural menjadi draf tugas (*Human-in-the-Loop*) dan meminta rekomendasi urutan AI.
- Menyaring papan berdasarkan kata kunci, status, dan mata kuliah.

**Alur kerja:**
1. Mahasiswa menambahkan tugas secara manual atau lewat input bahasa natural.
2. Sistem menghitung kuadran dari nilai mendesak dan penting, lalu menyimpan ke `public.tugas`.
3. Saat tugas dipindah atau diubah, *state* UI diperbarui optimistis dan dikembalikan (*rollback*) bila terjadi konflik versi.
4. Pada mode draf atau rekomendasi AI, data baru disimpan ke Supabase setelah mahasiswa menekan tombol konfirmasi.

**Hubungan dengan modul lain:** Terhubung ke Modul Perencanaan Akademik (`matkul_id`), Modul Ruang Paham (`tugas_dokumen` dan ekstraksi tugas PDF), serta menjadi sumber data Modul Kalender, Produktivitas, Notifikasi, dan Riwayat Aktivitas.

### 3.3 Modul Perencanaan Akademik dan Kalender (`/mata-kuliah`, `/kalender`)

**Tujuan:** Menyediakan struktur periode semester, daftar mata kuliah, dan kalender akademik bulanan zona WIB yang terpadu dengan tenggat tugas.

**Fungsi utama:**
- Mengelola periode semester beserta validasi rentang tanggal dan status aktif.
- Mengelola mata kuliah (kode, nama unik per semester, warna, ikon) beserta filter lintas modul.
- Mengelola agenda kuliah, UTS, UAS, dan kegiatan pada kalender bulanan WIB.
- Mendeteksi hari padat tugas menjelang jadwal ujian (`DT-06`) dengan indikator non-warna.

**Alur kerja:**
1. Mahasiswa membuat periode semester dan menambahkan mata kuliah pada `/mata-kuliah`.
2. Mahasiswa menambahkan agenda kuliah atau ujian pada `/kalender`.
3. Sistem menggabungkan agenda dan tenggat tugas aktif menurut tanggal WIB untuk menghitung peringatan beban dekat ujian.

**Hubungan dengan modul lain:** Menyediakan referensi mata kuliah bagi Modul Matriks Tugas dan Modul Ruang Paham, serta memasok data jadwal ujian ke Modul Produktivitas untuk analisis beban 7 hari.

### 3.4 Modul Ruang Paham dan Pipeline AI (`/ruang-paham`)

**Tujuan:** Memungkinkan mahasiswa mengunggah materi PDF, membuat ringkasan terstruktur, melakukan tanya jawab berbasis dokumen (RAG) bersitasi halaman, dan mengekstrak draf tugas.

**Fungsi utama:**
- Mengunggah dan memvalidasi berkas PDF (maksimal `5 MB`, `20` halaman) ke penyimpanan privat.
- Mengekstrak teks, memecah potongan per halaman, dan menghasilkan vektor `768` dimensi via FastAPI dan `AiClient`.
- Mengelola kuota (`10` aktif, `30` total), kategori, tautan mata kuliah, arsip, pemrosesan ulang, dan pembaruan versi PDF.
- Menghasilkan ringkasan tersimpan (*cache-first*), tanya jawab RAG bersitasi halaman dengan 3 gaya penjelasan, serta ekstraksi draf tugas/jadwal.

**Alur kerja:**
1. Mahasiswa mengunggah PDF ke bucket privat `dokumen-pdf`, lalu klien memicu `/api/ai/process`.
2. FastAPI memvalidasi biner PDF, memecah teks, membuat vektor, dan memperbarui status dokumen hingga `READY`.
3. Saat mahasiswa meminta ringkasan atau bertanya, Next.js *gateway* meneruskan permintaan tervalidasi ke FastAPI.
4. FastAPI mengambil potongan relevan (`>= 0,65`), memanggil Ollama atau Gemini, menyaring sitasi palsu, dan menyimpan riwayat percakapan.

**Hubungan dengan modul lain:** Menggunakan filter mata kuliah dari Modul Perencanaan Akademik, mengirim draf tugas hasil ekstraksi ke Modul Matriks Tugas, serta membaca preferensi gaya *chat* dan persetujuan Cloud AI dari Modul Profil & Pengaturan.

### 3.5 Modul Produktivitas, Notifikasi, dan Riwayat (`/produktivitas`, `/riwayat-aktivitas`)

**Tujuan:** Membantu mahasiswa mengevaluasi ketepatan waktu pengerjaan tugas, memantau beban mingguan, menerima pengingat tenggat, dan mengekspor data pribadi.

**Fungsi utama:**
- Menghitung jumlah dan rasio tugas selesai tepat waktu vs terlambat serta distribusi 4 kuadran menurut zona WIB.
- Menganalisis beban estimasi durasi 7 hari ke depan dan mendeteksi beban berlebih (`>= 1200` menit) atau bentrok ujian.
- Memicu notifikasi pengingat tenggat, keterlambatan, dan rentetan belajar secara idempoten (maksimal `1` per target per hari).
- Menampilkan garis waktu aktivitas dan mengekspor data pribadi ke format JSON dan CSV bebas token/vektor.

**Alur kerja:**
1. Halaman `/produktivitas` membaca tugas dan jadwal ujian aktif, lalu menghitung metrik secara deterministik di klien.
2. Sinkronisasi pengingat memeriksa tenggat dan menulis notifikasi baru ke `notifikasi_pengguna` tanpa duplikasi.
3. Pada `/riwayat-aktivitas`, mahasiswa dapat memantau jejak aksi dan mengunduh arsip data JSON atau CSV.

**Hubungan dengan modul lain:** Membaca data dari Modul Matriks Tugas, Perencanaan Akademik, dan Ruang Paham, serta mengikuti preferensi ambang pengingat dari Modul Pengaturan.

### 3.6 Modul Profil, Pengaturan, dan Pusat Bantuan (`/profile`, `/settings`, `/pengaturan/chat`, `/bantuan`)

**Tujuan:** Memungkinkan mahasiswa mengelola identitas akun, preferensi tampilan dan AI, bantuan dinamis, umpan balik, serta penghapusan akun mandiri.

**Fungsi utama:**
- Menampilkan biodata dan `4` statistik aktivitas belajar terisolasi per pengguna.
- Menyinkronkan tema, ukuran teks, bahasa antarmuka parsial (`id`/`en`), ambang pengingat, dan gaya penjelasan AI.
- Menampilkan FAQ dinamis sesuai mode AI aktif server serta formulir dan riwayat umpan balik.
- Menjalankan penghapusan akun permanen beserta berkas PDF melalui Edge Function `hapus-akun-mandiri`.

**Alur kerja:**
1. Mahasiswa mengubah profil atau preferensi; perubahan divalidasi dan disinkronkan ke `profil_pengguna`.
2. Halaman `/bantuan` mengambil mode AI aktif dari `/llm/limits` untuk menyesuaikan penjelasan privasi.
3. Saat menghapus akun, mahasiswa mengetik `"HAPUS AKUN"`, lalu Edge Function membersihkan objek Storage dan menghapus akun pengguna.

**Hubungan dengan modul lain:** Preferensi tampilan dan bahasa memengaruhi seluruh halaman aplikasi; laporan umpan balik masuk ke Modul Panel Administrator.

### 3.7 Modul Panel Administrator dan Pemeliharaan (`/admin`, `/maintenance`)

**Tujuan:** Menyediakan pemantauan operasional agregat, moderasi umpan balik, pengelolaan akun pengguna, dan kontrol mode pemeliharaan tanpa mengekspos data belajar pribadi.

**Fungsi utama:**
- Memverifikasi akses administrator melalui cookie terpisah `pahamin-admin` dan RPC `akses_admin()`.
- Menampilkan `6` metrik agregat sistem, batas layanan AI, kesehatan layanan, dan ringkasan kegagalan dokumen.
- Membuat akun pengguna baru dan menghapus akun non-admin bebas dokumen PDF melalui Edge Function `admin-pengguna`.
- Mengubah status umpan balik serta mengaktifkan atau menonaktifkan mode pemeliharaan publik (`/maintenance`).

**Alur kerja:**
1. Administrator masuk melalui `/login` atau `/admin` hingga cookie `pahamin-admin` diterbitkan.
2. Panel memanggil RPC agregat dan `/llm/limits` tanpa menyentuh tabel tugas, dokumen, atau percakapan pribadi.
3. Perubahan status pemeliharaan ditulis ke `pengaturan_sistem` dan dibaca oleh `web/proxy.ts` untuk mengalihkan pengguna non-admin.

**Hubungan dengan modul lain:** Terhubung ke Modul Autentikasi untuk guard login dan pemeliharaan, serta memoderasi laporan dari Modul Pusat Bantuan.

---

### 3.8 Inventaris Komponen Teknis

#### 3.8.1 Komponen Backend FastAPI (`api/`)

| ID | Komponen dan Berkas Aktual | Tanggung Jawab | Input / Keluaran | Dependensi dan Kepemilikan Data | Kondisi Galat Utama | FR Terkait |
|---|---|---|---|---|---|---|
| **CMP-API-01** | `api/main.py` (`create_app`) dan `api/core/config.py` | Inisialisasi FastAPI, konfigurasi parameter batas, *timeout*, model, serta registrasi *router* dan penangan eksepsi global. | Input: variabel lingkungan.<br>Keluaran: instans `FastAPI` (`GET /health`, `/llm/limits`). | `config.py`, `errors.py`, `routers/*`. Catatan: **tidak memasang `CORSMiddleware`** (*server-to-server* `DD-01`). | `RuntimeError` bila `AI_PROVIDER` tidak dikenal. | `NFR-NET-06`, `FR-ADM-02` |
| **CMP-API-02** | `api/core/security.py` dan `api/core/errors.py` | Verifikasi Bearer JWT Supabase (`verify_supabase_token`), pembatas laju permintaan (*rate limiter*) jendela geser `60s` (`_rate_buckets`), `X-Request-ID`, dan format JSON galat seragam. | Input: *Header* Permintaan HTTP.<br>Keluaran: `AuthenticatedUser` / `build_error_response()`. | `clients/supabase_client.py`, `config.py`. | `401 AUTH_INVALID`, `429 RATE_LIMITED + Retry-After`, `422 VALIDATION_ERROR`. | `NFR-SEC-02,06,13,14,18` |
| **CMP-API-03** | `api/clients/ai_client.py`, `ollama_client.py`, `gemini_client.py` | *Factory* `create_ai_client()` dan implementasi protokol `AiClient` (`is_healthy`, `warm_up`, `embed`, `generate`) melalui `urllib.request`. | Input: *prompt* / kelompok teks.<br>Keluaran: vektor `768d` (Gemini L2-*normalized*) atau string/JSON LLM. | `core/config.py`, *endpoint* eksternal Ollama (`11434`) atau Gemini HTTPS. | `503 UPSTREAM_UNAVAILABLE` (HTTP/*timeout*/koneksi/kunci API hilang). | `NFR-PRV-01,06`, `NFR-NET-05` |
| **CMP-API-04** | `api/clients/supabase_client.py` | Klien PostgREST/RPC/Storage memakai JWT pengguna (tanpa *service role key*) untuk baca/tulis milik `user_id`. | Input: `access_token`, `user_id`, kueri.<br>Keluaran: baris basis data / biner PDF. | `SUPABASE_URL`, `SUPABASE_ANON_KEY`. Pengulangan 1x pada operasi baca jaringan/5xx. | `401 AUTH_INVALID`, `404 NOT_FOUND` (anti-enumerasi), `503 UPSTREAM_UNAVAILABLE`. | `BR-02`, `DD-02`, `DD-04` |
| **CMP-API-05** | `api/routers/documents.py` dan `api/services/pdf_service.py` | *Endpoint* `/documents/process`, `/summary`, `/extract-tasks`; validasi biner PyMuPDF (`%PDF-`, enkripsi, 20 hlm, min 100 char), pemecahan teks (*chunking*) `int(words*1.3)`, kunci atomik `claim_document_processing`, dan pekerjaan *embed* ber-*semaphore* (`asyncio.Semaphore(1)`). | Input: `ProcessDocumentRequest` / `document_id`.<br>Keluaran: `202 processing` dan pembaruan status ke `potongan_dokumen`/`dokumen`. | `SupabaseClient`, `AiClient`, `pymupdf`. Pemilik mutasi: `dokumen` dan `potongan_dokumen` pengguna terkait. | `409 DOCUMENT_ALREADY_PROCESSING / DOCUMENT_ARCHIVED / FILE_REUPLOAD_REQUIRED`, `400 INVALID_PDF`, `413 FILE_TOO_LARGE`. | `FR-DOC-02..08, 11, 15..17` |
| **CMP-API-06** | `api/routers/chat.py`, `api/services/rag_service.py`, `api/services/rag_retrieval.py` | `SummaryService` (*cache-first*, *map-reduce* 4 *chunk*/kelompok, *JSON-escape*, ulangi 1x, pembatas laju saat *cache-miss*) dan `RagChatService` (cek `READY`, `!diarsipkan`, ketidaksesuaian `embed_provider/model`, ikhtisar/vektor `>=0.65`/cadangan kata kunci, sanitasi sitasi, dan simpan `pesan_chat` beserta `versi_dokumen`). | Input: `SummaryRequest` / `ChatRequest`.<br>Keluaran: `SummaryResponse` / `ChatResponse`. | `SupabaseClient`, `AiClient`, `rag_retrieval.py`. | `409 DOCUMENT_NOT_READY / ARCHIVED / EMBED_PROVIDER_MISMATCH`, `500 INTERNAL_ERROR`. | `FR-SUM-01..05`, `FR-CHAT-01..09` |
| **CMP-API-07** | `api/services/extraction_service.py`, `api/routers/tasks.py`, dan `api/services/recommend_service.py` | Ekstraksi jadwal/tugas dari ≤ 16 *chunk* PDF (`maks 20` item, cek pola injeksi), *parser* kalimat natural `/tasks/parse`, dan rekomendasi prioritas `/tasks/recommend` berstatus `draft / persisted=false` dengan mekanisme cadangan (*fallback*) lokal. | Input: `ExtractTasksRequest` / `TaskParseRequest` / `TaskRecommendRequest`.<br>Keluaran: DTO Draf HITL. | `AiClient`, `SupabaseClient` (untuk ekstraksi), `core/security.py`. | `429 RATE_LIMITED`, `503 UPSTREAM_UNAVAILABLE` (parse), cadangan `"local"` (recommend). | `FR-TASK-13`, `FR-AI-01,02` |

---

#### 3.8.2 Komponen Frontend Next.js dan Edge Functions (`web/`, `backend/`)

| ID | Komponen dan Berkas Aktual | Tanggung Jawab | Input / Keluaran | Dependensi dan Kepemilikan Data | Kondisi Galat | FR Terkait |
|---|---|---|---|---|---|---|
| **CMP-WEB-01** | **Proxy, Header Keamanan, Auth, dan Preferensi** (`web/proxy.ts`, `next.config.ts`, `lib/authApi.ts`, `app/auth/callback/route.ts`, `app/page.tsx`, `app/profile/actions.ts`, `app/maintenance/page.tsx`, `components/providers/app-preferences-provider.tsx`) | Perlindungan rute *cookie* `getClaims()`, penjaga pemeliharaan (`getMaintenanceStatus` TTL `10s` dan *bypass* admin), pengalihan otomatis admin ke `/admin` via `/login` (`establishAdminSessionFromLogin`), `/auth/callback`, `proxy.ts`, dan `page.tsx`, *header* CSP/*framing*, alur daftar/masuk/reset/OAuth (`POST_LOGIN_NEW_SESSION_PATH`, `UPDATE diperbarui_pada`), penyedia tema/teks/bahasa (`useLanguage`), serta pemanggilan `hapus-akun-mandiri`. | Input: *cookie*, *header*, formulir autentikasi.<br>Keluaran: pengalihan/sesi SSR/admin, preferensi DOM, hapus akun. | `@supabase/ssr`, `translations.ts`, `lib/schemas/auth.ts`, `lib/admin/maintenance.ts`, `lib/supabase/admin.ts`. *(Catatan: `proxy.ts` memuat prefiks `/tugas` dan `/profil` tanpa rute halaman)*. | Pengalihan `/login`, `/admin`, atau `/maintenance`, galat validasi Zod, `invokeDeleteSelfAccount` *toast*. | `FR-AUTH-01..07`, `FR-SET-02..04`, `FR-PRIV-02`, `FR-ADM-01,04` |
| **CMP-WEB-02** | **Gerbang Layanan Server** (`web/app/api/ai/*`, `web/lib/ai/gateway.ts`, `csrf.ts`, `server-limits.ts`, `web/app/api/tasks/*`, `web/lib/tasks/task-gateway.ts`) | Gerbang Next.js sisi server: cek CSRF (`Origin === Host`) dan validasi Zod. Pada `task-gateway.ts`, pemeriksaan `getUser()` lalu `getSession()` hanya dilakukan bila `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` tersedia; header `Authorization` ditambahkan hanya bila `session.access_token` tersedia. Permintaan diteruskan ke `FASTAPI_URL` dengan *timeout* (`4s` limits, `65s` AI, `20s` parse, `45s` recommend). | Input: Permintaan HTTP JSON browser.<br>Keluaran: JSON respons terusan / galat gerbang. | FastAPI (`FASTAPI_URL`), Supabase SSR (`getUser()` dan `getSession()` pada `task-gateway.ts` bila konfigurasi tersedia). *(Catatan audit: rute `/api/tasks/confirm` dihapus per `ADR-13` `Accepted` Opsi A; `task-gateway.ts` belum mengatur `X-Request-ID`/`Cache-Control`)*. | `403 FORBIDDEN` (CSRF), `401 AUTH_INVALID` (bila pemeriksaan pengguna aktif dan sesi tidak valid), `422 VALIDATION_ERROR`, `503 UPSTREAM_UNAVAILABLE`. | `DD-01`, `FR-AI-*`, `FR-TASK-13` |
| **CMP-WEB-03** | **Matriks Tugas dan Perencanaan Tugas** (`components/matrix/*`, `components/tasks/*`, `lib/stores/matrix-store.ts`, `task-draft-store.ts`, `lib/hooks/use-matrix-realtime.ts`) | Papan 4 kuadran Eisenhower (`@hello-pangea/dnd` dan kontrol non-*drag*), `DeadlinePicker`/`Calendar`, status 4 tahap, prasyarat asiklik beserta *override*, estimasi dan pengulangan, *rollback* optimistik serta penguncian optimistis `diperbarui_pada` (`BR-21`), sinkronisasi Realtime, dan dialog rekomendasi/tinjauan. | Input: interaksi pengguna dan *payload* basis data.<br>Keluaran: mutasi `tugas`, `tugas_dokumen`, dan `logUserActivity`. | `matrix.ts`, `classify-task.ts`, `academic-store.ts`, klien Supabase. | *Rollback* *state* dan `toast.error` (termasuk pesan konflik `BR-21`). | `FR-TASK-01..20` |
| **CMP-WEB-04** | **Antarmuka Pengguna dan State Ruang Paham** (`components/ruang-paham/*`, `lib/stores/ruang-paham-store.ts`, `lib/ai/client.ts`, `ruang-paham-actions.ts`) | *Dropzone* unggah PDF (`5 MB`), pengecekan berkala (*polling*) status `2s`, filter kategori/mata kuliah, arsip bebas kuota, pembaruan versi PDF beserta tanda *chat* versi lama, persetujuan Cloud AI, ringkasan, *chat* 3 gaya bersitasi halaman, dan tinjauan ekstraksi tugas PDF. | Input: berkas PDF, pertanyaan, aksi dokumen.<br>Keluaran: unggah Storage, basis data `dokumen`, dan panggilan `/api/ai/*`. | `ruang-paham.ts`, `useTaskDraftStore`, `logUserActivity`, `MarkdownContent` (tersanitasi). | *Rollback* gelembung pesan/berkas dan `DocumentStatusBanner` (`Unggah ulang` vs `Coba lagi`). | `FR-DOC-01..17`, `FR-SUM-*`, `FR-CHAT-*`, `FR-AI-01`, `FR-PRIV-03` |
| **CMP-WEB-05** | **Akademik, Kalender, Produktivitas, Notifikasi, dan Riwayat** (`components/{academic,calendar,productivity,activity,layout}/*`, `lib/stores/{academic-store,calendar-store,notification-store}.ts`, `lib/productivity/stats.ts`, `lib/notifications/reminders.ts`, `lib/activity/*`) | CRUD `periode_semester`, `mata_kuliah`, dan `agenda_akademik`, deteksi bentrok ujian/beban 7 hari WIB (`stats.ts` dan `calendar.ts`, **tanpa** `useProductivityStore`), pemicu serta sinkronisasi idempoten `notifikasi_pengguna`, dan ekspor portabel JSON/CSV beserta garis waktu `/riwayat-aktivitas`. | Input: entitas akademik, tugas, agenda.<br>Keluaran: mutasi Supabase, berkas JSON/CSV unduhan, dan `notifikasi_pengguna`. | `academic.ts`, `calendar.ts`, `reminders.ts`, `export-user-data.ts`, `log-activity.ts`. | `23505` duplikat mata kuliah, *rollback* agenda/semester, cadangan diam jika tabel P2 belum dimigrasikan. | `FR-ACAD-01..04`, `FR-PROD-01..02`, `FR-SET-08`, `FR-PRIV-01` |
| **CMP-WEB-06** | **Profil, Pengaturan, Bantuan, dan Panel Admin** (`app/{profile,settings,pengaturan,bantuan,admin}/*`, `components/{profile,settings,pengaturan,admin}/*`, `lib/supabase/admin.ts`, `lib/admin/{demo,maintenance,rate-limit}.ts`) | Halaman biodata dan `4` statistik belajar, dialog hapus akun mandiri, preferensi tema/teks/bahasa/notifikasi/gaya *chat*, FAQ dinamis lokal/*cloud* beserta formulir `umpan_balik`, serta Panel Admin `/admin` (`AdminPanels`, `LlmLimits`, `AdminMonitoring.tsx`, `MaintenancePanel.tsx`, penyelarasan masuk admin melalui `/login` `establishAdminSessionFromLogin` dan `AdminLoginForm`, pencabutan pemicu klik `5x` dari logo UI, `logoutAdmin` SSR dan admin, serta pembatas laju `5/15m`). | Input: formulir profil/pengaturan/admin dan *cookie* admin.<br>Keluaran: pembaruan Supabase, *cookie* `/`, panggilan `/health`, RPC, dan Edge Function. | `profile.ts`, `settings.ts`, `admin.ts`, `preference-sync.ts`. | Formulir masuk admin di `/admin` atau pengalihan otomatis `/login`, kunci pembatas laju 15 menit, galat validasi per kolom, *toast* galat. | `FR-PROF-01..04`, `FR-SET-01..07`, `FR-ADM-01..04` |
| **CMP-EF-01** | **Edge Functions** (`backend/supabase/functions/{admin-pengguna,hapus-akun-mandiri}/index.ts`) | Operasi hak tinggi terisolasi memakai `SUPABASE_SERVICE_ROLE_KEY`: (`admin-pengguna`) buat/hapus akun non-admin bebas PDF; (`hapus-akun-mandiri`) validasi `"HAPUS AKUN"`, cek bukan admin, kosongkan bucket `dokumen-pdf/{uid}/*`, lalu hapus pengguna permanen. | Input: JWT Bearer dan *body* JSON tervalidasi Zod.<br>Keluaran: status JSON serta mutasi `auth.users` dan `storage.objects`. | Supabase JS v2 dan runtime Zod Deno, `akses_admin()`, `sesi_aktif()`, `admin_pahamin`. | `admin-pengguna`: `401/403/500`, **`200 {message}`** untuk galat bisnis.<br>`hapus-akun-mandiri`: `400/401/403/405/500 {ok, message}`. | `FR-ADM-03`, `FR-PRIV-02`, `DD-08`, `DD-12` |

---

## 4. Perancangan Basis Data (`14` Tabel Public dan Storage)

**ID Dokumen Bagian:** `DES-DB-001`  
**Versi Bagian (Konsolidasi Induk):** `2.6.0` *(metadata dokumen induk `2.6.0`; [database-design.md](database-design.md) modular `2.4.2` dengan baseline isi teknis `v2.1.0`)*\
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Diagram Terkait:** [ERD Logis](../diagrams/database/erd-logical.md) | [ERD Fisik](../diagrams/database/erd-physical.md)  
**Sumber Kebenaran SQL:** `backend/supabase/migrations/` (`202611180001` s.d. `202612270001`)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

---

### 4.1 Riwayat Migrasi SQL (`backend/supabase/migrations/`)

| Urutan dan Berkas | Cakupan Perubahan | Status Git dan Rilis |
|---|---|---|
| `202611180001_forms.sql` | Tabel `profil_pengguna`, `tugas`, `dokumen`; *trigger* `buat_profil()`, `periksa_kuota_dokumen()`, `cegah_file_yatim()`; `sesi_aktif()`; *bucket* privat `dokumen-pdf` (`5 MB`, `application/pdf`) dan *policy* Storage | Committed (`v0.3.0+`) |
| `202611180002_upload_receipts.sql` | Kolom `dokumen.diunggah_pada` dan *trigger* `periksa_bukti_unggah()` | Committed (`v0.3.0+`) |
| `202612040001_ruang_paham.sql` | Ekstensi `vector`; evolusi `dokumen` (`PROCESSING`/`READY`/`FAILED`, `jumlah_halaman`, `kode_error`, `ringkasan`); tabel `potongan_dokumen` (`vector(768)` dan indeks HNSW *cosine*); tabel `pesan_chat`; fungsi `cari_potongan()` | Committed (`v0.3.0+`) |
| `202612040002_profil_tugas_umpan_balik.sql` | Kolom `profil_pengguna` (`dibuat_pada`, `streak_belajar`, `preferensi`); *trigger* `catat_waktu_perubahan()`; tabel `umpan_balik`; fungsi `hitung_streak_belajar()` (`Asia/Jakarta`) dan *trigger* *streak* *chat* | Committed (`v0.3.0+`) |
| `202612040003_timeout_dokumen.sql` | Ekstensi `pg_cron`; indeks parsial `dokumen_menunggu_pemrosesan`; *cron* `bersihkan-dokumen-macet` tiap 1 menit (`> 10` menit → `FAILED / TIMEOUT`) | Committed (`v0.3.0+`) |
| `202612240001_tugas_tenggat.sql` | Kolom opsional `tugas.tenggat` (`date`) dan hak akses *update* | Committed (`v1.2.0+`) |
| `202612250001_admin.sql` | Tabel `admin_pahamin`; kolom `umpan_balik.status`; 5 RPC `SECURITY DEFINER` (`akses_admin`, `ringkasan_admin`, `pengguna_admin`, `umpan_balik_admin`, `ubah_status_admin`) | Committed (`v1.2.0+`) |
| `202612260001_p0_alignment.sql` | Kolom `dokumen.embed_provider` dan `dokumen.embed_model` serta hak akses *update* (`P0`) | Committed (`v1.3.0`) |
| `202612260002_p1_features.sql` | Tabel `periode_semester`, `mata_kuliah`, `tugas_dokumen`, `notifikasi_pengguna`; kolom `tugas` (`status_tugas`, `selesai_pada`, `matkul_id`) dan *trigger* `selaraskan_status_tugas()`; kolom `dokumen` (`kategori`, `matkul_id`, `diarsipkan`), *trigger* kuota non-arsip serta `periksa_arsip_dokumen()` serta `GRANT` sisipan `semester_id`/`matkul_id` | Committed (`v1.3.0` → `v2.0.0`); cek katalog historis `2026-12-27` *(uji 2-akun dan UAT UI `NOT RUN`)* |
| `202612260003_p2_features.sql` | Kolom `tugas` (`prasyarat_tugas_id`, `estimasi_menit`, `aturan_ulang`), *constraint* `tugas_tidak_siklus_diri`, `tugas_milik_pengguna()`, *trigger* rekursif `cegah_siklus_tugas()`; tabel `agenda_akademik`; `dokumen.versi` dan *policy* Storage `pdf_update`; `pesan_chat.versi_dokumen`; tabel `riwayat_aktivitas` | Committed (`v2.0.0`); cek katalog historis `2026-12-27` *(uji 2-akun dan UAT UI `NOT RUN`)* |
| `202612270001_admin_monitoring_maintenance.sql` | Tabel *singleton* `pengaturan_sistem` (`rls=true`, *policy* `pengaturan_sistem_select` untuk `anon`/`authenticated`); 3 RPC `SECURITY DEFINER`: `status_maintenance()`, `ubah_maintenance_admin(p_aktif, p_pesan)`, dan `monitoring_admin()` | Definisi migrasi `dashboardAdmin` → `v2.0.0`; cek katalog historis `2026-12-27` *(uji runtime `/maintenance` dan `monitoring_admin` `NOT RUN`)* |

---

### 4.2 Kamus Data Lengkap (`14 Tabel Domain Public`)

#### 4.2.1 `public.profil_pengguna`
| Kolom | Tipe | Null | Default | Constraint / Keterangan |
|---|---|---|---|---|
| `user_id` | `uuid` | NOT NULL | — | PK, FK → `auth.users(id) ON DELETE CASCADE` |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | Diisi backfill dari `auth.users.created_at` |
| `diperbarui_pada` | `timestamptz` | NOT NULL | `now()` | Trigger `profil_diperbarui` (`catat_waktu_perubahan()`); kolom yang di-UPDATE saat sinkronisasi auth |
| `streak_belajar` | `integer` | NOT NULL | `0` | `CHECK (streak_belajar >= 0)`; diperbarui otomatis oleh trigger `perbarui_streak_belajar()` |
| `preferensi` | `jsonb` | NOT NULL | `'{}'::jsonb` | `CHECK (jsonb_typeof(preferensi) = 'object')`; menyimpan `theme`, `textSize`, `language`, `taskReminder`, `streakNotification`, `chatStyle`, `ambangPengingatHari`, `persetujuanCloudAiPada` sebagai preferensi UI yang dapat ditulis pengguna, bukan bukti otorisasi server |

#### 4.2.2 `public.periode_semester`
| Kolom | Tipe | Null | Default | Constraint / Indeks |
|---|---|---|---|---|
| `semester_id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NOT NULL | `auth.uid()` | FK → `auth.users(id) ON DELETE CASCADE` |
| `nama` | `varchar(60)` | NOT NULL | — | `CHECK (nama ~ '[^[:space:]]')` |
| `tanggal_mulai` | `date` | NOT NULL | — | — |
| `tanggal_selesai` | `date` | NOT NULL | — | `CHECK (tanggal_selesai > tanggal_mulai)` |
| `aktif` | `boolean` | NOT NULL | `true` | Indeks komposit `periode_semester_pemilik(user_id, aktif, tanggal_mulai desc)` |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | — |
| `diperbarui_pada` | `timestamptz` | NOT NULL | `now()` | Trigger `periode_semester_diperbarui` (`catat_waktu_perubahan()`) |

#### 4.2.3 `public.mata_kuliah`
| Kolom | Tipe | Null | Default | Constraint / Indeks |
|---|---|---|---|---|
| `matkul_id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NOT NULL | `auth.uid()` | FK → `auth.users(id) ON DELETE CASCADE` |
| `semester_id` | `uuid` | NULL | — | FK → `periode_semester(semester_id) ON DELETE SET NULL` |
| `kode` | `varchar(20)` | NULL | — | Kode mata kuliah opsional |
| `nama` | `varchar(100)` | NOT NULL | — | `CHECK (nama ~ '[^[:space:]]')`; dua partial unique index: `mata_kuliah_unik_semester(user_id, semester_id, lower(nama)) WHERE semester_id IS NOT NULL` dan `mata_kuliah_unik_umum(user_id, lower(nama)) WHERE semester_id IS NULL` |
| `warna` | `varchar(20)` | NOT NULL | `'#2563EB'` | Kode hex warna badge |
| `ikon` | `varchar(30)` | NOT NULL | `'book'` | Identifier ikon |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | — |

#### 4.2.4 `public.agenda_akademik` *(Paket P2)*
| Kolom | Tipe | Null | Default | Constraint / Indeks |
|---|---|---|---|---|
| `agenda_id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NOT NULL | `auth.uid()` | FK → `auth.users(id) ON DELETE CASCADE` |
| `matkul_id` | `uuid` | NULL | — | FK → `mata_kuliah(matkul_id) ON DELETE SET NULL` |
| `judul` | `varchar(150)` | NOT NULL | — | `CHECK (length(btrim(judul)) BETWEEN 1 AND 150 AND judul ~ '[^[:space:]]')` |
| `jenis` | `varchar(15)` | NOT NULL | `'kegiatan'` | `CHECK (jenis IN ('kuliah', 'uts', 'uas', 'kegiatan'))` |
| `mulai_pada` | `timestamptz` | NOT NULL | — | Indeks `agenda_akademik_pemilik(user_id, mulai_pada)` |
| `selesai_pada` | `timestamptz` | NOT NULL | — | `CHECK (selesai_pada >= mulai_pada)` |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | — |
| `diperbarui_pada` | `timestamptz` | NOT NULL | `now()` | Trigger `agenda_akademik_diperbarui` (`catat_waktu_perubahan()`) |

#### 4.2.5 `public.tugas`
| Kolom | Tipe | Null | Default | Constraint / Trigger |
|---|---|---|---|---|
| `tugas_id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NOT NULL | `auth.uid()` | FK → `auth.users(id) ON DELETE CASCADE`; indeks `tugas_pemilik(user_id, dibuat_pada)` |
| `matkul_id` | `uuid` | NULL | — | FK → `mata_kuliah(matkul_id) ON DELETE SET NULL` (diverifikasi pemilik via RLS) |
| `prasyarat_tugas_id` | `uuid` | NULL | — | Self-FK → `tugas(tugas_id) ON DELETE SET NULL`; `CHECK tugas_tidak_siklus_diri (prasyarat_tugas_id <> tugas_id)`; partial index `tugas_prasyarat_idx`; trigger `tugas_anti_siklus` (`cegah_siklus_tugas()`) *(P2)* |
| `judul` | `varchar(150)` | NOT NULL | — | `CHECK (length(btrim(judul)) BETWEEN 1 AND 150 AND judul ~ '[^[:space:]]')` |
| `mendesak` | `boolean` | NOT NULL | — | Sumbu urgensi Eisenhower |
| `penting` | `boolean` | NOT NULL | — | Sumbu kepentingan Eisenhower |
| `status_tugas` | `varchar(15)` | NOT NULL | `'TODO'` | `CHECK (status_tugas IN ('TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED'))` |
| `selesai` | `boolean` | NOT NULL | `false` | Diselaraskan dengan `status_tugas` oleh trigger `tugas_selaraskan_status` (`selaraskan_status_tugas()`) |
| `selesai_pada` | `timestamptz` | NULL | — | Diisi/dihapus oleh trigger `selaraskan_status_tugas()` (bukan constraint `CHECK` terpisah di SQL) |
| `tenggat` | `date` | NULL | — | Tanggal tenggat opsional (`YYYY-MM-DD`) |
| `estimasi_menit` | `integer` | NULL | — | `CHECK (estimasi_menit IS NULL OR estimasi_menit BETWEEN 5 AND 1440)` *(P2)* |
| `aturan_ulang` | `jsonb` | NULL | — | `CHECK (aturan_ulang IS NULL OR (jsonb_typeof(aturan_ulang) = 'object' AND (aturan_ulang->>'frekuensi') IN ('mingguan', 'bulanan')))` *(P2)* |
| `posisi` | `integer` | NOT NULL | `0` | `CHECK (posisi >= 0)` |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | — |
| `diperbarui_pada` | `timestamptz` | NOT NULL | `now()` | Trigger `tugas_diperbarui`; dipakai sebagai token *Optimistic Locking* (`BR-21`) |

#### 4.2.6 `public.dokumen`
| Kolom | Tipe | Null | Default | Constraint / Trigger |
|---|---|---|---|---|
| `dokumen_id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK; `UNIQUE (dokumen_id, user_id)` untuk composite FK dari `pesan_chat` |
| `user_id` | `uuid` | NOT NULL | `auth.uid()` | FK → `auth.users(id) ON DELETE CASCADE`; indeks `dokumen_pemilik(user_id)` |
| `matkul_id` | `uuid` | NULL | — | FK → `mata_kuliah(matkul_id) ON DELETE SET NULL` |
| `nama_file` | `varchar(255)` | NOT NULL | — | `CHECK (length(btrim(nama_file)) > 0)` |
| `lokasi_file` | `varchar(512)` | NOT NULL | — | `UNIQUE`; <code>CHECK (lokasi_file = user_id::text &#124;&#124; '/' &#124;&#124; dokumen_id::text &#124;&#124; '.pdf')</code> |
| `kategori` | `varchar(20)` | NOT NULL | `'materi'` | `CHECK (kategori IN ('silabus', 'materi', 'referensi', 'tugas'))` |
| `ukuran_file` | `bigint` | NOT NULL | — | `CHECK (ukuran_file BETWEEN 1 AND 5242880)` |
| `status_proses` | `varchar(10)` | NOT NULL | `'PENDING'` | `CHECK (status_proses IN ('PENDING', 'PROCESSING', 'READY', 'FAILED'))` |
| `jumlah_halaman` | `integer` | NULL | — | `CHECK (jumlah_halaman BETWEEN 1 AND 20)` |
| `kode_error` | `varchar(30)` | NULL | — | `CHECK ((status_proses = 'FAILED') = (kode_error IS NOT NULL))` |
| `diarsipkan` | `boolean` | NOT NULL | `false` | Trigger `dokumen_arsip_guard` (`periksa_arsip_dokumen()`): arsip butuh `READY`, restore cek kuota aktif `< 10` |
| `versi` | `integer` | NOT NULL | `1` | `CHECK (versi >= 1)` *(P2)* |
| `embed_provider` | `varchar(20)` | NULL | — | Provider embedding saat indeksasi (`ollama`/`gemini`) |
| `embed_model` | `varchar(60)` | NULL | — | Nama model embedding saat indeksasi |
| `ringkasan` | `text` | NULL | — | JSON string `{"summary":...,"key_points":...}`; `CHECK ((ringkasan IS NULL) = (ringkasan_dibuat_pada IS NULL))` |
| `ringkasan_dibuat_pada` | `timestamptz` | NULL | — | Timestamp pembuatan ringkasan |
| `diunggah_pada` | `timestamptz` | NULL | — | Trigger `dokumen_bukti_unggah` mengecek eksistensi objek Storage |
| `diproses_pada` | `timestamptz` | NULL | — | Partial index `dokumen_menunggu_pemrosesan(diproses_pada) WHERE status_proses = 'PROCESSING'` untuk job `pg_cron` |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | — |

#### 4.2.7 `public.tugas_dokumen`, `public.potongan_dokumen`, dan `public.pesan_chat`
- **`public.tugas_dokumen`:** PK komposit `(tugas_id, dokumen_id)`, FK masing-masing `ON DELETE CASCADE`; indeks `tugas_dokumen_dokumen_idx(dokumen_id)`.
- **`public.potongan_dokumen`:** `potongan_id` (PK), `dokumen_id` (FK `ON DELETE CASCADE`), `urutan` (`integer > 0`, `UNIQUE(dokumen_id, urutan)`), `halaman` (`1..20`), `isi` (`text` non-spasi), `embedding` (`extensions.vector(768) NOT NULL`, `CHECK (extensions.vector_norm(embedding) > 0)`); indeks HNSW *cosine* `potongan_embedding_cosine`.
- **`public.pesan_chat`:** `pesan_id` (PK), `dokumen_id` dan `user_id` (*composite* FK → `dokumen(dokumen_id, user_id) ON DELETE CASCADE`), `peran` (`'user'`|`'assistant'`), `isi` (`text` non-spasi), `sumber` (`jsonb` array khusus `assistant`), `versi_dokumen` (`integer >= 1 DEFAULT 1` *(P2)*), `urutan` (`integer > 0`, `UNIQUE(dokumen_id, urutan)`), `dibuat_pada`; indeks `pesan_chat_pemilik(user_id, dibuat_pada)`. *Trigger* `streak_setelah_chat` dan `streak_setelah_hapus_chat` memanggil `perbarui_streak_belajar()`.

#### 4.2.8 `public.notifikasi_pengguna`, `public.riwayat_aktivitas`, `public.umpan_balik`, `public.admin_pahamin`, dan `public.pengaturan_sistem`
- **`public.notifikasi_pengguna`:** `notifikasi_id` (PK), `user_id` (FK CASCADE), `jenis` (`'task_due'|'task_overdue'|'streak'|'system'`), `target_id` (**`uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000'::uuid`**), `tanggal_pemicu` (`date`), `judul` (`varchar(120)`), `pesan` (`text`), `dibaca` (`boolean DEFAULT false`), `dibuat_pada`; *unique constraint* `notifikasi_unik_harian(user_id, jenis, target_id, tanggal_pemicu)`; indeks `notifikasi_pengguna_pemilik(user_id, dibaca, dibuat_pada desc)`.
- **`public.riwayat_aktivitas` *(P2)*:** `aktivitas_id` (PK), `user_id` (FK CASCADE), `aksi` (`varchar(40)`), `entitas_jenis` (`varchar(30)`), `entitas_id` (`uuid NULL`), `ringkasan` (**`varchar(255) NOT NULL`**), `dibuat_pada`; indeks `riwayat_aktivitas_pemilik(user_id, dibuat_pada desc)`.
- **`public.umpan_balik`:** `umpan_balik_id` (PK), `user_id` (FK CASCADE), `jenis` (`'bug'|'feedback'`), `isi` (`text <= 2000` non-spasi), `status` (`varchar(10) DEFAULT 'baru' CHECK IN ('baru', 'diproses', 'selesai')`), `dibuat_pada`; indeks `umpan_balik_pemilik(user_id, dibuat_pada)`. *(Catatan: kolom `catatan_admin` tidak ada di migrasi `202612250001_admin.sql`; `ubah_status_admin` hanya memperbarui kolom `status`)*.
- **`public.admin_pahamin`:** `user_id` (PK FK → `auth.users(id) ON DELETE CASCADE`); seluruh hak `public`/`anon`/`authenticated` dicabut, hanya dibaca `SECURITY DEFINER` (`akses_admin()`, `pengguna_admin()`) dan `service_role` Edge Function.
- **`public.pengaturan_sistem` *(Migrasi `202612270001`)*:** Tabel konfigurasi *singleton* dengan `id` (`boolean PRIMARY KEY DEFAULT true CHECK (id)`), `maintenance_aktif` (`boolean DEFAULT false`), `pesan_maintenance` (`text`, `<= 500` non-spasi), dan `diperbarui_pada` (`timestamptz`); RLS aktif dengan `GRANT SELECT` (`pengaturan_sistem_select`) untuk `anon`/`authenticated`, sedangkan mutasi hanya melalui `ubah_maintenance_admin()`.

---

### 4.3 Kebijakan Keamanan (RLS, Storage, Trigger, dan RPC)

1. **RLS dan Hak Kolom:** Seluruh `14` tabel pada schema `public` mengaktifkan `ENABLE ROW LEVEL SECURITY`. Terdapat `12` tabel data milik pengguna yang akses `anon`-nya dicabut: `10` tabel (`profil_pengguna`, `tugas`, `dokumen`, `pesan_chat`, `umpan_balik`, `periode_semester`, `mata_kuliah`, `notifikasi_pengguna`, `agenda_akademik`, `riwayat_aktivitas`) memiliki kolom `user_id` langsung dengan *policy* `(select auth.uid()) = user_id AND (select public.sesi_aktif())` (`mata_kuliah`, `tugas`, `dokumen`, dan `agenda_akademik` juga memvalidasi pemilik relasi), sedangkan `2` tabel lainnya (`potongan_dokumen` dan `tugas_dokumen`) tidak memiliki `user_id` langsung dan menggunakan *policy* `EXISTS` melalui tabel induknya. Dua tabel lainnya memiliki fungsi dan kebijakan berbeda: `admin_pahamin` bersifat *default-deny*, sedangkan `pengaturan_sistem` hanya mengizinkan `SELECT` publik (`ubah_maintenance_admin()` untuk tulis). `GRANT` dibatasi per kolom (misal `profil_pengguna` hanya boleh *update* `diperbarui_pada` dan `preferensi`).
   - *Replay* deterministik atas 11 berkas migrasi repository mendefinisikan `14` pernyataan aktivasi RLS, `18` *policy* pada tabel `public`, dan `4` *policy* Storage (`pdf_insert`, `pdf_select`, `pdf_delete`, `pdf_update`). Sumber audit melaporkan pemeriksaan katalog historis `14/14` tabel `rls=true` pada `2026-12-27`, tetapi audit statis saat ini tidak menjalankan kueri terhadap database produksi/`live`. Uji transaksi dua akun pada seluruh `14` tabel tetap `NOT RUN`; bukti historis enam tabel (`v1.0.0`) tidak digeneralisasi.
2. **Klasifikasi Trigger, Fungsi SQL, dan RPC dari 11 Migrasi (`13` Trigger Aktif dan `21` Fungsi SQL Unik dari `22` Deklarasi):**
   - **Trigger Aktif (`13` total = `12` pada `public.*` ditambah `1` pada `auth.users`):**
     - *Schema `public` (`12` trigger):* `dokumen_kuota`, `dokumen_hapus_file`, `dokumen_bukti_unggah`, `dokumen_arsip_guard` (pada `public.dokumen`); `tugas_diperbarui`, `tugas_selaraskan_status`, `tugas_anti_siklus` (pada `public.tugas`); `streak_setelah_chat`, `streak_setelah_hapus_chat` (pada `public.pesan_chat`); `profil_diperbarui` (pada `public.profil_pengguna`); `periode_semester_diperbarui` (pada `public.periode_semester`); dan `agenda_akademik_diperbarui` (pada `public.agenda_akademik`). *(Catatan: 11 migrasi memuat 4 pernyataan `DROP TRIGGER IF EXISTS` sebelum pembuatan ulang, sehingga jumlah aktif bersih adalah `13`, bukan `12` sebagaimana catatan revisi `2.1.0`.)*
     - *Schema `auth` (`1` trigger):* `saat_akun_dibuat` pada `auth.users` → memanggil `public.buat_profil()`.
   - **Fungsi *Trigger* Internal (`9` fungsi unik; pemisahan status `REVOKE ALL` berdasarkan DDL migrasi):**
     - **Memiliki `REVOKE ALL ... FROM public, anon, authenticated` eksplisit (`6` fungsi):** `buat_profil()`, `perbarui_streak_belajar()`, `cegah_siklus_tugas()` (`SECURITY DEFINER`), serta `catat_waktu_perubahan()`, `selaraskan_status_tugas()`, dan `periksa_arsip_dokumen()` (`SECURITY INVOKER`).
     - **Tidak memiliki `REVOKE ALL` eksplisit di berkas migrasi (`3` fungsi):** `periksa_kuota_dokumen()` *(didefinisikan `2×`: `202611180001_forms.sql` lalu ditimpa `202612260002_p1_features.sql`, penyebab selisih `22` deklarasi `CREATE FUNCTION` vs `21` nama unik)*, `cegah_file_yatim()` (`202611180001_forms.sql`), dan `periksa_bukti_unggah()` (`202611180002_upload_receipts.sql`, ketiganya `SECURITY INVOKER`). Secara sintaksis SQL, tipe kembali `RETURNS trigger` membuat fungsi tidak dapat dipanggil langsung melalui kueri `SELECT`/PostgREST RPC biasa seperti fungsi skalar/tabel; meskipun demikian, tanpa `REVOKE ALL FROM PUBLIC`, hak bawaan PostgreSQL pada `PUBLIC` tetap tercatat di definisi migrasi sehingga status keamanan ketiganya dicatat apa adanya tanpa mengklaim pencabutan eksplisit maupun jaminan aman semata karena bertipe `RETURNS trigger`.
   - **Fungsi *Helper* RLS dan Kalkulasi Internal (`3` fungsi unik):**
     - *Helper Evaluasi RLS (`2`, `SECURITY DEFINER`, `set search_path = ''`):* `sesi_aktif()` dan `tugas_milik_pengguna(p_tugas_id)` memiliki `REVOKE ALL FROM public, anon; GRANT EXECUTE TO authenticated` agar dapat dievaluasi kebijakan RLS. Karena berada di schema `public` dan memiliki izin `authenticated`, secara teknis endpoint RPC PostgREST tetap dapat memanggil keduanya apabila schema `public` diekspos API, meski peran rancangannya murni sebagai *helper* RLS internal.
     - *Helper Kalkulasi Internal (`1`, `SECURITY INVOKER`, `set search_path = ''`):* `hitung_streak_belajar(p_user_id)` mencabut seluruh hak melalui `REVOKE ALL FROM public, anon, authenticated` dan hanya dipanggil oleh *trigger* `perbarui_streak_belajar()`.
   - **Fungsi RPC yang Dapat Dipanggil Melalui API (`9` RPC):**
     - `cari_potongan(p_dokumen_id, p_embedding, p_limit)` — `SECURITY INVOKER` (`GRANT EXECUTE TO authenticated`, dipanggil FastAPI `SupabaseClient.search_similar_chunks()`).
     - `akses_admin()`, `ringkasan_admin()`, `pengguna_admin(p_cari, p_offset)`, `umpan_balik_admin(p_jenis, p_tanggal, p_offset)`, `ubah_status_admin(p_id, p_status)`, `ubah_maintenance_admin(p_aktif, p_pesan)`, dan `monitoring_admin()` — `SECURITY DEFINER` (`GRANT EXECUTE TO authenticated`, wajib memeriksa `public.akses_admin()`, `set search_path = ''`, dipanggil Next.js `admin/actions.ts`, `lib/supabase/admin.ts`, `AdminContent.tsx`).
     - `status_maintenance()` — `SECURITY DEFINER` (`REVOKE ALL FROM public; GRANT EXECUTE TO anon, authenticated`) mengembalikan `{aktif, pesan, diperbarui_pada}` untuk `web/lib/admin/maintenance.ts` (`proxy.ts`) dan `AdminContent.tsx`.
   - **Batas Pembuktian dan Kesimpulan Objek SQL:** (a) Rincian objek dan hak eksekusi `REVOKE`/`GRANT` di atas disimpulkan **hanya berdasarkan inspeksi DDL `11` berkas migrasi lokal** (`backend/supabase/migrations/*.sql`) serta *replay* lokal deterministik (`14` tabel, `18+4` *policy*, `13` *trigger*, `21` fungsi unik); (b) status katalog database aktual pada lingkungan *live* hanya memiliki catatan laporan historis `2026-12-27` (audit saat ini tidak menginspeksi `pg_proc`, `information_schema.routine_privileges`, maupun konfigurasi eksposur schema API PostgREST pada Supabase terkelola secara langsung); dan (c) eksekusi *runtime* belum teruji merata (`monitoring_admin`, `status_maintenance`, `ubah_maintenance_admin`, dan `cegah_siklus_tugas` pada lingkungan *live* masih `NOT RUN`).
3. **Bucket Storage Privat `dokumen-pdf`:** `public = false`, batas ukuran 5 MB, MIME `application/pdf`; memiliki 4 *policy* (`pdf_insert`, `pdf_select`, `pdf_delete`, dan `pdf_update` dari migrasi P2) dengan prefiks `(storage.foldername(name))[1] = auth.uid()::text` dan `sesi_aktif()`.
4. **Utang Teknis Verifikasi:** Skrip `backend/supabase/queries/verifikasi_crud_dan_rls.sql` saat ini baru mencakup 6 tabel awal dan perlu diperluas agar mencakup seluruh 14 tabel saat verifikasi transaksi 2-akun *live*.

---

## 5. Kontrak Antarmuka API, Edge Functions, dan RPC

**ID Dokumen Bagian:** `DES-API-001`  
**Versi Bagian (Konsolidasi Induk):** `2.6.0` *(metadata dokumen induk `2.6.0`; [api-contract.md](api-contract.md) modular `2.4.2` dengan baseline isi teknis `v2.1.0`)*\
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Sumber Kebenaran Kode:** `api/routers/*.py`, `api/schemas.py`, `web/app/api/**`, `web/lib/ai/gateway.ts`, `web/lib/tasks/task-gateway.ts`, `backend/supabase/functions/*/index.ts`, dan `backend/supabase/migrations/*.sql`

---

### 5.1 Konvensi dan Header Lintas-Layanan

1. **Pola Gerbang Layanan (`DD-01`):** Browser memanggil `/api/ai/*` atau `/api/tasks/*` di Next.js dengan *cookie* SSR, `Content-Type: application/json`, dan `Origin` yang sama. Browser **tidak** memanggil FastAPI secara langsung.
2. **Autentikasi dan Skema FastAPI:** Semua *endpoint* FastAPI (kecuali `GET /health`) mewajibkan `Authorization: Bearer <Supabase JWT>` dan memvalidasi JSON melalui Pydantic `StrictModel` (`extra="forbid"`, penamaan `snake_case`).
3. **Perbedaan Dua Gerbang (`gateway.ts` vs `task-gateway.ts` — Temuan Audit):**
   - `web/lib/ai/gateway.ts` (`/api/ai/*`, *timeout* `65.000 ms`) membuat dan meneruskan `X-Request-ID`, `Retry-After`, serta `Cache-Control: no-store`. Format galatnya `{ status: "error", code, message, request_id }`. Gerbang ini mewajibkan env Supabase dan memakai bawaan `FASTAPI_URL` `http://127.0.0.1:8000`.
   - `web/lib/tasks/task-gateway.ts` (`/api/tasks/*`, *timeout* `20.000 ms` untuk *parse* dan `45.000 ms` untuk *recommend*; rute `/api/tasks/confirm` dihapus per `ADR-13` `Accepted` Opsi A) mewajibkan `FASTAPI_URL` eksplisit. Jika `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` tersedia, gerbang memanggil `getUser()` lalu `getSession()` dan mengembalikan `401` bila sesi tidak valid; jika kedua variabel itu kosong, pemeriksaan dilewati. Header `Authorization: Bearer` hanya dikirim bila `session.access_token` tersedia. Format galatnya `{ detail, issues? }` tanpa `X-Request-ID`, `Cache-Control: no-store`, atau `Retry-After`.

---

### 5.2 Katalog Endpoint FastAPI (`api/`)

#### 5.2.1 `GET /health`
- **Tujuan:** Pengecekan kesehatan server FastAPI dan penyedia AI aktif (`Ollama`/`Gemini`) tanpa memverifikasi sesi.
- **Auth / Authorization:** Publik (non-sensitif).
- **Request / Response (`HealthResponse`, `200 OK`):**
  ```json
  { "status": "ok", "ollama": "up" }
  ```
  Nilai `ollama`: `"up"` | `"down"` *(di-reuse untuk status `GeminiClient.is_healthy()` juga)*.
- **FR / Komponen:** Ops / `api/routers/health.py`.

#### 5.2.2 `GET /llm/limits`
- **Tujuan:** Mengembalikan identitas penyedia AI aktif, model, kapasitas konteks, batas karakter, dan kuota pembatas laju permintaan (`FR-ADM-02`, `FR-PRIV-03`).
- **Auth / Header:** `Authorization: Bearer <JWT>`, opsional `X-Request-ID`.
- **Pembatas Laju:** Tidak dibatasi *bucket* pembatas laju permintaan.
- **Response (`LlmLimits`, `200 OK`):**
  ```json
  {
    "provider": "ollama",
    "model": "qwen2.5:3b",
    "context_tokens": 4096,
    "question_chars": 1000,
    "chat_per_minute": 20,
    "pdf_per_minute": 5
  }
  ```
- **Error:** `401 AUTH_INVALID`. **FR / Komponen:** `FR-ADM-02`, `FR-PRIV-03` / `api/routers/chat.py`, `web/app/api/ai/limits/route.ts`.

#### 5.2.3 `POST /documents/process`
- **Tujuan:** Memvalidasi biner PDF dari Storage, mengunci status dokumen (`PROCESSING`), lalu mengekstrak dan menanam *embedding* `768d` (asinkron `202` atau sinkron jika `PROCESS_PDF_SYNC=true`).
- **Auth / Pembatas Laju:** `Authorization: Bearer <JWT>`, `require_process_user` (**5/menit** per `user_id`).
- **Permintaan (`ProcessDocumentRequest`):** `{ "document_id": "UUID", "reprocess": false, "bump_version": false }` *(P2 menambah `bump_version`)*.
- **Respons (`ProcessDocumentResponse`, `202 Accepted`):** `{ "document_id": "UUID", "status": "processing" }`.
- **Validasi dan Galat:**
  - `400 INVALID_PDF` (HTTP seragam untuk bukan `%PDF-`, rusak, terenkripsi, kosong, `< 100` char — sementara basis data `dokumen.kode_error` mencatat kode granular `ENCRYPTED`/`EMPTY`/`NO_TEXT`/`INVALID_PDF`).
  - `401 AUTH_INVALID`, `404 NOT_FOUND` (dokumen/berkas tidak ada atau milik pengguna lain).
  - `409 DOCUMENT_ARCHIVED` | `DOCUMENT_ALREADY_PROCESSING` | `FILE_REUPLOAD_REQUIRED`.
  - `413 FILE_TOO_LARGE` (`> 5 MB`), `422 VALIDATION_ERROR`, `429 RATE_LIMITED` + `Retry-After`, `503 UPSTREAM_UNAVAILABLE`.
- **FR / Komponen:** `FR-DOC-02..08, 11, 15..17` / `DocumentProcessingService`.

#### 5.2.4 `POST /documents/{document_id}/summary`
- **Tujuan:** Mengembalikan ringkasan ter-*cache* secara instan tanpa memotong kuota pembatas laju, atau membangkitkan/meregenerasi ringkasan aman injeksi.
- **Auth / Pembatas Laju:** `get_current_user` JWT; pembatas laju **`summary` (`5/menit`)** ditegakkan di dalam `SummaryService.get_summary()` **hanya saat *cache miss* / `regenerate=true`**.
- **Path / Body:** `document_id: UUID`; body opsional (`SummaryRequest`): `{ "regenerate": false }`.
- **Response (`SummaryResponse`, `200 OK`):**
  ```json
  {
    "status": "success",
    "summary": "Ringkasan materi...",
    "key_points": ["Poin kunci 1", "Poin kunci 2"],
    "generated_at": "2026-12-27T08:00:00+00:00",
    "cached": false
  }
  ```
- **Error:** `401 AUTH_INVALID`, `404 NOT_FOUND`, `409 DOCUMENT_NOT_READY` | `DOCUMENT_ARCHIVED`, `422 VALIDATION_ERROR`, `429 RATE_LIMITED`, `500 INTERNAL_ERROR` (gagal JSON 2x), `503 UPSTREAM_UNAVAILABLE`.
- **FR / Komponen:** `FR-SUM-01..05` / `SummaryService`.

#### 5.2.5 `POST /documents/{document_id}/extract-tasks`
- **Tujuan:** Mengekstrak draf tugas dan jadwal ujian eksplisit dari maks `16` potongan pertama dokumen berstatus `READY` (maks `20` item draf HITL).
- **Auth / Pembatas Laju:** `get_current_user` JWT + `enforce_rate_limit("extract", ..., 5)` di dalam `TaskExtractionService`.
- **Path / Body:** `document_id: UUID`; body opsional (`ExtractTasksRequest`): `{ "today": "2026-12-27", "timezone": "Asia/Jakarta" }`.
- **Response (`ExtractTasksResponse`, `200 OK`):**
  ```json
  {
    "document_id": "UUID",
    "status": "draft",
    "persisted": false,
    "items": [
      {
        "title": "Kumpulkan Laporan Basis Data",
        "quadrant": "DO",
        "deadline": "2026-12-30",
        "kind": "task",
        "source_page": 2,
        "reason": "Tercantum tenggat pengumpulan."
      }
    ],
    "note": null
  }
  ```
- **Error:** `401`, `404`, `409 DOCUMENT_NOT_READY` | `DOCUMENT_ARCHIVED`, `422`, `429 RATE_LIMITED`, `500 INTERNAL_ERROR`, `503 UPSTREAM_UNAVAILABLE`.
- **FR / Komponen:** `FR-AI-01` / `TaskExtractionService`.

#### 5.2.6 `POST /chat`
- **Tujuan:** Menjawab pertanyaan pembelajaran berbasis RAG terhadap satu dokumen aktif yang `READY`, tidak diarsipkan, dan cocok penyedia *embedding*-nya (`BR-16`).
- **Auth / Pembatas Laju:** `require_chat_user` (**20/menit** per pengguna).
- **Request (`ChatRequest`):** `{ "document_id": "UUID", "question": "1..1000 char non-blank", "style": "santai|analogi|step-by-step" }`.
- **Response (`ChatResponse`, `200 OK`):**
  ```json
  {
    "status": "success",
    "answer": "Penjelasan berbasis materi pada Halaman 3.",
    "sources": [{ "potongan_id": "UUID", "halaman": 3 }]
  }
  ```
  Jika tidak ada konteks relevan: `status: "insufficient_context"`, `answer: "Informasi tersebut tidak ditemukan dalam materi."`, `sources: []`.
- **Error:** `401`, `404`, `409 DOCUMENT_NOT_READY` | `DOCUMENT_ARCHIVED` | `EMBED_PROVIDER_MISMATCH`, `422`, `429`, `503`.
- **FR / Komponen:** `FR-CHAT-01..09`, `BR-04,16` / `RagChatService`.

#### 5.2.7 `POST /tasks/parse`
- **Tujuan:** Memilah kalimat bahasa natural menjadi draf tugas terstruktur (`ParsedTaskItem[]`).
- **Auth / Rate Limit:** `require_chat_user` (**20/menit** per user — *catatan audit: memakai kuota chat 20/mnt, bukan 5/mnt*).
- **Request (`TaskParseRequest`):** `{ "text": "1..1000 non-blank", "today": "YYYY-MM-DD", "timezone": "Asia/Jakarta" }`.
- **Response (`TaskParseResponse`, `200 OK`):** `{ "tasks": [{ "title": "...", "quadrant": "DECIDE", "deadline": "YYYY-MM-DD"|null, "reason": "..." }] }`.
- **Error:** `401`, `422`, `429`, `503 UPSTREAM_UNAVAILABLE` (Next.js fallback ke `parseTasksLocally`).
- **FR / Komponen:** `FR-TASK-13` / `api/routers/tasks.py`.

#### 5.2.8 `POST /tasks/recommend` *(Paket P2)*
- **Tujuan:** Menganalisis maksimal `50` tugas aktif dan `30` jadwal ujian untuk memberi rekomendasi urutan serta penyesuaian kuadran (*Human-in-the-Loop*, `persisted=false`).
- **Auth / Pembatas Laju:** `require_recommend_user` (**5/menit** per pengguna).
- **Request (`TaskRecommendRequest`):** `tasks` (`1..50`: `task_id`, `title`, `current_quadrant`, `deadline?`, `estimasi_menit?` `5..1440`, `prerequisite_title?`, `prerequisite_done?`, `status?: "TODO"|"IN_PROGRESS"`), `exams` (`0..30`), `today`, `timezone`.
- **Response (`TaskRecommendResponse`, `200 OK`):** `{ "status": "draft", "persisted": false, "source": "ai"|"local", "recommendations": [...], "note": "..." }`.
- **Catatan Audit (`BR-24`):** Jika panggilan LLM gagal/JSON rusak, fungsi mengembalikan `200 OK` dengan `source="local"` (tidak melempar 503).
- **FR / Komponen:** `FR-AI-02` / `recommend_service.py`.

#### 5.2.9 `[Removed — ADR-13 Accepted (Opsi A)] POST /tasks/confirm`
- **Status Implementasi Aktual (`2026-12-30`):** Sesuai keputusan resmi **`ADR-13` (`Accepted`, Opsi A)**, rute *proxy* mati `web/app/api/tasks/confirm/route.ts` dan panggilan HTTP `fetch("/api/tasks/confirm")` telah dihapus. `useTaskDraftStore.confirmDraft()` memvalidasi draf secara lokal dengan Zod (`confirmTasksRequestSchema` dan `validateTaskTitle`) lalu menyimpan langsung ke Supabase melalui `useMatrixStore.addTask()` (`Next.js → Supabase`, RLS aktif).
- **Kontrak Perilaku Terverifikasi (`F05: RESOLVED` pada level unit/arsitektur):**
  1. *Jalur resmi tunggal:* Tidak ada lagi lalu lintas HTTP `404` ke FastAPI; seluruh metadata (`id: item.clientId`, `judul`, `quadrant`, `deadline`, `confirmPastDeadline`, `matkulId`) langsung diteruskan ke `addTask()`.
  2. *Partial failure & `syncTaskLinks()`:* Perulangan sekuensial mencatat item yang berhasil ke `savedTaskIds` dan item yang gagal ke `failedItems`. `syncTaskLinks(taskId, [sourceDocId])` dijalankan untuk seluruh `savedTaskIds` (baik pada sukses penuh maupun *partial failure*), dan kegagalan `syncTaskLinks()` (`return false`) dilaporkan eksplisit via toast galat (tidak gagal diam-diam).
  3. *Cancellation & `clearDrafts()` concurrency:* `cancelConfirming()` membatalkan `AbortController` sambil mempertahankan `status: "confirming"` hingga `await addTask(...)` yang sedang berjalan selesai (mencegah tombol simpan aktif prematur); loop memeriksa `controller.signal.aborted` sebelum dan sesudah tiap `await addTask(...)`, menghentikan iterasi berikutnya, menyisakan item yang belum tersimpan di `draftTasks`, tidak memanggil navigasi, dan menahan eksekusi paralel via `activeConfirmRun`. `clearDrafts()` menaikkan `currentConfirmRunId` sehingga operasi *in-flight* tidak menghidupkan kembali draf yang sudah dibuang.
  4. *Idempotensi terverifikasi & retry manual:* `addTask()` menerima `id: item.clientId` sebagai `tugas_id` deterministik. Saat terjadi PostgreSQL `23505`, `addTask()` memverifikasi baris melalui `SELECT` pada `public.tugas` dengan `.eq("tugas_id", taskId).eq("user_id", userId)` (RLS aktif) dan memastikan atribut inti (`judul`, `mendesak`, `penting`, `tenggat`, `matkulId`) cocok sebelum menyinkronkan `diperbaruiPada` dan mengembalikan `true`; jika tidak ditemukan atau tidak cocok, state di-*rollback* dan mengembalikan `false`. Tidak ada *auto-retry*; *retry* manual hanya memproses sisa `draftTasks`.
  5. *Batas bukti:* Seluruh `20/20` unit test di `web/lib/stores/__tests__/composer-task-mode.test.ts` telah lulus (`2026-12-30`, total `224/224` PASS), sedangkan uji persistensi *live* Supabase tetap berstatus **`NOT RUN`** sebagai bagian dari `F01`.

---

### 5.3 Ringkasan Penangan Rute Next.js (`web/app/`)

| Rute | Auth dan CSRF | Target Backend | Timeout | Keterangan |
|---|---|---|---|---|
| `GET /auth/callback` | Publik PKCE `code` | Supabase Auth + `profil_pengguna` `UPDATE` | Bawaan | Pengalihan aman `resolveSafeRedirectPath(next)` |
| `GET /api/ai/limits` | `getUser()` (kecuali env kosong) | `GET /llm/limits` | `4s` | *Fallback* bawaan `{provider:"ollama"}`; `Cache-Control: no-store` |
| `POST /api/ai/process` | CSRF + `getUser()` | `POST /documents/process` | `65s` | Zod `processDocumentSchema` (`bump_version`) |
| `POST /api/ai/summary/[document_id]` | CSRF + `getUser()` | `POST /documents/{id}/summary` | `65s` | Validasi path UUID; *body* kosong diizinkan |
| `POST /api/ai/extract-tasks/[document_id]` | CSRF + `getUser()` | `POST /documents/{id}/extract-tasks` | `65s` | Validasi path UUID; *body* kosong diizinkan |
| `POST /api/ai/chat` | CSRF + `getUser()` | `POST /chat` | `65s` | Zod `chatRequestSchema` (`1..1000` char) |
| `POST /api/tasks/parse` | CSRF + `getUser()`* | `POST /tasks/parse` | `20s` | *Lewati auth bila env Supabase kosong |
| `POST /api/tasks/recommend` | CSRF + `getUser()`* | `POST /tasks/recommend` | `45s` | Paket `P2` *(rute `/api/tasks/confirm` dihapus per `ADR-13` Opsi A)* |

---

### 5.4 Supabase Edge Functions dan RPC SQL

#### 5.4.1 Edge Functions (`backend/supabase/functions/`)
1. **`POST /functions/v1/admin-pengguna`:** Auth `Bearer JWT` -> cek `getUser()` (`401`) dan RPC `akses_admin()` (`403`). *Payload* diskriminasi: `action="create"` (`fullName`, `email`, `password` memenuhi `BR-19`) atau `action="delete"` (`id` UUID; tolak hapus diri sendiri/sesama admin dan tolak jika memiliki objek *bucket* `dokumen-pdf`). **Catatan Audit:** Kegagalan validasi Zod atau aturan bisnis mengembalikan **HTTP `200`** dengan `{ "message": "..." }` (sukses: `{ "message": null }`).
2. **`POST /functions/v1/hapus-akun-mandiri`:** Auth `Bearer JWT` -> cek `getUser()` dan `sesi_aktif()` (`401`), validasi `{ "confirmation": "HAPUS AKUN" }` (`400`), tolak akun admin (`403`), hapus loop objek *bucket* `dokumen-pdf/{user_id}/*` (`500` jika gagal), lalu `auth.admin.deleteUser(user.id)` -> `200 { "ok": true, "message": null }`.

#### 5.4.2 Fungsi RPC PostgreSQL (`9` RPC API dari Total `21` Fungsi SQL Unik; lihat `§4.3` untuk `12` Fungsi Trigger/Helper)
| Nama RPC | Akses | Parameter dan Keluaran | Keterangan |
|---|---|---|---|
| `cari_potongan(p_dokumen_id, p_embedding, p_limit)` | `authenticated` (`INVOKER`) | `potongan_id`, `halaman`, `isi`, `similarity` (maks 5) | Dipanggil FastAPI `SupabaseClient.search_similar_chunks()` |
| `akses_admin()` | `authenticated` (`DEFINER`) | `boolean` | Verifikasi `sesi_aktif()` dan keanggotaan `admin_pahamin` |
| `ringkasan_admin()` | `authenticated` (`DEFINER`) | `jsonb {pengguna, tugas, selesai, pdfSiap, pdfGagal, bugTerbuka}` | Cek `akses_admin()`, selain itu SQL `42501` |
| `pengguna_admin(p_cari, p_offset)` | `authenticated` (`DEFINER`) | Tabel `(id, nama, email, terdaftar, tugas, dokumen, isAdmin)` limit `21` | `21` baris dipakai Next.js untuk mendeteksi `hasNextPage` (`PAGE_SIZE = 20`) |
| `umpan_balik_admin(p_jenis, p_tanggal, p_offset)` | `authenticated` (`DEFINER`) | Tabel `(id, jenis, isi, status, dibuat_pada)` limit `21` | Filter `jenis` dan tanggal `Asia/Jakarta` |
| `ubah_status_admin(p_id, p_status)` | `authenticated` (`DEFINER`) | `void` | Memperbarui `umpan_balik.status` (`baru`/`diproses`/`selesai`) |
| `monitoring_admin()` | `authenticated` (`DEFINER`) | `jsonb {pdfErrors, totalChat, insufficientChat, totalUkuranPdf, totalPotongan}` | Cek `akses_admin()` (`42501`); rincian `kode_error` PDF `FAILED` dan rasio *chat* |
| `status_maintenance()` | `anon`, `authenticated` (`DEFINER`) | `jsonb {aktif, pesan, diperbarui_pada}` | Dibaca `web/proxy.ts` (*cache* TTL `10s`) dan `/maintenance` |
| `ubah_maintenance_admin(p_aktif, p_pesan)` | `authenticated` (`DEFINER`) | `jsonb {aktif, pesan, diperbarui_pada}` | Cek `akses_admin()` (`42501`); validasi pesan `<= 500` non-spasi |

---

## 6. Perancangan Alur Proses dan Pipeline AI

**ID Dokumen Bagian:** `DES-PRC-001`  
**Versi Bagian (Konsolidasi Induk):** `2.6.0` *(metadata dokumen induk `2.6.0`; [process-design.md](process-design.md) modular `2.4.2` dengan baseline isi teknis `v2.1.0`)*\
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Diagram Terkait:** [Diagram Urutan (*Sequence*)](../diagrams/sequence/core-flows.md) | [Diagram Aktivitas](../diagrams/activity/document-and-task-lifecycles.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

---

### 6.1 Alur Autentikasi dan Sesi (`FR-AUTH-01..07`)

1. **Email/Kata Sandi:** Klien memvalidasi formulir (`loginSchema`/`registerSchema`) memakai React Hook Form dan Zod (`validators.ts`), lalu memanggil `supabase.auth.signInWithPassword` atau `signUp`. Saat akun dibuat, *trigger* `buat_profil()` menambahkan baris `profil_pengguna`. Setelah masuk berhasil, `touchUserProfile()` menjalankan **`UPDATE` pada kolom `diperbarui_pada`** *(bukan `UPSERT`)* dan `resolvePostAuthDestination(next)` mengarahkan pengguna ke **`/ruang-paham?new=1`** (`POST_LOGIN_NEW_SESSION_PATH`).
2. **OAuth PKCE (`Google`/`GitHub`/`Discord`):** Browser memulai alur PKCE dengan URL kembali `/auth/callback?next=...`. Penangan `/auth/callback` menukar `?code=` lewat `exchangeCodeForSession(code)`, memperbarui `profil_pengguna.diperbarui_pada` via `UPDATE`, lalu mengarahkan ke `resolvePostAuthDestination(next)`.
3. **Proteksi Rute dan Tampilan Notebook Baru:** `web/proxy.ts` memeriksa `supabase.auth.getClaims()` pada rute terlindungi dan mengarahkan pengguna yang sudah masuk dari `/login`, `/register`, atau `/` ke `/ruang-paham?new=1`. Saat `?new=1` aktif, `RuangPahamPage` melewati pemuatan riwayat *chat* dan mengirim `initialSessionNew=true` ke `RuangPahamView`. Komponen itu memanggil `startNewSession()` sebelum `hydrate()` lalu membersihkan query lewat `window.history.replaceState(..., "/ruang-paham")`, sehingga tampilan membuka Notebook baru tanpa menghapus daftar PDF di bilah sisi. Pengguna tetap dapat membuka riwayat lama lewat `"Ruang Paham"` atau klik dokumen (`resumeSession()`). Halaman server juga memanggil `getAuthenticatedServerUser()` / `getUser()` untuk memverifikasi token ke server Auth.

---

### 6.2 Alur Matriks Tugas, Tenggat, dan Konkurensi (`FR-TASK-01..20`, `BR-01,05..08,21`)

1. **Pembuatan dan Parsing Bahasa Natural (`FR-TASK-01,12,13,17`):**
   - Formulir manual atau *popover* memvalidasi judul (`1..150` char), tenggat (tolak tanggal lampau bila `confirmPastDeadline` salah), estimasi durasi (`5..1440`), dan prasyarat anti-siklus (`wouldCreateDependencyCycle`).
   - Input bahasa natural memanggil `POST /api/tasks/parse` (atau jatuh ke `parseTasksLocally` berlabel `"Mode lokal"` saat 404/501/503/`TypeError`), menghasilkan draf di `useTaskDraftStore`. Saat konfirmasi, sesuai **`ADR-13` (`Accepted`, Opsi A)**, klien tidak lagi memanggil `/api/tasks/confirm`; `useTaskDraftStore.confirmDraft()` memvalidasi seluruh draf secara lokal dengan Zod lalu mengeksekusi `useMatrixStore.addTask()` secara sekuensial (Next.js -> Supabase) dengan `id: item.clientId` (verifikasi `23505` melalui `SELECT` ber-RLS + kecocokan atribut + sinkronisasi `diperbaruiPada`), penghentian aman `cancelConfirming()` & `clearDrafts()` (`activeConfirmRun` + `runId`), dan sinkronisasi `syncTaskLinks()` untuk seluruh item yang berhasil tersimpan (dengan notifikasi galat eksplisit bila tautan gagal). Seluruh `20/20` unit test lulus (`composer-task-mode.test.ts`), sementara uji *live* Supabase tetap `NOT RUN` (`F01`).
2. **Mutasi Optimistik, Penguncian Optimistis, dan Pengulangan (`FR-TASK-06,09,15,19,20`):**
   - `setTaskStatus` dan `updateTaskDetails` langsung memperbarui UI, lalu menjalankan `PATCH` bersyarat `.eq("diperbarui_pada", expectedUpdatedAt)`. *Trigger* SQL `selaraskan_status_tugas` menyinkronkan `selesai` dan `selesai_pada`, sedangkan *trigger* `cegah_siklus_tugas` memvalidasi graf prasyarat secara rekursif (`kedalaman < 50`).
   - Jika 0 baris terpembaruan padahal rekaman masih ada di basis data, `runTaskMutationWithLock` melakukan *rollback*, memuat ulang *state* server, dan menampilkan *toast* konflik `BR-21`.
   - Jika status menjadi `DONE` dan `aturanUlang` terisi, `matrix-store.ts` membersihkan `aturan_ulang` pada tugas lama dan menambahkan 1 instans tugas `TODO` baru dengan tenggat yang dimajukan (`mingguan` +7 hari, `bulanan` +1 bulan).
   - **Sinkronisasi Realtime (`useMatrixRealtime`):** Mendengarkan *event* `postgres_changes` tabel `tugas` tersaring `user_id=eq.${userId}` agar perubahan antartab tersinkron.

---

### 6.3 Alur Unggah, Pemrosesan, dan Versioning PDF (`FR-DOC-01..17`)

1. **Klien dan Pemeriksaan Awal:** `useRuangPahamStore.sendMessage` memvalidasi ukuran `<= 5 MB` dan ekstensi `.pdf`, memeriksa state persetujuan *cloud* (`CloudAiConsentDialog`) jika `aiMode.provider === "gemini"`. Pemeriksaan ini berada di klien; penegakan server ditunda dalam [catatan tindak lanjut persetujuan Cloud AI](../audit/AUD-03-follow-up.md). Alur klien berlanjut sebagai berikut:
   - Menyisipkan (`INSERT`) baris `public.dokumen` (`status_proses = 'PENDING'`, melewati *trigger* `periksa_kuota_dokumen` maks `10` aktif dan `30` total).
   - Mengunggah objek ke *bucket* `dokumen-pdf/{user_id}/{dokumen_id}.pdf`. Jika gagal, baris metadata `dokumen` ikut dihapus.
   - *(Untuk pembaruan versi PDF P2 via `updateDocumentVersion`)*: mengunggah menimpa objek via *policy* `pdf_update`, lalu memanggil `POST /api/ai/process` dengan `bump_version: true`.
2. **Ekstraksi dan Pemecahan Teks FastAPI (`api/services/pdf_service.py`):**
   - `prepare_processing()` mengunci status via `claim_document_processing` (`UPDATE ... WHERE status_proses IN (...)`). *(Catatan audit: saat `bump_version=true`, `versi+1` dan penghapusan cache `ringkasan` terjadi saat tahap klaim sebelum berkas diunduh)*.
   - Mengunduh berkas via Storage REST API memakai JWT pemilik (`download_pdf_bytes`), memvalidasi biner `%PDF-`, membuka via PyMuPDF, mengecek `is_encrypted`, `page_count > 0`, mengekstrak `<= 20` halaman pertama, serta mewajibkan `>= 100` karakter (`NO_TEXT` bila hasil pindai kosong). Kegagalan di tahap ini langsung menghapus objek Storage via `delete_storage_file` dan menandai `FAILED` permanen.
   - Memecah per halaman berdasarkan **perkiraan kata `int(len(text.split()) * 1.3)`** *(koreksi dokumentasi lama yang menyebut `tiktoken`)* dengan target `500` token dan tumpang tindih (*overlap*) `50`.
3. **Embedding dan Penyelesaian (`_embed_and_save`):**
   - Memanggil `AiClient.embed(..., is_query=False)` di balik `asyncio.Semaphore(1)` (prefiks `search_document: ` pada Ollama, atau `batchEmbedContents` `RETRIEVAL_DOCUMENT` berdimensi `768` ter-L2-*normalize* pada Gemini).
   - Mengganti seluruh baris `potongan_dokumen` (`replace_document_chunks`), menyimpan `status_proses = 'READY'` beserta `embed_provider` dan `embed_model` aktif. Browser memantau perubahan melalui pengecekan berkala (*polling*) tiap `2` detik (maks `60` kali), sementara pekerjaan `pg_cron` membersihkan `PROCESSING > 10` menit menjadi `TIMEOUT`.

---

### 6.4 Alur Ringkasan, Pipeline RAG, dan Asistensi AI (`FR-SUM-*`, `FR-CHAT-*`, `FR-AI-*`)

1. **Ringkasan (`SummaryService`):** Cek kepemilikan dan status `READY`. Jika `regenerate=false` dan *cache* `dokumen.ringkasan` valid, kembalikan langsung (`cached=true`) tanpa pembatas laju permintaan. Jika perlu generasi baru: pastikan `!diarsipkan`, terapkan pembatas laju `"summary"` (`5/mnt`), susun konteks langsung bila `<= 3000` estimasi token atau *map-reduce* 4 *chunk* per kelompok bila melebihi, bungkus ke `<konteks>` *JSON-escaped* (`\u003c`/`\u003e`), hasilkan JSON `SummaryPayload` (ulangi maks `1x`), sanitasi skrip, dan simpan ke `dokumen`.
2. **Tanya Jawab RAG (`RagChatService`):** Cek `READY`, `!diarsipkan`, pembatas laju `20/mnt`, dan cocokkan `(embed_provider, embed_model)` dokumen terhadap server aktif (`409 EMBED_PROVIDER_MISMATCH`).
   - *Pemilihan Konteks (`_select_relevant_chunks`):*
     1. Jika kueri masuk `OVERVIEW_PHRASES` dan bebas `INJECTION_GUARD_TERMS` → ambil `sample_representative_chunks` (maks `5` *chunk*).
     2. Selain itu → *embed* kueri (`is_query=True`) → panggil RPC `cari_potongan(p_dokumen_id, p_embedding, 5)` → saring `similarity >= SIMILARITY_THRESHOLD` (`0.65`).
     3. Jika tidak ada yang lolos ambang → jalankan cadangan kata kunci `select_keyword_fallback_chunks` (`rag_retrieval.py`).
     4. Jika tetap kosong → simpan pesan dan langsung kembalikan `insufficient_context` **tanpa memanggil LLM**.
   - *Generasi dan Sanitasi:* Kirim `<konteks>` dan `style` (`santai`, `analogi`, `step-by-step`) ke LLM (`temperature = 0.2`, `num_ctx = 4096`), sanitasi tag HTML/skrip, verifikasi sitasi halaman (`_sanitize_answer_citations` menghapus `"Halaman N"` yang tidak termasuk dalam `allowed_pages`), simpan `user` dan `assistant` beserta `versi_dokumen` (memicu *trigger* *streak* `perbarui_streak_belajar`).
3. **Ekstraksi dan Rekomendasi AI (`TaskExtractionService`, `recommend_tasks_with_ai`):**
   - `/extract-tasks`: ambil maks **`16` *chunk* awal** PDF `READY`, format `<konteks>` *JSON-escaped* beserta `today` dan `timezone`, validasi JSON (ulangi 1x), buang judul terindikasi pola injeksi (`INJECTION_TITLE_PATTERNS`), batasi `source_page`, batasi maks `20` item, dan kembalikan `persisted=false`.
   - `/tasks/recommend`: kirim `<data>` ter-*escape* berisi daftar tugas (`1..50`) dan jadwal ujian (`<= 30`), validasi keluaran atau mekanisme cadangan `_local_fallback_recommendations`, dan kembalikan `persisted=false`.
4. **Pergantian Penyedia AI (`AiClient`):** Pengaturan `AI_PROVIDER=ollama` vs `AI_PROVIDER=gemini` menentukan instans klien di `create_ai_client()`. Karena kedua model menghasilkan `vector(768)` tetapi berbeda ruang makna semantik, dokumen lama tetap aman berkat penjagaan `embed_provider`/`embed_model` (`BR-16`).

---

### 6.5 Alur Panel Admin dan Umpan Balik (`FR-ADM-01..04`, `FR-SET-07`)

1. **Umpan Balik Mahasiswa (`/bantuan`):** Validasi Zod `feedbackSchema` (`bug`/`feedback`, `5..2000` char) → `INSERT` langsung ke `public.umpan_balik` (`status` bawaan `'baru'`) dengan RLS pemilik.
2. **Operasi Panel Admin (`/admin`) dan Mode Pemeliharaan (`/maintenance`):**
   - Admin masuk melalui formulir `/login` (`LoginForm` -> `establishAdminSessionFromLogin`), OAuth `/auth/callback`, maupun formulir langsung `/admin` (`AdminLoginForm`, tanpa pemicu `5×` klik logo di antarmuka reguler) → dilindungi `isAdminLoginRateLimited` (`5` gagal / `15` mnt per IP) → memverifikasi `PAHAMIN_ADMIN_EMAIL` (`isConfiguredAdminEmail`) dan RPC `akses_admin()` (`verifyAdminToken` / `signInWithPassword` atau `timingSafeSecretEqual` di demo lokal) → menerbitkan *cookie* `httpOnly` `sameSite=strict` `path=/` (`ADMIN_COOKIE_OPTIONS`), mengarahkan ke `/admin`, serta membersihkan *cookie* admin dan sesi SSR saat `logoutAdmin`.
   - `AdminContent` memverifikasi sesi via `getAdminSession()`, memanggil paralel `ringkasan_admin()` dan `monitoring_admin()` (`SummaryPanel`, `LlmLimits` Bearer token, dan `AdminMonitoringSection` cek `/health`), serta `pengguna_admin()`, `umpan_balik_admin()`, atau `status_maintenance()`.
   - Mutasi: `updateFeedbackStatus` memanggil RPC `ubah_status_admin`; `updateMaintenanceSettings` memanggil `ubah_maintenance_admin` dan `clearMaintenanceCache()`; `createUser`/`deleteUser` memanggil Edge Function `admin-pengguna`. Saat `maintenance.aktif = true`, `web/proxy.ts` (memakai *cache* TTL `10s`) mengarahkan rute non-`/admin`, non-`/maintenance`, dan non-`/api` ke `/maintenance` kecuali pengakses membawa token admin sah.

---

## 7. Perancangan Keamanan dan Privasi

**ID Dokumen Bagian:** `DES-SEC-001`  
**Versi Bagian (Konsolidasi Induk):** `2.6.0` *(metadata dokumen induk `2.6.0`; diselaraskan dengan [security-design.md](security-design.md) `v2.5.1`)*\
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

---

### 7.1 Kontrol Keamanan yang Sudah Diterapkan (*Implemented Controls*)

| Area Keamanan | Kontrol Aktual di Kode | Lokasi Bukti Aktual |
|---|---|---|
| **Autentikasi dan Sesi** | *Cookie* sesi SSR pengguna biasa dikelola melalui `@supabase/ssr` (`createBrowserClient` & `createServerClient`) dengan nol JWT di `localStorage` (`safe-storage.ts`), pemeriksaan sesi di `web/proxy.ts` (`getClaims()`, melewatkan `POST`/`Next-Action` pada `AUTH_PATHS` agar Server Action masuk selesai sebelum pengalihan), dan Server Components (`getUser()`). **Catatan keterbatasan cookie sesi (`G-SEC-08`):** konfigurasi aktual cookie sesi pengguna biasa **tidak menetapkan `httpOnly: true`** (default `@supabase/ssr`: `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari; `Secure` belum ditetapkan secara eksplisit; *header* *runtime* hosting belum diverifikasi). Kebijakan kompleksitas sandi (`8..72` char + huruf besar + kecil + angka) seragam di `registerSchema`, `ResetPasswordForm`, `adminUserSchema`, dan Edge Function `admin-pengguna`. Proteksi *open redirect* melalui `resolveSafeRedirectPath`. | `web/lib/supabase/client.ts`, `web/lib/supabase/server.ts`, `web/proxy.ts`, `web/lib/schemas/auth.ts`, `web/lib/validators.ts`, `web/app/auth/callback/route.ts` |
| **Otorisasi dan Row Level Security (RLS)** | Seluruh **14 tabel** `public` (termasuk `pengaturan_sistem` pada `202612270001`) mengaktifkan `ENABLE ROW LEVEL SECURITY` (`18` *policy* `public` dari replay 11 migrasi; laporan katalog historis `2026-12-27` mencatat `rls=true`, sedangkan isolasi transaksi 2 akun pada seluruh `14` tabel masih `NOT RUN`). Pada tabel data pengguna, akses `anon` dicabut, mensyaratkan `auth.uid() = user_id AND sesi_aktif()`, memverifikasi pemilik relasi, serta membatasi hak akses tingkat kolom; `pengaturan_sistem` hanya membuka `SELECT` publik dan mutasi melalui RPC admin. | `backend/supabase/migrations/202611180001..202612270001` |
| **Anti-Enumerasi dan Kepemilikan** | `SupabaseClient.get_owned_document()` menyamakan dokumen milik akun lain dengan `404 NOT_FOUND` (`DD-04`). *Bucket* Storage `dokumen-pdf` bersifat privat dengan prefiks `{auth.uid()}/*` (`pdf_insert/select/update/delete`). | `api/clients/supabase_client.py`, `202611180001_forms.sql`, `202612260003_p2_features.sql` |
| **Perlindungan Hak Admin (`/admin`)** | Tabel `admin_pahamin` tertutup dari peran `anon` dan `authenticated`; semua RPC admin menggunakan `SECURITY DEFINER`, `set search_path = ''`, dan verifikasi `akses_admin()`. Panel memeriksa `PAHAMIN_ADMIN_EMAIL` (`isConfiguredAdminEmail`) dan `akses_admin()` paralel (`verifyAdminToken`), baik dari formulir `/admin` maupun penyatuan masuk `/login` (`establishAdminSessionFromLogin`) dan `/auth/callback`, memakai pembatas laju `5/15m` per IP serta `timingSafeSecretEqual` (demo), menghapus pintasan klik logo `5x` dari UI umum, menerbitkan *cookie* admin **`pahamin-admin`** (`httpOnly: true`, `sameSite=strict`, `path=/`, `secure: true` saat `NODE_ENV=production`, `maxAge` mengikuti `session.expires_in`), dan memanggil `signOut({ scope: "local" })` di klien admin serta SSR saat `logoutAdmin`. Terpisah dari itu, mode demo lokal (`NODE_ENV=development` tanpa `PAHAMIN_ADMIN_EMAIL`) menggunakan *cookie* terpisah **`pahamin-admin-demo`** (`httpOnly: true`, `sameSite=strict`, `path=/`, `maxAge=SESSION_SECONDS`). Keduanya tidak disamakan dengan cookie sesi `@supabase/ssr` pengguna biasa. | `202612250001_admin.sql`, `202612270001`, `web/lib/supabase/admin.ts`, `web/lib/admin/demo.ts`, `web/lib/admin/rate-limit.ts`, `web/app/admin/actions.ts`, `web/app/auth/callback/route.ts`, `web/proxy.ts` |
| **Isolasi Service Role Key** | `SUPABASE_SERVICE_ROLE_KEY` tidak pernah berada di `web/` atau `api/`. Hak administrasi pengguna (`admin-pengguna`) dan hapus akun mandiri (`hapus-akun-mandiri`) diisolasi di `Deno.serve` Edge Functions. | `backend/supabase/functions/*/index.ts` |
| **CSRF dan Header Keamanan HTTP** | `validateCsrfRequestHeaders` mewajibkan `Content-Type: application/json` dan `Origin === expectedOrigin` pada seluruh `POST /api/ai/*` dan `/api/tasks/*`. `web/next.config.ts` menerapkan `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, dan `Permissions-Policy`. | `web/lib/ai/csrf.ts`, `web/next.config.ts` |
| **Validasi Input dan Unggahan** | Validasi Zod di klien/gerbang (`ruang-paham.ts`, `matrix.ts`, dll.) dan Pydantic `StrictModel(extra="forbid")` (`schemas.py`). Batas `5 MB`, *header* `%PDF-`, enkripsi, dan minimal `100` karakter teks diperiksa di PyMuPDF server. | `api/schemas.py`, `api/services/pdf_service.py`, `web/lib/schemas/*` |
| **Keamanan Data AI dan Anti-XSS** | Pembatas `<konteks>` / `<data>`, *JSON-escaping* tag `<` `>` pada ringkasan, ekstraksi, dan rekomendasi, penyaringan `INJECTION_TITLE_PATTERNS`, penghapusan *prompt*/*phrase* kuis (`FR-CHAT-09`), sanitasi HTML (`_sanitize_output_text` dan React `MarkdownContent` tanpa HTML mentah), serta modal `CloudAiConsentDialog` di mode Gemini (`BR-20`). | `api/services/rag_service.py`, `extraction_service.py`, `recommend_service.py`, `markdown-content.tsx` |
| **Logging dan Privasi Galat** | `build_error_response()` dan penangan eksepsi FastAPI mencatat *path*, status, dan `request_id` tanpa token, sandi, isi dokumen, ataupun isi *chat*. Swagger UI (`/docs`, `/redoc`, `/openapi.json`) nonaktif bawaan (`ENABLE_DOCS=false`). | `api/core/errors.py`, `api/main.py` |

---

### 7.2 Celah Keamanan dan Rekomendasi Penguatan (*Gaps and Recommended Hardening*)

Bagian ini mencatat kontrol keamanan yang **belum diterapkan** atau **baru berjalan sebagian** agar risikonya terlihat jelas:

| Temuan Audit Keamanan | Kondisi Aktual di Kode | Dampak / Risiko | Rekomendasi Perbaikan |
|---|---|---|---|
| **G-SEC-01: Audit Dependensi Otomatis (`NFR-SEC-15`) dan Rencana `ADR-14`** | `.github/workflows/ci.yml` belum menjalankan `pip-audit` maupun `npm audit`, dan `pip-audit` belum ada di `api/requirements.txt` / `.venv`. Rencana mitigasi tercatat pada `ADR-14` (`Proposed`, belum diterapkan). | Kerentanan CVE pada paket Python/JS tidak terdeteksi otomatis sebelum *merge*. | Tambahkan langkah `npm audit --omit=dev` dan `pip-audit` di CI GitHub Actions setelah `ADR-14` disepakati. |
| **G-SEC-02: Pembatas Laju dalam Memori (`_rate_buckets`) dan Rencana `ADR-14`** | `api/core/security.py` menyimpan *bucket* pembatas laju di memori proses Python tunggal (rencana *hardening* pada `ADR-14` `Proposed`). | Pada deployment multi-*worker* (`gunicorn`) atau *serverless* (`Vercel`), kuota `20/mnt` dan `5/mnt` hanya berlaku per proses, bukan global. | Catat batas ini untuk Profil Lokal/1-*worker*, dan pindahkan ke Redis/Upstash/PostgreSQL bila memakai multi-*worker*. |
| **G-SEC-03: Asimetri `task-gateway.ts` dan `/api/ai/limits` Tanpa Env Supabase (`ADR-14` `Proposed`)** | Jika `NEXT_PUBLIC_SUPABASE_URL` dan `ANON_KEY` kosong, `task-gateway.ts` dan `/api/ai/limits` tetap meneruskan permintaan ke `FASTAPI_URL` tanpa `getUser()`. `task-gateway.ts` juga belum mengirim `X-Request-ID`/`Cache-Control`. Perbaikan *fail-closed* masih pada `ADR-14` (`Proposed`). | Salah konfigurasi env di server non-dev bisa melewati penjaga sesi Next.js *(FastAPI tetap menolak tanpa Bearer JWT valid)*. | Terapkan `fail-closed` (`503`) di `NODE_ENV=production` saat env Supabase kosong dan samakan *header* respons `task-gateway.ts`. |
| **G-SEC-04: JSON Escaping Konteks RAG Chat** | `SummaryService`, `TaskExtractionService`, dan `recommend_service.py` meng-*escape* `<`/`>` lewat `json.dumps`, sedangkan `RagChatService` (`rag_service.py:312-322`) memasukkan `context_blocks` mentah ke `<konteks>...</konteks>`. | Teks PDF yang berisi literal `</konteks>` berpotensi mengganggu batas konteks *prompt* *chat*, meski instruksi sistem melarang eksekusinya. | Seragamkan sanitasi `</konteks>` atau gunakan `_format_summary_context` pada `RagChatService`. |
| **G-SEC-05: Header CSP `'unsafe-inline'`** | `web/next.config.ts` mengizinkan `'unsafe-inline'` pada `script-src` dan `style-src` untuk skrip inisialisasi `RootLayout` dan Tailwind. | Ketahanan CSP terhadap injeksi skrip *inline* berkurang jika muncul celah XSS baru. | Pertimbangkan *CSP nonce* per permintaan jika deployment membutuhkan CSP lebih ketat. |
| **G-SEC-06: Tidak Ada Log Audit Admin (`ADR-15` `Proposed`), Limit IP dalam Memori, dan Skrip RLS P1/P2** | `202612250001_admin.sql` belum memiliki tabel audit aksi admin (`ADR-15` `Proposed`, terpisah dari `riwayat_aktivitas` mahasiswa). `rate-limit.ts` (`globalThis` Map) bersifat per-instans dan membaca *header* IP *proxy*. Skrip `verifikasi_crud_dan_rls.sql` juga belum mencakup tabel `v1.2–P2` dan `pengaturan_sistem`. | Jejak audit aksi admin belum tersedia, pembatas laju login admin tidak global di multi-*worker*, dan uji transaksi 2 akun pasca-`P2` masih `NOT RUN`. | Terapkan `BR-22` / `ADR-15` bila disetujui, perluas `verifikasi_crud_dan_rls.sql` ke seluruh `14` tabel, dan gunakan penyimpanan terpusat (Redis/basis data) jika memakai multi-*worker*. |
| **G-SEC-07: CORS FastAPI (`NFR-NET-06`)** | `api/main.py` sengaja tidak memasang `CORSMiddleware` karena semua permintaan datang dari server Next.js. | Aman selama FastAPI tidak dipanggil langsung oleh browser. Jika suatu saat dibuka lintas *origin*, wajib memakai *origin* eksplisit (bukan `*`). | Pertahankan ketiadaan *wildcard* CORS di `api/main.py` sesuai `DD-01`. |
| **G-SEC-08: Cookie Sesi Pengguna Biasa Tanpa `HttpOnly` (`NFR-SEC-05`, Temuan keterbatasan cookie sesi)** | `@supabase/ssr` (`web/lib/supabase/client.ts`, `web/lib/supabase/server.ts`, `web/proxy.ts`) tidak mengatur `httpOnly: true`; bawaannya adalah `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari, tanpa `Secure` eksplisit. Ini berbeda dari `pahamin-admin` (`httpOnly: true`, `SameSite=strict`, `Path=/`, `Secure` prod, `Max-Age=session.expires_in`) dan `pahamin-admin-demo` (dev lokal). *Header* `Set-Cookie` *runtime* hosting juga belum diverifikasi. | Persyaratan `NFR-SEC-05` belum terpenuhi pada sesi pengguna biasa. Jika terjadi XSS, token sesi dalam cookie bisa dibaca skrip klien, dan masa berlaku 400 hari tidak berumur pendek. | Pertahankan `NFR-SEC-05` (jangan turunkan target). Verifikasi *header* `Set-Cookie` *live* di hosting, lalu buat analisis arsitektur dan ADR baru pengganti `ADR-06` sebelum menerapkan `HttpOnly` pada sesi pengguna biasa. |

---

## 8. Perancangan Antarmuka Pengguna

**ID Dokumen Bagian:** `DES-UI-001`  
**Versi Bagian (Konsolidasi Induk):** `2.6.0` *(metadata dokumen induk `2.6.0`; [ui-design.md](ui-design.md) modular `2.4.2` dengan baseline isi teknis `v2.1.0`)*\
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Acuan Visual Otoritatif:** [UI_DESIGN_REFERENCE.md](../panduan/UI_DESIGN_REFERENCE.md), [design-brief.md](../design-reference/design-brief.md), dan `docs/design-reference/figma-exports/` (`31` PNG)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

---

### 8.1 Sistem Desain dan Token Visual Aktual

Implementasi mengikuti sistem desain Figma melalui Tailwind v4 (`web/app/globals.css`) dan komponen *primitives* `shadcn/ui` di `web/components/ui/`:

| Token / Aspek | Nilai Mode Terang (`:root`) | Nilai Mode Gelap (`.dark`) | Sumber Kode |
|---|---|---|---|
| **Tipografi Utama dan Kode** | `Plus Jakarta Sans` (`--font-plus-jakarta`), `JetBrains Mono` (`--font-jetbrains-mono`) | Sama | `web/app/layout.tsx`, `globals.css` |
| **Latar Belakang / Permukaan** | `--background: #f3f4f6`, `--card: #ffffff`, `--sidebar: #ffffff` | `--background: #111827`, `--card: #1f2937` | `globals.css:51-99` |
| **Aksi Utama / Aksentuasi** | `--primary: #2563eb`, `--accent: #dbeafe`, `--destructive: #dc2626` | `--primary: #60a5fa`, `--accent: #1e3a8a` | `globals.css` |
| **Teks dan Batas** | `--foreground: #6b7280`, `--secondary-foreground: #111827`, `--border: #e5e7eb` | `--foreground: #e5e7eb`, `--secondary-foreground: #f9fafb` | `globals.css` |
| **Ukuran Teks (`FR-SET-03`)** | Inisialisasi pra-hidrasi via `<Script strategy="beforeInteractive">` (`data-text-size`: `small` \| `normal` \| `large`) dan `AppPreferencesProvider` | Sama | `layout.tsx`, `app-preferences-provider.tsx` |
| **Standar Ukuran Berkas UI** | Batas wajib `<= 200` baris per `.tsx` (`.cursorrules` Pasal 10) | **Terpenuhi 100%** (`0` pelanggaran dari `171` berkas `.tsx` per audit `2026-12-31`; sebelumnya `162` berkas pada `2026-12-27`) | Audit statis `2026-12-31` |

---

### 8.2 Inventaris Halaman App Router (`18` Rute Halaman, `8` *Route Handler*, dan `9` Kerangka *Loading*)

| Rute | Tipe dan Proteksi | Komponen Utama | Kerangka `loading.tsx` | Rilis / Status |
|---|---|---|---|---|
| `/` | *Landing* Publik (`web/app/page.tsx`; pengalihan terautentikasi ke `/ruang-paham?new=1` atau `/admin` bila admin sah) | `Navbar`, `Hero`, `FeatureCards`, `FeatureShowcase`, `CtaSection`, `LandingFooter` | — | `v1.0.0+` |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Autentikasi Publik (`AUTH_PATHS` beserta pengalihan `/masuk` → `/login` dan `/daftar` → `/register` di `proxy.ts`; `/reset-password` terpisah) | `LoginForm` (memanggil `establishAdminSessionFromLogin()`), `RegisterForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `PasswordStrengthChecklist`, `SocialAuthButtons` | — | `v1.0.0+` (`BR-19` `v1.3.0`; penyatuan admin `/login` di `dashboardAdmin`) |
| `/maintenance` | Pemberitahuan Pemeliharaan Sistem (`web/app/maintenance/page.tsx`; tujuan *redirect* `proxy.ts` bila `pengaturan_sistem.maintenance_aktif = true` untuk pengguna non-admin; memuat ulang `/maintenance` atau menuju `/admin`; beralih ke `/` bila tidak aktif) | `MaintenancePage` (`getMaintenanceStatus()`, `status_maintenance()`) | — | `dashboardAdmin` (`v2.0.0` — UAT *live* `NOT RUN`) |
| `/ruang-paham` | Ruang Kerja Utama (Terlindungi) | `WorkspaceShell`, `AppSidebar` (+ `SidebarDocFilters`), `ActiveDocumentBar`, `DocumentStatusBanner`, `ChatWorkspace`, `ChatMessageList`, `ChatComposer`, `TaskReviewCard`, `CloudAiConsentDialog` | Ya | `v1.0.0+` + `P0/P1/P2` |
| `/matrix` | Matriks Eisenhower (Terlindungi) | `MatrixView`, `MatrixToolbar`, `MatrixComposer`, `QuadrantCard`, `TaskCard`, `TaskCardMeta`, `EditTaskPopover`, `DeadlinePicker`, `DeadlineCalendar`, `MatrixDialogs`, `AiRecommendDialog`, `PrerequisiteOverrideDialog` | Ya | `v1.0.0+` + `P0/P1/P2` |
| `/mata-kuliah` | Akademik dan Semester (Terlindungi) | `AcademicView`, `SemesterSection`, `CourseSection`, `CourseBadge`, `CourseColorPicker`, `SemesterDateField` | Ya | `v1.3.0` (`P1`) + *widget* `P2` |
| `/kalender` | Kalender Akademik Terpadu (Terlindungi) | `CalendarView`, `CalendarDayPanel`, `CalendarAgendaDialog` | Ya | `v2.0.0` (`P2` — UAT Browser `Pending Live Verification`) |
| `/produktivitas` | Rekap Produktivitas WIB (Terlindungi) | `ProductivityView`, `WeeklyWorkloadCard` | Ya | `v1.3.0` (`P1`) + beban `P2` |
| `/riwayat-aktivitas` | Riwayat dan Ekspor JSON/CSV (Terlindungi) | `ActivityExportView` | Ya | `v2.0.0` (`P2` — UAT Browser `Pending Live Verification`) |
| `/profile` | Profil dan Hapus Akun Mandiri (Terlindungi) | `ProfileView`, `ProfileStatsCard`, `DeleteAccountDialog` | — | `v1.0.0+` + `v1.3.0` `P0` |
| `/settings`, `/pengaturan`, `/pengaturan/chat`, `/bantuan` | Pengaturan dan Bantuan (Terlindungi; `/pengaturan` beralih ke `/settings`) | `SettingsView`, `PreferencePanels` (`SmoothSelect`), `ChatSettingsView`, `ExplanationStyleList`, `HelpView`, `FaqAccordionItem`, `FeedbackHistoryPanel` | Ya (`/settings`, `/pengaturan/chat`) | `v1.0.0+` + `P1/P2` |
| `/admin` | Panel Admin Terisolasi (*Cookie* `pahamin-admin` `path=/`; *bypass* mode *maintenance* di `proxy.ts`) | `AdminLoginForm`, `AdminContent`, `AdminFilters`, `AdminPanels` (`SummaryPanel`, `UsersPanel`, `FeedbackPanel`), `AdminMonitoring`, `MaintenancePanel`, `LlmLimits`, `UserActions`, `FeedbackStatus` | Ya | `v1.2.0` + `dashboardAdmin` *(akses via masuk admin di `/login`, OAuth `/auth/callback`, maupun langsung `/admin`; pemicu `5×` klik logo dihapus)* |

---

### 8.3 Tata Letak Responsif, Aksesibilitas, dan Lokalisasi (`FR-UX-*`, `FR-SET-04`)

1. **Grid Responsif Matriks dan Tinggi Viewport Dinamis Mobile (`NFR-UX-03`):** `WorkspaceShell`, `CalendarView`, `AcademicView`, `ProductivityView`, serta kerangka `settings/loading.tsx` dan `pengaturan/chat/loading.tsx` menggunakan `h-dvh` dan `min-h-0` (menggantikan `h-screen`) agar `<main className="min-h-0 flex-1 overflow-y-auto">` tidak mengalami jeda gulir dua tahap akibat *dynamic toolbar* browser *mobile* (`Unit Tested` via DOM; cek ulang visual *live* menyusul). `MatrixView` merender grid `2x2` (`grid-cols-1 md:grid-cols-2`) dengan daftar tugas internal `overflow-y-auto` dan *header* `shrink-0` pada desktop sambil menyusun 1 kolom di `< 768 px` tanpa gulir horizontal pada `360 px`. Bilah sisi `AppSidebar` mendukung lipat desktop dan laci fokus *mobile* (`useMobileDrawerFocus`), sedangkan `Navbar` dan `SidebarBrand` tidak lagi menyisipkan dialog `5x` klik logo.
2. **Aksesibilitas dan Penanda Non-Warna (`NFR-UX-01, 04`):**
   - Seluruh aksi *drag* memiliki alternatif klik atau tombol (`QuadrantPicker`, `"Naikkan ke Do"`, urutan Tab *drag-handle* terlihat pada `:focus-within`).
   - Status kuadran, status tugas (`TODO`/`IN_PROGRESS`/`DONE`/`Terlambat`/`Terkunci prasyarat`), status dokumen, pesan galat, dan peringatan kepadatan jadwal selalu menggabungkan **ikon dan teks**, tidak mengandalkan warna semata.
   - `MarkdownContent` memastikan tidak memakai *heading* `<h1>` duplikat terhadap judul ruang kerja (`ruang-paham-a11y.test.tsx`).
3. **Status Lokalisasi (`FR-SET-04`, `P2` — Temuan Audit):** Kamus dwibahasa `id`/`en` pada `web/lib/i18n/translations.ts` dikonsumsi via `useLanguage()` pada **8 berkas** (`sidebar-nav.tsx`, `app-header.tsx`, `matrix-toolbar.tsx`, `calendar-view.tsx`, `productivity-view.tsx`, `weekly-workload-card.tsx`, `activity-export-view.tsx`, `settings-view.tsx`), sementara halaman dan komponen lain masih memakai teks statis Bahasa Indonesia.

---

### 8.4 Arsitektur State Klien (`6` Store Zustand)

- `useMatrixStore` (*no persist*) — CRUD tugas, *drag-and-drop* optimistik *rollback*, penguncian optimistis `diperbarui_pada`, dependensi, dan pengulangan.
- `useRuangPahamStore` (*persist* `pahamin-chat-style` untuk gaya *chat* dan filter dokumen) — daftar dokumen, unggah, pengecekan berkala (*polling*), arsip, versi PDF, persetujuan Cloud AI, ringkasan, dan *chat*.
- `useTaskDraftStore` (*no persist*) — draf *parsing*/ekstraksi tugas HITL dengan `clientId` (`tugas_id` deterministik + verifikasi `23505` ber-RLS pada `useMatrixStore.addTask()` sesuai `ADR-13` `Accepted` Opsi A), `idempotencyKey`, `activeConfirmRun`/`runId`, dan `AbortController`.
- `useNotificationStore` (*persist* `readIds`) — agregasi dan deduplikasi sinkronisasi pengingat aktif harian.
- `useAcademicStore` (*no persist*) — periode semester dan mata kuliah.
- `useCalendarStore` (*no persist*, `P2`) — agenda akademik kalender.
*(Catatan: `useProductivityStore` tidak ada — kalkulasi produktivitas dihitung langsung secara deterministik di `ProductivityView` memakai `web/lib/productivity/stats.ts` dan `computeWeeklyWorkload`).*

### 8.5 Tangkapan Layar Aplikasi Aktual (Halaman Utama)

Tangkapan layar berikut diambil dari aplikasi PahaMIn aktual pada akun demo (`demotestmain`, bebas data pribadi). Berkas ekspor di `docs/design-reference/figma-exports/` merupakan **rancangan awal**; halaman P1/P2 (`/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, `/admin`) serta tambahan filter mata kuliah, tab status, dan tombol `Saran AI` di `/matrix` merupakan pengembangan lanjutan dari rancangan awal tersebut.

**Gambar 8.1 Halaman Awal Publik (`/`)**

![Halaman Awal Publik PahaMIn](../panduan/assets/landing-page.png)

**Gambar 8.2 Halaman Masuk (`/login`)**

![Halaman Masuk PahaMIn](../panduan/assets/login-page.png)

**Gambar 8.3 Halaman Ruang Paham (`/ruang-paham`)**

![Halaman Ruang Paham PahaMIn](../panduan/assets/ruang-paham-beranda-aman.jpg)

**Gambar 8.4 Halaman Matriks Tugas Eisenhower (`/matrix`)**

![Halaman Matriks Tugas Eisenhower](../panduan/assets/matrix-eisenhower-v2-aman.jpg)

**Gambar 8.5 Halaman Semester dan Mata Kuliah (`/mata-kuliah`)**

![Halaman Semester dan Mata Kuliah](../panduan/assets/mata-kuliah-aman.png)

**Gambar 8.6 Halaman Kalender Akademik (`/kalender`)**

![Halaman Kalender Akademik](../panduan/assets/kalender-akademik-aman.png)

**Gambar 8.7 Halaman Rekap Produktivitas (`/produktivitas`)**

![Halaman Rekap Produktivitas](../panduan/assets/produktivitas-aman.png)

**Gambar 8.8 Halaman Profil dan Aktivitas Belajar (`/profile`)**

![Halaman Profil dan Aktivitas Belajar](../panduan/assets/profil-aktivitas-belajar-aman.png)

### 8.6 Keterlacakan Kebutuhan Antarmuka (`FR-UI-01` dan `FR-UI-02`)

| ID Kebutuhan | Ringkasan | Berkas dan Komponen Aktual di Kode | Celah yang Dicatat |
|---|---|---|---|
| `FR-UI-01` | Kondisi `loading`, kosong (`empty`), berhasil, dan galat pada alur utama | `9` kerangka muat App Router: `web/app/ruang-paham/loading.tsx`, `web/app/matrix/loading.tsx`, `web/app/mata-kuliah/loading.tsx`, `web/app/kalender/loading.tsx`, `web/app/produktivitas/loading.tsx`, `web/app/riwayat-aktivitas/loading.tsx`, `web/app/settings/loading.tsx`, `web/app/pengaturan/chat/loading.tsx`, `web/app/admin/loading.tsx`; banner status `web/components/ruang-paham/document-status-banner.tsx`; serta tampilan kosong di tiap komponen halaman. | Rute `/profile` dan `/bantuan` belum memiliki berkas `loading.tsx` khusus. Belum ada berkas `error.tsx` atau `global-error.tsx` di `web/app/` (penanganan galat mengandalkan `try/catch` pada store dan komponen). |
| `FR-UI-02` | Pesan galat berbahasa Indonesia yang aman tanpa *stack trace* atau rincian internal | Backend: `api/core/errors.py` (`build_error_response`, `register_exception_handlers`). Frontend: `web/app/layout.tsx` (`<Toaster>` dari `web/components/ui/sonner.tsx`), pemetaan galat `web/lib/ai/client.ts`, serta notifikasi galat pada store Zustand (`matrix-store.ts`, `ruang-paham-store.ts`, `academic-store.ts`, `calendar-store.ts`). | Pada `web/lib/stores/ruang-paham-store.ts`, kode galat SQLSTATE `P0001` masih menyamakan batas `30` dokumen total (`ARCHIVE_QUOTA_EXCEEDED`) dan `ARCHIVE_REQUIRES_READY` ke pesan batas `10` dokumen aktif. Gerbang `web/lib/tasks/task-gateway.ts` belum meneruskan header `X-Request-ID`. |

---

## 9. Perancangan Penanganan Galat

**ID Dokumen Bagian:** `DES-ERR-001`  
**Versi Bagian (Konsolidasi Induk):** `2.6.0` *(metadata dokumen induk `2.6.0`; [error-handling.md](error-handling.md) modular `2.4.2` dengan baseline isi teknis `v2.1.0`)*\
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Sumber Kebenaran Kode:** `api/core/errors.py`, `api/clients/*.py`, `api/services/*.py`, `web/lib/ai/gateway.ts`, `web/lib/tasks/task-gateway.ts`, `web/lib/stores/*.ts`, dan `web/lib/authApi.ts`

---

### 9.1 Amplop dan Format Galat Standar

- **FastAPI dan Gerbang Layanan AI (`web/lib/ai/gateway.ts`):**
  ```json
  {
    "status": "error",
    "code": "VALIDATION_ERROR",
    "message": "Pesan bahasa Indonesia non-teknis untuk pengguna.",
    "request_id": "uuid-v4"
  }
  ```
  Disertai *header* `X-Request-ID`, `Cache-Control: no-store`, dan `Retry-After` (khusus `429`).
- **Gerbang Layanan Tugas (`web/lib/tasks/task-gateway.ts` — Catatan Audit):**
  Mengembalikan `{ "detail": "...", "issues"?: [...] }` tanpa *header* `X-Request-ID` dan `Cache-Control: no-store`.
- **Edge Functions (`backend/supabase/functions/`):**
  - `admin-pengguna`: HTTP `401/403/500`, serta HTTP `200` dengan `{ "message": "..." }` untuk validasi/bisnis (`message: null` bila sukses).
  - `hapus-akun-mandiri`: `{ "ok": false, "message": "..." }` pada HTTP `400/403/500`.

---

### 9.2 Matriks Penanganan 12 Kondisi Galat Wajib

| No | Kondisi Galat | Kode HTTP / Identifier | Perilaku Sistem dan Data | Perilaku Antarmuka ke Pengguna | Pencatatan Log Backend | Kebijakan Pengulangan (*Retry*) dan Strategi Pemulihan |
|---|---|---|---|---|---|---|
| **1** | **Input Tidak Valid** *(Skema Zod/Pydantic, judul kosong, sandi lemah, PDF > 5MB / bukan `%PDF-`)* | `422 VALIDATION_ERROR` (skema), `400 INVALID_PDF` (`ENCRYPTED`/`EMPTY`/`NO_TEXT` di basis data), `413 FILE_TOO_LARGE` | FastAPI `RequestValidationError` dan Zod `safeParse` menolak sebelum proses berlanjut. PDF cacat dihapus dari Storage (`delete_storage_file`) agar tidak ada biaya simpan. | Pesan validasi per kolom formulir atau *toast* galat jelas; dokumen gagal validasi permanen menampilkan tombol **"Unggah ulang PDF valid"**. | `logger.warning("validation_error path=%s count=%d request_id=%s")` *(tanpa payload pengguna)*. | Tidak diulang otomatis; pengguna memperbaiki input atau mengunggah berkas pengganti via `reuploadFailedDocument`. |
| **2** | **Akses Tidak Terautentikasi** *(JWT hilang, kedaluwarsa, atau dibatalkan)* | `401 AUTH_INVALID` (sesi `Supabase` tidak valid) | `web/proxy.ts`, halaman SSR (`redirect("/login")`), gerbang `getUser()`, dan FastAPI `verify_supabase_token` menolak eksekusi. `loginAdmin` gagal melakukan `signOut({scope:"local"})`. | Pengalihan ke `/login?next=...` atau pesan sesi berakhir. Pada `/admin`, ditolak dan dialihkan ke `/`. | Catat log *path*/status tanpa menyertakan token Bearer. | Pembaruan token otomatis oleh `@supabase/ssr`; bila kedaluwarsa penuh, pengguna wajib masuk ulang. |
| **3** | **Akses Ditolak** *(Origin CSRF salah, akses admin oleh pengguna biasa, non-admin memanggil Edge Function admin)* | `403 FORBIDDEN` (`CSRF`/`Edge Function`), penolakan RLS Postgres (`42501`) | `validateCsrfRequestHeaders` menolak `POST` lintas *origin*; `akses_admin()` mengembalikan `false`/`42501`; `hapus-akun-mandiri` menolak admin menghapus dirinya sendiri (`403`). | *Toast* galat akses ditolak; akses `/admin` tak sah langsung dialihkan ke `/`. | Log peringatan pada `gateway.ts` atau *server action* tanpa kredensial. | Tidak diulang; hanya akun berizin yang dapat mengeksekusi ulang. |
| **4** | **Tidak Ditemukan dan Ketidakcocokan Kepemilikan** *(Dokumen tidak ada atau milik akun lain)* | `404 NOT_FOUND` *(Penyamaran anti-enumerasi `DD-04`)* | `SupabaseClient.get_owned_document()` mengembalikan `404` identik baik saat ID tidak ada maupun milik akun lain. | *Toast* `"Dokumen tidak ditemukan"`. | `logger.warning("app_error ... code=NOT_FOUND")` | Tidak diulang; sinkronkan daftar dokumen terbaru dari basis data. |
| **5** | **Kegagalan Basis Data** *(Timeout PostgREST, constraint SQL `23505`/`P0001`/`23514`, trigger Storage)* | `503 UPSTREAM_UNAVAILABLE` (FastAPI), Kode Postgres (`23505`, `P0001`, `42501`) | `_request_json` PostgREST melempar `503` *(catatan audit: 4xx non-401/403 juga dipetakan ke 503)*. *Store* Zustand melakukan ***rollback* *state*** optimistik ke cuplikan sebelum mutasi. *Trigger* `periksa_kuota_dokumen` melempar `QUOTA_EXCEEDED`; `cegah_siklus_tugas` melempar `CYCLIC_DEPENDENCY`. | Mengembalikan kartu/dokumen/input ke posisi semula; *toast* non-teknis (`"Kuota 10 dokumen penuh"`, `"Duplikat mata kuliah"`, `"Siklus prasyarat ditolak"`). | `console.error` di *store* klien; di server bebas *dump* kueri PII. | `SupabaseClient._request_json` melakukan **1x pengulangan** pada operasi `GET`/`RPC` saat galat jaringan atau `HTTP >= 500`. |
| **6** | **Kegagalan Jaringan** *(Browser luring, `ECONNREFUSED` ke `FASTAPI_URL`)* | `503 UPSTREAM_UNAVAILABLE` (gerbang) / Fetch `TypeError` | `AbortSignal` / `fetch` menangkap kegagalan jaringan. `useRuangPahamStore` dan `useTaskDraftStore` mempertahankan teks dan berkas input pengguna agar tidak hilang. | *Toast* `"Tidak dapat terhubung ke server"` / `"Backend AI tidak dapat dijangkau"`. | `console.error` pada gerbang/*store* dengan `request_id`. | Untuk `/api/tasks/parse`, otomatis menggunakan mekanisme cadangan lokal berlabel `"Mode lokal"`; aksi lain memberi tombol coba lagi. |
| **7** | **Timeout AI** *(Ollama/Gemini > batas timeout, atau PDF macet di latar belakang)* | `503 UPSTREAM_UNAVAILABLE`, Gateway `504/503`, basis data `kode_error='TIMEOUT'` | `config.py`: *embed* `30s`, *generate* `60s`, Supabase `10s`; gerbang AI `65s`, rekomendasi `45s`, *parse* `20s`. Pekerjaan `pg_cron` ubah dokumen `PROCESSING > 10` menit menjadi `FAILED / TIMEOUT`. | *Banner* dokumen menampilkan tombol **"Coba lagi"** (berkas fisik tetap tersimpan di Storage). | `logger.warning("gemini_request_failed error_type=TimeoutError")` / `background_process_failed` | Tidak mengulang LLM berulang kali secara sinkron; pengguna dapat menekan **"Coba lagi"** (status `FAILED` sementara). |
| **8** | **Penyedia AI Tidak Tersedia** *(Ollama mati, `GEMINI_API_KEY` kosong, kuota Gemini HTTP 429)* | `503 UPSTREAM_UNAVAILABLE` (`recommend`: `200 source="local"`) | `_post_ollama` dan `_post_gemini` mengubah `HTTPError`/`URLError` menjadi `503`. `recommend_tasks_with_ai` jatuh ke `_local_fallback_recommendations()`. `/bantuan` memakai FAQ bawaan jika `/llm/limits` mati. | Pesan degradasi ramah; semua fitur CRUD non-AI, baca *cache* ringkasan, dan baca riwayat *chat* tetap 100% aktif. | `gemini_client.py` mencatat `gemini_http_error status=429`. **Gap Audit:** `recommend_service.py` blok `except Exception` belum mencatat log. | `/tasks/parse` cadangan lokal; `/tasks/recommend` cadangan lokal; fitur AI lain menunggu layanan pulih. |
| **9** | **Kegagalan Ekstraksi PDF** *(Pindai tanpa teks, terenkripsi, korupsi, kegagalan latar belakang)* | Basis data `kode_error`: `NO_TEXT`, `ENCRYPTED`, `EMPTY`, `INVALID_PDF`, `INTERNAL_ERROR` | `validate_and_extract_pages` menolak sebelum pemecahan teks. Bila gagal di latar belakang (`_embed_and_save`), `run_processing` memanggil `_mark_failed_safe` yang mengosongkan potongan (`replace_document_chunks(id, [])`). | Pembedaan *banner* UI: permanen -> `"Unggah ulang PDF valid"`, sementara -> `"Coba lagi"`. | `logger.error("background_process_failed document_id=%s code=%s request_id=%s")` | Gagal permanen wajib unggah ulang PDF valid; gagal sementara dapat diproses ulang langsung. |
| **10** | **Kegagalan Embedding dan Ketidakcocokan Penyedia** *(Dimensi bukan `768`, server embedding gagal, `AI_PROVIDER` berubah)* | `503 UPSTREAM_UNAVAILABLE`, `409 EMBED_PROVIDER_MISMATCH` | `GeminiClient._parse_embedding_batch` memeriksa dimensi `== 768`; kegagalan pada `_embed_and_save` menandai `FAILED` dan menghapus potongan parsial. Kueri *chat* saat `embed_provider`/`embed_model` berbeda ditolak `409`. | *Banner*/*chat* menampilkan instruksi **"Indeks ulang dokumen"** atau `"Coba lagi"`. | `app_error code=EMBED_PROVIDER_MISMATCH` (bebas isi teks). | Memicu `/documents/process` (`reprocess=true` / `bump_version=true`) untuk indeks ulang vektor ke penyedia baru. |
| **11** | **Modifikasi Konkuren** *(Proses PDF paralel, 2 tab ubah tugas bersamaan)* | `409 DOCUMENT_ALREADY_PROCESSING`, logis `TASK_CONFLICT` (`BR-21`) | `claim_document_processing` menggunakan filter atomik `WHERE status_proses IN (...)`. `matrix-store.ts` (`setTaskStatus`, `updateTaskDetails`) menyaring `.eq("diperbarui_pada", expectedUpdatedAt)` disertai penjaga `pendingTaskIds` klik ganda. *(Gap audit: `deleteTask` belum memakai kunci timestamp)*. | PDF paralel ditolak tanpa duplikasi *chunk*; tab kedua di Matriks di-*rollback* dan diperbarui ke *state* server terbaru dengan *toast* konflik. | `app_error` / `console.error` *state store*. | Pengguna meninjau data server terbaru sebelum mencoba ulang suntingan. |
| **12** | **Batas Laju Terlampaui** *(Melebihi `20/mnt` chat/parse atau `5/mnt` process/summary/extract/recommend)* | `429 RATE_LIMITED` + *Header* `Retry-After: <detik>` | `enforce_rate_limit()` memblokir permintaan sebelum pemanggilan AI. Pembacaan *cache* `/summary` (`regenerate=false`) dilepas dari kuota. *(Gap: `_rate_buckets` dalam memori tidak berbagi lintas *worker* *serverless*)*. | *Toast* galat menginformasikan pengguna untuk menunggu beberapa detik. | `logger.warning("app_error ... code=RATE_LIMITED")` | Menunggu `Retry-After` detik pada jendela geser `60s` lalu coba lagi. |

---

## 10. Perancangan Penerapan Sistem dan Operasi

**ID Dokumen Bagian:** `DES-DEP-001`  
**Versi Bagian (Konsolidasi Induk):** `2.6.0` *(metadata dokumen induk `2.6.0`; [deployment-design.md](deployment-design.md) modular `2.4.2` dengan baseline isi teknis `v2.1.0`)*\
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Diagram Terkait:** [Diagram Topologi Deployment](../diagrams/deployment/deployment-diagram.md)  
**Sumber Kebenaran Konfigurasi:** `docker-compose.yml`, `api/Dockerfile`, `api/.env.example`, `web/.env.example`, `api/core/config.py`, dan `.github/workflows/ci.yml`  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

---

### 10.1 Dua Profil Penerapan Sistem Resmi (`NFR-PRV-06`)

PahaMIn memisahkan profil deployment lokal privat dari profil *cloud* 24/7 menggunakan antarmuka `AiClient` (`DD-07`). Pemisahan ini memastikan aturan jaringan *localhost* (`NFR-NET-01..03`) tidak bertentangan dengan *hosting* publik HTTPS:

| Dimensi | Profil Lokal (Pengembangan Lokal — Bawaan Privasi Penuh) | Profil Cloud 24/7 (Hosting Publik) |
|---|---|---|
| **Web (`web/`)** | `next dev` / `next start` / Docker (`127.0.0.1:3000`) | Vercel / Node HTTPS (`NEXT_PUBLIC_SITE_URL` + TLS) |
| **Backend AI (`api/`)** | Uvicorn FastAPI (`127.0.0.1:8000`), `PROCESS_PDF_SYNC=false`, `asyncio.Semaphore(1)` | Render / Railway / kontainer *cloud* (`PROCESS_PDF_SYNC=false`) atau Vercel Python *Serverless* (`PROCESS_PDF_SYNC=true`) |
| **Penyedia AI (`AI_PROVIDER`)** | `ollama` → `127.0.0.1:11434` (`qwen2.5:3b` dan `nomic-embed-text:latest` `768d`) | `gemini` → `https://generativelanguage.googleapis.com/v1beta` (**Konfigurasi bawaan repositori:** generatif `gemini-2.5-flash` dan *embedding* `gemini-embedding-001` `768d` + normalisasi L2; **hosting Vercel:** model generatif **Gemini 3.5 Flash Lite** berdasarkan konfirmasi pengguna melalui *environment deployment* di luar repository) |
| **Basis Data dan Storage** | Proyek Supabase Cloud (HTTPS + RLS) atau Supabase CLI lokal | Supabase Cloud Terkelola (PostgreSQL + `pgvector` + `pg_cron` + Storage + Edge Functions) |
| **Privasi Data PDF** | **0** transmisi teks dokumen ke layanan AI eksternal (`NFR-PRV-01`) | UI meminta persetujuan melalui `CloudAiConsentDialog`. FastAPI belum mewajibkan consent sebelum pengiriman. Lihat [catatan tindak lanjut persetujuan Cloud AI](../audit/AUD-03-follow-up.md) |
| **Kewaspadaan Operasional** | Pastikan Ollama *bind* `127.0.0.1` (`NFR-NET-01..03`), bukan `0.0.0.0` di jaringan publik. | **Penting (`BR-16`):** Mengganti `AI_PROVIDER` di tengah penggunaan memicu `409 EMBED_PROVIDER_MISMATCH` pada PDF lama hingga diindeks ulang; pembatas laju dalam memori bersifat per instans. |

---

### 10.2 Daftar Variabel Lingkungan (Tanpa Nilai Rahasia)

#### 10.2.1 Frontend Next.js (`web/.env.example`)
| Variabel | Sifat | Wajib | Deskripsi |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Publik Browser/SSR | Ya (non-demo) | URL *endpoint* proyek Supabase (`https://...supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publik Browser/SSR | Ya (non-demo) | Kunci anon publik Supabase yang dibatasi ketat oleh RLS |
| `FASTAPI_URL` | **Khusus Server** | Ya | URL server *backend* FastAPI (mis. `http://127.0.0.1:8000` lokal, `http://api:8000` Docker Compose, atau HTTPS *cloud*) |
| `PAHAMIN_ADMIN_EMAIL` | **Khusus Server** | Opsional (Wajib untuk `/admin` dan pengalihan otomatis admin dari `/login` *live*) | Email resmi admin operasional (`isConfiguredAdminEmail`); mengaktifkan verifikasi admin di `/login`, `/auth/callback`, dan `/admin`. Jika kosong di `development`, mode demo `/admin` aktif |
| `PAHAMIN_ADMIN_DEMO_PASSWORD` | **Khusus Server** | Khusus pengembangan lokal | Sandi demo `/admin` bila `NODE_ENV=development` dan `PAHAMIN_ADMIN_EMAIL` kosong |
| `NEXT_PUBLIC_SITE_URL` | Publik SSR | Opsional | URL kanonis untuk metadata OpenGraph (`RootLayout`, bawaan `VERCEL_PROJECT_PRODUCTION_URL`) |

#### 10.2.2 Backend FastAPI (`api/.env.example` dan `api/core/config.py`)
| Variabel | Bawaan Kode | Deskripsi |
|---|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | `""` | *Endpoint* HTTPS (`validate_runtime_config` menolak non-`https://`) dan kunci anon *(tanpa `SERVICE_ROLE_KEY`)* |
| `SUPABASE_STORAGE_BUCKET` | `dokumen-pdf` | Nama *bucket* privat Storage |
| `AI_PROVIDER` | `ollama` | `ollama` atau `gemini` |
| `OLLAMA_URL`, `OLLAMA_EMBED_MODEL`, `OLLAMA_CHAT_MODEL`, `OLLAMA_KEEP_ALIVE` | `http://127.0.0.1:11434`, `nomic-embed-text`, `qwen2.5:3b`, `30m` | Konfigurasi *host* dan model Ollama lokal |
| `GEMINI_API_KEY`, `GEMINI_API_URL`, `GEMINI_EMBED_MODEL`, `GEMINI_CHAT_MODEL` | `""`, `https://generativelanguage.googleapis.com/v1beta`, `gemini-embedding-001`, `gemini-2.5-flash` | **Rahasia `GEMINI_API_KEY` dilarang ditulis ke repositori.** Konfigurasi bawaan repositori `GEMINI_CHAT_MODEL=gemini-2.5-flash` dan `GEMINI_EMBED_MODEL=gemini-embedding-001`; berdasarkan konfirmasi pengguna, *deployment* hosting Vercel mengonfigurasi model generatif **Gemini 3.5 Flash Lite** melalui *environment* di luar repository |
| `SIMILARITY_THRESHOLD` | `0.65` | Ambang kemiripan *cosine* minimal RAG |
| `PROCESS_PDF_SYNC` | `false` | `true` hanya untuk *serverless* agar *embed* latar belakang selesai sebelum respons HTTP ditutup |
| `ENABLE_DOCS` | `false` | Nonaktifkan `/docs`, `/redoc`, dan `/openapi.json` di produksi |

---

### 10.3 Topologi Kontainer dan Alur CI/CD Aktual

- **Kontainer dan Docker Compose (`api/Dockerfile`, `docker-compose.yml`):** Layanan `api` dibangun menggunakan `FROM python:3.12-slim` (port `8000:8000`, `OLLAMA_URL=http://host.docker.internal:11434`, `extra_hosts: host.docker.internal:host-gateway`) dan layanan `web` dijalankan pada port `3000:3000` dengan `FASTAPI_URL=http://api:8000` serta pembacaan `web/.env`.
- **GitHub Actions CI (`.github/workflows/ci.yml`):**
  1. `backend`: menyiapkan **Python `3.10`** (`python-version: "3.10"`, berbeda dari citra kontainer `python:3.12-slim` di `api/Dockerfile`; perbedaan minor versi runtime ini dicatat apa adanya tanpa klaim ketidakcocokan sebelum analisis kompatibilitas terpisah) -> memasang `api/requirements.txt` -> `python -m compileall -q api` -> `python -m unittest discover -s api/tests -v`.
  2. `frontend`: Node `22` -> `npm --prefix web ci` -> `node --test web/tests/ruang-paham.test.mjs` -> `npm --prefix web test` (Vitest) -> `./web/node_modules/.bin/next typegen web` -> `./web/node_modules/.bin/tsc --noEmit -p web/tsconfig.json` -> `npm --prefix web run lint` -> `npm --prefix web run build` (env tiruan `NEXT_PUBLIC_SUPABASE_URL/ANON_KEY` dan `FASTAPI_URL`).
  - **Celah CI Teridentifikasi:** Belum terdapat pekerjaan `pip-audit` maupun `npm audit` pada `.github/workflows/ci.yml`.

---

### 10.4 Prosedur Migrasi SQL, Edge Functions, Pencadangan, dan Rollback

#### 10.4.1 Urutan Eksekusi Migrasi dan Edge Functions Supabase
1. Aktifkan ekstensi `vector` dan `pg_cron` pada basis data Supabase target.
2. Terapkan **11 migrasi** secara berurutan kronologis: `202611180001_forms.sql` → `202611180002_upload_receipts.sql` → `202612040001_ruang_paham.sql` → `202612040002_profil_tugas_umpan_balik.sql` → `202612040003_timeout_dokumen.sql` → `202612240001_tugas_tenggat.sql` → `202612250001_admin.sql` → `202612260001_p0_alignment.sql` → `202612260002_p1_features.sql` → `202612260003_p2_features.sql` → `202612270001_admin_monitoring_maintenance.sql` *(catatan historis `2026-12-27` melaporkan katalog `14` tabel dan RPC terkait telah aktif di Supabase; audit statis saat ini hanya memverifikasi ulang DDL migrasi lokal serta membiarkan uji isolasi 2-akun `14` tabel tetap `NOT RUN`)*.
3. Terapkan 2 Edge Functions dengan rahasia terkelola Supabase (`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`): `admin-pengguna` dan `hapus-akun-mandiri`.
4. Tambahkan minimal 1 admin awal ke tabel `public.admin_pahamin` melalui SQL Editor terotorisasi jika mengaktifkan `/admin`.

#### 10.4.2 Strategi Pencadangan, Rollback, dan Pemulihan Insiden
- **Pencadangan (*Backup*):** Sistem mengandalkan pencadangan harian PostgreSQL Supabase dan fitur ekspor portabel JSON/CSV milik pengguna (`FR-PRIV-01`). Berkas pada *bucket* `dokumen-pdf` dapat dipulihkan dari snapshot Storage platform *cloud* atau diunggah ulang jika rusak.
- **Rollback Aplikasi (`web/` dan `api/`):** Tim dapat mengembalikan rilis ke tag Git stabil terakhir (misalnya `v1.3.0` atau `v1.2.0`), lalu menjalankan ulang deployment Vercel dan Render. Migrasi `202612260001`–`202612260003` bersifat aditif (kolom *nullable*, tabel baru, dan *trigger* kompatibel ke belakang dengan cadangan kolom di `fetch-tasks.ts` dan `ruang-paham/page.tsx`), sehingga *rollback* kode `web/` tidak langsung merusak tabel yang sudah ada.
- **Pemantauan, Log, dan Penanganan Insiden:**
  - *Pemantauan:* `GET /health` memeriksa status konektivitas `Ollama`/`Gemini`.
  - *Log:* FastAPI mencatat galat terstruktur dengan `request_id` (`errors.py`) tanpa PII, sedangkan Edge Function mencatat status keluar Deno.
  - *Respons insiden:* (1) Jika layanan AI mati, fitur non-AI tetap berjalan dan pengguna melihat pesan degradasi yang jelas; (2) Jika `PROCESSING` macet > 10 menit, *cron* `bersihkan-dokumen-macet` otomatis mengubah status menjadi `FAILED/TIMEOUT`; (3) Jika ada CVE kritis atau kebocoran rahasia, kunci API (`GEMINI_API_KEY` / `SUPABASE_SERVICE_ROLE_KEY`) segera dirotasi di dasbor penyedia.

---

## 11. Diagram Sistem Lengkap (`19` Diagram Mermaid)

### 11.1 Model Domain Logis PahaMIn (`Logical Domain Model`)

**ID Diagram:** DIA-DB-001  
**Acuan:** [SKPL.md](../requirements/SKPL.md) | [database-design.md](../design/database-design.md)  
**Terakhir Diperbarui:** `2027-01-01` *(konsolidasi dalam `DPPL.md v2.5.2`; sumber diagram modular historis bertanggal `2026-12-27`)*

```mermaid
classDiagram
    class Pengguna {
        email
        streakBelajar
        preferensi
    }
    class PeriodeSemester {
        nama
        tanggalMulai
        tanggalSelesai
        aktif
    }
    class MataKuliah {
        kode
        nama
        warna
        ikon
    }
    class AgendaAkademik {
        judul
        jenis
        mulaiPada
        selesaiPada
    }
    class Tugas {
        judul
        mendesak
        penting
        statusTugas
        tenggat
        estimasiMenit
        aturanUlang
        posisi
    }
    class Dokumen {
        namaFile
        kategori
        ukuranFile
        jumlahHalaman
        statusProses
        diarsipkan
        versi
        embedProvider
        embedModel
    }
    class PotonganDokumen {
        urutan
        halaman
        isi
        embedding
    }
    class PesanChat {
        peran
        isi
        sumber
        versiDokumen
        urutan
    }
    class NotifikasiPengguna {
        jenis
        targetId
        tanggalPemicu
        dibaca
    }
    class RiwayatAktivitas {
        aksi
        entitasJenis
        ringkasan
        dibuatPada
    }
    class UmpanBalik {
        jenis
        isi
        status
    }
    class AdminPahaMIn {
        userId
    }
    class PengaturanSistem {
        boolean maintenanceAktif
        text pesanMaintenance
    }

    Pengguna "1" --> "0..*" PeriodeSemester : "mengelola"
    PeriodeSemester "0..1" --> "0..*" MataKuliah : "mengelompokkan"
    Pengguna "1" --> "0..*" MataKuliah : "memiliki"
    MataKuliah "0..1" --> "0..*" AgendaAkademik : "menjadwalkan"
    MataKuliah "0..1" --> "0..*" Tugas : "menautkan"
    MataKuliah "0..1" --> "0..*" Dokumen : "mengklasifikasikan"
    Pengguna "1" --> "0..*" Tugas : "memiliki"
    Tugas "0..1" --> "0..*" Tugas : "prasyarat asiklik"
    Tugas "0..*" -- "0..*" Dokumen : "tertaut melalui tugas_dokumen"
    Pengguna "1" --> "0..*" Dokumen : "mengunggah"
    Dokumen "1" *-- "0..*" PotonganDokumen : "dipecah menjadi"
    Dokumen "1" --> "0..*" PesanChat : "memiliki riwayat"
    Pengguna "1" --> "0..*" NotifikasiPengguna : "menerima"
    Pengguna "1" --> "0..*" RiwayatAktivitas : "mencatat"
    Pengguna "1" --> "0..*" UmpanBalik : "mengirim"
    AdminPahaMIn "1" --> "0..*" UmpanBalik : "menindaklanjuti"
    AdminPahaMIn "1" --> "0..1" PengaturanSistem : "mengatur maintenance"
```

### 11.2 Entity Relationship Diagram Fisik (`14 Tabel Public`)

**ID Diagram:** DIA-DB-002  
**Acuan:** [database-design.md](../design/database-design.md) (`backend/supabase/migrations/202611180001..202612270001`)  
**Terakhir Diperbarui:** `2027-01-01` *(konsolidasi dalam `DPPL.md v2.5.2`; sumber diagram modular historis bertanggal `2026-12-27`)*

```mermaid
erDiagram
    AUTH_USERS ||--o| PROFIL_PENGGUNA : "user_id CASCADE"
    AUTH_USERS ||--o| ADMIN_PAHAMIN : "user_id CASCADE"
    AUTH_USERS ||--o{ PERIODE_SEMESTER : "user_id CASCADE"
    AUTH_USERS ||--o{ MATA_KULIAH : "user_id CASCADE"
    AUTH_USERS ||--o{ AGENDA_AKADEMIK : "user_id CASCADE"
    AUTH_USERS ||--o{ TUGAS : "user_id CASCADE"
    AUTH_USERS ||--o{ DOKUMEN : "user_id CASCADE"
    AUTH_USERS ||--o{ NOTIFIKASI_PENGGUNA : "user_id CASCADE"
    AUTH_USERS ||--o{ RIWAYAT_AKTIVITAS : "user_id CASCADE"
    AUTH_USERS ||--o{ UMPAN_BALIK : "user_id CASCADE"

    PERIODE_SEMESTER ||--o{ MATA_KULIAH : "semester_id SET NULL"
    MATA_KULIAH ||--o{ AGENDA_AKADEMIK : "matkul_id SET NULL"
    MATA_KULIAH ||--o{ TUGAS : "matkul_id SET NULL"
    MATA_KULIAH ||--o{ DOKUMEN : "matkul_id SET NULL"

    TUGAS ||--o{ TUGAS : "prasyarat_tugas_id SET NULL"
    TUGAS ||--o{ TUGAS_DOKUMEN : "tugas_id CASCADE"
    DOKUMEN ||--o{ TUGAS_DOKUMEN : "dokumen_id CASCADE"
    DOKUMEN ||--o{ POTONGAN_DOKUMEN : "dokumen_id CASCADE"
    DOKUMEN ||--o{ PESAN_CHAT : "dokumen_id + user_id CASCADE"

    PROFIL_PENGGUNA {
        uuid user_id PK
        int streak_belajar
        jsonb preferensi
        timestamptz dibuat_pada
        timestamptz diperbarui_pada
    }
    ADMIN_PAHAMIN {
        uuid user_id PK
    }
    PERIODE_SEMESTER {
        uuid semester_id PK
        uuid user_id FK
        varchar nama
        date tanggal_mulai
        date tanggal_selesai
        boolean aktif
        timestamptz diperbarui_pada
    }
    MATA_KULIAH {
        uuid matkul_id PK
        uuid user_id FK
        uuid semester_id FK
        varchar kode
        varchar nama
        varchar warna
        varchar ikon
    }
    AGENDA_AKADEMIK {
        uuid agenda_id PK
        uuid user_id FK
        uuid matkul_id FK
        varchar judul
        varchar jenis
        timestamptz mulai_pada
        timestamptz selesai_pada
        timestamptz diperbarui_pada
    }
    TUGAS {
        uuid tugas_id PK
        uuid user_id FK
        uuid matkul_id FK
        uuid prasyarat_tugas_id FK
        varchar judul
        boolean mendesak
        boolean penting
        varchar status_tugas
        boolean selesai
        timestamptz selesai_pada
        date tenggat
        int estimasi_menit
        jsonb aturan_ulang
        int posisi
        timestamptz diperbarui_pada
    }
    DOKUMEN {
        uuid dokumen_id PK
        uuid user_id FK
        uuid matkul_id FK
        varchar nama_file
        varchar lokasi_file UK
        varchar kategori
        bigint ukuran_file
        int jumlah_halaman
        varchar status_proses
        varchar kode_error
        boolean diarsipkan
        int versi
        varchar embed_provider
        varchar embed_model
        text ringkasan
        timestamptz diproses_pada
    }
    TUGAS_DOKUMEN {
        uuid tugas_id PK
        uuid dokumen_id PK
        timestamptz dibuat_pada
    }
    POTONGAN_DOKUMEN {
        uuid potongan_id PK
        uuid dokumen_id FK
        int urutan
        int halaman
        text isi
        vector embedding
    }
    PESAN_CHAT {
        uuid pesan_id PK
        uuid dokumen_id FK
        uuid user_id FK
        varchar peran
        text isi
        jsonb sumber
        int versi_dokumen
        int urutan
    }
    NOTIFIKASI_PENGGUNA {
        uuid notifikasi_id PK
        uuid user_id FK
        varchar jenis
        uuid target_id
        date tanggal_pemicu
        varchar judul
        boolean dibaca
    }
    RIWAYAT_AKTIVITAS {
        uuid aktivitas_id PK
        uuid user_id FK
        varchar aksi
        varchar entitas_jenis
        uuid entitas_id
        varchar ringkasan
        timestamptz dibuat_pada
    }
    UMPAN_BALIK {
        uuid umpan_balik_id PK
        uuid user_id FK
        varchar jenis
        text isi
        varchar status
        timestamptz dibuat_pada
    }
    PENGATURAN_SISTEM {
        boolean id PK
        boolean maintenance_aktif
        text pesan_maintenance
        timestamptz diperbarui_pada
    }
```

### 11.3 Diagram Arsitektur dan Batas Kepercayaan Sistem PahaMIn

**ID Diagram:** DIA-ARC-001  
**Acuan:** [architecture.md](../design/architecture.md) | [component-design.md](../design/component-design.md)  
**Terakhir Diperbarui:** `2027-01-01` *(konsolidasi dalam `DPPL.md v2.5.2`; sumber diagram modular historis bertanggal `2026-12-27`)*

```mermaid
flowchart TB
    Browser["Browser Pengguna (Next.js App Router + 6 Zustand Stores + Zod)"]

    subgraph NextServer["Next.js Server Layer (Node.js / Vercel)"]
        Proxy["web/proxy.ts (Auth Claims Guard)"]
        SSR["App Router Server Components & Server Actions"]
        AiGW["/api/ai/* Gateway (CSRF, JWT, X-Request-ID, Timeout 65s)"]
        TaskGW["/api/tasks/* Gateway (CSRF, JWT, Parse 20s / Recommend 45s)"]
    end

    subgraph FastAPILayer["FastAPI AI Backend (Python 3)"]
        Routers["Routers (/health, /llm/limits, /documents/*, /chat, /tasks/*)"]
        Services["Services (PDF, RAG, Extraction, Parser, Recommend)"]
        Guards["Security & Errors (verify_supabase_token, Rate Limit, AppError)"]
        AiProto["AiClient Protocol & SupabaseClient REST/RPC"]
    end

    subgraph SupabaseLayer["Supabase Platform"]
        Auth["Supabase Auth (Email/Sandi + OAuth PKCE)"]
        DB["PostgreSQL + pgvector + pg_cron + 14 Tabel Ber-RLS"]
        Storage["Private Bucket dokumen-pdf"]
        Edge["Edge Functions (admin-pengguna, hapus-akun-mandiri)"]
    end

    subgraph Providers["Penyedia AI Eksternal"]
        Ollama["Ollama Loopback — Pengembangan Lokal (qwen2.5:3b + nomic-embed-text 768d)"]
        Gemini["Google Gemini HTTPS (Default Repo: gemini-2.5-flash; Hosting Vercel*: Gemini 3.5 Flash Lite + gemini-embedding-001 768d)"]
    end

    Browser <-->|"Cookies SSR / Pages"| Proxy --> SSR
    Browser <-->|"CRUD Tugas, Akademik, Profil, Notif, Riwayat + Storage Upload"| DB
    Browser <-->|"Upload/Delete PDF Privat"| Storage
    Browser -->|"POST JSON + Same-Origin"| AiGW
    Browser -->|"POST JSON + Same-Origin"| TaskGW
    SSR -->|"Auth Login/Callback/Admin RPC"| Auth
    SSR -->|"RPC SECURITY DEFINER"| DB
    SSR -->|"Invoke Admin / Self-Delete"| Edge
    AiGW -->|"Bearer JWT + X-Request-ID"| Routers
    TaskGW -->|"Bearer JWT"| Routers
    Routers --> Guards --> Services --> AiProto
    AiProto <-->|"JWT User + RLS + RPC cari_potongan"| DB
    AiProto -->|"Download PDF Terautentikasi"| Storage
    AiProto <-->|"AI_PROVIDER=ollama"| Ollama
    AiProto <-->|"AI_PROVIDER=gemini"| Gemini
    Edge <-->|"Service Role Key Terisolasi"| Auth
    Edge -->|"Kosongkan Bucket"| Storage
```

### 11.4 Diagram Siklus Hidup dan Aktivitas (*Task*, *Document*, dan *AI Recommendation*)

**ID Diagram:** DIA-ACT-001  
**Acuan:** [business-rules.md](../requirements/business-rules.md) (`STT-01..03`) | [process-design.md](../design/process-design.md)  
**Terakhir Diperbarui:** `2027-01-01` *(konsolidasi dalam `DPPL.md v2.5.2`; sumber diagram modular historis bertanggal `2026-12-27`)*

#### 11.4.1 Siklus Status Tugas (`STT-01`)

```mermaid
stateDiagram-v2
    [*] --> TODO: "Tambah tugas / Konfirmasi draf"
    TODO --> IN_PROGRESS: "Mulai kerjakan"
    IN_PROGRESS --> TODO: "Kembalikan ke Todo"
    TODO --> DONE: "Selesai (trigger isi selesai_pada)"
    IN_PROGRESS --> DONE: "Selesai (cek override prasyarat)"
    DONE --> TODO: "Buka kembali (trigger kosongkan selesai_pada)"
    DONE --> ARCHIVED: "Arsipkan tugas"
    TODO --> ARCHIVED: "Arsipkan setelah konfirmasi"
    IN_PROGRESS --> ARCHIVED: "Arsipkan setelah konfirmasi"
    ARCHIVED --> TODO: "Pulihkan ke papan aktif"
    TODO --> [*]: "Hapus permanen (lepas prasyarat anak)"
    DONE --> [*]: "Hapus permanen"
    ARCHIVED --> [*]: "Hapus permanen"
```

#### 11.4.2 Siklus Status Dokumen PDF (`STT-02`)

```mermaid
stateDiagram-v2
    [*] --> PENDING: "Insert metadata + Upload Storage"
    PENDING --> PROCESSING: "claim_document_processing sukses"
    PROCESSING --> READY: "Chunk & embedding 768d tersimpan"
    PROCESSING --> FAILED_PERMANENT: "Bukan PDF / Encrypted / Kosong / <100 char (hapus file)"
    PROCESSING --> FAILED_RETRYABLE: "AI error / Cron TIMEOUT > 10 menit (file tetap)"
    FAILED_RETRYABLE --> PROCESSING: "Pengguna klik Coba lagi"
    FAILED_PERMANENT --> PROCESSING: "Unggah ulang PDF valid (reupload)"
    READY --> PROCESSING: "Reprocess / bump_version PDF baru"
    READY --> READY: "Arsip / Pulihkan (diarsipkan toggle + cek kuota)"
    READY --> [*]: "Hapus Storage lalu DB cascade"
    FAILED_PERMANENT --> [*]: "Hapus metadata DB"
```

### 11.5 Sequence Diagrams Alur Inti PahaMIn

**ID Diagram:** DIA-SEQ-001  
**Acuan:** [process-design.md](../design/process-design.md) | [api-contract.md](../design/api-contract.md)  
**Terakhir Diperbarui:** `2027-01-01` *(konsolidasi dalam `DPPL.md v2.5.2`; sumber diagram modular historis bertanggal `2026-12-27`)*

---

#### 11.5.1 Unggah, Validasi Biner, dan Indeksasi PDF

```mermaid
sequenceDiagram
    actor M as "Mahasiswa"
    participant UI as "Ruang Paham (Zustand + Zod)"
    participant SB as "Supabase DB & Storage"
    participant GW as "Next.js /api/ai/process"
    participant API as "FastAPI DocumentProcessingService"
    participant AI as "AiClient (Ollama / Gemini)"

    M->>UI: "Pilih PDF <= 5 MB"
    UI->>SB: "INSERT dokumen (cek kuota <= 10 aktif via trigger)"
    UI->>SB: "Upload file ke bucket dokumen-pdf/{uid}/{docId}.pdf"
    UI->>GW: "POST /api/ai/process (CSRF + Session Cookie)"
    GW->>API: "POST /documents/process (Bearer JWT + X-Request-ID)"
    API->>SB: "claim_document_processing (status IN PENDING/FAILED)"
    API->>SB: "Download PDF bytes dari Storage memakai JWT user"
    API->>API: "validate_and_extract_pages (PyMuPDF, <= 20 hlm, >= 100 char)"
    alt "PDF tidak valid (%PDF-, encrypted, empty, <100 char)"
        API->>SB: "delete_storage_file & set FAILED (kode_error permanen)"
        API-->>UI: "400 INVALID_PDF -> tombol Unggah ulang PDF valid"
    else "PDF valid"
        API-->>UI: "202 Accepted (atau lanjut sinkron bila PROCESS_PDF_SYNC=true)"
        API->>AI: "embed(chunks, is_query=False)"
        API->>SB: "replace_document_chunks & set READY + embed_provider/model"
        UI->>SB: "Polling status tiap 2 detik sampai READY"
    end
```

---

#### 11.5.2 Tanya Jawab RAG dan Penjaga Ketidakcocokan Penyedia (*Provider Mismatch*)

```mermaid
sequenceDiagram
    actor M as "Mahasiswa"
    participant UI as "ChatWorkspace"
    participant GW as "Next.js /api/ai/chat"
    participant API as "FastAPI RagChatService"
    participant SB as "Supabase (dokumen, cari_potongan, pesan_chat)"
    participant AI as "AiClient"

    M->>UI: "Kirim pertanyaan (1..1000 char) + gaya penjelasan"
    UI->>GW: "POST /api/ai/chat (CSRF + Cookie)"
    GW->>API: "POST /chat (Bearer JWT + X-Request-ID)"
    API->>API: "enforce rate limit 20/mnt + get_owned_document"
    API->>SB: "Cek READY, !diarsipkan, & embed_provider == active"
    alt "Provider embedding berbeda"
        API-->>UI: "409 EMBED_PROVIDER_MISMATCH"
    else "Provider cocok"
        API->>AI: "embed([question], is_query=True) jika bukan overview"
        API->>SB: "RPC cari_potongan(doc_id, vec, 5)"
        alt "Threshold < 0,65 & keyword kosong"
            API->>SB: "Simpan pesan + insufficient_context"
            API-->>UI: "200 insufficient_context (tanpa panggil LLM)"
        else "Konteks tersedia"
            API->>AI: "generate(CHAT_SYSTEM_PROMPT + style, <konteks>)"
            API->>API: "_sanitize_answer_citations & output text"
            API->>SB: "insert_chat_messages + trigger streak_belajar"
            API-->>UI: "200 OK (answer + sources[])"
        end
    end
```

---

#### 11.5.3 Optimistic Locking Konflik Edit Tugas Paralel (`BR-21`)

```mermaid
sequenceDiagram
    actor U as "Mahasiswa (Tab A & Tab B)"
    participant A as "Tab A Browser"
    participant B as "Tab B Browser"
    participant DB as "Supabase PostgreSQL (tugas)"

    Note over A,DB: "Keduanya memuat Tugas T1 dengan diperbarui_pada = t0"
    U->>A: "Pindah T1 ke kuadran Do"
    A->>DB: "UPDATE tugas WHERE tugas_id=T1 AND diperbarui_pada=t0"
    DB-->>A: "1 baris terupdate (trigger set diperbarui_pada = t1)"
    U->>B: "Ubah judul T1 sebelum Realtime sync tiba"
    B->>DB: "UPDATE tugas WHERE tugas_id=T1 AND diperbarui_pada=t0"
    DB-->>B: "0 baris terupdate"
    B->>DB: "SELECT * FROM tugas WHERE tugas_id=T1"
    DB-->>B: "Ada di server (diperbarui_pada = t1)"
    B->>B: "Rollback UI, sinkronkan state ke data server t1"
    B-->>U: "Toast konflik: Data terbaru telah dimuat"
```

---

#### 11.5.4 Hapus Akun Mandiri (`hapus-akun-mandiri`) dan Ekstraksi Jadwal AI (`FR-AI-01`, `FR-TASK-13`)

#### 4a. Penghapusan Akun Mandiri (`FR-PRIV-02`)

```mermaid
sequenceDiagram
    actor M as "Mahasiswa"
    participant UI as "ProfileView / DeleteAccountDialog"
    participant EF as "Edge Function hapus-akun-mandiri"
    participant SB as "Supabase Auth, Storage, & 14 Tabel"

    M->>UI: "Ketik HAPUS AKUN lalu konfirmasi"
    UI->>EF: "POST /functions/v1/hapus-akun-mandiri (Bearer JWT)"
    EF->>SB: "Verifikasi getUser(), sesi_aktif(), & bukan admin_pahamin"
    EF->>SB: "Loop list + remove dokumen-pdf/{user_id}/*"
    EF->>SB: "auth.admin.deleteUser(user_id) -> ON DELETE CASCADE"
    EF-->>UI: "200 {ok: true} -> signOut()"
```

#### 4b. Ekstraksi AI (`FR-AI-01`) dan Konfirmasi Draf Langsung (`FR-TASK-13`, `ADR-13` `Accepted` Opsi A)

```mermaid
sequenceDiagram
    actor M as "Mahasiswa"
    participant UI as "ActiveDocumentBar / TaskReviewCard (useTaskDraftStore)"
    participant GW as "Next.js /api/ai/extract-tasks"
    participant API as "FastAPI (TaskExtractionService)"
    participant AI as "AiClient"
    participant SB as "Supabase PostgreSQL (tugas, tugas_dokumen)"

    M->>UI: "Klik Ekstrak Tugas dari dokumen READY"
    UI->>GW: "POST /api/ai/extract-tasks/[id] (CSRF + Cookie)"
    GW->>API: "POST /documents/{id}/extract-tasks (Bearer JWT)"
    API->>AI: "Ekstrak maks 16 chunk -> 20 draf (persisted=false)"
    API-->>UI: "200 DraftTaskItem[] (tanpa menulis tabel tugas)"
    M->>UI: "Tinjau & konfirmasi draf terpilih (HITL)"
    UI->>UI: "confirmDraft(): validasi Zod lokal + guard activeConfirmRun & runId"
    UI->>SB: "Loop sekuensial useMatrixStore.addTask(id=clientId) -> public.tugas (RLS aktif; verifikasi 23505 via SELECT)"
    UI->>SB: "syncTaskLinks(savedTaskIds, [sourceDocId]) -> tugas_dokumen (sukses penuh & partial failure)"
    SB-->>UI: "Simpan selesai / partial failure ke failedItems (uji live Supabase NOT RUN / F01)"
```

### 11.6 Diagram Topologi Deployment (`Profil Lokal` vs `Profil Cloud 24/7`)

**ID Diagram:** DIA-DEP-001  
**Acuan:** [deployment-design.md](../design/deployment-design.md) (`NFR-PRV-06`)  
**Terakhir Diperbarui:** `2027-01-01` *(konsolidasi dalam `DPPL.md v2.5.2`; sumber diagram modular historis bertanggal `2026-12-27`)*

```mermaid
flowchart LR
    subgraph LocalProfile["Profil Lokal (Default Privasi: 0 Data PDF ke LLM Luar)"]
        L_Browser["Browser Host (localhost:3000)"]
        L_Web["Next.js Web App (127.0.0.1:3000)"]
        L_API["FastAPI Backend (127.0.0.1:8000 / Docker api:8000)"]
        L_Ollama["Ollama Runtime Loopback (127.0.0.1:11434)"]
        L_Browser <-->|"HTTP Loopback"| L_Web
        L_Web -->|"Bearer JWT"| L_API
        L_API <-->|"Loopback Prompt / Embed"| L_Ollama
    end

    subgraph CloudProfile["Profil Cloud 24/7 (HTTPS TLS & Persetujuan BR-20)"]
        C_Browser["Browser Mahasiswa (HTTPS)"]
        C_Vercel["Next.js on Vercel (HTTPS + CSP + CSRF)"]
        C_Render["FastAPI on Render / Vercel Python"]
        C_Gemini["Google Gemini API (HTTPS v1beta)"]
        C_Browser <-->|"HTTPS"| C_Vercel
        C_Vercel -->|"Bearer JWT + HTTPS"| C_Render
        C_Render <-->|"HTTPS API Key"| C_Gemini
    end

    SB[("Supabase Cloud Platform: Auth, PostgreSQL+pgvector, pg_cron, Storage, Edge Functions")]

    L_Web <-->|"HTTPS + RLS"| SB
    L_API <-->|"HTTPS + User JWT"| SB
    C_Vercel <-->|"HTTPS + RLS"| SB
    C_Render <-->|"HTTPS + User JWT"| SB
```

### 11.7 Use Case Diagram PahaMIn (`UC-01` s.d. `UC-22`)

**ID Diagram:** DIA-UC-001  
**Acuan:** [SKPL.md](../requirements/SKPL.md) | [use-case-specification.md](../requirements/use-case-specification.md)  
**Terakhir Diperbarui:** `2027-01-01` *(konsolidasi dalam `DPPL.md v2.5.2`; sumber diagram modular historis bertanggal `2026-12-27`)*

Aktor aplikasi terdiri atas **Mahasiswa** dan **Administrator Operasional**. Layanan eksternal (*Supabase*, *Ollama*, *Gemini*) tidak dimodelkan sebagai aktor.

```mermaid
flowchart LR
    M(["Mahasiswa"])
    A(["Administrator Operasional"])

    subgraph AUTH["Autentikasi dan Akun"]
        UC01(["UC-01 Daftar Akun"])
        UC02(["UC-02 Masuk dan Pemulihan"])
        UC03(["UC-03 Keluar"])
    end

    subgraph MATRIX["Matriks Tugas dan Perencanaan"]
        UC04(["UC-04 Buat dan Lihat Tugas"])
        UC05(["UC-05 Pindah, Eskalasi, dan Selesaikan Tugas"])
        UC06(["UC-06 Ubah, Arsip, Prasyarat, dan Hapus Tugas"])
    end

    subgraph ACAD["Akademik, Produktivitas, dan Notifikasi"]
        UC16(["UC-16 Kelola Semester dan Mata Kuliah"])
        UC17(["UC-17 Kalender Akademik dan Bentrok Beban"])
        UC19(["UC-19 Rekomendasi AI dan Produktivitas"])
        UC21(["UC-21 Pusat Notifikasi dan Pengingat Aktif"])
    end

    subgraph RAG["Ruang Paham dan Asistensi PDF"]
        UC07(["UC-07 Unggah dan Proses PDF"])
        UC08(["UC-08 Lihat dan Hapus Dokumen"])
        UC09(["UC-09 Baca dan Regenerasi Ringkasan"])
        UC10(["UC-10 Tanya Jawab RAG Bersitasi"])
        UC11(["UC-11 Lihat Riwayat Chat"])
        UC18(["UC-18 Ekstrak Tugas dan Jadwal PDF"])
        UC20(["UC-20 Arsip, Versi PDF, dan Pulihkan Gagal"])
    end

    subgraph PRIVADM["Profil, Pengaturan, Privasi, dan Admin"]
        UC12(["UC-12 Lihat dan Edit Profil"])
        UC13(["UC-13 Preferensi Tema, Bahasa, dan Gaya AI"])
        UC14(["UC-14 Bantuan FAQ dan Umpan Balik"])
        UC22(["UC-22 Riwayat, Ekspor, Persetujuan Cloud, dan Hapus Akun Mandiri"])
        UC15(["UC-15 Kelola Panel Administrasi"])
    end

    M --> UC01 & UC02 & UC03
    M --> UC04 & UC05 & UC06
    M --> UC16 & UC17 & UC19 & UC21
    M --> UC07 & UC08 & UC09 & UC10 & UC11 & UC18 & UC20
    M --> UC12 & UC13 & UC14 & UC22
    A --> UC15
```

---

---

## 12. Status Desain, Keputusan Arsitektur (ADR), dan Keterlacakan

Rancangan yang sudah diimplementasikan dicatat sesuai kondisi kode dan migrasi saat ini. Keberadaan desain atau kode tidak otomatis berarti fitur sudah lulus uji *live* atau disetujui secara formal. Ringkasan status keputusan arsitektur (ADR):

| Keputusan / Kontrak | Status ADR Formal | Implementasi Kode Aktual | Status Pengujian dan Penyelarasan |
|---|---|---|---|
| **`ADR-01` s.d. `ADR-12`** | **`Accepted`** | Sudah diterapkan sesuai arsitektur dasar hingga `v2.0.0` (CRUD lewat `@supabase/ssr`, AI lewat FastAPI `AiClient`, isolasi admin, RAG, dan kuota). | Uji otomatis checkpoint `F05` (`2026-12-30`) lulus **`224/224 PASS`** pada `45` berkas (`46` Python `unittest` + `14` Node `--test` + `164` Vitest; menggantikan catatan lama `209/209`). Paket `F01` dan UAT *live* P1/P2/2-akun `14` tabel masih **`OPEN / NOT RUN`**. |
| **`ADR-13`** (*Resolusi konfirmasi draf `FR-TASK-13`*) | **`Accepted`** *(Opsi A — `2026-12-30`)* | Rute *proxy* mati `/api/tasks/confirm` dihapus. `useTaskDraftStore.confirmDraft()` memvalidasi lokal via Zod dan menyimpan langsung lewat `useMatrixStore.addTask()` (`Next.js → Supabase`, RLS aktif) dengan `id: item.clientId` (verifikasi `23505` via `SELECT` ber-RLS + kecocokan atribut + sync `diperbaruiPada`), *cancellation* dan `clearDrafts()` aman (`activeConfirmRun` + `runId`), serta `syncTaskLinks()` pada sukses penuh maupun *partial failure*. | `20/20` uji unit di `composer-task-mode.test.ts` lulus (`2026-12-30`, total **`224/224 PASS`**: `46` Python + `14` Node + `164` Vitest, `F05: RESOLVED`). Uji *live* Supabase masih **`OPEN / NOT RUN`** (`F01`). |
| **`ADR-14`** (*Security Gateway dan Rate Limit Hardening*) | **`Proposed`** *(belum disahkan)* | Rencana perbaikan untuk `G-SEC-01` (`pip-audit`/`npm audit` CI), `G-SEC-02` (`_rate_buckets` in-memory), dan `G-SEC-03` (asimetri `task-gateway.ts` saat env kosong) **belum diterapkan**. | `NFR-SEC-15` tetap **`BLOCKED`**; pembatas laju terpusat belum dibuat. |
| **`ADR-15`** (*Accountability Audit Trails*) | **`Proposed`** *(belum disahkan)* | Rencana tabel `audit_admin` (`BR-22`, terkait `G-SEC-06`) pada `202612250001_admin.sql` **belum diterapkan**. Saat ini baru tersedia `riwayat_aktivitas` mahasiswa (`202612260003_p2_features.sql`). | `BR-22` berstatus `Missing — Proposed` pada `SKPL.md`. |

Pelacakan kebutuhan memakai ID `FR-*`, `NFR-*`, `BR-*`, dan `UC-*` yang konsisten dengan `SKPL.md`. Setiap bagian desain (API, komponen, proses, basis data, dan keamanan) mencantumkan ID kebutuhan terkait. Status pengujian dan keterlacakan utama berada pada `traceability-matrix.md` dan `DUPL.md`.


---

---

## 13. Pemodelan Kelas, Prosedur (DFD/PSPEC), dan Navigasi

### 13.1 Class Diagram Aplikasi PahaMIn

Model kelas domain dan layanan, evaluasi kelengkapan dan kenormalan, serta kerangka kode implementasi (konsolidasi `DPPL.md v2.6.0` untuk target aplikasi `v2.0.0`, mencakup paket `P0/P1/P2` dan `dashboardAdmin`; diselaraskan dengan **[`SKPL.md`](../requirements/SKPL.md)** `v2.6.1`). *(Catatan historis: artefak mandiri terdahulu disusun pada `v1.3.0` + Working Tree `P2`.)*

#### 13.1.1 Tujuan dan ruang lingkup

Laporan ini menyajikan class diagram PahaMIn berdasarkan model data dan rancangan layanan pada **[SKPL PahaMIn](../requirements/SKPL.md)** dan **[DPPL PahaMIn](../design/DPPL.md)** (`14` tabel schema `public`: `13` entitas domain aplikasi ditambah `1` tabel konfigurasi *singleton* `pengaturan_sistem` pasca-`dashboardAdmin`). Tujuannya adalah memperlihatkan kelas yang dikelola aplikasi, relasi antarkelas, multiplicity, atribut beserta tipe dan visibility, serta operasi yang disediakan kelas.

PahaMIn membantu mahasiswa mengelola prioritas tugas dengan Matriks Eisenhower, menyusun perencanaan akademik (semester, mata kuliah, kalender ujian), memantau produktivitas dan pengingat, serta memahami materi PDF melalui Ruang Paham berbasis RAG. Model mencakup **13 entitas domain aplikasi** (dari 7 entitas pada rilis `v1.2.0`) ditambah **1 entitas konfigurasi sistem *singleton* (`SystemSettings` → `public.pengaturan_sistem`)** sehingga bersesuaian penuh dengan **14 tabel `public`** pada basis data PostgreSQL aktual. Identitas akun dimiliki Supabase Auth; kelas layanan autentikasi ditampilkan sebagai integrasi eksternal.

Dokumen ini juga menilai kelengkapan diagram dan normalisasi model relasional atas 14 tabel `public`, menyediakan kerangka deklarasi kode tanpa isi logika method, serta mendokumentasikan implementasi alur login dan rute admin (`IMK – kode – database`) pada aplikasi web.

### 1.1 Ruang lingkup dan notasi

Model mencakup identitas pengguna dari Supabase Auth, tiga belas entitas data domain aplikasi (`P0/P1/P2`), satu tabel konfigurasi pemeliharaan *singleton* (`SystemSettings`), layanan autentikasi, tugas, perencanaan akademik, dokumen, ringkasan, chat, ekstraksi jadwal AI, produktivitas, notifikasi, profil, privasi, umpan balik, serta panel administrasi. Kelas antarmuka seperti halaman login dan komponen UI tidak dimasukkan sebagai kelas domain karena merupakan komponen presentasi.

Notasi visibilitas UML:

- `+` publik: dapat dipanggil oleh lapisan lain melalui kontrak kelas.
- `-` privat: detail internal kelas, termasuk atribut domain.
- `#` terlindungi: untuk pewarisan bila diperlukan.
- `~` package: hanya untuk kelas dalam paket yang sama.

Tipe `UUID`, `DateTime`, `Date`/`DateOnly`, `JsonObject`, dan `Vector768` adalah alias konseptual. Pada PostgreSQL, representasinya masing-masing `uuid`, `timestamptz`, `date`, `jsonb`, dan `vector(768)`.

### 1.2 Batas model

Diagram memisahkan kelas data domain dari kelas layanan dan tidak memasukkan halaman login atau komponen UI sebagai kelas domain. `auth.users` tetap diperlakukan sebagai layanan identitas eksternal, bukan tabel aplikasi.

#### 13.1.2 Entitas dan tanggung jawab kelas

Keempat belas kelas persistensi berikut bersesuaian dengan **14 tabel `public`** pada ERD DPPL aktual (`13` entitas domain aplikasi `v2.0` ditambah `1` tabel konfigurasi *singleton* `pengaturan_sistem`; perbaikan dari `v1.2.0` juga mencakup `AdminPahaMIn` dan `Feedback.status`). Operasi kelas menjelaskan perilaku domain atau layanan; operasi tersebut tidak berarti setiap method harus menjadi kolom atau fungsi basis data.

| Kelas | Tanggung jawab | Persistensi |
|---|---|---|
| `SupabaseAuthUser` | Identitas dan email akun yang dikelola layanan autentikasi. | `auth.users` milik Supabase |
| `AdminPahaMIn` | Daftar identitas Administrator Operasional yang sah mengakses `/admin`. | `admin_pahamin` (`v1.2.0`) |
| `SystemSettings` | Konfigurasi mode pemeliharaan sistem global (*singleton* satu baris `id = true`). | `pengaturan_sistem` (`dashboardAdmin`) |
| `UserProfile` | Preferensi (termasuk gaya chat, ambang pengingat, persetujuan cloud AI) dan cache streak belajar. | `profil_pengguna` |
| `AcademicTerm` | Periode semester akademik (`tanggalMulai`, `tanggalSelesai`, `aktif`). | `periode_semester` (`v2.0`) |
| `Course` | Mata kuliah pengelompok tugas, dokumen, dan agenda akademik. | `mata_kuliah` (`v2.0`) |
| `AcademicEvent` | Jadwal kuliah, ujian (UTS/UAS), dan kegiatan akademik pada kalender. | `agenda_akademik` (`v2.0`) |
| `Task` | Kartu tugas Eisenhower, status progres, tenggat, durasi, prasyarat asiklik, pengulangan, dan stempel waktu konkurensi (*concurrency timestamp*). | `tugas` |
| `Document` | Metadata PDF, kategori akademik, versi, status arsip, status proses, penyedia (*provider*) embedding, dan ringkasan. | `dokumen` |
| `TaskDocumentLink` | Relasi asosiasi banyak-ke-banyak antara `Task` dan `Document` tanpa ketergantungan hapus induk (`BR-09`). | `tugas_dokumen` (`v2.0`) |
| `DocumentChunk` | Potongan teks, halaman sumber, dan embedding 768 dimensi. | `potongan_dokumen` |
| `ChatMessage` | Pertanyaan/jawaban per dokumen, versi dokumen sumber, urutan, dan rujukan halaman. | `pesan_chat` |
| `Feedback` | Laporan bug atau masukan pengguna beserta status tindak lanjut admin (`baru`, `diproses`, `selesai`). | `umpan_balik` |
| `UserNotification` | Notifikasi pengingat tenggat, keterlambatan, dan streak harian terdedup (`BR-12`). | `notifikasi_pengguna` (`v2.0`) |
| `ActivityLog` | Garis waktu riwayat aktivitas perubahan penting akun milik mahasiswa (`FR-PRIV-01`). | `riwayat_aktivitas` (`v2.0`) |

#### 13.1.3 Class diagram domain

```mermaid
classDiagram
    direction LR

    class SupabaseAuthUser {
        <<external>>
        -UUID id
        -String email
        -DateTime createdAt
    }

    class AdminPahaMIn {
        -UUID userId
        +boolean isAuthorizedAdmin()
    }

    class UserProfile {
        -UUID userId
        -int streakBelajar
        -JsonObject preferensi
        -DateTime dibuatPada
        -DateTime diperbaruiPada
        +UUID getUserId()
        +int getStreakBelajar()
        +JsonObject getPreferensi()
        +void updatePreferensi(JsonObject preferensi)
        +void updateStreak(int streak)
    }

    class AcademicTerm {
        -UUID semesterId
        -UUID userId
        -String nama
        -Date tanggalMulai
        -Date tanggalSelesai
        -boolean aktif
        +boolean isRentangValid()
        +void setAktif(boolean aktif)
    }

    class Course {
        -UUID matkulId
        -UUID userId
        -UUID semesterId
        -String kode
        -String nama
        -String warna
        -String ikon
        +void updateDetail(String kode, String nama, String warna)
    }

    class AcademicEvent {
        -UUID agendaId
        -UUID userId
        -UUID matkulId
        -String judul
        -EventType jenis
        -DateTime mulaiPada
        -DateTime selesaiPada
        +boolean isRentangWaktuValid()
    }

    class Task {
        -UUID taskId
        -UUID userId
        -UUID matkulId
        -UUID prasyaratTugasId
        -String judul
        -boolean mendesak
        -boolean penting
        -TaskProgressStatus statusTugas
        -boolean selesai
        -DateTime selesaiPada
        -Date tenggat
        -int estimasiMenit
        -JsonObject aturanUlang
        -int posisi
        -DateTime dibuatPada
        -DateTime diperbaruiPada
        +void updateDetail(UpdateTaskInput input, DateTime expectedUpdatedAt)
        +void ubahStatus(TaskProgressStatus nextStatus, boolean overridePrasyarat)
        +void pindahKeKuadran(boolean mendesak, boolean penting, int posisi, DateTime expectedUpdatedAt)
        +boolean isTerlambat(Date hariIni)
    }

    class Document {
        -UUID documentId
        -UUID userId
        -UUID matkulId
        -String namaFile
        -String lokasiFile
        -DocumentCategory kategori
        -long ukuranFile
        -int jumlahHalaman
        -DocumentStatus statusProses
        -String kodeError
        -boolean diarsipkan
        -int versi
        -String embedProvider
        -String embedModel
        -String ringkasan
        -DateTime ringkasanDibuatPada
        -DateTime diprosesPada
        -DateTime dibuatPada
        +void mulaiPemrosesan(DateTime waktu)
        +void tandaiSiap(int jumlahHalaman, String provider, String model)
        +void tandaiGagal(String kodeError)
        +void setDiarsipkan(boolean diarsipkan)
        +void tingkatkanVersi()
        +void simpanRingkasan(String ringkasan, DateTime waktu)
    }

    class TaskDocumentLink {
        -UUID taskId
        -UUID documentId
        -DateTime dibuatPada
    }

    class DocumentChunk {
        -UUID chunkId
        -UUID documentId
        -int urutan
        -int halaman
        -String isi
        -Vector768 embedding
    }

    class ChatMessage {
        -UUID messageId
        -UUID documentId
        -UUID userId
        -ChatRole peran
        -String isi
        -SourceReference[] sumber
        -int versiDokumen
        -int urutan
        -DateTime dibuatPada
    }

    class Feedback {
        -UUID feedbackId
        -UUID userId
        -FeedbackType jenis
        -FeedbackStatus status
        -String isi
        -DateTime dibuatPada
        +void ubahStatus(FeedbackStatus status)
    }

    class UserNotification {
        -UUID notifikasiId
        -UUID userId
        -NotificationType jenis
        -UUID targetId
        -Date tanggalPemicu
        -String judul
        -String pesan
        -boolean dibaca
        +void tandaiDibaca()
    }

    class ActivityLog {
        -UUID aktivitasId
        -UUID userId
        -String aksi
        -String entitasJenis
        -UUID entitasId
        -String ringkasan
        -DateTime dibuatPada
    }

    class SystemSettings {
        <<singleton>>
        -boolean id
        -boolean maintenanceAktif
        -String pesanMaintenance
        -DateTime diperbaruiPada
    }

    class DocumentStatus {
        <<enumeration>>
        PENDING
        PROCESSING
        READY
        FAILED
    }

    class TaskProgressStatus {
        <<enumeration>>
        TODO
        IN_PROGRESS
        DONE
        ARCHIVED
    }

    class DocumentCategory {
        <<enumeration>>
        SILABUS
        MATERI
        REFERENSI
        TUGAS
    }

    class EventType {
        <<enumeration>>
        KULIAH
        UTS
        UAS
        KEGIATAN
    }

    class FeedbackStatus {
        <<enumeration>>
        BARU
        DIPROSES
        SELESAI
    }

    class NotificationType {
        <<enumeration>>
        TASK_DUE
        TASK_OVERDUE
        STREAK
        SYSTEM
    }

    class ChatRole {
        <<enumeration>>
        USER
        ASSISTANT
    }

    class FeedbackType {
        <<enumeration>>
        BUG
        FEEDBACK
    }

    class SourceReference {
        <<value object>>
        -UUID chunkId
        -int halaman
    }

    SupabaseAuthUser "1" --> "0..1" UserProfile : profil
    SupabaseAuthUser "1" --> "0..1" AdminPahaMIn : admin
    AdminPahaMIn "1" --> "0..1" SystemSettings : mengatur maintenance
    SupabaseAuthUser "1" *-- "0..*" AcademicTerm : semester
    SupabaseAuthUser "1" *-- "0..*" Course : mata kuliah
    SupabaseAuthUser "1" *-- "0..*" AcademicEvent : agenda
    SupabaseAuthUser "1" *-- "0..*" Task : memiliki
    SupabaseAuthUser "1" *-- "0..*" Document : memiliki
    SupabaseAuthUser "1" *-- "0..*" Feedback : mengirim
    SupabaseAuthUser "1" *-- "0..*" UserNotification : menerima
    SupabaseAuthUser "1" *-- "0..*" ActivityLog : mencatat
    AcademicTerm "0..1" --> "0..*" Course : mengelompokkan
    Course "0..1" --> "0..*" AcademicEvent : agenda
    Course "0..1" --> "0..*" Task : mengelompokkan
    Course "0..1" --> "0..*" Document : mengklasifikasi
    Task "0..1" --> "0..*" Task : prasyarat
    Task "1" *-- "0..*" TaskDocumentLink : menautkan
    Document "1" *-- "0..*" TaskDocumentLink : ditautkan
    Document "1" *-- "0..*" DocumentChunk : terdiri dari
    Document "1" *-- "0..*" ChatMessage : menyimpan riwayat
    ChatMessage "0..*" --> "0..*" SourceReference : merujuk
    Document --> DocumentStatus : status
    Document --> DocumentCategory : kategori
    Task --> TaskProgressStatus : statusTugas
    AcademicEvent --> EventType : jenis
    Feedback --> FeedbackType : jenis
    Feedback --> FeedbackStatus : status
    UserNotification --> NotificationType : jenis
    ChatMessage --> ChatRole : peran
```

`SupabaseAuthUser` adalah kelas eksternal yang dikelola Supabase Auth, bukan tabel buatan aplikasi. Relasi profil ditulis `0..1` untuk mengakomodasi masa pembuatan/backfill profil; DPPL menetapkan trigger untuk membuat profil saat akun baru terdaftar. Tugas, dokumen, dan feedback mengikuti kepemilikan pengguna. Potongan dan pesan mengikuti siklus hidup dokumen, sesuai kebijakan cascade pada DPPL.

`SourceReference` adalah objek nilai yang disimpan dalam `pesan_chat.sumber` sebagai JSONB. Rujukan potongan tidak dimodelkan sebagai FK relasional langsung; validasi konsistensinya berada pada aturan basis data/layanan yang didokumentasikan DPPL.

#### 13.1.4 Class diagram layanan

Diagram ini memperluas diagram layanan backend dari baseline `v1.4`/`v1.2.0` menuju arsitektur target **`v2.0`** untuk mencakup tata kelola tugas lanjutan (`BR-05`–`BR-09`, `BR-21`), perencanaan akademik (`BR-18`), ekstraksi jadwal AI dan penyedia cadangan (*fallback provider*) (`BR-14`–`BR-15`, `BR-20`), produktivitas (`BR-06`–`BR-07`, `BR-18`), notifikasi tenggat (`BR-12`), privasi akun (`BR-11`), dan panel administrasi `/admin` (`BR-10`). Pembagian kelas bersifat konseptual; fitur bertanda `Planned v2.0` belum seluruhnya tersedia pada kode `v1.2.0`.

```mermaid
classDiagram
    direction LR

    class AuthService {
        -SupabaseAuthClient authClient
        +AuthResult register(String email, String password)
        +AuthResult login(String email, String password)
        +void logout()
        +SupabaseAuthUser getCurrentUser()
    }

    class TaskService {
        -TaskRepository taskRepository
        -ActivityLogService activityLogService
        +Task createTask(CreateTaskInput input)
        +Task[] listTasks(UUID userId, TaskFilter filter)
        +Task moveTask(UUID taskId, boolean mendesak, boolean penting, int posisi, DateTime expectedUpdatedAt)
        +Task completeTask(UUID taskId, TaskProgressStatus statusTugas, boolean overridePrasyarat, DateTime expectedUpdatedAt)
        +Task updateTask(UUID taskId, UpdateTaskInput input, DateTime expectedUpdatedAt)
        +Task rescheduleTask(UUID taskId, Date newDeadline, DateTime expectedUpdatedAt)
        +void deleteTask(UUID taskId)
    }

    class AcademicPlanningService {
        -SupabaseClient dbClient
        +AcademicTerm[] listTerms(UUID userId)
        +AcademicTerm upsertTerm(UUID userId, TermInput input)
        +Course[] listCourses(UUID userId, UUID semesterId)
        +Course upsertCourse(UUID userId, CourseInput input)
        +AcademicEvent[] listEvents(UUID userId, DateRange range)
        +AcademicEvent createEvent(UUID userId, EventInput input)
    }

    class DocumentProcessingService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -AiClient aiClient
        -int maxUploadBytes
        -int maxPages
        -int maxActiveDocsPerUser
        +void process(UUID userId, UUID documentId)
        +void setArchived(UUID userId, UUID documentId, boolean diarsipkan)
        +void retryFailedDocument(UUID userId, UUID documentId)
        -PageText[] extractPages(byte[] pdfBytes)
        -DocumentChunk[] splitIntoChunks(PageText[] pages)
        -void embedAndStore(UUID documentId, DocumentChunk[] chunks)
    }

    class SummaryService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -AiClient aiClient
        +SummaryResult getSummary(UUID userId, UUID documentId, boolean regenerate)
    }

    class RagChatService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -ChatRepository chatRepository
        -AiClient aiClient
        -int topK
        -float similarityThreshold
        +ChatAnswer answer(UUID userId, UUID documentId, String question)
        -DocumentChunk[] retrieve(UUID documentId, Vector768 queryEmbedding)
        -String buildPrompt(DocumentChunk[] chunks, String question)
        -void saveConversation(ChatMessage userMessage, ChatMessage assistantMessage)
    }

    class ScheduleExtractionService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -AiClient aiClient
        -TaskRepository taskRepository
        +ScheduleTaskSuggestion[] extractSuggestions(UUID userId, UUID documentId)
        +Task[] confirmAndSaveTasks(UUID userId, UUID documentId, ConfirmedTaskInput[] items)
    }

    class ProductivityService {
        -TaskRepository taskRepository
        -ActivityLogService activityLogService
        +ProductivitySummary getSummary(UUID userId, DateRange range)
        +OverdueMetrics getOverdueMetrics(UUID userId)
        +CourseLoadMetric[] getCourseWorkload(UUID userId)
    }

    class NotificationService {
        -SupabaseClient dbClient
        +UserNotification[] listUnread(UUID userId)
        +int evaluateDeadlineReminders(UUID userId)
        +void markAsRead(UUID userId, UUID notifikasiId)
    }

    class ProfileService {
        -SupabaseClient dbClient
        +UserProfile getProfile(UUID userId)
        +UserProfile updatePreferences(UUID userId, JsonObject preferences)
        +LearningStatistics getLearningStatistics(UUID userId)
        +void requestSelfDeletion(UUID userId, String confirmationText)
    }

    class FeedbackService {
        -SupabaseClient dbClient
        +Feedback submit(UUID userId, FeedbackType type, String content)
    }

    class AdminService {
        -SupabaseClient adminDbClient
        -AiClient aiClient
        +AdminSummary getSummary()
        +MonitoringSummary getMonitoringSummary()
        +UserAccountSummary[] listUsers()
        +void createUser(AdminCreateUserInput input)
        +void updateFeedbackStatus(UUID feedbackId, FeedbackStatus status)
        +MaintenanceStatus getMaintenanceStatus()
        +MaintenanceStatus updateMaintenanceSettings(boolean aktif, String pesan)
        +LlmLimits getActiveLimits()
    }

    class ActivityLogService {
        -SupabaseClient dbClient
        +void record(UUID userId, String aksi, String entitasJenis, UUID entitasId, String ringkasan)
        +ActivityLog[] listRecent(UUID userId, int limit)
    }

    class AiClient {
        <<interface>>
        -AiMode activeMode
        -String embedModel
        -String chatModel
        +Vector768[] embed(String[] texts, boolean isQuery)
        +String generate(String prompt, GenerationOptions options)
        +JsonObject generateJson(String prompt, JsonObject schema)
        +LlmLimits getLimits()
    }

    class OllamaProvider {
        -String baseUrl
    }

    class GeminiProvider {
        -String apiKeyRef
        -boolean userOptInCloud
    }

    class DocumentRepository {
        -SupabaseClient dbClient
        +Document getOwned(UUID userId, UUID documentId)
        +int countActiveOwned(UUID userId)
        +void updateStatus(UUID documentId, DocumentStatus status, String errorCode)
    }

    class TaskRepository {
        -SupabaseClient dbClient
        +Task insert(Task task)
        +Task[] listOwned(UUID userId)
        +Task updateWithOptimisticLock(Task task, DateTime expectedUpdatedAt)
        +void deleteOwned(UUID userId, UUID taskId)
        +boolean hasCircularDependency(UUID taskId, UUID prasyaratTugasId)
    }

    class ChunkRepository {
        -SupabaseClient dbClient
        +void insertMany(UUID documentId, DocumentChunk[] chunks)
        +DocumentChunk[] search(UUID documentId, Vector768 embedding, int limit)
    }

    class ChatRepository {
        -SupabaseClient dbClient
        +void insert(ChatMessage message)
        +ChatMessage[] list(UUID documentId)
    }

    AiClient <|.. OllamaProvider
    AiClient <|.. GeminiProvider
    AuthService ..> SupabaseAuthUser
    TaskService ..> TaskRepository
    TaskService ..> Task
    TaskService ..> ActivityLogService
    AcademicPlanningService ..> AcademicTerm
    AcademicPlanningService ..> Course
    AcademicPlanningService ..> AcademicEvent
    DocumentProcessingService ..> AiClient
    DocumentProcessingService ..> DocumentRepository
    DocumentProcessingService ..> ChunkRepository
    SummaryService ..> AiClient
    SummaryService ..> DocumentRepository
    SummaryService ..> ChunkRepository
    RagChatService ..> AiClient
    RagChatService ..> DocumentRepository
    RagChatService ..> ChunkRepository
    RagChatService ..> ChatRepository
    ScheduleExtractionService ..> AiClient
    ScheduleExtractionService ..> DocumentRepository
    ScheduleExtractionService ..> ChunkRepository
    ScheduleExtractionService ..> TaskRepository
    ProductivityService ..> TaskRepository
    ProductivityService ..> ActivityLogService
    NotificationService ..> UserNotification
    ProfileService ..> UserProfile
    ProfileService ..> ActivityLogService
    FeedbackService ..> Feedback
    AdminService ..> AdminPahaMIn
    AdminService ..> Feedback
    AdminService ..> AiClient
```

Operasi CRUD tugas, perencanaan akademik, tautan dokumen, notifikasi, riwayat aktivitas, profil, dan umpan balik tetap dilakukan dari Next.js menuju Supabase PostgreSQL sesuai batasan arsitektur utama (`DD-01`–`DD-02`). Kalkulasi `ProductivityService` berjalan deterministik di sisi Next.js (`web/lib/productivity/stats.ts` dan `computeWeeklyWorkload`) tanpa *store* Zustand terpisah atau *endpoint* FastAPI. Pemrosesan PDF, *embedding*, ringkasan, RAG, ekstraksi kandidat tugas dari dokumen (`FR-AI-01`), *parsing* kalimat natural, dan rekomendasi prioritas AI (`FR-AI-02`) dijalankan melalui *backend* FastAPI dan `AiClient`. Operasi `confirmAndSaveTasks` pada `ScheduleExtractionService` bersifat konseptual: sesuai **`ADR-13` (`Accepted`, Opsi A)**, FastAPI `TaskExtractionService` hanya mengekstrak draf, rute *proxy* `/api/tasks/confirm` telah dihapus, dan penyimpanan berjalan melalui jalur resmi `useTaskDraftStore.confirmDraft()` → `useMatrixStore.addTask()` (`Next.js → Supabase`, RLS aktif; unit test `20/20` PASS, sedangkan uji *live* Supabase tetap `NOT RUN` pada `F01`). Validasi otorisasi pemilik (`auth.uid()`) dan *Optimistic Locking* (`diperbarui_pada`, `BR-21`) diterapkan pada batas *service* dan basis data.

#### 13.1.5 Evaluasi kelengkapan class diagram

| Aspek | Hasil evaluasi | Tindak lanjut |
|---|---|---|
| Cakupan objek domain dan konfigurasi | Lengkap untuk **14 tabel `public` (`13` entitas domain PahaMIn `v2.0` + `1` tabel *singleton* `pengaturan_sistem` / `SystemSettings`)** — yaitu 6 tabel inti `v1.4`, `admin_pahamin` `v1.2.0`, 6 tabel perluasan `P1/P2`, dan `pengaturan_sistem` `dashboardAdmin` — serta identitas `SupabaseAuthUser` eksternal. | Pertahankan pemisahan kelas domain (`13`) dari tabel konfigurasi *singleton* (`pengaturan_sistem`); jangan membuat kelas kuadran terpisah karena kuadran selalu diturunkan dari `mendesak` dan `penting`. |
| Atribut, enum, dan nilai terbatas | Seluruh atribut utama dari kamus data `DPPL v2.0` termodelkan termasuk `Task.statusTugas`, `Task.estimasiMenit`, `Task.tenggat`, `Task.prasyaratTugasId`, `Document.kategori`, `Document.diarsipkan`, `Document.embedProvider`, `Feedback.status` (`baru`, `diproses`, `selesai`), dan `NotificationType`. | Pastikan seluruh migration SQL `v2.0` menyamakan tipe enum dan constraint CHECK (`BR-05`–`BR-09`, `BR-16`, `BR-21`). |
| Pengubah akses (*access modifier*) atribut dan operasi | Atribut domain menggunakan `-` (private) agar mutasi melalui metode terkontrol; operasi publik service menggunakan `+`, sedangkan helper internal memakai `-`. | Jangan membuka mutasi langsung tanpa validasi prasyarat (`BR-07`/`BR-08`) maupun pengecekan versi (`BR-21`). |
| Relasi dan multiplicity | Relasi M:N tugas–dokumen diselesaikan via `TaskDocumentLink`; relasi prasyarat dimodelkan via self-association `Task (0..1) <-- Task (0..*)`; relasi kepemilikan `SupabaseAuthUser` tetap konsisten `0..1` / `0..*`. | Terapkan trigger anti-siklus (`BR-08`) pada basis data dan validasi `ON DELETE CASCADE` untuk tabel anak. |
| Relasi siklus hidup | Komposisi digunakan pada objek yang terhapus otomatis saat induk/akun dihapus (`BR-11`), sedangkan `tugas_dokumen` menjaga `dokumen` tetap utuh saat tugas dihapus (`BR-09`). | Pembersihan berkas pada Supabase Storage dan eksekusi `hapus-akun-mandiri` harus dijalankan di Edge Function/service karena cascade PostgreSQL tidak menghapus objek Storage. |
| Batas lapisan dan penyedia (*provider*) AI | `OllamaClient` diperluas menjadi abstraksi `AiClient` (`OllamaProvider` lokal dan `GeminiProvider` cloud opt-in `BR-20`), sementara `TaskService` tetap berkomunikasi langsung ke Supabase tanpa melewati FastAPI. | Jaga aturan isolasi dimensi vektor (`BR-16`): dokumen dengan `embed_provider` berbeda tidak dicampur dalam pencarian vektor yang sama. |
| Fitur autentikasi | Alur login/register/logout melalui `AuthService` terhubung pada jalur IMK (`web/app/login`, `web/app/register`), proteksi sesi (`web/proxy.ts`), serta PostgreSQL (`auth.users`, `profil_pengguna`, `admin_pahamin`). | Teruskan sinkronisasi kebijakan kompleksitas sandi pada registrasi (`BR-19`, `NFR-SEC-17`) serta eksekusi `hapus-akun-mandiri` (`BR-11`, `FR-PRIV-02`). |

#### 13.1.6 Evaluasi kenormalan model data

Evaluasi normalisasi ini diterapkan pada **14 tabel relasional `public`** di PostgreSQL PahaMIn (**13 entitas domain** `v2.0` ditambah **1 tabel konfigurasi *singleton* `pengaturan_sistem`** dari `202612270001`).

### 6.1 Bentuk Normal Pertama (1NF)

Setiap kolom biasa menyimpan satu nilai atomik. Relasi banyak-ke-banyak antara `tugas` dan `dokumen` dipisahkan ke tabel penghubung `tugas_dokumen` sehingga tidak ada daftar ID dalam satu kolom. Ada tiga pengecualian JSONB yang disengaja: `profil_pengguna.preferensi`, `pesan_chat.sumber`, dan `tugas.aturan_ulang`. Sebaliknya, `riwayat_aktivitas` memakai kolom atomik terstruktur (`aksi`, `entitas_jenis`, `entitas_id`, `ringkasan`). Pemakaian JSONB untuk konfigurasi ringan mengurangi migrasi berulang, dan strukturnya divalidasi dengan Zod pada batas aplikasi.

### 6.2 Bentuk Normal Kedua (2NF)

Dua belas tabel domain dan tabel *singleton* `pengaturan_sistem` (`id boolean PRIMARY KEY DEFAULT true CHECK (id)`) memakai *primary key* tunggal. Tabel penghubung `tugas_dokumen` memakai *composite PK* `(tugas_id, dokumen_id)` dengan atribut `dibuat_pada` yang bergantung penuh pada kedua kunci tersebut. *Constraint* unik komposit seperti `(dokumen_id, urutan)` pada `potongan_dokumen` dan `pesan_chat`, `(user_id, semester_id, lower(nama))` pada `mata_kuliah`, serta `(user_id, jenis, target_id, tanggal_pemicu)` pada `notifikasi_pengguna` menjaga keunikan data tanpa ketergantungan parsial.

### 6.3 Bentuk Normal Ketiga (3NF)

Setiap tabel (`periode_semester`, `mata_kuliah`, `agenda_akademik`, `tugas`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `umpan_balik`, `notifikasi_pengguna`, `riwayat_aktivitas`, `admin_pahamin`, dan `pengaturan_sistem`) dipisahkan berdasarkan ketergantungan fungsional pada kuncinya. Beberapa denormalisasi terkontrol tetap dipakai demi keamanan RLS dan performa kueri:
1. `pesan_chat.user_id` disimpan bersama `dokumen_id` (FK komposit `(dokumen_id, user_id)`) agar pemeriksaan RLS (`auth.uid() = user_id`) berjalan cepat tanpa *join* bertingkat dan mencegah pesan terhubung ke dokumen akun lain.
2. `tugas_dokumen` memeriksa kepemilikan melalui RLS pada kedua FK (`tugas_id` dan `dokumen_id`) tanpa menambah kolom `user_id` duplikat.
3. `profil_pengguna.streak_belajar` dan `dokumen.ringkasan` adalah *cache* turunan yang diperbarui oleh *trigger* dan layanan aplikasi.
4. Kuadran tugas (`DO`, `DECIDE`, `DELEGATE`, `DELETE`) **tidak** disimpan sebagai kolom terpisah karena selalu dihitung langsung dari `(mendesak, penting)`.

### 6.4 Kesimpulan normalisasi

Model relasional **14 tabel `public`** (`13` entitas domain `v2.0` + `pengaturan_sistem`) memenuhi **2NF dan 3NF**, dengan pemisahan tabel akademik (`periode_semester`, `mata_kuliah`), tabel penghubung (`tugas_dokumen`), tabel *singleton* `pengaturan_sistem`, pengecualian JSONB terkontrol (`preferensi`, `sumber`, `aturan_ulang`), serta kolom *cache* (`streak_belajar`, `ringkasan`).

#### 13.1.7 Kerangka kode implementasi

Kerangka ini menggambarkan model domain frontend. Method sengaja hanya berupa deklarasi abstrak agar kontrak dan visibility terlihat tanpa mengisi logika method. Alias waktu harus disamakan dengan bentuk serialisasi yang dipilih aplikasi.

```typescript
export type UUID = string;
export type DateTime = string;
export type DateOnly = string;
export type JsonObject = Record<string, unknown>;
export type Vector768 = readonly number[];

export type DocumentStatus = "PENDING" | "PROCESSING" | "READY" | "FAILED";
export type DocumentCategory = "silabus" | "materi" | "referensi" | "tugas";
export type AiMode = "local" | "cloud";
export type TaskProgressStatus = "TODO" | "IN_PROGRESS" | "DONE" | "ARCHIVED";
export type EventType = "kuliah" | "uts" | "uas" | "kegiatan";
export type NotificationType = "task_due" | "task_overdue" | "streak" | "system";
export type ChatRole = "user" | "assistant";
export type FeedbackType = "bug" | "feedback";
export type FeedbackStatus = "baru" | "diproses" | "selesai";

export interface SourceReference {
  chunkId: UUID;
  halaman: number;
}

export interface DateRange {
  start: DateTime;
  end: DateTime;
}

export abstract class AdminPahaMIn {
  constructor(
    private readonly userId: UUID,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getUserId(): UUID;
  public abstract isAuthorizedAdmin(): Promise<boolean>;
}

export abstract class SystemSettings {
  constructor(
    private readonly id: boolean,
    private maintenanceAktif: boolean,
    private pesanMaintenance: string,
    private diperbaruiPada: DateTime,
  ) {}

  public abstract isMaintenanceActive(): boolean;
  public abstract getPesanMaintenance(): string;
}

export abstract class AcademicTerm {
  constructor(
    private readonly semesterId: UUID,
    private readonly userId: UUID,
    private nama: string,
    private tanggalMulai: DateOnly,
    private tanggalSelesai: DateOnly,
    private aktif: boolean,
  ) {}

  public abstract getSemesterId(): UUID;
  public abstract isRentangValid(): boolean;
  public abstract setAktif(aktif: boolean): void;
}

export abstract class Course {
  constructor(
    private readonly matkulId: UUID,
    private readonly userId: UUID,
    private readonly semesterId: UUID | null,
    private kode: string | null,
    private nama: string,
    private warna: string | null,
    private ikon: string | null,
  ) {}

  public abstract getMatkulId(): UUID;
  public abstract getNama(): string;
  public abstract updateDetail(kode: string | null, nama: string, warna: string | null): void;
}

export abstract class AcademicEvent {
  constructor(
    private readonly agendaId: UUID,
    private readonly userId: UUID,
    private matkulId: UUID | null,
    private judul: string,
    private jenis: EventType,
    private mulaiPada: DateTime,
    private selesaiPada: DateTime,
  ) {}

  public abstract getAgendaId(): UUID;
  public abstract getJenis(): EventType;
  public abstract isRentangWaktuValid(): boolean;
}

export abstract class UserProfile {
  constructor(
    private readonly userId: UUID,
    private streakBelajar: number,
    private preferensi: JsonObject,
    private readonly dibuatPada: DateTime,
    private diperbaruiPada: DateTime,
  ) {}

  public abstract getUserId(): UUID;
  public abstract getStreakBelajar(): number;
  public abstract getPreferensi(): JsonObject;
  public abstract updatePreferensi(preferensi: JsonObject): void;
  public abstract updateStreak(streak: number): void;
}

export abstract class Task {
  constructor(
    private readonly taskId: UUID,
    private readonly userId: UUID,
    private matkulId: UUID | null,
    private prasyaratTugasId: UUID | null,
    private judul: string,
    private mendesak: boolean,
    private penting: boolean,
    private statusTugas: TaskProgressStatus,
    private selesai: boolean,
    private selesaiPada: DateTime | null,
    private tenggat: DateOnly | null,
    private estimasiMenit: number | null,
    private aturanUlang: JsonObject | null,
    private posisi: number,
    private readonly dibuatPada: DateTime,
    private diperbaruiPada: DateTime,
  ) {}

  public abstract getTaskId(): UUID;
  public abstract getJudul(): string;
  public abstract getStatusTugas(): TaskProgressStatus;
  public abstract isMendesak(): boolean;
  public abstract isPenting(): boolean;
  public abstract isSelesai(): boolean;
  public abstract isTerlambat(hariIni: DateOnly): boolean;
  public abstract getPosisi(): number;
  public abstract getTenggat(): DateOnly | null;
  public abstract getDiperbaruiPada(): DateTime;
  public abstract updateDetail(input: UpdateTaskInput, expectedUpdatedAt: DateTime): void;
  public abstract pindahKeKuadran(
    mendesak: boolean,
    penting: boolean,
    posisi: number,
    expectedUpdatedAt: DateTime,
  ): void;
  public abstract ubahStatus(nextStatus: TaskProgressStatus, overridePrasyarat: boolean): void;
}

export abstract class Document {
  constructor(
    private readonly documentId: UUID,
    private readonly userId: UUID,
    private matkulId: UUID | null,
    private readonly namaFile: string,
    private readonly lokasiFile: string,
    private kategori: DocumentCategory,
    private readonly ukuranFile: number,
    private jumlahHalaman: number | null,
    private statusProses: DocumentStatus,
    private kodeError: string | null,
    private diarsipkan: boolean,
    private versi: number,
    private embedProvider: AiMode | null,
    private embedModel: string | null,
    private ringkasan: string | null,
    private ringkasanDibuatPada: DateTime | null,
    private diprosesPada: DateTime | null,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getDocumentId(): UUID;
  public abstract getNamaFile(): string;
  public abstract getStatusProses(): DocumentStatus;
  public abstract isDiarsipkan(): boolean;
  public abstract getRingkasan(): string | null;
  public abstract mulaiPemrosesan(waktu: DateTime): void;
  public abstract tandaiSiap(jumlahHalaman: number, provider: AiMode, model: string): void;
  public abstract tandaiGagal(kodeError: string): void;
  public abstract setDiarsipkan(diarsipkan: boolean): void;
  public abstract tingkatkanVersi(): void;
  public abstract simpanRingkasan(ringkasan: string, waktu: DateTime): void;
}

export abstract class TaskDocumentLink {
  constructor(
    private readonly taskId: UUID,
    private readonly documentId: UUID,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getTaskId(): UUID;
  public abstract getDocumentId(): UUID;
}

export abstract class DocumentChunk {
  constructor(
    private readonly chunkId: UUID,
    private readonly documentId: UUID,
    private readonly urutan: number,
    private readonly halaman: number,
    private readonly isi: string,
    private readonly embedding: Vector768,
  ) {}

  public abstract getChunkId(): UUID;
  public abstract getHalaman(): number;
  public abstract getIsi(): string;
  public abstract getEmbedding(): Vector768;
}

export abstract class ChatMessage {
  constructor(
    private readonly messageId: UUID,
    private readonly documentId: UUID,
    private readonly userId: UUID,
    private readonly peran: ChatRole,
    private readonly isi: string,
    private readonly sumber: readonly SourceReference[] | null,
    private readonly versiDokumen: number,
    private readonly urutan: number,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getMessageId(): UUID;
  public abstract getPeran(): ChatRole;
  public abstract getIsi(): string;
  public abstract getSumber(): readonly SourceReference[] | null;
  public abstract getUrutan(): number;
}

export abstract class Feedback {
  constructor(
    private readonly feedbackId: UUID,
    private readonly userId: UUID,
    private readonly jenis: FeedbackType,
    private status: FeedbackStatus,
    private readonly isi: string,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getFeedbackId(): UUID;
  public abstract getJenis(): FeedbackType;
  public abstract getStatus(): FeedbackStatus;
  public abstract getIsi(): string;
  public abstract ubahStatus(status: FeedbackStatus): void;
}

export abstract class UserNotification {
  constructor(
    private readonly notifikasiId: UUID,
    private readonly userId: UUID,
    private readonly jenis: NotificationType,
    private readonly targetId: UUID | null,
    private readonly tanggalPemicu: DateOnly,
    private readonly judul: string,
    private readonly pesan: string,
    private dibaca: boolean,
  ) {}

  public abstract getNotifikasiId(): UUID;
  public abstract tandaiDibaca(): void;
}

export abstract class ActivityLog {
  constructor(
    private readonly aktivitasId: UUID,
    private readonly userId: UUID,
    private readonly aksi: string,
    private readonly entitasJenis: string,
    private readonly entitasId: UUID | null,
    private readonly ringkasan: string,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getAktivitasId(): UUID;
  public abstract getAksi(): string;
}

export interface CreateTaskInput {
  judul: string;
  mendesak: boolean;
  penting: boolean;
  tenggat?: DateOnly | null;
  estimasiMenit?: number | null;
  matkulId?: UUID | null;
  prasyaratTugasId?: UUID | null;
  aturanUlang?: JsonObject | null;
}

export interface UpdateTaskInput {
  judul?: string;
  mendesak?: boolean;
  penting?: boolean;
  statusTugas?: TaskProgressStatus;
  tenggat?: DateOnly | null;
  estimasiMenit?: number | null;
  matkulId?: UUID | null;
  prasyaratTugasId?: UUID | null;
  aturanUlang?: JsonObject | null;
}

export interface TaskFilter {
  statusTugas?: TaskProgressStatus;
  matkulId?: UUID;
  overdueOnly?: boolean;
}

export interface TermInput {
  nama: string;
  tanggalMulai: DateOnly;
  tanggalSelesai: DateOnly;
  aktif: boolean;
}

export interface CourseInput {
  semesterId?: UUID | null;
  kode?: string | null;
  nama: string;
  warna?: string | null;
  ikon?: string | null;
}

export interface EventInput {
  matkulId?: UUID | null;
  judul: string;
  jenis: EventType;
  mulaiPada: DateTime;
  selesaiPada: DateTime;
}

export interface ScheduleTaskSuggestion {
  judul: string;
  tenggatUsulan: DateOnly | null;
  mendesakUsulan: boolean;
  pentingUsulan: boolean;
  halamanSumber: number;
  confidence: number;
}

export interface ConfirmedTaskInput extends CreateTaskInput {
  dokumenId: UUID;
}

export interface ProductivitySummary {
  completedInRange: number;
  totalActive: number;
  completionRatePct: number;
  totalEstimatedMinutes: number;
}

export interface OverdueMetrics {
  overdueCount: number;
  dueNext24hCount: number;
}

export interface CourseLoadMetric {
  matkulId: UUID;
  nama: string;
  activeTasks: number;
  totalEstimatedMinutes: number;
}

export interface LlmLimits {
  mode: AiMode;
  chatModel: string;
  embedModel: string;
  maxContextTokens: number;
  maxQuestionLength: number;
}

export interface PageText {
  halaman: number;
  isi: string;
}

export interface SummaryResult {
  summary: string;
  keyPoints: readonly string[];
  generatedAt: DateTime;
  cached: boolean;
}

export interface ChatAnswer {
  status: "success" | "insufficient_context";
  answer: string;
  sources: readonly SourceReference[];
}

export interface LearningStatistics {
  readyDocumentCount: number;
  chatQuestionCount: number;
  streakBelajar: number;
}

export interface GenerationOptions {
  temperature: number;
  numCtx: number;
}

export interface AdminSummary {
  totalUsers: number;
  totalTasks: number;
  totalDocuments: number;
  openFeedbackCount: number;
}

export interface MonitoringSummary {
  pdfErrors: Record<string, number>;
  totalChat: number;
  insufficientChat: number;
  totalUkuranPdf: number;
  totalPotongan: number;
}

export interface MaintenanceStatus {
  aktif: boolean;
  pesan: string;
  diperbaruiPada: DateTime;
}

export interface UserAccountSummary {
  userId: UUID;
  email: string;
  dibuatPada: DateTime;
}

export interface AdminCreateUserInput {
  email: string;
  password: string;
}

export interface AiClient {
  embed(texts: readonly string[], isQuery: boolean): Promise<readonly Vector768[]>;
  generate(prompt: string, options: GenerationOptions): Promise<string>;
  generateJson(prompt: string, schema: JsonObject): Promise<JsonObject>;
  getLimits(): Promise<LlmLimits>;
}

export abstract class OllamaProvider implements AiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly embedModel: string,
    private readonly chatModel: string,
  ) {}

  public abstract embed(texts: readonly string[], isQuery: boolean): Promise<readonly Vector768[]>;
  public abstract generate(prompt: string, options: GenerationOptions): Promise<string>;
  public abstract generateJson(prompt: string, schema: JsonObject): Promise<JsonObject>;
  public abstract getLimits(): Promise<LlmLimits>;
}

export abstract class GeminiProvider implements AiClient {
  constructor(
    private readonly apiKeyRef: string,
    private readonly userOptInCloud: boolean,
    private readonly embedModel: string,
    private readonly chatModel: string,
  ) {}

  public abstract embed(texts: readonly string[], isQuery: boolean): Promise<readonly Vector768[]>;
  public abstract generate(prompt: string, options: GenerationOptions): Promise<string>;
  public abstract generateJson(prompt: string, schema: JsonObject): Promise<JsonObject>;
  public abstract getLimits(): Promise<LlmLimits>;
}

export abstract class DocumentRepository {
  constructor(private readonly dbClient: unknown) {}

  public abstract getOwned(userId: UUID, documentId: UUID): Promise<Document>;
  public abstract countActiveOwned(userId: UUID): Promise<number>;
  public abstract updateStatus(
    documentId: UUID,
    status: DocumentStatus,
    errorCode: string | null,
  ): Promise<void>;
}

export abstract class TaskRepository {
  constructor(private readonly dbClient: unknown) {}

  public abstract insert(task: Task): Promise<Task>;
  public abstract listOwned(userId: UUID): Promise<readonly Task[]>;
  public abstract updateWithOptimisticLock(task: Task, expectedUpdatedAt: DateTime): Promise<Task>;
  public abstract deleteOwned(userId: UUID, taskId: UUID): Promise<void>;
  public abstract hasCircularDependency(taskId: UUID, prasyaratTugasId: UUID): Promise<boolean>;
}

export abstract class ChunkRepository {
  constructor(private readonly dbClient: unknown) {}

  public abstract insertMany(documentId: UUID, chunks: readonly DocumentChunk[]): Promise<void>;
  public abstract search(
    documentId: UUID,
    embedding: Vector768,
    limit: number,
  ): Promise<readonly DocumentChunk[]>;
}

export abstract class ChatRepository {
  constructor(private readonly dbClient: unknown) {}

  public abstract insert(message: ChatMessage): Promise<void>;
  public abstract list(documentId: UUID): Promise<readonly ChatMessage[]>;
}

export abstract class AuthService {
  constructor(private readonly authClient: unknown) {}

  public abstract register(email: string, password: string): Promise<UUID>;
  public abstract login(email: string, password: string): Promise<UUID>;
  public abstract logout(): Promise<void>;
  public abstract getCurrentUser(): Promise<UUID | null>;
}

export abstract class TaskService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly activityLogService: ActivityLogService,
  ) {}

  public abstract createTask(input: CreateTaskInput): Promise<Task>;
  public abstract listTasks(userId: UUID, filter?: TaskFilter): Promise<readonly Task[]>;
  public abstract moveTask(
    taskId: UUID,
    mendesak: boolean,
    penting: boolean,
    posisi: number,
    expectedUpdatedAt: DateTime,
  ): Promise<Task>;
  public abstract completeTask(
    taskId: UUID,
    statusTugas: TaskProgressStatus,
    overridePrasyarat: boolean,
    expectedUpdatedAt: DateTime,
  ): Promise<Task>;
  public abstract updateTask(
    taskId: UUID,
    input: UpdateTaskInput,
    expectedUpdatedAt: DateTime,
  ): Promise<Task>;
  public abstract rescheduleTask(
    taskId: UUID,
    newDeadline: DateOnly | null,
    expectedUpdatedAt: DateTime,
  ): Promise<Task>;
  public abstract deleteTask(taskId: UUID): Promise<void>;
}

export abstract class AcademicPlanningService {
  constructor(private readonly dbClient: unknown) {}

  public abstract listTerms(userId: UUID): Promise<readonly AcademicTerm[]>;
  public abstract upsertTerm(userId: UUID, input: TermInput): Promise<AcademicTerm>;
  public abstract listCourses(userId: UUID, semesterId: UUID): Promise<readonly Course[]>;
  public abstract upsertCourse(userId: UUID, input: CourseInput): Promise<Course>;
  public abstract listEvents(userId: UUID, range: DateRange): Promise<readonly AcademicEvent[]>;
  public abstract createEvent(userId: UUID, input: EventInput): Promise<AcademicEvent>;
}

export abstract class DocumentProcessingService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly chunkRepository: ChunkRepository,
    private readonly aiClient: AiClient,
    private readonly maxUploadBytes: number,
    private readonly maxPages: number,
    private readonly maxActiveDocsPerUser: number,
  ) {}

  public abstract process(userId: UUID, documentId: UUID): Promise<void>;
  public abstract setArchived(userId: UUID, documentId: UUID, diarsipkan: boolean): Promise<void>;
  public abstract retryFailedDocument(userId: UUID, documentId: UUID): Promise<void>;
  protected abstract extractPages(pdfBytes: Uint8Array): readonly PageText[];
  protected abstract splitIntoChunks(pages: readonly PageText[]): readonly DocumentChunk[];
  protected abstract embedAndStore(
    documentId: UUID,
    chunks: readonly DocumentChunk[],
  ): Promise<void>;
}

export abstract class SummaryService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly chunkRepository: ChunkRepository,
    private readonly aiClient: AiClient,
  ) {}

  public abstract getSummary(
    userId: UUID,
    documentId: UUID,
    regenerate: boolean,
  ): Promise<SummaryResult>;
}

export abstract class RagChatService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly chunkRepository: ChunkRepository,
    private readonly chatRepository: ChatRepository,
    private readonly aiClient: AiClient,
    private readonly topK: number,
    private readonly similarityThreshold: number,
  ) {}

  public abstract answer(userId: UUID, documentId: UUID, question: string): Promise<ChatAnswer>;
  protected abstract retrieve(
    documentId: UUID,
    queryEmbedding: Vector768,
  ): Promise<readonly DocumentChunk[]>;
  protected abstract buildPrompt(chunks: readonly DocumentChunk[], question: string): string;
  protected abstract saveConversation(
    userMessage: ChatMessage,
    assistantMessage: ChatMessage,
  ): Promise<void>;
}

export abstract class ScheduleExtractionService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly chunkRepository: ChunkRepository,
    private readonly aiClient: AiClient,
    private readonly taskRepository: TaskRepository,
  ) {}

  public abstract extractSuggestions(
    userId: UUID,
    documentId: UUID,
  ): Promise<readonly ScheduleTaskSuggestion[]>;
  // Kontrak konseptual: sesuai ADR-13 (Accepted, Opsi A), tidak ada endpoint POST /tasks/confirm di FastAPI
  // sehingga penyimpanan aktual berjalan melalui jalur resmi confirmDraft() -> useMatrixStore.addTask() -> Supabase.
  public abstract confirmAndSaveTasks(
    userId: UUID,
    documentId: UUID,
    items: readonly ConfirmedTaskInput[],
  ): Promise<readonly Task[]>;
}

export abstract class ProductivityService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly activityLogService: ActivityLogService,
  ) {}

  public abstract getSummary(userId: UUID, range: DateRange): Promise<ProductivitySummary>;
  public abstract getOverdueMetrics(userId: UUID): Promise<OverdueMetrics>;
  public abstract getCourseWorkload(userId: UUID): Promise<readonly CourseLoadMetric[]>;
}

export abstract class NotificationService {
  constructor(private readonly dbClient: unknown) {}

  public abstract listUnread(userId: UUID): Promise<readonly UserNotification[]>;
  public abstract evaluateDeadlineReminders(userId: UUID): Promise<number>;
  public abstract markAsRead(userId: UUID, notifikasiId: UUID): Promise<void>;
}

export abstract class ProfileService {
  constructor(private readonly dbClient: unknown) {}

  public abstract getProfile(userId: UUID): Promise<UserProfile>;
  public abstract updatePreferences(userId: UUID, preferences: JsonObject): Promise<UserProfile>;
  public abstract getLearningStatistics(userId: UUID): Promise<LearningStatistics>;
  public abstract requestSelfDeletion(userId: UUID, confirmationText: string): Promise<void>;
}

export abstract class FeedbackService {
  constructor(private readonly dbClient: unknown) {}

  public abstract submit(userId: UUID, type: FeedbackType, content: string): Promise<Feedback>;
}

export abstract class AdminService {
  constructor(
    private readonly adminDbClient: unknown,
    private readonly aiClient: AiClient,
  ) {}

  public abstract getSummary(): Promise<AdminSummary>;
  public abstract getMonitoringSummary(): Promise<MonitoringSummary>;
  public abstract listUsers(): Promise<readonly UserAccountSummary[]>;
  public abstract createUser(input: AdminCreateUserInput): Promise<void>;
  public abstract updateFeedbackStatus(feedbackId: UUID, status: FeedbackStatus): Promise<void>;
  public abstract getMaintenanceStatus(): Promise<MaintenanceStatus>;
  public abstract updateMaintenanceSettings(aktif: boolean, pesan: string): Promise<MaintenanceStatus>;
  public abstract getActiveLimits(): Promise<LlmLimits>;
}

export abstract class ActivityLogService {
  constructor(private readonly dbClient: unknown) {}

  public abstract record(
    userId: UUID,
    aksi: string,
    entitasJenis: string,
    entitasId: UUID | null,
    ringkasan: string,
  ): Promise<void>;
  public abstract listRecent(userId: UUID, limit: number): Promise<readonly ActivityLog[]>;
}
```

Kelas domain dan signature di atas belum mengimplementasikan validasi, persistence, atau aturan bisnis. Implementasi kelak harus menggunakan pola validasi frontend proyek dan kontrak Supabase/FastAPI; tipe data dan aturan tabel tetap diverifikasi pada batas backend/basis data.

#### 13.1.8 Implementasi dan integrasi alur autentikasi dan RAG (IMK – kode – basis data)

Alur autentikasi dan inti aplikasi PahaMIn menghubungkan lapisan antarmuka pengguna (IMK), kode Next.js App Router + FastAPI, dan basis data Supabase (`auth.users` serta **14 tabel `public`** pada baseline terkini: 13 entitas domain dan singleton `pengaturan_sistem`; sebelumnya 7 tabel pada `v1.2.0`):

1. **Lapisan IMK / Antarmuka (`web/app/login/page.tsx`, `web/app/register/page.tsx`, `web/components/auth/`):**
   - Mengikuti acuan visual ekspor Figma (`LOGIN.png`, `SIGN IN.png`) dan komponen modal autentikasi berbahasa Indonesia di atas `AuthShellBackdrop`.
   - Memakai validasi `react-hook-form` + `zodResolver` (`web/lib/schemas/auth.ts`) dan `validators.ts` (`BR-19`) dengan pesan gagal netral serta `PasswordStrengthChecklist` pada `/register`.
2. **Lapisan Kode dan Proteksi Sesi (`web/proxy.ts`, `web/lib/supabase/client.ts`, `web/lib/supabase/server.ts`):**
   - Form `LoginForm` memanggil `supabase.auth.signInWithPassword` dan `RegisterForm` memanggil `supabase.auth.signUp`.
   - `web/proxy.ts` memverifikasi klaim sesi melalui `supabase.auth.getClaims()` (dan SSR pages memakai `getAuthenticatedServerUser()` / `getUser()`) pada seluruh rute terlindungi (`/ruang-paham`, `/matrix`, `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, `/profile`, `/settings`, `/pengaturan`, `/bantuan`), sementara `/admin` diverifikasi melalui `PAHAMIN_ADMIN_EMAIL` + `akses_admin()`.
3. **Lapisan Basis Data (`auth.users` dan `14 tabel public`):**
   - Identitas `auth.users.id` menjadi kunci `user_id` dengan *Row Level Security* (`auth.uid() = user_id AND sesi_aktif()`).
   - Saat login atau callback OAuth, `touchUserProfile()` (`web/lib/authApi.ts`) dan `/auth/callback` menyinkronkan `profil_pengguna` melalui **`UPDATE` kolom `diperbarui_pada`** (sesuai column-level `GRANT`, bukan `UPSERT`).

### 8.1 Sequence diagram alur login dan proteksi sesi (IMK – kode – basis data)

```mermaid
sequenceDiagram
    autonumber
    actor M as Mahasiswa
    participant UI as Lapisan IMK / Klien<br/>(LoginForm / AdminLoginForm)
    participant PRX as Penjaga Permintaan<br/>(web/proxy.ts)
    participant ACT as Server Action / Callback<br/>(admin/actions.ts / auth/callback)
    participant SSR as Server Component Halaman<br/>(RuangPahamPage vs AdminPage/AdminContent)
    participant AUTH as Layanan Autentikasi<br/>(Supabase Auth)
    participant DB as Basis Data / Demo State<br/>(pengaturan_sistem, profil, dokumen, RPC Admin)

    Note over M,DB: A. Redirect Awal & Penjaga Pemeliharaan web/proxy.ts (Sebelum AUTH_PATHS)
    M->>PRX: Request rute (jika /masuk atau /daftar -> redirect 307 ke /login atau /register lebih dulu)
    alt Rute tidak di-bypass (/admin, /maintenance, /api)
        PRX->>DB: getMaintenanceStatus() (demo.ts jika NODE_ENV="development" + tanpa PAHAMIN_ADMIN_EMAIL + PAHAMIN_ADMIN_DEMO_PASSWORD; selain itu RPC status_maintenance() cache TTL 10s, fallback aktif=false)
        alt maintenance_aktif = true
            PRX->>PRX: Cek validitas cookie DEMO_COOKIE atau verifyAdminToken(ADMIN_COOKIE)
            alt Bukan admin terverifikasi
                PRX-->>M: Redirect 307 ke /maintenance (tidak ada bypass /login)
            end
        end
    end

    Note over M,DB: B. Alur Login Mahasiswa dan Penyatuan Admin (Saat Akses /login Diizinkan)
    M->>UI: Input email & password di LoginForm, submit
    UI->>AUTH: loginWithEmail() -> signInWithPassword({ email, password })
    alt Kredensial salah
        AUTH-->>UI: Error 401/400 -> tampilkan pesan netral "Email atau password salah"
    else Kredensial valid
        AUTH-->>UI: Session & user -> UPDATE public.profil_pengguna SET diperbarui_pada = now()
        UI->>ACT: Panggil Server Action establishAdminSessionFromLogin()
        ACT->>DB: Jika env & PAHAMIN_ADMIN_EMAIL ada, cek getUser() + verifyAdminToken() (getUser + akses_admin)
        alt Administrator valid
            ACT-->>UI: Set cookie httpOnly ADMIN_COOKIE, return boolean true
            UI-->>M: LoginForm menjalankan router.replace("/admin") + router.refresh()
        else Bukan admin (return boolean false)
            ACT-->>UI: Return boolean false -> resolvePostAuthDestination(searchParams.get("next"))
            alt Ada parameter ?next= aman selain /ruang-paham (mis. ?next=/matrix)
                UI-->>M: LoginForm menjalankan router.replace(next) + router.refresh()
            else Default (tanpa ?next= atau ?next=/ruang-paham)
                UI-->>M: LoginForm menjalankan router.replace("/ruang-paham?new=1") + router.refresh()
            end
        end
    end

    Note over M,DB: C. Penjaga Sesi Server & Render Bercabang (RuangPahamPage vs AdminPage)
    M->>PRX: Navigasi GET ke rute terproteksi atau AUTH_PATHS atau /admin (POST/Next-Action AUTH_PATHS dilewatkan)
    PRX->>AUTH: Cek supabase.auth.getClaims()
    alt Rute terproteksi tanpa klaim sesi
        PRX-->>M: Redirect 307 ke /login?next=<pathname>
    else Request GET pada AUTH_PATHS saat sudah terautentikasi
        PRX->>DB: Cek ADMIN_COOKIE via verifyAdminToken()
        PRX-->>M: Redirect 307 ke /admin jika admin sah, selain itu ke /ruang-paham?new=1
    else Menuju RuangPahamPage (/ruang-paham dengan sesi valid)
        PRX->>SSR: Teruskan request ke RuangPahamPage (getAuthenticatedServerUser())
        SSR->>DB: SELECT dokumen_id, nama_file, status_proses, ... FROM public.dokumen WHERE user_id = user.id
        DB-->>SSR: Daftar dokumen terisolasi RLS (riwayat pesan_chat dilewati bila ?new=1)
        SSR-->>M: Render WorkspaceShell / RuangPahamView
    else Menuju Panel Admin (/admin — bypass maintenance)
        PRX->>SSR: Teruskan ke AdminPage -> cek hasDemoSession() || getAdminSession()
        alt Belum memiliki sesi admin sah
            SSR-->>M: Render AdminLoginForm (tanpa memanggil RPC data admin)
        else Sesi demo lokal (NODE_ENV === "development")
            SSR->>DB: AdminContent baca state in-memory demo.ts sesuai filter.menu (tanpa RPC)
            SSR-->>M: Render Panel Admin mode demo
        else Sesi admin Supabase sah (AdminContent memanggil RPC sesuai tab filter.menu)
            alt Tab ?menu=ringkasan (bawaan)
                SSR->>DB: Panggil paralel ringkasan_admin() dan monitoring_admin()
            else Tab ?menu=pemeliharaan
                SSR->>DB: Panggil status_maintenance()
            else Tab ?menu=pengguna
                SSR->>DB: Panggil pengguna_admin(p_cari, p_offset)
            else Tab ?menu=umpan-balik
                SSR->>DB: Panggil umpan_balik_admin(p_jenis, p_tanggal, p_offset)
            end
            DB-->>SSR: Hasil RPC tab aktif (tanpa SELECT tabel dokumen mahasiswa via RLS)
            SSR-->>M: Render halaman /admin
        end
    end

    Note over M,DB: D. Alur Logout (Keluar)
    M->>UI: Klik "Keluar" (AppHeader / ProfileView / AdminPage logoutAdmin())
    UI->>AUTH: supabase.auth.signOut() (+ endDemoSession & hapus ADMIN_COOKIE jika admin)
    AUTH-->>UI: Bersihkan cookie sesi
    UI-->>M: Redirect ke /login atau /
```

> **Catatan Audit Alur :** Diagram dan cabang di atas mencerminkan pemeriksaan statis langsung pada [`web/proxy.ts`](../../web/proxy.ts), [`web/lib/admin/maintenance.ts`](../../web/lib/admin/maintenance.ts), [`web/lib/admin/demo.ts`](../../web/lib/admin/demo.ts), [`web/components/auth/login-form.tsx`](../../web/components/auth/login-form.tsx), [`web/lib/schemas/auth.ts`](../../web/lib/schemas/auth.ts), [`web/app/admin/actions.ts`](../../web/app/admin/actions.ts), [`web/app/admin/page.tsx`](../../web/app/admin/page.tsx), [`web/components/admin/AdminContent.tsx`](../../web/components/admin/AdminContent.tsx), dan [`web/app/ruang-paham/page.tsx`](../../web/app/ruang-paham/page.tsx). Mode demo pada `demo.ts` hanya aktif ketika `process.env.NODE_ENV === "development"`, `PAHAMIN_ADMIN_EMAIL` kosong, dan `PAHAMIN_ADMIN_DEMO_PASSWORD` terisi. Pengalihan dan operasional *live* `/login -> /admin`, `/admin?menu=...`, maupun `/maintenance` di lingkungan *hosting* tetap berstatus **`NOT RUN`**.

### 8.2 Pemetaan artefak per lapisan (IMK – kode – basis data)

| Lapisan | Berkas / Komponen | Method / Operasi Utama | Peran dalam Alur Login |
|---|---|---|---|
| **IMK (Antarmuka)** | `web/app/login/page.tsx`, `web/app/register/page.tsx`, `web/app/forgot-password/page.tsx`, `web/app/reset-password/page.tsx`, `web/components/auth/*` | `LoginPage()`, `RegisterPage()`, `ForgotPasswordPage()`, `ResetPasswordPage()`, `SocialAuthButtons()`, `AuthField()` | Menyajikan kartu modal autentikasi, pemulihan password, kekuatan kata sandi, serta tombol sosial (`Google`, `GitHub`, `Discord`) di atas *shell* Ruang Paham |
| **IMK (Formulir dan Interaksi)** | `web/components/auth/login-form.tsx`, `register-form.tsx`, `forgot-password-form.tsx`, `reset-password-form.tsx` | `loginWithEmail()`, `registerUser()`, `requestForgotPassword()`, `resetPasswordWithToken()`, `handleOAuth()` | Menangani login/daftar email/kata sandi, lupa dan atur ulang kata sandi (`?code=` / `token_hash`), pemanggilan OAuth PKCE (`google`, `github`, `discord`), dan umpan balik galat netral |
| **Kode (Validasi dan Klien)** | `web/lib/authApi.ts`, `web/lib/validators.ts`, `web/lib/schemas/auth.ts`, `web/lib/supabase/client.ts` | `touchUserProfile()`, `loginSchema`, `registerSchema`, `buildOAuthCallbackUrl()`, `createBrowserClient()` | Memvalidasi input klien, membangun callback `/auth/callback` berparameter `next` aman, menyinkronkan `profil_pengguna.diperbarui_pada` via `UPDATE`, dan berkomunikasi ke Supabase Auth |
| **Kode (Server dan Proteksi)** | `web/proxy.ts`, `web/app/auth/callback/route.ts`, `web/lib/supabase/server.ts`, `web/app/ruang-paham/page.tsx` | `proxy(request)`, `GET()` callback, `supabase.auth.exchangeCodeForSession()`, `supabase.auth.getUser()` | Menukar kode PKCE OAuth menjadi cookie sesi, memvalidasi sesi JWT pada server, melindungi rute privat, dan menyegarkan cookie sesi |
| **Basis Data (Auth dan Tabel)** | `auth.users`, `public.profil_pengguna`, `public.dokumen`, `public.tugas` | `signInWithPassword()`, `signUp()`, `resetPasswordForEmail()`, `UPDATE(diperbarui_pada)`, kebijakan RLS `auth.uid() = user_id` | Memverifikasi kredensial, menyimpan/memperbarui profil pengguna tanpa melanggar column-level `GRANT`, dan mengisolasi data antar-akun |

### 8.3 Pemetaan implementasi alur RAG (`Gambar 6.1b` dan `Gambar 6.2b` DPPL)

Selain alur autentikasi di atas, alur inti Ruang Paham pada DPPL Bab 6.1b (Unggah dan Proses PDF) dan 6.2b (Tanya Materi Berbasis RAG) telah diintegrasikan lintas lapisan dan disatukan ke Zustand (`useRuangPahamStore`):

| Lapisan | Berkas / Komponen Aktual | Method / Operasi Utama | Kesesuaian Sequence Diagram |
|---|---|---|---|
| **IMK (Ruang Paham)** | `web/app/ruang-paham/page.tsx`, `web/components/ruang-paham/ruang-paham-view.tsx`, `chat-workspace.tsx`, `chat-composer.tsx`, `chat-message-list.tsx`, `active-document-bar.tsx`, `document-status-banner.tsx` | `RuangPahamView()`, `ActiveDocumentBar()`, `DocumentStatusBanner()`, `ChatWorkspace()` | Menampilkan status `PENDING`/`PROCESSING`/`READY`/`FAILED`, panel Ringkas Materi, quick prompt, mode `Chat \| Tugas`, sitasi tooltip `Halaman X`, dan label `Di luar cakupan materi` |
| **Kode Klien dan State** | `web/lib/stores/ruang-paham-store.ts`, `web/lib/ai/ruang-paham-actions.ts`, `web/lib/ai/client.ts`, `web/lib/schemas/ruang-paham.ts` | `useRuangPahamStore`, `sendMessage()`, `refreshProcessingDocuments()`, `summarizeDocument()`, `fetchDocumentSnapshots()`, `waitUntilDocumentSettled()`, `sendChatQuestion()`, `deleteDocument()` | Menjalankan urutan `DD-03` (`INSERT` tanpa `status_proses` → Storage `dokumen-pdf` → `/api/ai/process`), polling 2 detik (`DD-05`), persistensi `activeStyle`, paginasi dokumen/chat, validasi Zod, dan penghapusan Storage sebelum basis data (`DPPL 4.7`) |
| **Kode Gateway (`DD-01`)** | `web/lib/ai/csrf.ts`, `web/lib/ai/gateway.ts`, `web/app/api/ai/process/route.ts`, `summary/[document_id]/route.ts`, `chat/route.ts` | `validateCsrfRequestHeaders()`, `forwardAiRequest()` | Cek CSRF (`Origin` + `application/json`), autentikasi sesi SSR, meneruskan Bearer JWT, `X-Request-ID`, timeout 65 detik, dan `Cache-Control: no-store` |
| **Backend AI (FastAPI)** | `api/routers/documents.py`, `api/routers/chat.py`, `api/services/pdf_service.py`, `api/services/rag_service.py`, `api/clients/ai_client.py`, `api/clients/ollama_client.py`, `api/clients/gemini_client.py`, `api/clients/supabase_client.py`, `api/core/security.py` | `DocumentProcessingService`, `SummaryService`, `RagChatService`, `AiClient`, `OllamaClient`, `GeminiClient`, `SupabaseClient`, `LlmLimits` | Validasi isi PDF (`%PDF-`, `<= 5MB`, `<= 20` halaman), embedding `768d` (`nomic-embed-text` pengembangan lokal / `gemini-embedding-001` default cloud), pencarian top-5 `cari_potongan` (`threshold 0.65`), generasi `qwen2.5:3b` (pengembangan lokal) atau Gemini cloud (`gemini-2.5-flash` default repo; **Gemini 3.5 Flash Lite** pada hosting Vercel berdasarkan konfirmasi pengguna di luar repo), `insufficient_context`, mode `PROCESS_PDF_SYNC`, `GET /llm/limits`, dan isolasi `404` (`DD-04`) |
| **Basis Data (`pgvector` + RLS)** | `backend/supabase/migrations/202611180001` s.d. `202612250001_admin.sql` + Edge Function `admin-pengguna` | `dokumen`, `potongan_dokumen`, `pesan_chat`, `admin_pahamin`, `cari_potongan()`, `periksa_kuota_dokumen()`, `perbarui_streak_belajar()`, `akses_admin()`, `ringkasan_admin()` | Menegakkan kuota 10 dokumen, RLS via JWT pengguna (`DD-02`), indeks HNSW cosine, persistensi riwayat `pesan_chat`, pembaruan `streak_belajar` otomatis, serta fungsi RPC dan Edge Function terisolasi untuk `/admin` |

### 8.4 Pemetaan modul tambahan (`v1.0.0` – integrasi `/admin`)

Pada Sprint 3 (beserta penyatuan Opsi B pasca-merge `5c5ae4a`, rilis cloud `v1.1.0`, polish aksesibilitas `8490972`, integrasi `/admin`, dan rilis **`v1.2.0`**), kesenjangan antara diagram layanan dengan implementasi frontend/backend ditutup melalui store Zustand terpusat, skema Zod, input tugas bahasa natural, panel admin `/admin`, dan migrasi `tenggat` + `admin`:

| Lapisan / Area | Berkas Implementasi Aktual | Kelas / Simbol Utama | Kesesuaian dengan Diagram |
|---|---|---|---|
| **Tipe dan Shell Bersama** | `web/types/domain.ts`, `web/components/layout/workspace-shell.tsx`, `app-sidebar.tsx`, `sidebar-brand.tsx`, `sidebar-nav.tsx`, `sidebar-documents.tsx`, `app-header.tsx`, `header-notifications.tsx`, `Navbar.tsx`, `web/lib/stores/notification-store.ts`, `safe-storage.ts`, `web/lib/hooks/use-workspace-sidebar-actions.ts` | `WorkspaceShell`, `AppSidebar`, `SidebarBrand`, `SidebarNav`, `HeaderNotifications`, `useNotificationStore`, `safeLocalStorage`, `AdminLoginForm` (rute `/admin`), `MatrixTaskItem`, `UserPreferences`, `FeedbackEntry` | Kontrak domain bersama, navigasi `"Notebook baru"` langsung membuka sesi kosong, notifikasi lonceng persisten lintas rute, dan `h-dvh`/`min-h-0` viewport shell (tanpa dialog klik logo `5×`) |
| **Panel Administrasi (`/admin`)** | `web/app/admin/page.tsx`, `actions.ts`, `user-actions.ts`, `web/components/admin/*`, `web/lib/supabase/admin.ts`, `web/lib/admin/demo.ts`, `web/lib/schemas/admin.ts`, `backend/supabase/migrations/202612250001_admin.sql`, `backend/supabase/functions/admin-pengguna/index.ts` | `AdminContent`, `AdminFilters`, `SummaryPanel`, `UsersPanel`, `FeedbackPanel`, `FeedbackStatus`, `LlmLimits`, `UserActions`, `loginAdmin()`, `logoutAdmin()`, `updateFeedbackStatus()` | Verifikasi admin melalui `akses_admin()`, pembersihan sesi `signOut({ scope: "local" })`, pembacaan batas model aktif via `GET /llm/limits`, moderasi `umpan_balik.status`, dan provisioning akun melalui Edge Function `admin-pengguna` |
| **Matriks Tugas dan Penguraian (*Parsing*) Tugas (`TaskService`)** | `web/lib/stores/matrix-store.ts`, `task-draft-store.ts`, `web/lib/supabase/fetch-tasks.ts`, `web/lib/tasks/*`, `web/app/api/tasks/*`, `web/lib/schemas/matrix.ts`, `web/components/matrix/*`, `web/components/tasks/*`, `web/lib/hooks/use-matrix-realtime.ts` | `useMatrixStore`, `useTaskDraftStore`, `forwardTaskRequest()`, `moveTaskInList()`, `QuadrantCard`, `TaskCard`, `MatrixComposer`, `ManualTaskForm`, `EditTaskPopover`, `DeleteTaskDialog` | Mengelola state global Zustand, internal scroll 2×2, `@hello-pangea/dnd`, penguraian (*parsing*)/konfirmasi tugas bahasa natural + fallback lokal, dukungan `tenggat` (`202612240001`), Supabase Realtime, serta rollback optimistik |
| **Profil (`ProfileService`)** | `web/lib/schemas/profile.ts`, `web/lib/profile/profile-actions.ts`, `web/components/profile/profile-view.tsx`, `profile-stats-card.tsx` | `profileSchema`, `persistProfileChanges()`, `signOutAccount()` | Memisahkan validasi Zod (`react-hook-form`) dan mutasi Supabase dari tampilan |
| **Pengaturan, Gaya Chat, dan Bantuan (`FeedbackService`)** | `web/lib/schemas/settings.ts`, `web/components/providers/app-preferences-provider.tsx`, `web/app/pengaturan/chat/page.tsx`, `web/app/settings/page.tsx`, `web/app/bantuan/page.tsx`, `web/components/settings/*` | `preferencesSchema`, `parseUserPreferences()`, `feedbackSchema`, `ChatSettingsView`, `SettingsView`, `HelpView` | Mengelola gaya penjelasan `activeStyle` (`localStorage` sinkron ke Ruang Paham), `profil_pengguna.preferensi` (tema `next-themes`, ukuran teks, bahasa, notifikasi), FAQ statis, dan `umpan_balik` (`bug`/`feedback`) |
| **Keamanan dan Pemodelan** | `web/next.config.ts`, `web/lib/schemas/auth.ts`, `api/core/security.py`, `docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`, `backend/supabase/queries/verifikasi_crud_dan_rls.sql`, `docs/qa/AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md` | `resolveSafeRedirectPath()`, `_prune_empty_buckets()`, `forwardTaskRequest()` | Menutup celah `nextPath`, CSRF `/api/tasks/*` + `getUser()`, security headers (`microphone=(self)`), membersihkan bucket pembatasan laju (*rate limit*), serta melengkapi DFD/PSPEC/Peta Navigasi dan hasil audit Opsi B |

### 8.5 Pemetaan modul ekspansi `v2.0` (Paket `P0`, `P1`, dan `P2`)

| Lapisan / Area | Berkas Implementasi Aktual | Kelas / Simbol Utama | Kesesuaian dengan Diagram |
|---|---|---|---|
| **Migrasi SQL `v2.0` (`P0`, `P1`, `P2`, `dashboardAdmin`)** | `backend/supabase/migrations/202612260001_p0_alignment.sql`, `202612260002_p1_features.sql`, `202612260003_p2_features.sql`, `202612270001_admin_monitoring_maintenance.sql` | `periode_semester`, `mata_kuliah`, `tugas_dokumen`, `notifikasi_pengguna`, `agenda_akademik`, `riwayat_aktivitas`, `pengaturan_sistem`, `cegah_siklus_tugas()`, `monitoring_admin()`, `status_maintenance()` | Mewujudkan seluruh 14 tabel `public` (`13` entitas domain DPPL `v2.0` ditambah *singleton* `pengaturan_sistem`) beserta kebijakan RLS pemilik dan pencegah siklus prasyarat |
| **Akademik, Kalender, dan Beban Mingguan** | `web/app/mata-kuliah/`, `web/app/kalender/`, `web/app/produktivitas/`, `web/lib/stores/academic-store.ts`, `calendar-store.ts`, `web/lib/schemas/calendar.ts`, `web/components/calendar/*`, `web/components/productivity/weekly-workload-card.tsx` | `AcademicView`, `CalendarView`, `CalendarDayPanel`, `CalendarAgendaDialog`, `ProductivityView`, `WeeklyWorkloadCard`, `useAcademicStore`, `useCalendarStore`, `detectCalendarWorkloadWarnings()`, `computeWeeklyWorkload()` | Memetakan `AcademicTerm`, `Course`, dan `AcademicEvent` beserta deteksi kepadatan/ujian non-warna (`DT-06`) dan analisis beban 7 hari (`Asia/Jakarta`) |
| **Matriks Tugas, Prasyarat, Pengulangan, dan Saran AI** | `web/lib/schemas/matrix.ts`, `web/lib/stores/matrix-store.ts`, `web/app/api/tasks/recommend/route.ts`, `web/components/matrix/ai-recommend-dialog.tsx`, `prerequisite-override-dialog.tsx`, `api/services/recommend_service.py` | `wouldCreateDependencyCycle()`, `hasUnmetPrerequisite()`, `computeNextRecurrenceDeadline()`, `RecommendTasksService`, `AiRecommendDialog`, `PrerequisiteOverrideDialog` | Memetakan dependensi asiklik `Task`, override konfirmasi eksplisit, pengulangan periodik, dan rekomendasi AI berprinsip HITL (`5/mnt`) |
| **Versi PDF, Riwayat Aktivitas, Ekspor, dan i18n** | `api/services/pdf_service.py`, `rag_service.py`, `web/lib/activity/log-activity.ts`, `export-user-data.ts`, `web/lib/supabase/fetch-export-data.ts`, `web/app/riwayat-aktivitas/`, `web/lib/i18n/translations.ts`, `web/components/providers/app-preferences-provider.tsx` | `bump_version`, `versi_dokumen`, `logUserActivity()`, `buildPortableJsonExport()`, `buildPortableCsvExport()`, `ActivityExportView`, `getTranslation()`, `useLanguage()` | Menandai riwayat chat versi lama (`Document` dan `ChatMessage`), menyimpan `ActivityLog`, mengekspor data portabel bebas vektor/rahasia, dan melayani terjemahan `id`/`en` |

#### 13.1.9 Sumber acuan

- [`docs/design/DPPL.md`](../design/DPPL.md): diagram layanan, ERD 14 tabel (`13` entitas domain + *singleton* `pengaturan_sistem`), kamus data, aturan autentikasi, RLS, Optimistic Locking, serta pembagian tanggung jawab frontend/backend (`SKPL/DPPL v1.4` dipertahankan sebagai arsip historis `v1.2.0`).
- [`docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md): DFD Level 0/1, PSPEC, Decision Table `DT-01`–`DT-06`, dan Webpage Navigation Map `v2.0`.
- [`docs/requirements/SKPL.md`](../requirements/SKPL.md): aktor, 22 use case, 87 `FR-*`, 54 `NFR-*`, `BR-01`–`BR-21` (dan usulan `BR-22`–`BR-25`), serta aturan domain.
- `backend/supabase/queries/verifikasi_crud_dan_rls.sql`: skrip verifikasi `INSERT`, `SELECT`, constraint, dan isolasi RLS basis data (`v1.2.0`, mencakup 6 tabel awal).
- [`docs/testing/DUPL.md`](../testing/DUPL.md) dan [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md): bukti pengujian otomatis terbaru pada checkpoint `F05` (`45` berkas / **`224/224 PASS`**: `46` Python + `14` Node + `164` Vitest per `2026-12-30`; menggantikan catatan historis `209`) dan status verifikasi *live* (`F01`) yang tetap `OPEN / NOT RUN`.
- [`docs/panduan/.cursorrules`](../panduan/.cursorrules): standar arsitektur PahaMIn yang menjadi batas implementasi.

### 13.2 Pemodelan Prosedural (DFD, PSPEC, Decision Table) dan Peta Navigasi Web — PahaMIn

Dokumen ini melengkapi **[DPPL PahaMIn](../design/DPPL.md)** (`v2.5.2`, target aplikasi `v2.0.0`) dan **[SKPL PahaMIn](../requirements/SKPL.md)** (`v2.5.2`) untuk pemodelan desain prosedural (*DFD, PSPEC, Decision Table*) serta peta navigasi situs (`P0/P1/P2` dan `dashboardAdmin`). *(Catatan historis: berkas mandiri terpisah masih berada pada `v1.3.0` + Working Tree `P2`; tabel keputusan `DT-01..06` selengkapnya berada pada [`business-rules.md`](../requirements/business-rules.md).)*

---

#### 13.2.1 Data Flow Diagram (DFD)

#### 1.1 DFD Level 0 (Diagram Konteks)

```mermaid
flowchart LR
    M["Mahasiswa (Pengguna)"]
    ADM["Administrator Operasional"]
    AUTH["Supabase Auth (Sesi, JWT, PKCE)"]
    DB["PostgreSQL + pgvector + Storage (14 Tabel, RLS 18+4 Policy)"]
    EDGE["Edge Functions (admin-pengguna, hapus-akun-mandiri)"]
    AI["AiClient Protocol (Ollama Lokal / Gemini Cloud)"]

    S(("0.0 Sistem PahaMIn v2.0 (Next.js + FastAPI)"))

    M -->|"Kredensial, Tugas, Data Akademik/Agenda, PDF, Pertanyaan RAG, Preferensi, Laporan Feedback, Permintaan Hapus Akun/Ekspor"| S
    S -->|"Halaman /maintenance & Redirect Sesi, Tugas Matriks, Kalender & Peringatan Ujian, Metrik Produktivitas & Notifikasi, Status & Ringkasan PDF, Jawaban RAG + Sitasi, Draf Tugas AI, Data Profil/Setelan/Feedback, Berkas Ekspor JSON/CSV"| M
    ADM -->|"Kredensial Admin (/login atau /admin), Parameter Filter, Status Laporan, Data Akun, Status Maintenance"| S
    S -->|"Ringkasan Agregat, Metrik Error PDF/Chat, Batas LLM (/llm/limits), Daftar Akun & Laporan Umpan Balik"| ADM
    S <-->|"Pendaftaran, Masuk, Recovery, Penukaran PKCE, dan Klaim JWT"| AUTH
    S <-->|"Baca/Tulis 14 Tabel (RLS + Optimistic Lock + RPC), Vektor 768d, dan Biner Storage PDF"| DB
    S <-->|"Permintaan & Status Eksekusi Kelola Akun Admin / Self-Delete"| EDGE
    S <-->|"Teks/Vektor 768d, Jawaban RAG, Ringkasan, JSON Draf AI, dan Status Model/Limits"| AI
```

#### 1.2 DFD Level 1 (Dekomposisi Proses Utama `1.0` s.d. `8.0`)

```mermaid
flowchart TD
    M["Mahasiswa"]
    ADM["Administrator"]
    AUTH["Supabase Auth"]
    AI["AiClient (Ollama / Gemini)"]
    EDGE["Edge Functions"]

    P1(("1.0 Autentikasi, Proxy/Maintenance & Akun"))
    P2(("2.0 Kelola Matriks Tugas & Konkurensi"))
    P3(("3.0 Proses PDF, Arsip, Versi & Ringkasan"))
    P4(("4.0 Tanya Jawab RAG & Ekstraksi AI"))
    P5(("5.0 Profil, Setelan & Bantuan"))
    P6(("6.0 Panel Admin Operasional"))
    P7(("7.0 Perencanaan Akademik & Kalender"))
    P8(("8.0 Produktivitas & Evaluasi Pengingat"))

    D1[("D1: profil_pengguna")]
    D2[("D2: tugas & tugas_dokumen")]
    D3[("D3: dokumen")]
    D4[("D4: potongan_dokumen")]
    D5[("D5: pesan_chat")]
    D6[("D6: umpan_balik")]
    D7[("D7: admin_pahamin")]
    D8[("D8: periode_semester, mata_kuliah, agenda_akademik")]
    D9[("D9: notifikasi_pengguna & riwayat_aktivitas")]
    D10[("D10: pengaturan_sistem (Singleton Maintenance)")]
    ST[("Storage: dokumen-pdf")]

    M -->|"Kredensial, permintaan rute, hapus akun, permintaan ekspor"| P1
    P1 <-->|"Kredensial, sesi JWT, kode PKCE, klaim"| AUTH
    D10 -->|"Data status pemeliharaan (status_maintenance)"| P1
    D7 -->|"Status hak akses admin (akses_admin / ADMIN_COOKIE)"| P1
    P1 <-->|"Stempel waktu login & biodata dasar profil"| D1
    D2 & D3 & D8 & D9 -->|"Bundel tugas, dokumen, akademik, & log untuk ekspor"| P1
    P1 -->|"Permintaan hapus akun mandiri (JWT + HAPUS AKUN)"| EDGE
    P1 -->|"Halaman /maintenance, pengalihan sesi, berkas ekspor JSON/CSV"| M

    M -->|"Data tugas, perubahan kuadran/status, tenggat, prasyarat, expectedUpdatedAt"| P2
    D8 -->|"Daftar mata kuliah untuk pengelompokan & filter"| P2
    P2 <-->|"Rekaman tugas, tautan dokumen, & lock BR-21"| D2
    P2 -->|"Entri log mutasi tugas (riwayat_aktivitas)"| D9
    P2 -->|"Daftar tugas 4 kuadran & peringatan konflik"| M

    M -->|"Berkas biner PDF, instruksi arsip/versi, permintaan ringkasan"| P3
    P3 <-->|"Biner PDF (simpan, baca, hapus)"| ST
    P3 <-->|"Teks halaman, vektor 768d, teks ringkasan"| AI
    P3 <-->|"Metadata, status proses, versi, arsip, teks ringkasan"| D3
    P3 -->|"Potongan teks & vektor embedding 768d"| D4
    P3 -->|"Status pemrosesan PDF, daftar dokumen, & teks ringkasan"| M

    M -->|"Pertanyaan materi, instruksi ekstrak jadwal PDF, minta rekomendasi"| P4
    D3 -->|"Metadata & embed_provider/embed_model dokumen"| P4
    D4 -->|"Top-5 potongan teks & nomor halaman (cari_potongan)"| P4
    D2 & D8 -->|"Data tugas & jadwal ujian konteks rekomendasi AI"| P4
    P4 <-->|"Vektor kueri, konteks teks, jawaban RAG, JSON draf AI"| AI
    P4 <-->|"Riwayat & pesan chat baru (versi_dokumen + sitasi)"| D5
    P4 -->|"Pembaruan streak_belajar (trigger pasca-mutasi D5)"| D1
    P4 -->|"Jawaban bersitasi, status cakupan, & draf tugas HITL"| M

    M -->|"Biodata profil, preferensi UI/AI, laporan bug/feedback"| P5
    D2 & D3 -->|"Jumlah tugas selesai & dokumen READY untuk statistik profil"| P5
    P5 <-->|"Preferensi, streak_belajar, & biodata profil"| D1
    P5 <-->|"Rekaman laporan bug & umpan balik pengguna"| D6
    P5 -->|"Data profil, ringkasan statistik, preferensi aktif, & riwayat laporan"| M

    ADM -->|"Kredensial admin, parameter filter, status laporan, data akun, toggle maintenance"| P6
    D7 -->|"Status keanggotaan admin (admin_pahamin)"| P6
    D1 & D2 & D3 & D4 & D5 -->|"Data pengguna, tugas, dokumen, potongan, & chat teragregasi"| P6
    P6 <-->|"Daftar laporan & pembaruan status (ubah_status_admin)"| D6
    P6 <-->|"Status & pembaruan maintenance (ubah_maintenance_admin)"| D10
    P6 <-->|"Permintaan buat/hapus akun admin & status respons"| EDGE
    P6 <-->|"Status kesehatan (/health) & batas LLM (/llm/limits)"| AI
    P6 -->|"Ringkasan agregat, metrik PDF/chat, batas LLM, daftar akun & laporan"| ADM

    M -->|"Data periode semester, mata kuliah, agenda kuliah/ujian"| P7
    D2 & D3 -->|"Daftar tugas bertenggat & dokumen terkait mata kuliah"| P7
    P7 <-->|"Rekaman semester, mata kuliah, & agenda akademik"| D8
    P7 -->|"Kalender akademik terpadu, daftar mata kuliah, & peringatan bentrok ujian"| M

    D1 -->|"Preferensi pengingat, ambang hari, & streak_belajar"| P8
    D2 -->|"Daftar tugas, status selesai, tenggat, & waktu selesai"| P8
    D5 -->|"Status keberadaan chat harian (Asia/Jakarta)"| P8
    D8 -->|"Daftar mata kuliah & agenda ujian konteks beban"| P8
    P8 <-->|"Entri notifikasi idempoten & status baca (notifikasi_pengguna)"| D9
    P8 -->|"Metrik ketepatan waktu, data beban mingguan, & daftar notifikasi"| M
```

> **Kaidah dan Keseimbangan DFD :** Seluruh aliran DFD Level 1 menyeimbangkan masukan/keluaran `M`, `ADM`, `AUTH`, `DB` (`D1..D10`, `ST`), `EDGE`, dan `AI` pada DFD Level 0. Tidak ada interaksi langsung *external entity* ke *data store*, tidak ada aliran *store-to-store*, tidak ada aliran antarproses yang melewati penyimpanan (`P2 -> P8` dihapus), arah panah baca basis data diluruskan (`D4 -> P4`, `D2 & D3 -> P7`, `D1, D2, D5, D8 -> P8`, `D1..D5 -> P6`), dan seluruh proses `1.0` s.d. `8.0` memiliki masukan serta keluaran nyata sesuai implementasi `web/`/`api/`.

#### 1.3 Pemetaan Proses DFD ke Modul dan Aliran Data (*Kamus Data*)

| Proses DFD | Deskripsi Singkat | Modul / Fungsi Utama | Kamus Data Aliran Utama (*Input → Keluaran*) | Penyimpanan Data |
|---|---|---|---|---|
| **1.0 Autentikasi, Proxy/Maintenance, dan Kedaulatan Akun** | Daftar/masuk (`BR-19`), PKCE OAuth, lupa/atur ulang sandi, guard pemeliharaan dan bypass admin (`web/proxy.ts`), ekspor bundel JSON/CSV, serta hapus akun mandiri (`DD-12`). | `authApi.ts`, `web/proxy.ts`, `getMaintenanceStatus()`, `verifyAdminToken()`, `hapus-akun-mandiri`, `fetchPortableExportBundle()`, `exportAccountData()` | `registerSchema` / request URL + `D10` (`status_maintenance`) + `D7` (bypass admin) + `D2,D3,D8,D9` (ekspor) → *Session Cookie* / Redirect `/maintenance` / Berkas JSON-CSV / Permintaan `EDGE` | `auth.users`, `D1`, `D2`, `D3`, `D7`, `D8`, `D9`, `D10` |
| **2.0 Kelola Matriks Tugas dan Konkurensi** | CRUD 4 kuadran, status progres, terlambat, prasyarat asiklik, penguncian optimistis (*optimistic locking*, `BR-21`), pencatatan aktivitas tugas, dan tautan dokumen. | `useMatrixStore`, `useTaskDraftStore.confirmDraft()`, `validateConfirmTasksRequest()`, `moveTaskInList()`, `parseTasksFromText()`, `logUserActivity()` | `UpdateTaskDetailsPayload` + `expectedUpdatedAt` + daftar `D8` → `MatrixTaskItem[]` / peringatan `409 TASK_CONFLICT` + log `D9` | `D2`, `D8`, `D9` |
| **3.0 Proses PDF, Arsip, Versi, dan Ringkasan** | Validasi server, penjaga *state* konkurensi, kuota non-arsip `10`, versi PDF, `embed_provider`, dan ringkasan berbatas laju. | `DocumentProcessingService`, `SummaryService`, `require_summary_user` | Biner PDF (`<= 5 MB`) / permintaan ringkas → `ChunkData` (`768d`) + `embed_provider` + status proses dan teks `SummaryResponse` ke `M` | `ST`, `D3`, `D4` |
| **4.0 Tanya Jawab RAG dan Ekstraksi AI** | Cek kompatibilitas penyedia (`D3`), temu kembali top-5 (`D4`) + verifikasi sitasi (`BR-15`), ekstraksi jadwal PDF, rekomendasi prioritas (`D2`, `D8`), dan pemicuan *streak* (`D1`). | `RagChatService`, `TaskExtractionService`, `RecommendTasksService`, `rag_retrieval.py` | `ChatRequest` / permintaan ekstrak / data `D2,D8,D3,D4` → `ChatResponse` bersitasi / `DraftTaskItem[]` ke `M` + baris `D5` + update `streak_belajar` (`D1`) | `D1`, `D2`, `D3`, `D4`, `D5`, `D8` |
| **5.0 Profil, Setelan, dan Bantuan** | Biodata akademik, preferensi sinkron basis data, persetujuan mode *cloud*, statistik ringkas profil, FAQ, dan laporan `umpan_balik`. | `persistProfileChanges()`, `ProfileView`, `SettingsView`, `HelpView`, `FeedbackHistoryPanel` | `profileSchema`, `preferencesSchema`, `feedbackSchema`, hitungan `D2/D3` → `profil_pengguna`, `umpan_balik`, data profil dan riwayat laporan ke `M` | `D1`, `D2`, `D3`, `D6` |
| **6.0 Panel Admin Operasional** | Masuk admin terpisah (`/login` / `/auth/callback` / `/admin`), metrik agregat (`D1..D6`), monitoring PDF/Chat (`D3..D5`), mode pemeliharaan (`D10`), batas LLM, kelola akun (`EDGE`), dan moderasi laporan (`BR-10`). | `loginAdmin()`, `establishAdminSessionFromLogin()`, `logoutAdmin()`, `AdminContent`, `AdminMonitoring`, `MaintenancePanel`, `LlmLimits`, `admin-pengguna` | `adminFilterSchema`, `adminStatusSchema`, `adminUserSchema`, `adminMaintenanceSchema` + agregat `D1..D7,D10` → `AdminSummary`, `AdminMonitoring`, `MaintenanceStatus`, `LlmLimits` ke `ADM` | `D1`, `D2`, `D3`, `D4`, `D5`, `D6`, `D7`, `D10` |
| **7.0 Perencanaan Akademik dan Kalender** | CRUD semester, mata kuliah, agenda kuliah/ujian, pemuatan tugas bertenggat dan dokumen terkait mata kuliah (`D2`, `D3`), serta deteksi kepadatan beban menjelang ujian. | `useAcademicStore`, `useCalendarStore`, `KalenderPage`, `MataKuliahPage`, `AcademicView`, `CalendarView` | `semesterSchema`, `courseSchema`, `agendaSchema` + `D2,D3` → Rekaman `D8` + kalender terpadu dan peringatan kepadatan ke `M` | `D8`, `D2`, `D3` |
| **8.0 Produktivitas dan Evaluasi Pengingat** | Agregasi ketepatan waktu vs terlambat, analisis beban minggu berjalan, serta evaluasi dan pemuatan pengingat harian idempoten (`notifikasi_pengguna`). | `stats.ts`, `computeWeeklyWorkload()`, `WeeklyWorkloadCard`, `useNotificationStore` | Preferensi dan streak (`D1`), tugas (`D2`), hitungan chat hari ini (`D5`), agenda/matkul (`D8`) → `ProductivitySummary`, `WeeklyWorkloadSummary`, serta daftar `notifikasi_pengguna` (`D9`) ke `M` | `D1`, `D2`, `D5`, `D8`, `D9` |

---

#### 13.2.2 Spesifikasi Proses (PSPEC) dan Tabel Keputusan (*Decision Table*)

#### 2.1 Ringkasan Tabel Keputusan (`DT-01` s.d. `DT-06`)

Definisi formal keenam tabel keputusan berada pada **[`business-rules.md` Bagian 4 (`DT-01` s.d. `DT-06`)](../requirements/business-rules.md#4-decision-tables-dt-01-sd-dt-06)** (terintegrasi melalui [`SKPL.md`](../requirements/SKPL.md)):
- **`DT-01`:** Penentuan Kuadran Eisenhower dan Rekomendasi Eskalasi Keterlambatan (`BR-01`, `BR-07`).
- **`DT-02`:** Klasifikasi Kegagalan Dokumen (`FAILED` Permanen vs Sementara), Retensi Storage, dan Kelayakan Pengulangan (*Retry*) (`BR-13`).
- **`DT-03`:** Pemilihan Jalur Temu Kembali RAG (Ikhtisar, Vektor `>= 0,65`, Cadangan Kata Kunci) dan Penolakan `EMBED_MISMATCH` (`BR-04`, `BR-15`, `BR-16`).
- **`DT-04`:** Evaluasi Pemicuan Pengingat Tugas dan *Streak* Idempoten (`BR-12`).
- **`DT-05`:** Pengendalian Hapus Akun Mandiri Mahasiswa vs Administrator (`BR-10`, `BR-11`).
- **`DT-06`:** Validasi Tanggal Tenggat, Periode Semester, dan Deteksi Kepadatan Ujian (`BR-05`, `BR-18`).

#### 2.2 PSPEC Inti (`v1.2.0` dan `v2.0`)

1. **PSPEC 2.0 — `updateTaskWithOptimisticLock(taskId, payload, expectedUpdatedAt)` (`BR-21`):**
   - **Prasyarat:** Pengguna terautentikasi pemilik tugas; `payload.judul` valid `1..150` non-spasi; jika `prasyarat_tugas_id` diisi, bukan `taskId`.
   - **Bahasa Terstruktur (*Structured English*):**
     1. Simpan cuplikan *state* tugas sebelum mutasi dan terapkan *Optimistic UI* di `useMatrixStore`.
     2. Kirim kueri `UPDATE public.tugas SET ... WHERE tugas_id = taskId AND diperbarui_pada = expectedUpdatedAt RETURNING *`.
     3. `IF` galat basis data `CYCLIC_DEPENDENCY` (`BR-08`) `THEN` *rollback* *state*, tampilkan *toast* penolakan siklus.
     4. `IF` 0 baris kembali `THEN` cek `SELECT * FROM public.tugas WHERE tugas_id = taskId`.
     5. `IF` tugas ada dengan `diperbarui_pada != expectedUpdatedAt` `THEN` *rollback* ke data server terbaru, perbarui *store* dengan baris server, tampilkan peringatan *"Tugas diperbarui oleh sesi lain"*.
     6. `ELSE` pertahankan perubahan dan perbarui `diperbarui_pada` lokal dari hasil `RETURNING`.
2. **PSPEC 3.0 — `validate_and_extract_pages(pdf_bytes)` dan Kunci Konkurensi (`BR-13`):**
   - *Sama seperti baseline `v1.4` (`<= 5 MB`, `%PDF-`, PyMuPDF, tidak terenkripsi, `>= 1` hal, maks `20` hal, `>= 100` char)*, ditambah **Langkah 0**: lakukan pembaruan atomik `status_proses = 'PROCESSING'` hanya `WHERE status_proses IN ('PENDING', 'FAILED')` dan `kode_error NOT IN ('INVALID_PDF', 'ENCRYPTED', 'EMPTY', 'NO_TEXT', 'FILE_TOO_LARGE')`; jika 0 baris berubah, bangkitkan `AppError(409, "DOCUMENT_ALREADY_PROCESSING" | "FILE_REUPLOAD_REQUIRED")`.
3. **PSPEC 4.0 — `RagChatService.answer_question()` dengan Penjaga Penyedia dan Sitasi (`BR-15`, `BR-16`):**
   - Sebelum `embed([question])`, periksa `doc["embed_provider"] == config.AI_PROVIDER` dan `doc["embed_model"] == active_embed_model`; bila tidak cocok bangkitkan `AppError(409, "EMBED_PROVIDER_MISMATCH")`.
   - Pada akhir generasi jawaban, bangun `sources[]` ketat dari `(potongan_id, halaman)` milik potongan terambil yang lolos; hapus/abaikan nomor halaman liar yang tidak ada dalam himpunan `halaman` potongan konteks.
4. **PSPEC 4.1 — `ExtractionService.extract_tasks(document_id)` (`FR-AI-01`, `BR-15`):**
   - **Prasyarat:** Dokumen `READY`, batas laju `5/menit` lolos.
   - **Pascakondisi:** Mengembalikan `DraftTaskItem[]` (judul, usulan kuadran, tanggal tenggat ISO opsional, jenis agenda, halaman sumber) **tanpa** menulis ke `tugas` atau `agenda_akademik`.
5. **PSPEC 8.0 — `evaluateDailyReminders(userId, todayJakarta)` (`BR-12`):**
   - Baca preferensi `taskReminder`, `streakNotification`, dan `ambangPengingatHari`.
   - `IF` aktif: kumpulkan tugas `status_tugas IN ('TODO', 'IN_PROGRESS')` dengan `tenggat <= today + ambang`; lakukan `INSERT INTO notifikasi_pengguna (...) ON CONFLICT (user_id, jenis, target_id, tanggal_pemicu) DO NOTHING`.

---

#### 13.2.3 Peta Navigasi Web Aktual (`v2.0.0` — `18` Rute Halaman)

```mermaid
flowchart TD
    ROOT["/ (Landing Page)"]
    LOGIN["/login | /register | /forgot-password | /reset-password"]
    RP["/ruang-paham?new=1 (Ruang Paham AI, Ekstraksi PDF, Composer Tugas)"]
    MTX["/matrix (Matriks Eisenhower + Filter Matkul/Status + Arsip)"]
    KAL["/kalender (Kalender Akademik Terpadu & Bentrok Ujian — P2)"]
    MK["/mata-kuliah (Kelola Semester & Mata Kuliah — P1)"]
    PROD["/produktivitas (Rekap Ketepatan Waktu & Beban — P1+P2)"]
    RIW["/riwayat-aktivitas (Riwayat Aktivitas & Ekspor JSON/CSV — P2)"]
    PROF["/profile (Profil, Statistik, Tautan Ekspor & Hapus Akun Mandiri)"]
    CHATSET["/pengaturan/chat (Gaya Penjelasan AI — Sinkron Profil)"]
    SET["/settings (Tema, Teks, Bahasa ID/EN, Konfigurasi Pengingat, Privasi Cloud)"]
    BANT["/bantuan (FAQ Mode AI, Laporkan Bug, Feedback)"]
    MAINT["/maintenance (Mode Pemeliharaan Sistem — Tautan Masuk Admin)"]
    ADMIN["/admin (Panel Admin Operasional + Monitoring + Maintenance)"]

    ROOT --> LOGIN & RP
    LOGIN -->|"Mahasiswa terautentikasi"| RP
    LOGIN -->|"establishAdminSessionFromLogin / OAuth /auth/callback"| ADMIN
    RP <--> MTX & KAL & MK & PROD & RIW & PROF & CHATSET & SET
    MTX <--> KAL & MK & PROD & RIW & PROF & SET
    PROF --> RIW
    SET <--> CHATSET & BANT
    ROOT & RP & MTX & KAL & MK & PROD & RIW & PROF & CHATSET & SET & BANT -.->|"web/proxy.ts (maintenance_aktif=true & non-admin)"| MAINT
    MAINT -->|"Tautan Masuk sebagai admin"| ADMIN
```

> **Catatan Navigasi dan Visual Rute (`v2.0.0`):**
> - Rute `P1` dan `P2` (`/kalender`, `/mata-kuliah`, `/produktivitas`, `/riwayat-aktivitas`) telah memakai `WorkspaceShell`, token `#2563EB` / `#F3F4F6` / `#FFFFFF`, serta penanda non-warna sesuai acuan `UI_DESIGN_REFERENCE.md`.
> - Pemicu klik logo `5×` pada bilah navigasi telah dihapus permanen dari `Navbar.tsx` dan `SidebarBrand.tsx`. Akses admin berlangsung terpadu lewat `/login` (`establishAdminSessionFromLogin()`), OAuth `/auth/callback`, maupun formulir `/admin` (`AdminLoginForm`), dengan pengalihan otomatis di `web/proxy.ts` bila *cookie* `ADMIN_COOKIE` valid.
> - Pengalihan pembantu pada App Router/`proxy.ts`: `/masuk` → `/login`, `/daftar` → `/register`, dan `/pengaturan` → `/settings`. Total inventaris App Router terdiri atas **18 berkas `page.tsx`**, **8 *route handler* (`/auth/callback` dan `/api/*`; `/api/tasks/confirm` dihapus per `ADR-13` Opsi A)**, serta **9 berkas `loading.tsx`**.


