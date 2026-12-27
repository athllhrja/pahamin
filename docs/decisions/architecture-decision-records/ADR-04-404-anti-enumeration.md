# ADR-04: Penyamaran `404 NOT_FOUND` untuk Perlindungan Anti-Enumerasi (`DD-04`)

- **ID ADR:** `ADR-04` (merujuk `DD-04`)
- **Status:** `Accepted`
- **Tanggal:** `2026-10-07`
- **Kebutuhan Terkait:** `BR-02`, `NFR-SEC-03`
- **Perancangan Terkait:** [api-contract.md](../../design/api-contract.md), [error-handling.md](../../design/error-handling.md)

## Konteks
*Endpoint* *backend* (`/documents/process`, `/summary`, `/extract-tasks`, `/chat`) menerima UUID `document_id`.

## Masalah
Mengembalikan `403 Forbidden` ketika `document_id` ada di tabel milik pengguna lain sementara mengembalikan `404` bila ID tidak eksis akan memungkinkan pihak beritikad buruk melakukan enumerasi keberadaan dokumen akun lain.

## Keputusan
`SupabaseClient.get_owned_document()` melakukan filter dengan JWT pengguna (`RLS`) dan memverifikasi kecocokan `user_id`; baik kondisi baris kosong maupun `row["user_id"] != user_id` mengembalikan **HTTP `404 NOT_FOUND` dengan pesan seragam `"Dokumen tidak ditemukan."`**.

## Alternatif yang Dipertimbangkan
- **Mengembalikan `403 Forbidden`:** Ditolak karena membocorkan metadata eksistensi UUID milik akun lain (`NFR-SEC-03`).

## Konsekuensi
- **Positif:** Mencegah *oracle* enumerasi ID lintas pengguna tanpa mengubah pengalaman pengguna sah.
- **Negatif:** Log audit internal perlu memakai `request_id` alih-alih kode HTTP untuk membedakan ketiadaan sumber daya vs pelanggaran kepemilikan bila diinvestigasi operator.
