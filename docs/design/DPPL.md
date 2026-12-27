# Deskripsi Perancangan Perangkat Lunak (DPPL) PahaMIn

**ID Dokumen:** `DES-DPPL-001`  
**Judul:** Deskripsi Perancangan Perangkat Lunak PahaMIn (*Dokumen Induk DPPL — IEEE 1016*)  
**Versi Dokumen:** `2.1.0`  
**Referensi Rilis Aplikasi:** PahaMIn `v2.0.0` *(Commit dan Tag `v2.0.0` dari `37d39cf`: `P0+P1+P2`, `Opsi A`, dan `dashboardAdmin`)*  
**Status:** `Approved` *(Disetujui Pemilik Proyek untuk Target Rilis `v2.0.0` pada `2026-12-27`, dengan Pengecualian Backlog Terdokumentasi Pasca-`v2.0.0`)*  
**Peran Penanggung Jawab:** Arsitek Perangkat Lunak Senior  
**Terakhir Diperbarui:** `2026-12-27`  
**Baseline Referensi:** [Pemetaan Baseline Rilis](../governance/RELEASE_BASELINE.md) | [Kebijakan Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)  
**Dokumen Kebutuhan Induk:** [SKPL.md](../requirements/SKPL.md)  
**Dokumen Perancangan Turunan:**
- [architecture.md](architecture.md) — Arsitektur sistem, aliran data, batas kepercayaan (*trust boundaries*), ketergantungan, dan toleransi kegagalan
- [component-design.md](component-design.md) — Dekomposisi modul Next.js, Zustand, gerbang layanan (*gateway*), FastAPI Service/Client, dan Edge Functions
- [database-design.md](database-design.md) — Skema aktual **14 tabel** (`14` tabel dan RPC terverifikasi *live* `2026-12-27`), `11` migrasi SQL, indeks, *trigger*, RLS, Storage, dan RPC
- [api-contract.md](api-contract.md) — Kontrak nyata **8 *endpoint* FastAPI**, **9 rute Next.js**, **9+ RPC**, **2 Edge Functions** (beserta status `/tasks/confirm`)
- [process-design.md](process-design.md) — Alur proses inti, *pipeline* RAG, pemecahan teks (*chunking*), vektor semantik (*embedding*), dan sinkronisasi *state*
- [security-design.md](security-design.md) — Autentikasi, RLS, CSRF, sanitasi XSS/*prompt injection*, kerahasiaan, dan batasan kontrol aktual
- [ui-design.md](ui-design.md) — Tata letak responsif, token Figma/Tailwind v4, *state* antarmuka pengguna, aksesibilitas, dan cakupan i18n
- [error-handling.md](error-handling.md) — Strategi penanganan **12 skenario galat** lengkap beserta kode HTTP, pemulihan UI, log, dan pengulangan (*retry*)
- [deployment-design.md](deployment-design.md) — Topologi Lokal (`Ollama`) vs *Cloud* (`Gemini`/Vercel/Render), variabel lingkungan aman, migrasi, pencadangan, dan pemulihan ke versi sebelumnya (*rollback*)
- [traceability-matrix.md](../testing/traceability-matrix.md) dan [DUPL.md](../testing/DUPL.md) — Keterlacakan (*traceability*) dan bukti pengujian
- [Indeks ADR](../decisions/architecture-decision-records/README.md) — Catatan keputusan arsitektur (`ADR-01` s.d. `ADR-15`)

---

## Riwayat Revisi

| Versi | Tanggal | Peran / Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `1.0` – `1.3` | 6–7 Okt 2026 | Tim INTERCORP | Rancangan awal pemisahan CRUD vs AI, `DD-01..05`, ERD, dan RLS dasar. |
| `1.4` | 20–26 Des 2026 | Tim INTERCORP | Baseline historis `v1.0.0`–`v1.2.0` (`DD-01..08`, `7` tabel, dual-provider `AiClient`, panel `/admin`). Diarsipkan di [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md). |
| `2.0` | 26 Des 2026 | Tim INTERCORP | Blueprint delta `v2.0` (`P0+P1+P2`, `DD-09..12`, `13` tabel, `/tasks/*`, `extract-tasks`, `hapus-akun-mandiri`). |
| **`2.1.0`** | **27 Des 2026** | **Arsitek Perangkat Lunak Senior / Auditor dan Pemilik Proyek** | **Konsolidasi Mandiri, Rekonsiliasi Kode, dan Pengesahan `v2.0.0`:** (1) menggabungkan desain inti `v1.4` dan `v2.0` ke 10 dokumen terstruktur di `docs/design/`; (2) menyinkronkan DDL verbatim dari `11` migrasi SQL aktual (terbukti aktif `14` tabel `rls=true`, `18` *policy* `public`, `12` *trigger*, `12` RPC, dan `pg_cron` di Supabase *live*); (3) mengoreksi dokumen API terhadap kode aktual (`POST /tasks/confirm` *Planned / Client-Fallback-Only*, `recommend_service.py`, estimator `int(words * 1.3)`, ketiadaan `useProductivityStore` dan `CORSMiddleware` di FastAPI); (4) mendokumentasikan `dashboardAdmin` (`pengaturan_sistem`, `/maintenance`, `AdminMonitoring`), `error-handling.md` 12 kondisi, `deployment-design.md`, `docs/diagrams/`, serta `ADR-01..15`; dan (5) menetapkan status `Approved` untuk `v2.0.0` dengan pengecualian backlog pasca-`v2.0.0`. |

---

## 1. Peta Artefak Perancangan (`DES-DPPL-001`)

| Dokumen Perancangan | Tanggung Jawab Utama | Perubahan / Koreksi Audit Utama (`v2.1.0`) |
|---|---|---|
| [architecture.md](architecture.md) | Konteks sistem, komponen lapis demi lapis, batas kepercayaan (*trust boundaries*), dan batas kegagalan (*failure boundaries*) | Penyelarasan dengan arsitektur wajib (`Next.js ↔ Supabase` dan `Next.js → FastAPI → AiClient`) serta status implementasi `P2`. |
| [component-design.md](component-design.md) | 12 modul komponen `web/`, `api/`, dan `backend/` (input, keluaran, dependensi, kepemilikan) | Menghapus referensi fiktif (`summary_service.py`, `task_ai_service.py`, `useProductivityStore`) ke nama berkas nyata. |
| [database-design.md](database-design.md) | DDL aktual `14` tabel, `11` migrasi, indeks, *trigger*, `10+` RPC, Storage, `pg_cron` | Verbatim terhadap `202611180001` s.d. `202612270001` (`14` tabel `rls=true` serta `monitoring_admin`/`status_maintenance` `Live Verified`). |
| [api-contract.md](api-contract.md) | Spesifikasi lengkap `8` *endpoint* FastAPI, `9` rute Next.js, `2` Edge Functions, dan RPC | Menandai `POST /tasks/confirm` sebagai mekanisme cadangan klien saja dan mendokumentasikan selisih `task-gateway.ts`. |
| [process-design.md](process-design.md) | Alur Auth, Matriks, Kalender, Unggah/Ekstrak PDF, *Embedding*, RAG, Rekomendasi, dan Admin | Menegaskan estimator token `int(words * 1.3)` (`pdf_service.py`) serta batas ekstrak `16` *chunk*/`20` item. |
| [security-design.md](security-design.md) | Kontrol keamanan aktif vs rekomendasi (RLS, CSRF, CORS, pembatas laju, rahasia, penjaga AI) | Meluruskan isu `pip-audit` CI, `_rate_buckets` dalam memori, `CORS`, dan mode demo saat env kosong. |
| [ui-design.md](ui-design.md) | Kerangka Figma, token Tailwind v4, responsivitas, i18n, komponen, dan store *state* Zustand | Mencatat i18n `FR-SET-04` aktif pada `8` komponen inti (`P2`) serta batas `0` `.tsx > 200` baris. |
| [error-handling.md](error-handling.md) | Penanganan terstruktur 12 kondisi galat (kode HTTP, pemulihan UI, log, pengulangan) | Menyertakan celah blok `except Exception` diam di `recommend_service.py`. |
| [deployment-design.md](deployment-design.md) | Profil Lokal (`Ollama`) vs *Cloud* (`Gemini`), `.env`, migrasi, pencadangan, dan insiden | Menyelaraskan daftar env aktual (`api/core/config.py` dan `web/.env.example`) serta urutan 11 migrasi. |

---

## 2. Prinsip dan Batasan Arsitektural Mengikat

Seluruh rancangan dalam seri dokumen ini tunduk pada **5 ketentuan arsitektur utama PahaMIn**:
1. **CRUD Matriks, Akademik, Kalender, Notifikasi, Profil, Preferensi, Umpan Balik, dan Metadata Dokumen** berjalan langsung melalui `Next.js Frontend ↔ Supabase` (`@supabase/ssr` dan RLS).
2. **Ekstraksi PDF, Pemecahan Teks (*Chunking*), Vektor Semantik (*Embedding*), Pencarian Vektor RAG, Ringkasan, Ekstraksi Tugas/Jadwal PDF, *Parsing* Tugas Natural, dan Rekomendasi Prioritas AI** wajib berjalan melalui `Next.js Server Gateway → FastAPI Backend → AiClient`.
3. **Pemisahan Protokol `AiClient`:** `OllamaClient` sebagai bawaan penerapan sistem lokal dan `GeminiClient` sebagai alternatif *cloud* 24/7.
4. **Nihil Kunci Istimewa di Lapisan Aplikasi:** `SUPABASE_SERVICE_ROLE_KEY` tidak berada di `web/` maupun `api/`; hak admin dan penghapusan akun mandiri diisolasi ke `Supabase Edge Functions`.
5. **Sumber Konfigurasi Tunggal (`api/core/config.py` dan `web/lib/schemas/`):** Seluruh konstanta batas ukuran, halaman, token, karakter, dan pembatas laju permintaan dijaga selaras antara *frontend* dan *backend*.
