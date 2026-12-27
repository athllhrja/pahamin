# ADR-09: Penguncian Optimistis (`diperbarui_pada`) dan Anti-Siklus Prasyarat di PostgreSQL (`DD-09`)

- **ID ADR:** `ADR-09` (merujuk `DD-09`)
- **Status:** `Accepted` *(diimplementasikan di `matrix-store.ts` `v1.3.0` dan `202612260003_p2_features.sql`)*
- **Tanggal:** `2026-12-26`
- **Kebutuhan Terkait:** `BR-08`, `BR-21`, `KD-17`, `FR-TASK-06,09,10,19`, `NFR-REL-07`
- **Perancangan Terkait:** [database-design.md](../../design/database-design.md), [process-design.md](../../design/process-design.md)

## Konteks
Pengguna dapat membuka Matriks Tugas di lebih dari satu tab browser, serta menautkan satu prasyarat tunggal (`prasyarat_tugas_id`) pada rilis `P2`.

## Masalah
Penulisan tanpa kendali konkurensi menyebabkan suntingan kedua menimpa suntingan pertama diam-diam (*lost update*), sedangkan validasi siklus dependensi di browser saja dapat ditembus melalui tab paralel atau API langsung.

## Keputusan
1. **Penguncian Optimistis (*Optimistic Locking*, `BR-21`):** `setTaskStatus` dan `updateTaskDetails` (`web/lib/stores/matrix-store.ts`) menyertakan `.eq("diperbarui_pada", expectedUpdatedAt)`. Apabila 0 baris terpembaruan sementara rekaman eksis di basis data, *store* menolak perubahan, melakukan *rollback*, mengambil data server terbaru, dan memunculkan *toast* konflik.
2. **Anti-Siklus Berlapis (`BR-08`):** Antarmuka pengguna memeriksa siklus lokal (`wouldCreateDependencyCycle`), dan tabel `public.tugas` menegakkan *constraint* `tugas_tidak_siklus_diri` serta *trigger* rekursif `BEFORE INSERT OR UPDATE` `cegah_siklus_tugas()` (`WITH RECURSIVE rantai` kedalaman `< 50`) dan *policy* `tugas_milik_pengguna()`.

## Alternatif yang Dipertimbangkan
- ***Last-write-wins* atau cek siklus hanya di browser:** Ditolak karena menyebabkan *lost update* dan potensi siklus di basis data.

## Konsekuensi
- **Positif:** Menjamin konsistensi paralel untuk sunting dan status tugas serta graf dependensi bebas siklus di basis data.
- **Negatif / Celah Teridentifikasi:** Operasi `deleteTask()` di `matrix-store.ts` saat ini belum memakai penjaga `diperbarui_pada` (diusulkan pada `BR-25`), dan migrasi `P2` masih menunggu verifikasi transaksi *live*.
