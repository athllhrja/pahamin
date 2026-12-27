# Laporan Audit Pasca-Merge, Unifikasi Arsitektur (Opsi B), dan Integrasi Discord OAuth

> [!NOTE]
> **Status Dokumen:** `Historical Baseline / Archived` *(Catatan audit teknis historis Sprint 3 pada cabang `main` pasca-`5c5ae4a` — dipertahankan utuh tanpa penyuntingan retroaktif sesuai [Kebijakan Bahasa dan Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)). Untuk dokumen pengujian dan audit mutakhir, rujuk [`DUPL.md`](../testing/DUPL.md) dan [`repository-documentation-audit.md`](../audit/repository-documentation-audit.md).*

Dokumen ini mencatat hasil audit teknis pada cabang `main` setelah penggabungan fitur tim frontend (`b7595f1` → `5c5ae4a` via merge `6c71463` dan Docker `5c5ae4a`), pelaksanaan rekonsiliasi **Opsi B**, penggabungan cabang `origin/feat/discord-oauth` (`d2f46fc`), serta verifikasi otomatis penuh.

---

## 1. Kondisi Awal Pasca-Pull (`b7595f1` → `5c5ae4a`)

| Pemeriksaan | Hasil Awal Setelah Pull (`5c5ae4a`) | Penyebab |
|---|---|---|
| `api/.venv/Scripts/python.exe -m unittest discover -s api\tests -v` | **19/19 lulus** (`0.238s`) | Tidak ada perubahan file Python di `api/` (hanya `Dockerfile` & `.dockerignore`) |
| `node --test web\tests\ruang-paham.test.mjs` | **9/9 lulus** (`1146.6ms`) | Modul gateway AI & skema Zod tetap kompatibel |
| `npm --prefix web run lint` | `0` error, **13 warning** | Variabel/import sisa konflik (`fetchUserTasks`, `Loader2`, `showBrand`, props sidebar) & 3 `<img>` |
| `tsc --noEmit -p web\tsconfig.json` & `npm --prefix web test` (`vitest`) | **Gagal lokal** (`Cannot find module 'vitest'`) | `web/package.json` menambah `vitest@^4.1.12`, namun `web/node_modules` lokal belum dijalankan `npm --prefix web ci` |
| CI Workflow (`.github/workflows/ci.yml`) | Run `#51275031036` **success** | CI menjalankan `node --test`, `next typegen`, `tsc`, `eslint`, dan `next build`, tetapi belum menjalankan `npm --prefix web test` (`vitest`) |

---

## 2. Temuan Audit Kode & Arsitektur (`5c5ae4a`)

1. **Arsitektur Frontend Terbelah & ~40 File Terputus (*Orphaned*):**
   Saat merge `6c71463` (`fix:perbaikan merge conflik`) mempertahankan versi lama `ruang-paham-view.tsx`, `matrix-view.tsx`, `quadrant-card.tsx`, dan `app-sidebar.tsx`, fitur baru pada `13dbea9` / `a67528f` ikut tersimpan namun terputus dari UI aktif (pemindaian graf impor 154 berkas TS/TSX menemukan **40 modul non-test** tidak terjangkau dari `web/app/` maupun `web/proxy.ts`):
   - **Store ganda tidak sinkron:** `MatrixView` aktif memakai `web/stores/use-matrix-store.ts`, sementara `web/lib/stores/matrix-store.ts`, `task-draft-store.ts`, `use-matrix-realtime.ts`, `MatrixComposer`, `TaskCard`, `EditTaskPopover`, dan `ManualTaskForm` tidak dipakai di UI.
   - **Halaman `/pengaturan/chat` terisolasi:** `ChatSettingsView` membaca/menulis `activeStyle` ke `useRuangPahamStore` (`localStorage`), sedangkan `RuangPahamView` masih memakai `useRuangPaham` (`useState`). Selain itu, `AppSidebar` tidak menautkan ke `/pengaturan/chat` karena `SidebarNav` berstatus *orphaned*.
   - **Store Ruang Paham belum tersambung ke RAG FastAPI:** `web/lib/stores/ruang-paham-store.ts` memakai `buildPlaceholderReply` statis serta menyertakan `status_proses: "PENDING"` saat `INSERT` ke `dokumen` (yang memicu error `42501` column-level `GRANT` seperti `DEF-05`) dan mengupdate `FAILED` tanpa `kode_error`.
2. **Celah Keamanan, Auth, & Kebijakan Header:**
   - `web/lib/authApi.ts` memanggil `profil_pengguna.upsert({ user_id })` padahal role `authenticated` hanya memiliki `GRANT SELECT, UPDATE(diperbarui_pada)` (tanpa `INSERT`), serta beberapa blok `catch {}` belum mencatat error ke `console.error`.
   - Tautan reset password (`/reset-password`) belum menangani parameter PKCE `?code=...` (`exchangeCodeForSession`).
   - Route `/api/tasks/parse` dan `/api/tasks/confirm` belum memeriksa validasi CSRF same-origin maupun `supabase.auth.getUser()`.
   - Header `Permissions-Policy` di `web/next.config.ts` menyetel `microphone=()` yang memblokir fitur dikte suara (`useVoiceInput`).
   - Skema SQL `public.tugas` belum memiliki kolom `tenggat` (mengandalkan fallback runtime `isMissingColumnError`).
3. **Kepatuhan `.cursorrules` & Ketidaksinkronan Dokumentasi:**
   - `13` peringatan ESLint dan `4` berkas `.tsx` melampaui batas `200` baris (`login-form.tsx` `234`, `register-form.tsx` `291`, `reset-password-form.tsx` `224`, `app-header.tsx` `208`).
   - `AUTH_BACKEND_STATUS.md` dan `BACKEND_REQUIREMENTS.md` menuliskan seolah-olah `api/` baru menyediakan `/health` dan frontend membutuhkan endpoint `/api/auth/*` FastAPI, sedangkan implementasi aktif autentikasi menggunakan Supabase Auth (`web/lib/authApi.ts` + `/auth/callback`).
   - `docker-compose.yml` membaca `./web/.env`, berbeda dengan setup dev lokal `web/.env.local`.

---

## 3. Penyelesaian Opsi B & Integrasi Discord OAuth

1. **Sinkronisasi Dependensi (`npm --prefix web ci`):** Menambahkan `656` paket lokal sehingga `vitest` (`55/55`) dan `tsc --noEmit` berjalan penuh.
2. **Penyatuan Sumber Kebenaran Tunggal (Opsi B):**
   - **Ruang Paham RAG + UX Baru ([ruang-paham-store.ts](../../web/lib/stores/ruang-paham-store.ts)):** Menghapus `buildPlaceholderReply` pada mode live dan menyambungkan alur upload bebas `status_proses` + rollback DB → `POST /api/ai/process` → polling status 2 detik → `DocumentStatusBanner` (ringkas materi, cache/regen, `Coba lagi`) → `POST /api/ai/chat` dengan `activeStyle` tersimpan → sitasi tooltip + label `Di luar cakupan materi` (`insufficient_context`), sekaligus menjaga mode fallback lokal/test tetap lulus `ruang-paham-store.test.ts` dan `chat-style-persist.test.ts`.
   - **Matriks & Pengaturan ([matrix-view.tsx](../../web/components/matrix/matrix-view.tsx), [app-sidebar.tsx](../../web/components/layout/app-sidebar.tsx), [settings-view.tsx](../../web/components/settings/settings-view.tsx)):** Menghubungkan `MatrixView` ke `useMatrixStore`, `useTaskDraftStore`, `MatrixToolbar`, `MatrixComposer`, `ManualTaskForm`, `EditTaskPopover`, `DeleteTaskDialog`, `QuadrantCard` ber-scroll internal, `useMatrixRealtime`, dan `ActiveDocumentBar`; menghubungkan `SidebarNav` (`/pengaturan/chat`) + footer `/settings`; serta menambah tautan `/pengaturan/chat` di `SettingsView`.
   - **Pembersihan Duplikasi & Dead Code:** Menghapus modul lama (`web/stores/use-matrix-store.ts`, `web/stores/use-ui-store.ts`, `web/lib/ai/use-ruang-paham.ts`, `web/lib/matrix/*`, `task-composer-bar.tsx`, `task-dialogs.tsx`, `sidebar-document-list.tsx`, `GoogleIcon.tsx`, `GitHubIcon.tsx`) sehingga `0` komponen/store/hook fitur berstatus *orphaned*.
   - **Ekstraksi Komponen & Refactoring `.cursorrules`:** Mengekstrak [`WorkspaceShell`](../../web/components/layout/workspace-shell.tsx), [`AuthField` / `AuthErrorAlert` / `AuthSubmitButton`](../../web/components/auth/auth-field.tsx), [`HeaderNotifications`](../../web/components/layout/header-notifications.tsx), dan [`forwardTaskRequest`](../../web/lib/tasks/task-gateway.ts). Seluruh berkas `.tsx` di `web/` kini **≤ 200 baris**, `0` pemakaian `any`, dan `0` inline `style={{...}}`.
3. **Perbaikan Database, Auth, & Keamanan:**
   - Menambahkan migrasi aditif [202612240001_tugas_tenggat.sql](../../backend/supabase/migrations/202612240001_tugas_tenggat.sql) (`tenggat date` + `GRANT UPDATE(tenggat)`) serta menjaga fallback `42703`/`PGRST204`/`42501` di `matrix-store.ts` & `fetch-tasks.ts`.
   - Memperbaiki sinkronisasi profil (`touchUserProfile` via `UPDATE diperbarui_pada`), logging error `catch`, dan recovery `?code=` di [authApi.ts](../../web/lib/authApi.ts) & [reset-password-form.tsx](../../web/components/auth/reset-password-form.tsx).
   - Menambahkan validasi CSRF same-origin + `supabase.auth.getUser()` pada `/api/tasks/parse` & `/api/tasks/confirm` dan membuka `microphone=(self)` pada `Permissions-Policy` di [next.config.ts](../../web/next.config.ts).
4. **Penggabungan `origin/feat/discord-oauth` (`d2f46fc`) & Vitest CI:**
   - Menggabungkan cabang `origin/feat/discord-oauth` secara bersih ke `main` (mengganti provider `azure`/Microsoft → `discord` di `auth.ts`, `social-auth-buttons.tsx`, `login-form.tsx`, serta menyelaraskan 6 dokumen utama + `CHANGELOG.md`).
   - Menambahkan langkah `npm --prefix web test` (Vitest) ke [.github/workflows/ci.yml](../../.github/workflows/ci.yml).

---

## 4. Ringkasan Verifikasi Akhir Pasca-Integrasi

Pemeriksaan otomatis dijalankan ulang setelah seluruh perubahan kode, merge `feat/discord-oauth`, dan pemutakhiran dokumentasi selesai:

| Pemeriksaan | Perintah | Hasil |
|---|---|---|
| Backend Python Unit Test | `api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v` | **19/19 OK** (`0` gagal/skip) |
| Frontend Node Contract Test | `node --test web\tests\ruang-paham.test.mjs` | **9/9 pass** |
| Frontend Vitest Suite | `npm --prefix web test` | **11 file, 55/55 test pass** |
| TypeScript Typecheck | `next typegen web` & `tsc --noEmit -p web\tsconfig.json` | **Exit `0`** (`0` error) |
| ESLint | `npm --prefix web run lint` | **Exit `0`** (`0` error; tersisa warning `@next/next/no-img-element` ikon OAuth eksternal) |
| Production Build | `npm --prefix web run build` | **Exit `0`** (`next build` Turbopack bersih, seluruh 20 rute terkompilasi) |
| Kepatuhan `.cursorrules` | Audit `.tsx > 200` baris, `any`, inline `style`, module reachability | **`0`** `.tsx > 200` baris, **`0`** `any`, **`0`** inline style, **`0`** modul fitur *orphaned* |

---

## 5. Penyelesaian Uji Live 1–5 & Perbaikan UAT (25 Desember 2026)

Seluruh sisa langkah verifikasi pasca-Opsi B telah dijalankan langsung oleh pemilik proyek beserta penutupan 4 temuan lapangan:
- **SQL & RLS Live:** [202612240001_tugas_tenggat.sql](../../backend/supabase/migrations/202612240001_tugas_tenggat.sql) dan [verifikasi_crud_dan_rls.sql](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) **PASS** (`0` error, seluruh 6 kolom `rls_*_terlihat = 0`).
- **RAG Quick Prompt/Keyword & Auto-Collapse Ringkasan:** Penambahan [rag_retrieval.py](../../api/services/rag_retrieval.py) + `summaryOpen` auto-collapse di [ruang-paham-store.ts](../../web/lib/stores/ruang-paham-store.ts) dan [chat-workspace.tsx](../../web/components/ruang-paham/chat-workspace.tsx) lolos uji live dan unit test.
- **Kalender Klik Tenggat & Fix `Dialog` `focus-out`:** Penggantian `<input type="date">` dengan [deadline-calendar.tsx](../../web/components/tasks/deadline-calendar.tsx) dan pencegahan penutupan modal `focus-out` pada [dialog.tsx](../../web/components/ui/dialog.tsx) lolos uji `Tambah manual` dan edit tenggat.
- **Auth Autofill & OAuth Live:** Perbaikan CSS autofill `#111827` pada [globals.css](../../web/app/globals.css), login **Discord & GitHub OAuth** live, profil/setelan/bantuan, serta pengecekan responsif `360px` + Dark Mode **PASS** *(Google OAuth menunggu verifikasi kartu pada akun Google Cloud)*.
- **Verifikasi otomatis akhir:** `21/21` unit test Python (`radon cc` rata-rata `A / 2.94`, `0` blok Grade `C+`), `9/9` Node test, `12` file `59/59` Vitest, `next typegen`, `tsc`, `eslint` (`0` error), dan `next build` (**20/20 rute**, exit `0`).
