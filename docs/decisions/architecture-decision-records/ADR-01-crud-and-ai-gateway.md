# ADR-01: Pemisahan Jalur CRUD Next.js–Supabase dan Gerbang Layanan SSR Menuju FastAPI AI (`DD-01`)

- **ID ADR:** `ADR-01` (merujuk `DD-01`)
- **Status:** `Accepted`
- **Tanggal:** `2026-10-07` *(diperluas dengan rute tugas AI pada `2026-12-26`)*
- **Kebutuhan Terkait:** `FR-TASK-*`, `FR-ACAD-*`, `FR-DOC-*`, `FR-CHAT-*`, `FR-AI-*`, `NFR-NET-04`, `NFR-NET-06`
- **Perancangan Terkait:** [architecture.md](../../design/architecture.md), [api-contract.md](../../design/api-contract.md)

## Konteks
PahaMIn memiliki dua kategori beban kerja: (1) operasi CRUD latensi rendah untuk tugas, akademik, kalender, notifikasi, profil, dan metadata; serta (2) pemrosesan intensif PDF/PyMuPDF, vektor semantik (*embedding*) `768d`, pencarian vektor terorkestrasi, dan pemanggilan LLM.

## Masalah
Bagaimana meminimalkan kompleksitas *proxy* server untuk CRUD reguler tanpa mengekspos URL *backend* AI internal, kunci API penyedia AI, atau memaksa konfigurasi *wildcard* CORS di FastAPI.

## Keputusan
1. Seluruh operasi CRUD Matriks, Akademik, Kalender, Notifikasi, Profil, Preferensi, dan Metadata Dokumen dilakukan **langsung** melalui jalur `Next.js Frontend ↔ Supabase` menggunakan `@supabase/ssr` dan *Row Level Security* (`RLS`).
2. Browser **tidak** pernah berkomunikasi langsung ke FastAPI maupun penyedia AI; seluruh panggilan pemrosesan PDF, RAG, ringkasan, ekstraksi, *parsing*, dan rekomendasi melewati penangan rute Next.js sisi server (`/api/ai/*`, `/api/tasks/*`) yang melakukan cek CSRF *same-origin*, validasi Zod, mengambil JWT sesi server, dan meneruskannya ke `FASTAPI_URL`.

## Alternatif yang Dipertimbangkan
- **Alternatif 1 — Memindahkan seluruh CRUD ke FastAPI:** Ditolak karena menambah titik kegagalan ganda, *boilerplate* *endpoint*, dan latensi ekstra tanpa manfaat dibanding PostgREST dan RLS langsung, serta melanggar batasan arsitektur wajib proyek.
- **Alternatif 2 — Browser memanggil FastAPI langsung dengan CORS:** Ditolak karena mengekspos *endpoint* internal/penyedia, memerlukan konfigurasi CORS lintas *origin*, dan memecah otorisasi CSRF sisi server Next.js.

## Konsekuensi
- **Positif:** `api/main.py` bebas `CORSMiddleware`, rahasia `FASTAPI_URL`/`GEMINI_API_KEY` tetap terisolasi di server, dan CRUD Matriks berjalan instan walau *backend* AI/LLM sedang mati (`NFR-NET-08`).
- **Negatif / Kewaspadaan:** Penangan rute Next.js berperan sebagai *proxy* dengan batas *timeout* eksplisit (`65s` di `gateway.ts`, `20s/45s` di `task-gateway.ts`), dan asimetri antar dua gerbang layanan perlu dijaga agar tetap seragam (`ADR-14`).
