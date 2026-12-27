# ADR-03: Metadata-First Upload & Validasi Biner PDF di Server (`DD-03`)

- **ADR ID:** `ADR-03` (merujuk `DD-03`)
- **Status:** `Accepted`
- **Date:** `2026-10-07`
- **Related Requirements:** `BAT-01`, `BAT-02`, `FR-DOC-01..05`, `FR-DOC-12`, `NFR-SEC-07`, `NFR-PRV-04`
- **Related Design:** [process-design.md](../../design/process-design.md), [database-design.md](../../design/database-design.md)

## Context
Pengguna mengunggah berkas PDF hingga `5 MB` ke ruang belajar pribadi yang dibatasi kuota `10` dokumen aktif (`30` total arsip).

## Problem
Jika file dikirim langsung via multipart ke FastAPI atau diunggah ke Storage sebelum kuota diperiksa, serangan file palsu atau keterbatasan kapasitas bisa meninggalkan berkas yatim di Storage atau membebani gateway Next.js.

## Decision
1. Klien membuat baris `public.dokumen` terlebih dahulu agar trigger DB `periksa_kuota_dokumen()` dan `periksa_bukti_unggah()` memeriksa kuota & kepemilikan sebelum/saat konsumsi Storage.
2. Klien mengunggah biner langsung ke bucket privat `dokumen-pdf/{user_id}/{dokumen_id}.pdf` dengan RLS bucket, kemudian mengirim `document_id` ke `POST /api/ai/process`.
3. FastAPI mengunduh berkas lewat Storage API dan memvalidasi header `%PDF-`, pembukaan PyMuPDF, status enkripsi, jumlah halaman, serta batas minimal `100` karakter. Jika gagal validasi, FastAPI menghapus objek Storage lewat `delete_storage_file()` dan menandai dokumen `FAILED` permanen.

## Alternatives Considered
- **Multipart upload lewat Next.js Gateway -> FastAPI:** Ditolak karena membebani memori/payload route handler Next.js serverless dan melewati kebijakan Storage RLS langsung.

## Consequences
- **Positif:** Gateway Next.js tipis, MIME spoofing tertangkap `100%` di PyMuPDF server, dan file tak valid langsung dibersihkan dari Storage.
- **Negatif:** Membutuhkan alur pembersihan balik jika tahap kedua (upload Storage setelah insert metadata) gagal karena jaringan browser.
