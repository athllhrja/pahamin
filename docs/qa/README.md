# Indeks Quality Assurance (QA) — PahaMIn

Folder ini mendokumentasikan hasil pengujian, audit, dan rencana verifikasi per sprint untuk proyek **PahaMIn** (Tim INTERCORP), selaras dengan rilis **`v1.3.0`** (**`v1.2.0` + Paket `P0` + Paket `P1` terverifikasi live**) dan blueprint **`v2.0`** ([`SKPL v2.0`](../spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md) & [`DPPL v2.0`](../perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md)).

## 1. Dokumen QA & DUPL

| Dokumen | Versi / Sprint | Fokus Pengujian | Status Umum |
|---|---|---|---|
| [RTM_PahaMIn.md](RTM_PahaMIn.md) | `v1.3.0 / v2.0` (`P0 + P1` + Blueprint `P2`) | Requirements Traceability Matrix lengkap (**5** `BG-*`, **21** `BR-*`, **87** `FR-*`, **54** `NFR-*`, **22** `UC-*`) menuju rancangan `DPPL v2.0`, implementasi `v1.3.0`, & `P2` | **Aktif (`73/87 FR` & `47/54 NFR` terverifikasi live + unit; `P2` `Planned`)** |
| [DUPL_PahaMIn_INTERCORP.md](DUPL_PahaMIn_INTERCORP.md) | `v1.3.0` + Rencana `v2.0` (`GL03 DUPL`) | Dokumen Uji Perangkat Lunak sesuai **Template GL03** (`Unit/White-Box 173/173`, `Integrasi DUPL-01..06`, `System Test`, `UAT 1–5`, `Defect Log`, `OO Metric`, & Subbab `2.6` Rencana Uji `v2.0`) | **`v1.3.0` (`P0 + P1`) Lulus `173/173` tes lokal & uji live** (`P2` `Planned`) |
| [DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md](DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md) | Sprint 3 (Integrasi Frontend Tasks & Matrix) | Rincian perubahan input tugas bahasa natural (`/api/tasks/*`), kartu tinjauan draf, `/pengaturan/chat`, *scroll internal* `/matrix`, serta kalibrasi parser tenggat | **Selesai & Disatukan di `main` (Opsi B)** (`59/59` Vitest) |
| [AUTH_BACKEND_STATUS.md](AUTH_BACKEND_STATUS.md) | Sprint 3 (`main` Pasca-Opsi B) | Status hasil audit keselarasan mekanisme autentikasi (`Supabase Auth` + PKCE OAuth) vs FastAPI RAG | **Selesai** (Tersambung penuh ke Supabase Auth) |
| [AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md](AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md) | Sprint 3 (`main` Pasca-`5c5ae4a`) | Audit merge frontend (`6c71463` / `5c5ae4a`), penyatuan store Opsi B (RAG + Matrix + `/pengaturan/chat`), migrasi `tenggat`, integrasi `feat/discord-oauth`, & uji live 1–5 | **Selesai & Terverifikasi** (`21/21` Python, `9/9` Node, `59/59` Vitest, `tsc`, `lint`, `next build`, & UAT live 1–5 lulus) |
| [sprint-0-spesifikasi-dan-audit.md](sprint-0-spesifikasi-dan-audit.md) | `v0.1.0` (Sprint 0) | Audit keamanan awal (`3abcee7`), audit cleanup, dan keselarasan SKPL–DPPL–Figma | Selesai diaudit; sebagian temuan sudah ditutup di Sprint 1–2 |
| [sprint-1-auth-db-matriks-backend.md](sprint-1-auth-db-matriks-backend.md) | `v0.2.0` (Sprint 1) | Auth/Proxy, Skema DB & RLS (5 SQL migrations), Matriks Tugas dasar, dan layanan FastAPI RAG | Sebagian terverifikasi live di Sprint 2; DnD & edit/hapus masuk Sprint 3 |
| [sprint-2-integrasi-rag-e2e.md](sprint-2-integrasi-rag-e2e.md) | `v0.3.0` (Sprint 2) | Integrasi end-to-end **Gambar 6.1b → 6.2b**, Next.js Gateway `/api/ai/*`, unit test, kontrak HTTP, dan bukti screenshot | Lulus pada unit test, kontrak HTTP, & E2E live (uji beban/kalibrasi di Sprint 3) |
| [sprint-3-rencana-uat-keamanan.md](sprint-3-rencana-uat-keamanan.md) | Target `v1.0.0` (Sprint 3) | Laporan eksekusi UAT Sprint 3 (`QA-S3-01` s.d. `QA-S3-07`), PR #1, Opsi B, & hasil uji live lokal 1–5 (`25 Desember 2026`) | **PASS (`QA-S3-01`..`07`, SQL Editor `verifikasi_crud_dan_rls.sql`, RAG, Kalender, OAuth Discord/GitHub, & `360px` Dark Mode)** |
| [CODE_REVIEW_DAN_REFACTORING.md](CODE_REVIEW_DAN_REFACTORING.md) | Sprint 0 – Sprint 3 (`main`) | Catatan **Code Review** (6 pilar `.cursorrules` + alat statis) & katalog **Refactoring** (Extract Class/Module, Extract Method, pembaruan model, & penjagaan regresi) | **Selesai** (Tersinkron dengan `v1.4` & CI) |
| [LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md) | `v0.3.0` → `main` | Eksplorasi aplikasi OO Metric (**Radon CC/MI**, **Lizard**, **ESLint Complexity**), CK Metrics + Class Exercise `SupabaseClient`, 9 screenshot bukti, dan pemutakhiran pasca-Sprint 3 | **Selesai** (Tersimpan beserta aset di `docs/qa/assets/oo-metric/`) |

## 2. Bukti Screenshot Live (`docs/qa/assets/`)

- [screenshot_1_rag_chat_sitasi.png](assets/screenshot_1_rag_chat_sitasi.png): Upload PDF `READY (3 halaman terindeks)`, Ringkasan Materi, dan jawaban RAG dengan `Sumber: Halaman 1, Halaman 2, Halaman 3`.
- [screenshot_2_insufficient_context.png](assets/screenshot_2_insufficient_context.png): Penolakan aman `insufficient_context` (`Di luar cakupan materi` / `"Informasi tersebut tidak ditemukan dalam materi."`).
- [screenshot_3_pesan_chat_reloaded.png](assets/screenshot_3_pesan_chat_reloaded.png): Persistensi 4 baris `pesan_chat` dan status `READY` setelah hard reload `/ruang-paham`.
- [screenshot_4_profil_streak.png](assets/screenshot_4_profil_streak.png): Halaman `/profile` menampilkan `File diunggah: 1` dan `1 streak belajar!` dari trigger `pesan_chat`.
- [screenshot_5_sprint3_360px_dark_ui.png](assets/screenshot_5_sprint3_360px_dark_ui.png): Verifikasi UI responsif `360x780` & mode gelap penuh (`0` overflow) di Sprint 3 (`QA-S3-06`).

## 3. Cara Menjalankan Pengujian Otomatis Lokal

```powershell
# 1. Unit test backend RAG & PDF (Python)
api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v

# 2. Unit test gateway, CSRF, & skema Zod (Node.js)
node --test web\tests\ruang-paham.test.mjs

# 3. Unit test frontend, store Zustand, & task parser (Vitest)
npm --prefix web test

# 4. TypeScript check & ESLint frontend
web\node_modules\.bin\next.cmd typegen web
web\node_modules\.bin\tsc.cmd -p web\tsconfig.json --noEmit
npm --prefix web run lint
```
