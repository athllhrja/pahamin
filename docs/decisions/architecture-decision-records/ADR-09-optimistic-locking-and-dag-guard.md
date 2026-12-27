# ADR-09: *Optimistic Locking* (`diperbarui_pada`) & Anti-Siklus Prasyarat di PostgreSQL (`DD-09`)

- **ADR ID:** `ADR-09` (merujuk `DD-09`)
- **Status:** `Accepted` *(diimplementasikan di `matrix-store.ts` `v1.3.0` & `202612260003_p2_features.sql`)*
- **Date:** `2026-12-26`
- **Related Requirements:** `BR-08`, `BR-21`, `KD-17`, `FR-TASK-06,09,10,19`, `NFR-REL-07`
- **Related Design:** [database-design.md](../../design/database-design.md), [process-design.md](../../design/process-design.md)

## Context
Pengguna dapat membuka Matriks Tugas di lebih dari satu tab browser, serta menautkan satu prasyarat tunggal (`prasyarat_tugas_id`) pada rilis `P2`.

## Problem
Penulisan tanpa kendali konkurensi menyebabkan suntingan kedua menimpa suntingan pertama diam-diam (*lost update*), sedangkan validasi siklus dependensi di browser saja dapat ditembus melalui tab paralel atau API langsung.

## Decision
1. **Optimistic Locking (`BR-21`):** `setTaskStatus` dan `updateTaskDetails` (`web/lib/stores/matrix-store.ts`) menyertakan `.eq("diperbarui_pada", expectedUpdatedAt)`. Apabila 0 baris terupdate sementara record eksis di DB, store menolak perubahan, melakukan rollback, mengambil data server terbaru, dan memunculkan toast konflik.
2. **Anti-Siklus Berlapis (`BR-08`):** UI memeriksa siklus lokal (`wouldCreateDependencyCycle`), dan tabel `public.tugas` menegakkan constraint `tugas_tidak_siklus_diri` + trigger rekursif `BEFORE INSERT OR UPDATE` `cegah_siklus_tugas()` (`WITH RECURSIVE rantai` kedalaman `< 50`) serta policy `tugas_milik_pengguna()`.

## Alternatives Considered
- ***Last-write-wins* atau cek siklus hanya di browser:** Ditolak karena menyebabkan *lost update* dan potensi siklus DB.

## Consequences
- **Positif:** Menjamin konsistensi paralel untuk sunting/status tugas dan graf dependensi bebas siklus di DB.
- **Negatif / Celah Teridentifikasi:** Operasi `deleteTask()` di `matrix-store.ts` saat ini belum memakai guard `diperbarui_pada` (diusulkan pada `BR-25`), dan migrasi `P2` masih menunggu verifikasi DB live.
