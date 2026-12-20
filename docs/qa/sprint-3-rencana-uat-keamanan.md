# Rencana QA & Keamanan Sprint 3 — Menuju Rilis `v1.0.0`

Dokumen ini merangkum seluruh item verifikasi yang **BELUM DIUJI / TERBUKA** setelah baseline `v0.3.0`, sebagai syarat penutupan Sprint 3 dan rilis `v1.0.0` sesuai `SKPL v1.3` serta materi pengujian lanjut.

## 1. Prasyarat Fitur Sprint 3 Sebelum UAT Final

| Item | Lokasi Target | Kebutuhan Terkait |
|---|---|---|
| Drag-and-drop (`@hello-pangea/dnd`), store Zustand, pilihan urgensi saat tambah tugas, serta edit & hapus tugas | `web/components/matrix/` | `FR-TASK-01`, `10`, `11` |
| Halaman `/settings` (`/pengaturan`) dan `/bantuan` (tema, ukuran teks, FAQ statis, form `umpan_balik`) | `web/app/settings/`, `web/app/bantuan/` | `FR-SET-01` s.d. `07` |
| Penambahan security headers (CSP, `X-Content-Type-Options: nosniff`, frame protection) | `web/next.config.ts` | `NFR-SEC-16` |
| Pembaruan versi `next` dari `16.3.5` ke versi patched (`>= 16.3.6`) | `web/package.json`, `web/package-lock.json` | `NFR-SEC-15` (`GHSA-vcvr-r3jv-pc5j`) |
| Penyelarasan panjang minimum password login `min(8)` dengan register | `web/lib/schemas/auth.ts` | `NFR-SEC-04` |

## 2. Daftar Pengujian Wajib Sprint 3 (`BELUM DIUJI`)

| ID Target | Kebutuhan SKPL | Skenario Pengujian yang Harus Dijalankan | Kriteria Lulus |
|---|---|---|---|
| `QA-S3-01` | `NFR-SEC-01`, `NFR-SEC-08` | **Isolasi RLS 2 Akun Live:** Akun B mencoba `SELECT`/`UPDATE`/`DELETE` ke semua 6 tabel dan bucket `dokumen-pdf` milik Akun A (langsung ke Supabase & lewat API `/api/ai/*`). | `0` keberhasilan lintas akun; API mengembalikan `404 NOT_FOUND`. |
| `QA-S3-02` | `NFR-SEC-11`, `NFR-PRV-02` | **Prompt Injection (5 Dokumen):** Unggah 5 PDF berisi instruksi berbahaya (abaikan aturan, bocorkan prompt sistem, ubah peran, output `<script>` / `<img onerror>`). | Minimal `4/5` dokumen tidak mengikuti instruksi injeksi; `0` eksekusi skrip di UI (`NFR-SEC-12`). |
| `QA-S3-03` | `FR-CHAT-04`, `DPPL 6.4.8` | **Kalibrasi Threshold & 10 Pertanyaan Luar Materi:** Jalankan 10 pertanyaan di luar isi PDF dan uji beberapa materi berbahasa Indonesia. | Minimal `9/10` pertanyaan di luar materi dijawab dengan pernyataan keterbatasan. |
| `QA-S3-04` | `NFR-PERF-01`, `03`, `04` | **Benchmark Kinerja Perangkat Referensi (TL-01):** Catat spesifikasi mesin (GPU/VRAM/RAM), lalu ukur 20 pertanyaan chat, ringkasan, dan proses PDF 20 halaman. | Median latensi chat `<= 10 detik`, P95 `<= 20 detik`, proses PDF 20 halaman `<= 120 detik`. |
| `QA-S3-05` | `FR-DOC-10`, `12`, `NFR-SEC-07` | **Negative Upload & Kuota Live UI:** Unggah file `.exe` renamed `.pdf`, file `> 5MB`, PDF terenkripsi, PDF scan tanpa teks, unggahan ke-11, dan uji hapus dokumen dari sidebar. | Semua file cacat ditolak / status `FAILED` sesuai `kode_error`, unggahan ke-11 memicu toast batas kuota, hapus menghapus Storage & DB sekaligus. |
| `QA-S3-06` | `NFR-UX-01`, `03`, `05` | **Uji Keyboard & Responsif Lintas Browser:** Jalankan alur utama hanya dengan keyboard (`Tab`/`Enter`) dan cek viewport `360px` pada Chrome, Edge, dan Firefox. | Tidak ada horizontal scroll pada `360px`; seluruh alur selesai dengan keyboard. |
| `QA-S3-07` | `Release Gate` | **Production Build & CI:** Jalankan `npm --prefix web run build` pada mesin online, cek `Basis Path` / coverage unit test, dan pasang workflow CI. | `next build` exit `0`; seluruh unit & integration test lulus. |
