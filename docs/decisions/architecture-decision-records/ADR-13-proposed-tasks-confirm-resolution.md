# ADR-13 [Accepted]: Resolusi Kontrak Konfirmasi Draf Tugas (`FR-TASK-13`)

- **ID ADR:** `ADR-13`
- **Status:** `Accepted` *(Ditetapkan `2026-12-30` — Opsi A dipilih dan diimplementasikan)*
- **Tanggal:** `2026-12-27` *(Diperbarui: `2026-12-30`)*
- **Kebutuhan Terkait:** `FR-TASK-13`, `FR-AI-01`, `BAT-06`, `BR-01`, `BR-05`, `BR-14`, `BR-15`
- **Perancangan Terkait:** [api-contract.md](../../design/api-contract.md), [architecture.md](../../design/architecture.md), [DPPL.md](../../design/DPPL.md)

## Konteks
Sebelumnya `web/app/api/tasks/confirm/route.ts` dan `useTaskDraftStore.confirmDraft()` memanggil `POST ${FASTAPI_URL}/tasks/confirm`, sementara *endpoint* tersebut **tidak tersedia** di `api/routers/tasks.py`. FastAPI rutin membalas `404 Not Found` dan klien selalu jatuh ke jalur *fallback* lokal (`useMatrixStore.addTask()`).

## Masalah
Keberadaan rute *proxy* mati yang selalu menghasilkan `404` menimbulkan ketidaksinkronan kontrak, menambah *hop* jaringan tanpa nilai tambah, serta memisahkan skema validasi backend dari jalur simpan aktual. Selain itu, jalur simpan lokal sebelumnya memiliki celah pada *partial failure*, *cancellation* saat perulangan berjalan, idempotensi *retry*, dan penanganan kegagalan `syncTaskLinks()`.

## Keputusan (Opsi A — Diterima)
Tim menetapkan **Opsi A**:
1. **Jalur resmi tunggal `Next.js → Supabase`:** `useTaskDraftStore.confirmDraft()` memvalidasi seluruh draf secara lokal menggunakan Zod (`confirmTasksRequestSchema` dan `validateTaskTitle`) lalu menyimpan langsung ke Supabase melalui `useMatrixStore.addTask()` (mematuhi batasan arsitektur CRUD `Next.js → Supabase` dengan RLS aktif).
2. **Penghapusan *proxy* mati:** Rute `web/app/api/tasks/confirm/route.ts` dan panggilan HTTP `fetch("/api/tasks/confirm")` pada `web/lib/tasks/confirm-tasks.ts` dihapus. Jalur `POST /api/tasks/parse` dan degradasi lokal `parseTasksLocally` (`"Mode lokal"`) tetap dipertahankan.
3. **Kontrak *Partial Failure* & `syncTaskLinks()`:** Penyimpanan berjalan sekuensial per item tanpa transaksi lintas-item. Item yang berhasil langsung tercatat sebagai tersimpan dan ditautkan ke `sourceDocId` melalui `syncTaskLinks()`, baik pada sukses penuh maupun *partial failure*. Jika `syncTaskLinks()` mengembalikan `false`, sistem menampilkan notifikasi galat eksplisit (tidak gagal diam-diam). Jika sebagian item gagal disimpan, `draftTasks` disempitkan hanya ke `failedItems` dengan `status: "draft"`.
4. **Kontrak *Cancellation* & `clearDrafts()`:** `cancelConfirming()` membatalkan `AbortController` sambil mempertahankan status `"confirming"` hingga operasi *in-flight* selesai agar tombol simpan tidak aktif prematur. Perulangan simpan memeriksa `controller.signal.aborted` sebelum dan sesudah setiap `await addTask(...)`, menghentikan iterasi berikutnya, menjaga item yang belum tersimpan di `draftTasks`, tidak memanggil navigasi, dan menahan eksekusi paralel dengan `activeConfirmRun`. `clearDrafts()` menaikkan penanda `runId` agar penyelesaian operasi lama tidak menghidupkan kembali draf yang sudah dibuang.
5. **Kontrak Idempotensi Terverifikasi & *Retry* Manual:** Setiap `DraftTaskItem` menggunakan `clientId` (UUID) sebagai `tugas_id` deterministik pada `addTask()`. Galat PostgreSQL `23505` (*unique violation*) **tidak** langsung dianggap sukses: `addTask()` memverifikasi baris melalui `SELECT` pada `public.tugas` dengan `.eq("tugas_id", taskId).eq("user_id", userId)` (RLS aktif) dan memastikan atribut inti (`judul`, `mendesak`, `penting`, `tenggat`, `matkulId`) cocok sebelum menyinkronkan `diperbaruiPada` dan mengembalikan `true`; bila tidak ditemukan atau tidak cocok, state di-*rollback* dan mengembalikan `false`. Tidak ada *auto-retry* latar belakang (sehingga *retry exhaustion* tidak berlaku); *retry* dilakukan secara manual oleh pengguna atas sisa `draftTasks`.

## Alternatif yang Dipertimbangkan
- **Opsi B** (mengimplementasikan `POST /tasks/confirm` baca-saja di FastAPI): **Ditolak** karena menambah *latency* dan titik gagal saat layanan AI tidak tersedia, menggandakan aturan validasi Zod di Python, serta tetap tidak menyelesaikan *partial failure*, *cancellation*, maupun idempotensi `INSERT` ke Supabase.
- **Memindahkan CRUD `INSERT tugas` ke FastAPI:** **Ditolak** karena melanggar batasan arsitektur inti `Next.js Frontend → Supabase`.

## Konsekuensi
- Menghilangkan lalu lintas HTTP `404` rutin pada alur konfirmasi draf tugas serta menyelaraskan kontrak API dengan implementasi aktual.
- Konfirmasi draf tetap bekerja penuh meski layanan FastAPI/LLM tidak tersedia (`BR-14`).
- Idempotensi berbasis `clientId` melindungi sesi aktif (*double-submit*, *cancel*, *partial retry*); kehilangan memori antarmuat ulang (*page reload*) dimitigasi oleh peringatan `beforeunload` di `TaskReviewCard`.
