# Frontend PahaMIn

Frontend Next.js menyediakan form login (`/masuk`), tambah tugas (`/tugas`), dan upload PDF (`/ruang-paham`). Logika layanan dan migrasi Supabase berada di [../backend](../docs/BACKEND_SETUP.md). Ikuti panduan tersebut terlebih dahulu untuk memasang dependency, menyiapkan database, akun, dan `web/.env.local`.

Jalankan dari folder ini:

```powershell
npm.cmd run dev
```

Buka `http://127.0.0.1:3000`. Perintah pemeriksaan: `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test`, dan `npm.cmd run build`.

Komponen UI memanggil endpoint `/api/auth/login`, `/api/auth/logout`, `/api/tasks`, dan `/api/documents`. Handler dan logika backend berada di `backend/controllers` serta `backend/services`; file route Next.js hanya menghubungkannya. Adaptor SSR cookies di `lib/supabase/` dan proteksi routing di `proxy.ts` tetap berada di web karena terikat pada Next.js. Tidak diperlukan server AI.

Acuan visual berada di [../docs/panduan/UI_DESIGN_REFERENCE.md](../docs/panduan/UI_DESIGN_REFERENCE.md) dan aturan kode di [../docs/panduan/.cursorrules](../docs/panduan/.cursorrules).
