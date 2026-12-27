# Pedoman Pemeliharaan Traceability (RTM & DUPL Synchronization)

**ID Dokumen:** GOV-TRC-001  
**Versi Dokumen:** 1.0.0  
**Tanggal Ditetapkan:** 2026-12-27  
**Status:** Draft

---

## 1. Tujuan

Memastikan setiap Kebutuhan Fungsional (`FR-*`) dan Kebutuhan Non-Fungsional (`NFR-*`) pada `SKPL.md` selalu tertaut dua arah ke:
- Aturan Bisnis (`BR-*`) & Use Case (`UC-*`),
- Rancangan Teknis (`DPPL.md`, komponen, tabel/RPC, atau endpoint API),
- Berkas Implementasi Nyata di `web/`, `api/`, dan `backend/`, serta
- Kasus Uji (`TC-*`) dan Bukti Hasil Uji (`DUPL.md`) yang terverifikasi.

---

## 2. Definisi Status Verifikasi yang Tidak Ambigu

Dilarang menggunakan satu label seragam `PASS` untuk menutupi ketidaksamaan antara uji unit lokal dan uji lingkungan produksi (*live*). Gunakan status berikut secara disiplin:

| Status Traceability | Arti Operasional | Bukti Minimal yang Diperlukan |
|---|---|---|
| `Not Implemented` | Spesifikasi ada di SKPL/Usulan, implementasi belum dibangun | Dokumen SKPL / Proposal P4 tanpa kode produksi. |
| `Implemented (Unverified)` | Kode/skema ada di repo, belum ada uji otomatis maupun live | Commit/path kode + inspeksi statis. |
| `Unit Tested` | Lolos uji logika/schema/store dengan dependency termock/terisolasi | Output eksekusi `unittest` / `vitest` / `node --test` terbaru. |
| `Integration Tested` | Komponen atau route API diuji berinteraksi bersama (lokal / mock upstream) | Test integrasi route/pipeline + `next build` + `tsc`. |
| `Live Verified` | Diverifikasi langsung end-to-end terhadap Supabase, Edge Function, & AI Provider hidup | Log SQL/UAT/tangkapan hasil rilis live pada `DUPL.md`. |
| `Pending Live Verification` | Kode & unit test sudah ada, tetapi pembuktian runtime live/performa/WCAG belum dieksekusi | Catatan gap spesifik di `DUPL.md` (mis. migrasi `P2` di Supabase cloud). |
| `Partial / Needs Alignment` | Implementasi ada sebagian atau terdapat perbedaan antara dokumen/kode/kontrak | Rujukan temuan audit spesifik. |
| `Blocked` | Eksekusi verifikasi terhambat prasyarat eksternal (misal sandbox offline untuk `pip-audit`) | Penjelasan kendala faktual. |

---

## 3. Larangan Mutlak dalam Pemeliharaan RTM & DUPL

1. **Dilarang Menulis Path Fiktif:** Setiap path kode atau berkas uji pada RTM wajib terverifikasi eksistensinya di repository sebelum di-merge.
2. **Dilarang Mengarang Nomor Test Case atau Angka Uji:** Hanya cantumkan jumlah test case yang benar-benar terlihat dari eksekusi suite terbaru.
3. **Unit Test Bukan Bukti Deployment Live:** Lulusnya test Vitest/Unittest dengan mock Supabase/AI tidak boleh dicatat sebagai bukti bahwa migrasi SQL atau Edge Function sudah live di produksi.
4. **Sinkronisasi Dua Arah:** Setiap perubahan jumlah test di `api/tests/` atau `web/` wajib memperbarui angka pada [DUPL.md](../testing/DUPL.md), [traceability-matrix.md](../testing/traceability-matrix.md), dan `README.md` dalam periode revisi yang sama.
