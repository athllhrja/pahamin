# Frontend PahaMIn

Frontend PahaMIn menggunakan Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, dan Supabase SSR. Panduan proyek utama ada di [`../README.md`](../README.md).

## Menjalankan Secara Lokal

Pasang dependency dari folder `web`:

```bash
npm ci
```

Buat berkas `.env.local` di folder ini berdasarkan [`.env.example`](.env.example):

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
FASTAPI_URL=http://127.0.0.1:8000
```

`FASTAPI_URL` dipakai oleh route handler gateway `/api/ai/*` di sisi server dan tidak boleh diberi awalan `NEXT_PUBLIC_`.

Jalankan server pengembangan (terikat ke loopback `127.0.0.1`):

```bash
npm run dev -- -H 127.0.0.1 -p 3000
```

Buka `http://127.0.0.1:3000`. Untuk pemeriksaan kode, jalankan `npm run lint`, `npx tsc --noEmit`, `node --test tests/ruang-paham.test.mjs`, atau `npm run build` dari folder `web`.

> **Catatan CORS:** Backend FastAPI perlu mengizinkan CORS untuk `http://localhost:3000` agar komunikasi dengan frontend lokal berjalan lancar.

## Acuan UI/UX

Sebelum membuat atau mengubah halaman, baca [`../docs/panduan/UI_DESIGN_REFERENCE.md`](../docs/panduan/UI_DESIGN_REFERENCE.md) dan lihat ekspor layar di [`../docs/design-reference/figma-exports/`](../docs/design-reference/figma-exports/). Pertahankan desain Figma sebagai acuan visual; implementasikan layar dengan komponen web, bukan screenshot.

Aturan coding dan arsitektur lengkap ada di [`../docs/panduan/.cursorrules`](../docs/panduan/.cursorrules); `.cursorrules` di root menunjuk ke sana. Status implementasi saat ini (`v0.3.0`) sudah mencakup landing page, `/login`, `/register`, `/matrix`, `/ruang-paham`, `/profile`, serta gateway `/api/ai/*`; sisa cakupan menuju `v1.0.0` tercatat di [`../docs/qa/sprint-3-rencana-uat-keamanan.md`](../docs/qa/sprint-3-rencana-uat-keamanan.md).
