# ADR-03: Unggah Metadata Terlebih Dahulu dan Validasi Biner PDF di Server (`DD-03`)

- **ID ADR:** `ADR-03` (merujuk `DD-03`)
- **Status:** `Accepted`
- **Tanggal:** `2026-10-07`
- **Kebutuhan Terkait:** `BAT-01`, `BAT-02`, `FR-DOC-01..05`, `FR-DOC-12`, `NFR-SEC-07`, `NFR-PRV-04`
- **Perancangan Terkait:** [process-design.md](../../design/process-design.md), [database-design.md](../../design/database-design.md)

## Konteks
Pengguna mengunggah berkas PDF hingga `5 MB` ke ruang belajar pribadi yang dibatasi kuota `10` dokumen aktif (`30` total arsip).

## Masalah
Jika berkas dikirim langsung via *multipart* ke FastAPI atau diunggah ke Storage sebelum kuota diperiksa, serangan berkas palsu atau keterbatasan kapasitas dapat meninggalkan berkas yatim di Storage atau membebani gerbang layanan (*gateway*) Next.js.

## Keputusan
1. Klien membuat baris `public.dokumen` terlebih dahulu agar *trigger* basis data `periksa_kuota_dokumen()` dan `periksa_bukti_unggah()` memeriksa kuota serta kepemilikan sebelum dan saat konsumsi Storage.
2. Klien mengunggah biner langsung ke *bucket* privat `dokumen-pdf/{user_id}/{dokumen_id}.pdf` dengan RLS *bucket*, kemudian mengirim `document_id` ke `POST /api/ai/process`.
3. FastAPI mengunduh berkas melalui Storage API dan memvalidasi *header* `%PDF-`, pembukaan PyMuPDF, status enkripsi, jumlah halaman, serta batas minimal `100` karakter. Jika gagal validasi, FastAPI menghapus objek Storage melalui `delete_storage_file()` dan menandai dokumen `FAILED` permanen.

## Alternatif yang Dipertimbangkan
- **Unggah *multipart* melalui Gerbang Next.js -> FastAPI:** Ditolak karena membebani memori/*payload* penangan rute *serverless* Next.js dan melewati kebijakan Storage RLS langsung.

## Konsekuensi
- **Positif:** Gerbang Next.js tipis, pemalsuan MIME (*MIME spoofing*) tertangkap `100%` di PyMuPDF server, dan berkas tak valid langsung dibersihkan dari Storage.
- **Negatif:** Membutuhkan alur pembersihan balik jika tahap kedua (unggah Storage setelah sisip metadata) gagal karena jaringan browser.
