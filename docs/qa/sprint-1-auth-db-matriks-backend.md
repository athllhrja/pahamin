# Laporan QA Sprint 1 — Autentikasi, Database, Matriks & Backend AI (`v0.2.0`)

**Periode / Commit Basis:** `83113b7`, `afdd8f9` (`Backend-AI-FastAPI`), `86e2d9d` & `3c2f10b` (`Frontend-Auth-Login`), serta 5 file migrasi di `backend/supabase/migrations/`.  
**Catatan Kesenjangan Saat Akhir Sprint 1:** Pada akhir Sprint 1, frontend dan backend masih terpisah di dua branch dan belum memiliki gateway `/api/ai/*` (hal tersebut diselesaikan dan diuji live di **Sprint 2 / `v0.3.0`**).

## 1. Hasil Pengujian per Modul (Sprint 1 + Verifikasi Lanjutan)

| ID Uji | Kebutuhan | Skenario & Tipe | Hasil yang Diharapkan | Hasil Aktual & Bukti | Status |
|---|---|---|---|---|---|
| `QA-S1-01` | `FR-AUTH-05` | 🔴 Buka `/ruang-paham` tanpa sesi | Redirect `307` ke `/login?next=%2Fruang-paham` | Terverifikasi live di browser test Sprint 2 (`Login \| PahaMIn`, URL `/login?next=%2Fruang-paham`) | **PASS** |
| `QA-S1-02` | `FR-AUTH-02`, `NFR-SEC-04` | 🔴 Submit form `/login` kosong / format salah | Error inline Zod per field | Terverifikasi saat live browser capture (`"Email wajib diisi."`, `"Kata sandi wajib diisi."`) | **PASS** |
| `QA-S1-03` | `FR-AUTH-03`, `NFR-SEC-05` | 🔴 Login dengan kredensial salah / belum terkonfirmasi | Pesan netral `"Email atau kata sandi salah."` | Terverifikasi live di `/login` | **PASS** |
| `QA-S1-04` | `FR-AUTH-01` | 🟢 Daftar akun baru di `/register` (`Andi Tester`) | Akun dibuat di `auth.users`, profil ter-provision, masuk `/ruang-paham` (`AT`) | Terverifikasi live di Sprint 2 setelah *Confirm email* dimatikan | **PASS** |
| `QA-S1-05` | `NFR-SEC-04` | ⚠️ Konsistensi panjang password minimal login vs register | Login & Register minimal 8 karakter | `registerSchema` mewajibkan `min(8)`, namun `loginSchema` masih `min(6)` | **CATATAN (Minor)** |
| `QA-S1-06` | `FR-TASK-01`, `05`, `06`, `09` | 🔴 Tambah tugas saat koneksi/env gagal (Optimistic Rollback) | State rollback ke jumlah awal + toast Sonner error | Terverifikasi di `/matrix` (rollback ke `0 Tasks` + toast `"Gagal menambahkan tugas."`). Cek `{ error }` diperbaiki di `v0.3.0` | **PASS (Sebagian)** |
| `QA-S1-07` | `FR-TASK-01`, `08`, `10`, `11` | 🟢 Drag-and-drop, edit, hapus tugas, & pilihan urgensi | DnD `@hello-pangea/dnd` + Zustand + CRUD penuh | Belum diimplementasikan di `matrix-view.tsx` (baru dropdown pindah kuadran + checkbox) | **BELUM DIUJI (Sprint 3)** |
| `QA-S1-08` | `NFR-SEC-01`, `NFR-REL-03`, `FR-DOC-12` | 🟢/⚠️ 5 SQL Migrations (`forms`, `upload_receipts`, `ruang_paham`, `profil_tugas_umpan_balik`, `timeout_dokumen`) | Tabel, RLS, HNSW index, `cari_potongan`, trigger kuota & streak, `pg_cron` aktif | 43 tes backend lokal dilaporkan lulus pada Laporan Responsi; ke-5 SQL diterapkan tanpa error pada proyek Supabase live di Sprint 2 | **PASS** |
| `QA-S1-09` | `NFR-NET-06`, `DD-01` | ⚠️ Penghapusan CORS wildcard di `api/main.py` | Browser tidak dapat memanggil FastAPI langsung lintas origin | Terverifikasi di `afdd8f9` (CORS middleware dihapus; akses hanya via Next.js server) | **PASS** |

## 2. Catatan Temuan yang Ditemukan & Ditangani di Sprint 2
1. **Column-level `INSERT` grant pada `public.dokumen`:** Saat diuji live terhadap migrasi `202612040001_ruang_paham.sql`, payload frontend yang menyertakan `status_proses: "PENDING"` ditolak dengan `42501` karena hak `INSERT` hanya diberikan pada `(dokumen_id, user_id, nama_file, lokasi_file, ukuran_file, diunggah_pada)`. Diperbaiki pada `v0.3.0` ([ruang-paham-actions.ts](../../web/lib/ai/ruang-paham-actions.ts)).
2. **Ketidakselarasan `STORAGE_BUCKET` & `INVALID_PDF` pada `Backend-AI-FastAPI`:** Diperbaiki pada `v0.3.0` di [config.py](../../api/core/config.py) (`"dokumen-pdf"`) dan [pdf_service.py](../../api/services/pdf_service.py) (`"INVALID_PDF"`).
