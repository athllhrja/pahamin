# Dokumentasi Perubahan Frontend: Ruang Paham, Input Tugas Bahasa Natural, Pengaturan Chat, dan Matriks Eisenhower

> [!NOTE]
> **Status Dokumen:** `Historical Baseline / Archived` *(Log perubahan historis cabang `Frontend-Auth-Login` commit `a67528f` — dipertahankan utuh tanpa penyuntingan retroaktif sesuai [Kebijakan Bahasa dan Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)). Spesifikasi aktif berada pada [`DPPL.md`](../design/DPPL.md) dan [`SKPL.md`](../requirements/SKPL.md).*

- **Branch:** `Frontend-Auth-Login`
- **Commit:** `a67528f` (`feat(tasks): tambah input tugas bahasa natural, konfirmasi draf, pengaturan chat, dan scroll internal matrix`)
- **Ruang Lingkup:** Frontend Next.js 16 (App Router, React 19, TypeScript strict, Tailwind CSS v4, Zustand, Zod, shadcn/ui + `@base-ui/react`, `@hello-pangea/dnd`, Sonner, Vitest).
- **Batasan:** Tidak mengubah kode backend FastAPI maupun skema database Supabase. Semua integrasi endpoint AI baru menggunakan adapter Next.js Route Handler dengan fallback lokal sementara.

---

## 1. Ringkasan Tujuan Perubahan

Perubahan ini menyatukan alur pencatatan tugas antara beranda **Ruang Paham** (`/ruang-paham`) dan **Matriks Tugas** (`/matrix`) berbasis *Eisenhower Matrix*, memindahkan pengaturan gaya penjelasan AI ke halaman terpisah (`/pengaturan/chat`), menyiapkan kontrak dua tahap (*parse* → *tinjau* → *konfirmasi*) untuk integrasi backend AI, serta memperbaiki masalah UX utama di `/matrix` (overflow kartu, popover terpotong, dan bug parser tenggat `"Terlambat"`).

---

## 2. Rincian Perubahan per Tahap

### Tahap 1 — Satu Sumber Kebenaran Data Tugas di Beranda
Agar beranda Ruang Paham dan halaman Matriks memakai data yang konsisten tanpa duplikasi store:
- Mengekstrak query Supabase tabel `tugas` (beserta fallback jika kolom `tenggat` belum tersedia) ke helper bersama `web/lib/supabase/fetch-tasks.ts`.
- Di `web/app/ruang-paham/page.tsx`, pengambilan `tugas` dijalankan paralel dengan query `dokumen` menggunakan `Promise.all`, dan diteruskan sebagai `initialTasks` ke `RuangPahamView`.
- Di `web/components/ruang-paham/ruang-paham-view.tsx`, `useMatrixStore` di-hydrate sekali saat mount (replace, bukan append) dan dihubungkan dengan `useMatrixRealtime(userId)` lengkap dengan cleanup channel saat unmount.
- Menambahkan selector `selectPriorityTasks(limit)` di `web/lib/stores/matrix-store.ts` untuk mengambil tugas belum selesai dengan urutan: kuadran `DO` terlebih dahulu, lalu tenggat terdekat, lalu urutan `posisi`.

### Tahap 2 — Switcher Mode Composer (`Chat | Tugas`) & Halaman `/pengaturan/chat`
Menyederhanakan composer beranda dan memindahkan pemilihan gaya penjelasan AI ke menu Konfigurasi:
- Mengubah `web/components/ruang-paham/composer-mode-switch.tsx` menjadi dua pill: **Chat** (`MessageSquare`) dan **Tugas** (`ListChecks`), dengan `role="group"`, `aria-label="Mode composer"`, dan `aria-pressed`.
- Menghapus chip gaya (`Santai | Analogi | Step-by-step`) dari empty state maupun bar atas daftar pesan di `chat-workspace.tsx`. Berpindah mode tidak menghapus teks yang sedang diketik.
- Menyimpan `activeStyle` (default `"santai"`) menggunakan middleware `persist` Zustand ke `localStorage` di `web/lib/stores/ruang-paham-store.ts` (catatan: persistensi ke database/profil menunggu endpoint backend).
- Membuat halaman Server Component `web/app/pengaturan/chat/page.tsx` (dengan cek sesi & redirect `/login`, plus `loading.tsx` skeleton) serta komponen `chat-settings-view.tsx` dan `style-option-card.tsx` (`role="radiogroup"`).
- Mengarahkan tautan sidebar **Konfigurasi → Chat** di `web/components/layout/sidebar-nav.tsx` ke `/pengaturan/chat` dengan state aktif.

### Tahap 3 — Input Tugas Bahasa Natural, Kartu Tinjauan, dan Konfirmasi Dua Tahap
Mengganti input tugas manual di composer dengan input bahasa natural + peninjauan draf:
- **Composer Mode Tugas:** Textarea multi-line (maks 1000 karakter, validasi Zod), Enter mengirim, Shift+Enter baris baru, tombol berubah menjadi **Susun** (dengan spinner & tombol **Cancel** via `AbortController`), Mic tetap aktif, upload/drag-and-drop PDF dinonaktifkan, dan 3 contoh prompt klik-untuk-isi (`task-prompt-examples.tsx`) tampil saat input kosong.
- **State Draf (`web/lib/stores/task-draft-store.ts`):** Mengelola siklus status `"idle" | "parsing" | "draft" | "confirming"`, `clientId` per item, `idempotencyKey` per sesi draf, `issues` per item, `suggestions` dari backend, pencegahan double-submit, dan dedupe terhadap event Supabase Realtime saat tugas masuk ke `useMatrixStore`.
- **Kartu Tinjauan (`task-review-card.tsx`, `task-review-item.tsx`, `discard-draft-dialog.tsx`):**
  - Edit judul inline (Enter simpan, Escape batal, validasi maks 150 karakter), ubah kuadran & tenggat via picker bersama, hapus item, dan tombol **Tambah tugas** manual di dalam batch.
  - Saat status `confirming`, semua input dinonaktifkan, tombol simpan menjadi **Memeriksa...**, dan tombol Batal berubah menjadi **Hentikan** untuk membatalkan request.
  - Jika backend mengembalikan `needs_changes`, tampil banner `"Ada N tugas yang perlu diperbaiki"`, border merah + pesan per item (`aria-live="polite"`), dan tombol **Terapkan saran** opsional (tidak diterapkan otomatis).
  - Proteksi `beforeunload` aktif saat draf sedang dibuka/dikonfirmasi, dan dialog konfirmasi `"Buang draf ini?"` muncul jika membatalkan draf berisi lebih dari 1 item.
  - Pada status `ok`: tugas langsung di-merge ke `useMatrixStore` (tanpa insert ulang), draf dikosongkan, toast `"N tugas ditambahkan ke Matriks"`, redirect ke `/matrix`, dan tugas baru disorot ring biru ~2 detik lewat `recentTaskIds`.

### Tahap 4 — Penyempurnaan `/matrix`, Popover Portal, dan Composer Natural + Input Manual
- **Scroll Internal Kuadran:**
  - `matrix-view.tsx` memakai layout `h-dvh` tanpa scroll halaman di desktop (`md:overflow-hidden`) dan grid 2×2 `md:grid-rows-[minmax(0,1fr)_minmax(0,1fr)]` dengan `min-h-0` agar keempat kuadran selalu sama tinggi.
  - `quadrant-card.tsx` memakai `flex-col h-full min-h-0 overflow-hidden` dengan header `shrink-0` dan elemen `Droppable` itu sendiri sebagai scroll container (`flex-1 min-h-0 overflow-y-auto overscroll-contain`) plus scrollbar tipis `.matrix-scroll` (`6px`, `scrollbar-gutter: stable`) dan gradient fade halus di tepi bawah.
  - Di mobile (`<768px`), grid menjadi 1 kolom, halaman boleh scroll, dan tiap kuadran dibatasi `max-h-[360px]` dengan scroll internal.
  - `task-card.tsx` menjalankan `scrollIntoView` halus ketika `isHighlighted` aktif.
- **Popover Portal & Picker Bersama:**
  - Membuat `web/components/ui/popover.tsx` berbasis `@base-ui/react/popover` yang dirender via `Portal` ke `body` (`collisionPadding={8}`, `z-[60]`) sehingga tidak pernah terpotong batas kartu kuadran maupun kartu tinjauan.
  - Memindahkan pemilih kuadran dan tanggal ke `web/components/tasks/quadrant-picker.tsx` dan `web/components/tasks/deadline-picker.tsx` untuk dipakai bersama oleh kartu tinjauan, form manual, dan `edit-task-popover.tsx`.
  - Tombol hapus tanggal (`Hapus tanggal`) ditempatkan di dalam popover tanggal; tiap baris tinjauan hanya memiliki satu tombol hapus tugas (`Trash`).
- **Composer `/matrix` & Input Manual:**
  - `matrix-composer.tsx` diubah menjadi prompt bahasa natural (memakai ulang `parseTasksFromText` dan `useTaskDraftStore`). Hasilnya dibuka dalam `matrix-review-dialog.tsx` (`max-w-2xl`, `max-h-[80dvh]`) dan saat sukses menutup dialog tanpa redirect.
  - Menambahkan tombol ikon `PencilLine` (`aria-label="Tambah tugas manual"`) di composer yang membuka `manual-task-form.tsx` untuk input langsung via `addTask` (optimistic + revert, tanpa tahap konfirmasi backend).
  - Menambahkan `edit-task-popover.tsx` di `/matrix` agar kartu tugas bisa diedit lengkap (judul, kuadran dengan logika pindah kuadran + hitung ulang posisi, serta tenggat).

### Tahap 5 — Perbaikan Bug Parser Tenggat `"Terlambat"`
- Memperbaiki `web/lib/utils/classify-task.ts` agar angka non-tanggal yang didahului kata seperti `bab`, `pasal`, `jam`, `pukul`, `nomor`, `hal`/`halaman`, `modul`, atau `sesi` (contoh: `"Revisi bab 2 skripsi"`, `"Baca pasal 3"`, `"Kuliah jam 8"`) tidak lagi terbaca sebagai tanggal kalender.
- Menambahkan dukungan parsing tanggal eksplisit seperti `"12 Des"` / `"15 Desember"` serta validasi ketat format `YYYY-MM-DD` pada `formatDeadlineBadge`.

---

## 3. Kontrak API Siap Integrasi Backend

Semua panggilan dari browser diarahkan ke Route Handler Next.js (meneruskan token sesi Supabase ke FastAPI menggunakan `NEXT_PUBLIC_API_URL` / `API_URL` di sisi server):

| Fitur | Route Next.js | Target FastAPI | Timeout & Pembatalan | Fallback Sementara |
| --- | --- | --- | --- | --- |
| Pemilahan teks tugas | `POST /api/tasks/parse` | `POST {API_URL}/tasks/parse` | 20 detik, `AbortController` | Aktif saat 404 / network error / `NEXT_PUBLIC_TASK_PARSER=local`; memecah kalimat secara lokal + badge **Mode lokal** |
| Konfirmasi & simpan draf | `POST /api/tasks/confirm` | `POST {API_URL}/tasks/confirm` | 20 detik, `AbortController`, `idempotencyKey` | Aktif saat 404 / network error / `NEXT_PUBLIC_TASK_PARSER=local`; menyimpan tiap item lewat `addTask` ke Supabase |

---

## 4. Daftar File Terdampak (44 File)

### API Route & Library
- `web/app/api/tasks/parse/route.ts` (baru)
- `web/app/api/tasks/confirm/route.ts` (baru)
- `web/lib/tasks/parse-tasks.ts` (baru)
- `web/lib/tasks/confirm-tasks.ts` (baru)
- `web/lib/supabase/fetch-tasks.ts` (baru)
- `web/lib/stores/task-draft-store.ts` (baru)
- `web/lib/stores/matrix-store.ts` (diubah)
- `web/lib/stores/ruang-paham-store.ts` (diubah)
- `web/lib/utils/classify-task.ts` (diubah)

### Halaman & Layout
- `web/app/globals.css` (diubah)
- `web/app/ruang-paham/page.tsx` (diubah)
- `web/app/matrix/page.tsx` (diubah)
- `web/app/pengaturan/chat/page.tsx` (baru)
- `web/app/pengaturan/chat/loading.tsx` (baru)
- `web/components/layout/sidebar-nav.tsx` (diubah)

### Komponen UI, Ruang Paham, Pengaturan, dan Matriks
- `web/components/ui/popover.tsx` (baru)
- `web/components/tasks/quadrant-picker.tsx` (baru, dipindah dari `components/matrix/`)
- `web/components/tasks/deadline-picker.tsx` (baru, dipindah dari `components/matrix/`)
- `web/components/pengaturan/chat-settings-view.tsx` (baru)
- `web/components/pengaturan/style-option-card.tsx` (baru)
- `web/components/ruang-paham/ruang-paham-view.tsx` (diubah)
- `web/components/ruang-paham/chat-workspace.tsx` (diubah)
- `web/components/ruang-paham/chat-composer.tsx` (diubah)
- `web/components/ruang-paham/composer-actions.tsx` (baru)
- `web/components/ruang-paham/composer-mode-switch.tsx` (baru)
- `web/components/ruang-paham/task-prompt-examples.tsx` (baru)
- `web/components/ruang-paham/task-review-card.tsx` (baru)
- `web/components/ruang-paham/task-review-item.tsx` (baru)
- `web/components/ruang-paham/discard-draft-dialog.tsx` (baru)
- `web/components/matrix/matrix-view.tsx` (diubah)
- `web/components/matrix/matrix-toolbar.tsx` (diubah)
- `web/components/matrix/quadrant-card.tsx` (diubah)
- `web/components/matrix/task-card.tsx` (diubah)
- `web/components/matrix/matrix-composer.tsx` (diubah)
- `web/components/matrix/matrix-review-dialog.tsx` (baru)
- `web/components/matrix/manual-task-form.tsx` (baru)
- `web/components/matrix/edit-task-popover.tsx` (baru)

### Pengujian Otomatis (Vitest)
- `web/components/matrix/__tests__/quadrant-card.test.tsx` (baru)
- `web/components/ruang-paham/__tests__/composer-mode-switch.test.tsx` (baru)
- `web/lib/stores/__tests__/chat-style-persist.test.ts` (baru)
- `web/lib/stores/__tests__/composer-task-mode.test.ts` (baru)
- `web/lib/stores/__tests__/matrix-composer-and-manual.test.ts` (baru)
- `web/lib/stores/__tests__/matrix-store.test.ts` (diubah)
- `web/lib/utils/__tests__/classify-task.test.ts` (diubah)

---

## 5. Hasil Verifikasi & Catatan Rekonsiliasi `main` (Opsi B)

Setelah digabung ke `main` dan direkonsiliasi melalui **Opsi B** (lihat [AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md](AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md)):
- Seluruh alur tugas bahasa natural, `/pengaturan/chat`, dan *scroll internal* `/matrix` terhubung ke `RuangPahamView` dan `MatrixView` sebagai sumber kebenaran tunggal (`useRuangPahamStore`, `useMatrixStore`, `useTaskDraftStore`), dengan menghapus store duplikat lama.
- `useRuangPahamStore` tetap memanggil pipeline FastAPI RAG nyata (`/api/ai/process`, `/api/ai/summary/[document_id]`, `/api/ai/chat`, polling 2 detik, `DocumentStatusBanner`, & sitasi), sedangkan tautan `/pengaturan/chat` dibuka melalui `SidebarNav` dan `SettingsView` dengan tetap menjaga tautan `/settings` pada footer `AppSidebar`.
- Migrasi SQL [202612240001_tugas_tenggat.sql](../../backend/supabase/migrations/202612240001_tugas_tenggat.sql) ditambahkan untuk kolom `tenggat` (fallback runtime tetap dipertahankan), `Permissions-Policy` membuka `microphone=(self)`, serta `/api/tasks/*` diperkuat dengan validasi CSRF & `getUser()`.
- Verifikasi akhir pada `main` (termasuk `feat/discord-oauth`): **`19/19`** Python unit test, **`9/9`** Node test, **`55/55`** Vitest (`11` file), `next typegen`, `tsc --noEmit`, `eslint` (`0` error), dan `next build` seluruhnya lulus.
