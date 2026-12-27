# Deskripsi Perancangan Perangkat Lunak (DPPL) PahaMIn

**ID Dokumen:** DES-DPPL-001  
**Judul:** Deskripsi Perancangan Perangkat Lunak PahaMIn (*Master SDD Document — IEEE 1016*)  
**Versi Dokumen:** 2.1.0  
**Referensi Rilis Aplikasi:** PahaMIn `v2.0.0` *(Target Rilis Aktif `P0+P1+P2` — pra-commit/pra-tag dari `HEAD v1.3.0`)*  
**Status:** Approved *(Disetujui Pemilik Proyek untuk Target Rilis `v2.0.0` pada `2026-12-27`, dengan Pengecualian Backlog Terdokumentasi Pasca-`v2.0.0`)*  
**Peran Penanggung Jawab:** Senior Software Architect  
**Terakhir Diperbarui:** 2026-12-27  
**Baseline Referensi:** [Pemetaan Baseline Rilis](../governance/RELEASE_BASELINE.md)  
**Dokumen Kebutuhan Induk:** [SKPL.md](../requirements/SKPL.md)  
**Dokumen Desain Turunan:**
- [architecture.md](architecture.md) — Arsitektur sistem, aliran data, *trust boundaries*, ketergantungan & toleransi kegagalan
- [component-design.md](component-design.md) — Dekomposisi modul Next.js, Zustand, Gateway, FastAPI Service/Client, & Edge Functions
- [database-design.md](database-design.md) — Skema aktual **14 tabel** (`14` tabel & RPC terverifikasi live `2026-12-27`), `11` migrasi SQL, indeks, trigger, RLS, Storage, & RPC
- [api-contract.md](api-contract.md) — Kontrak nyata **8 endpoint FastAPI**, **9 route Next.js**, **9+ RPC**, **2 Edge Functions** (+ status `/tasks/confirm`)
- [process-design.md](process-design.md) — Alur proses inti, RAG pipeline, chunking, embedding, & state synchronization
- [security-design.md](security-design.md) — Autentikasi, RLS, CSRF, sanitasi XSS/prompt injection, rahasia, & batasan kontrol aktual
- [ui-design.md](ui-design.md) — Tata letak responsif, token Figma/Tailwind v4, state UI, aksesibilitas, & cakupan i18n
- [error-handling.md](error-handling.md) — Strategi penanganan **12 skenario error** lengkap beserta HTTP code, UX, log, & retry
- [deployment-design.md](deployment-design.md) — Topologi Lokal (`Ollama`) vs Cloud (`Gemini`/Vercel/Render), env var aman, migrasi, backup & rollback
- [traceability-matrix.md](../testing/traceability-matrix.md) & [DUPL.md](../testing/DUPL.md) — Traceability & bukti pengujian
- [ADR Index](../decisions/architecture-decision-records/README.md) — Catatan keputusan arsitektur (`ADR-01` s.d. `ADR-15`)

---

## Riwayat Revisi

| Versi | Tanggal | Peran / Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `1.0` – `1.3` | 6–7 Okt 2026 | Tim INTERCORP | Rancangan awal pemisahan CRUD vs AI, `DD-01..05`, ERD & RLS dasar. |
| `1.4` | 20–26 Des 2026 | Tim INTERCORP | Baseline historis `v1.0.0`–`v1.2.0` (`DD-01..08`, `7` tabel, dual-provider `AiClient`, panel `/admin`). Diarsipkan di [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md). |
| `2.0` | 26 Des 2026 | Tim INTERCORP | Blueprint delta `v2.0` (`P0+P1+P2`, `DD-09..12`, `13` tabel, `/tasks/*`, `extract-tasks`, `hapus-akun-mandiri`). |
| **`2.1.0`** | **27 Des 2026** | **Senior Software Architect / Auditor & Pemilik Proyek** | **Konsolidasi Mandiri, Rekonsiliasi Kode, & Sign-Off `v2.0.0`:** (1) menggabungkan desain inti `v1.4` + `v2.0` ke 10 dokumen terstruktur di `docs/design/`; (2) menyinkronkan DDL verbatim dari `10` migrasi SQL aktual (terbukti aktif `13` tabel `rls=true`, `17` policy, `12` trigger, `9` RPC, `pg_cron` di Supabase live); (3) mengoreksi dokumen API terhadap kode aktual (`POST /tasks/confirm` *Planned / Client-Fallback-Only*, `recommend_service.py`, `estimator int(words * 1.3)`, ketiadaan `useProductivityStore` & `CORSMiddleware` di FastAPI); (4) mendokumentasikan `error-handling.md` 12 kondisi, `deployment-design.md`, `docs/diagrams/`, & `ADR-01..15`; serta (5) menetapkan status **Approved untuk `v2.0.0`** dengan pengecualian backlog pasca-`v2.0.0` (`npm/pip-audit` CVE, `POST /tasks/confirm` FastAPI, i18n penuh `FR-SET-04`, `axe-core`, uji 2-akun 13 tabel, & Google OAuth). |

---

## 1. Peta Artefak Perancangan (`DES-DPPL-001`)

| Dokumen Desain | Tanggung Jawab Utama | Perubahan / Koreksi Audit Utama (`v2.1.0`) |
|---|---|---|
| [architecture.md](architecture.md) | System context, komponen lapis demi lapis, *trust boundaries*, & *failure boundaries* | Penyelarasan dengan arsitektur wajib (`Next.js ↔ Supabase` + `Next.js → FastAPI → AiClient`) dan status implementasi `P2`. |
| [component-design.md](component-design.md) | 12 modul komponen `web/`, `api/`, & `backend/` (input, output, dependensi, ownership) | Menghapus referensi fiktif (`summary_service.py`, `task_ai_service.py`, `useProductivityStore`) ke nama file nyata. |
| [database-design.md](database-design.md) | DDL aktual `14` tabel, `11` migrasi, indeks, trigger, `10+` RPC, Storage, `pg_cron` | Verbatim terhadap `202611180001` s.d. `202612270001` (`14` tabel `rls=true` & `monitoring_admin`/`status_maintenance` verified live). |
| [api-contract.md](api-contract.md) | Spesifikasi lengkap `8` endpoint FastAPI, `9` route Next.js, `2` Edge Functions, & RPC | Menandai `POST /tasks/confirm` sebagai *Client Fallback Only* & mendokumentasikan selisih `task-gateway.ts`. |
| [process-design.md](process-design.md) | Alur Auth, Matriks, Kalender, Upload/Extract PDF, Embedding, RAG, Recommend, & Admin | Menegaskan estimator token `int(words * 1.3)` (`pdf_service.py`) serta `16` chunk/`20` item batas ekstrak. |
| [security-design.md](security-design.md) | Kontrol keamanan aktif vs rekomendasi (RLS, CSRF, CORS, rate limit, secret, AI guard) | Meluruskan isu `pip-audit` CI, `_rate_buckets` in-memory, `CORS`, dan mode demo saat env kosong. |
| [ui-design.md](ui-design.md) | Shell Figma, Tailwind v4 tokens, responsivitas, i18n, komponen & state store Zustand | Mencatat i18n `FR-SET-04` aktif pada `8` komponen inti (`P2`) serta batas `0` `.tsx > 200` baris. |
| [error-handling.md](error-handling.md) | Penanganan terstruktur 12 kondisi error (kode HTTP, UI recovery, logging, retry) | Menyertakan celah blok `except Exception` diam di `recommend_service.py`. |
| [deployment-design.md](deployment-design.md) | Profil Lokal (`Ollama`) vs Cloud (`Gemini`), `.env`, migrasi, backup, & insiden | Menyelaraskan daftar env aktual (`api/core/config.py` & `web/.env.example`) dan urutan 11 migrasi. |

---

## 2. Prinsip & Batasan Arsitektural Mengikat

Seluruh rancangan dalam seri dokumen ini tunduk pada **7 ketentuan arsitektur PahaMIn**:
1. **CRUD Matriks, Akademik, Kalender, Notifikasi, Profil, Preferensi, Umpan Balik, & Metadata Dokumen** berjalan langsung melalui `Next.js Frontend ↔ Supabase` (`@supabase/ssr` + RLS).
2. **Ekstraksi PDF, Chunking, Embedding, Pencarian Vektor RAG, Ringkasan, Ekstraksi Tugas/Jadwal PDF, Parsing Tugas Natural, & Rekomendasi Prioritas AI** wajib berjalan melalui `Next.js Server Gateway → FastAPI Backend → AiClient`.
3. **Pemisahan `AiClient` Protocol:** `OllamaClient` sebagai default deployment lokal dan `GeminiClient` sebagai alternatif cloud 24/7.
4. **Zero Privileged Key in App Layer:** `SUPABASE_SERVICE_ROLE_KEY` tidak berada di `web/` maupun `api/`; hak admin & penghapusan akun mandiri diisolasi ke `Supabase Edge Functions`.
5. **Single Source of Configuration (`api/core/config.py` & `web/lib/schemas/`):** Seluruh konstanta batas ukuran, halaman, token, karakter, & rate limit dijaga selaras antara frontend dan backend.
