# ADR-05: Pemrosesan PDF Asinkron dengan Polling Supabase dan Mode Sinkron Opsional (`DD-05`)

- **ID ADR:** `ADR-05` (merujuk `DD-05`)
- **Status:** `Accepted`
- **Tanggal:** `2026-10-07` *(diperluas *flag* `PROCESS_PDF_SYNC` pada `2026-12-25`)*
- **Kebutuhan Terkait:** `FR-DOC-06`, `FR-DOC-07`, `NFR-PERF-04`, `NFR-REL-02`
- **Perancangan Terkait:** [process-design.md](../../design/process-design.md), [deployment-design.md](../../design/deployment-design.md)

## Konteks
Ekstraksi PyMuPDF, pemecahan teks (*chunking*), dan vektor semantik (*embedding*) PDF hingga `20` halaman dapat berlangsung hingga puluhan detik (`≤ 120s` pada perangkat lokal). Platform *serverless* (seperti Vercel Python) dapat menghentikan tugas latar belakang begitu respons HTTP selesai.

## Masalah
Menahan permintaan HTTP awal terlalu lama memicu *timeout* gerbang HTTP, namun *worker* latar belakang murni tidak menyelesaikan tugas di lingkungan *serverless*.

## Keputusan
1. Pada mode bawaan pemrosesan asinkron (*asynchronous processing*, `PROCESS_PDF_SYNC=false`, Profil Lokal dan Container/Render), `POST /documents/process` memvalidasi berkas terlebih dahulu lalu mengembalikan **`202 Accepted` (`status: "processing"`)** dan mengeksekusi *embedding* via FastAPI `BackgroundTasks` yang dibatasi `asyncio.Semaphore(1)`.
2. *Frontend* tidak memerlukan *endpoint* *polling* API khusus, melainkan melakukan pengecekan berkala (*polling*) `dokumen.status_proses` langsung ke Supabase tiap `2 detik` (maks `60` kali).
3. Variabel `PROCESS_PDF_SYNC=true` disediakan khusus untuk penerapan sistem (*deployment*) *serverless* agar *embedding* diselesaikan sebelum respons HTTP ditutup.

## Alternatif yang Dipertimbangkan
- **Menambah *message broker* Redis/Celery:** Ditolak sebagai *over-engineering* terhadap batasan proyek dan ruang lingkup *hosting* hemat biaya (`Out of Scope`).

## Konsekuensi
- **Positif:** Nol biaya infrastruktur *broker* tambahan dan kompatibel baik dengan server persisten maupun fungsi *serverless*.
- **Negatif:** Di penerapan *serverless* murni (`PROCESS_PDF_SYNC=true`), PDF besar tetap tunduk pada batas durasi eksekusi fungsi platform dan gerbang (`65s`).
