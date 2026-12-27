# Frontend PahaMIn

Frontend PahaMIn dibangun dengan Next.js (`16.5.3`, App Router), React `19.2.8`, TypeScript (`strict`), Tailwind CSS `v4`, shadcn/ui (`@base-ui/react`), Zustand, Zod, dan `@supabase/ssr`. Gambaran keseluruhan proyek dan backend tersedia di [`../README.md`](../README.md).

## Arsitektur dan Struktur Direktori

- **`app/`**: Rute antarmuka App Router (`/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/matrix`, `/ruang-paham`, `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, `/profile`, `/settings`, `/pengaturan`, `/pengaturan/chat`, `/bantuan`, `/admin`, `/maintenance`, serta `/auth/callback`) dan server gateway (`/api/ai/*`, `/api/tasks/*`).
- **`components/`**: Komponen UI berbasis domain (`academic`, `admin`, `auth`, `calendar`, `feedback`, `layout`, `matrix`, `productivity`, `profile`, `providers`, `ruang-paham`, `sections`, `settings`, `tasks`, `ui`). Komponen pengaturan gaya penjelasan dan preferensi berada terpusat di `components/settings/`, sedangkan rute publik `/pengaturan` dan `/pengaturan/chat` tetap dipertahankan.
- **`lib/`**: Skema Zod (`schemas/`), Zustand stores (`stores/`), utilitas tugas (`tasks/`, termasuk `classify-task.ts`), utilitas kelas CSS shadcn (`utils.ts`), klien Supabase SSR/browser (`supabase/`), modul admin, akademik, AI, notifikasi, produktivitas, dan profil.
- **`tests/`**: Pengujian kontrak terpusat (`tests/ruang-paham.test.mjs`) yang melengkapi pengujian unit Vitest ko-lokasi (`**/__tests__/*.test.ts(x)`).

> **Catatan Gateway dan CORS:** Peramban berkomunikasi ke Supabase menggunakan `@supabase/ssr` (untuk operasi CRUD terstruktur sesuai RLS) dan memanggil backend AI FastAPI hanya secara *same-origin* melalui Next.js Server Gateway (`/api/ai/*` dan `/api/tasks/*`) memakai `FASTAPI_URL` di sisi server. Karena peramban tidak memanggil FastAPI secara langsung, FastAPI tidak perlu membuka `CORSMiddleware` untuk `http://localhost:3000`.

## Menjalankan Secara Lokal

Pasang dependency dari direktori `web/` (atau dari root dengan `npm --prefix web ci`):

```bash
npm ci
```

Salin [`.env.example`](.env.example) menjadi `.env.local` di direktori ini:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
FASTAPI_URL=http://127.0.0.1:8000
PAHAMIN_ADMIN_EMAIL=
PAHAMIN_ADMIN_DEMO_PASSWORD=
```

`FASTAPI_URL` dipakai oleh route handler gateway di sisi server dan tidak boleh diberi awalan `NEXT_PUBLIC_`. Jangan pernah menaruh `SUPABASE_SERVICE_ROLE_KEY` pada variabel lingkungan frontend. Variabel `PAHAMIN_ADMIN_*` hanya diperlukan apabila menjalankan alur panel `/admin` secara lokal.

Jalankan server pengembangan (terikat ke loopback `127.0.0.1`):

```bash
npm run dev -- -H 127.0.0.1 -p 3000
```

Buka `http://127.0.0.1:3000`.

## Validasi dan Pengujian

Jalankan perintah berikut dari direktori `web/` (lihat juga alur CI pada [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)):

```bash
node --test tests/ruang-paham.test.mjs
npm test
npx next typegen .
npx tsc --noEmit
npm run lint
npm run build
```

Untuk build produksi lokal/CI tanpa koneksi proyek Supabase nyata, gunakan variabel lingkungan placeholder publik seperti yang dikonfigurasi pada alur CI repository.

## Acuan Desain dan Dokumentasi

- **Panduan UI/UX dan Ekspor Figma:** [`../docs/panduan/UI_DESIGN_REFERENCE.md`](../docs/panduan/UI_DESIGN_REFERENCE.md) dan [`../docs/design-reference/figma-exports/`](../docs/design-reference/figma-exports/). Implementasikan antarmuka menggunakan komponen web, bukan gambar statis.
- **Standar Coding dan Arsitektur:** [`../docs/panduan/.cursorrules`](../docs/panduan/.cursorrules) (dirujuk oleh [`.cursorrules`](../.cursorrules) di root repository).
- **Runbook Instalasi Lokal dan Cloud:** [`../docs/panduan/RUNBOOK_LOKAL.md`](../docs/panduan/RUNBOOK_LOKAL.md).
- **Spesifikasi dan Rancangan Sistem (`v2.0.0`):** [`../docs/requirements/SKPL.md`](../docs/requirements/SKPL.md) dan [`../docs/design/DPPL.md`](../docs/design/DPPL.md).
- **Kebijakan Editorial dan Checklist Tinjauan:** [`../docs/governance/EDITORIAL_AND_LANGUAGE_POLICY.md`](../docs/governance/EDITORIAL_AND_LANGUAGE_POLICY.md) dan [`../docs/governance/DOCUMENTATION_REVIEW_CHECKLIST.md`](../docs/governance/DOCUMENTATION_REVIEW_CHECKLIST.md).
