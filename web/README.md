# Frontend PahaMIn

Frontend PahaMIn menggunakan Next.js, React, TypeScript, Tailwind CSS, dan shadcn/ui. Panduan proyek utama (termasuk baseline arsitektur AWS PMP 40 minggu dan status prototipe lokal) ada di [`../README.md`](../README.md).

## Menjalankan Prototipe Secara Lokal

Pasang dependency dari folder `web`:

```bash
npm ci
```

Buat berkas `.env.local` di folder ini berdasarkan `web/.env.example`:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
FASTAPI_URL=http://127.0.0.1:8000
```

Jalankan server pengembangan:

```bash
npm run dev -- -H 127.0.0.1 -p 3000
```

Buka `http://127.0.0.1:3000`. Untuk build dan pemeriksaan lint, jalankan `npm run build` atau `npm run lint` dari folder `web`.

## Catatan Penyelarasan PMP

Pada rancangan target PMP 40 minggu (`docs/manajemen-proyek/`), frontend juga mencakup halaman manajemen subscription paket **Free** dan **Plus**, alur upgrade dan pembayaran **Midtrans** (WBS 3.7), serta integrasi ke infrastruktur **AWS** (EC2, Cognito, RDS PostgreSQL `pgvector`, S3, dan Amazon Bedrock via FastAPI). Kode pada folder `web/` saat ini merupakan prototipe awal berbasis Supabase SSR yang dipertahankan tanpa modifikasi untuk kompatibilitas demo lokal.

## Acuan UI/UX

Sebelum membuat atau mengubah halaman, baca [`../docs/panduan/UI_DESIGN_REFERENCE.md`](../docs/panduan/UI_DESIGN_REFERENCE.md) dan lihat ekspor layar di [`../docs/design-reference/figma-exports/`](../docs/design-reference/figma-exports/). Pertahankan desain Figma sebagai acuan visual; implementasikan layar dengan komponen web, bukan screenshot.

Aturan coding dan arsitektur lengkap ada di [`../docs/panduan/.cursorrules`](../docs/panduan/.cursorrules); `.cursorrules` di root menunjuk ke sana.
