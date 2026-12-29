# Pedoman Pemeliharaan Keterlacakan (Sinkronisasi RTM dan DUPL)

**ID Dokumen:** `GOV-TRC-001`  
**Versi Dokumen:** `1.1.0`  
**Tanggal Ditetapkan:** `2026-12-27`  
**Status:** `Draft`  
**Kebijakan Terkait:** [EDITORIAL_AND_LANGUAGE_POLICY.md](EDITORIAL_AND_LANGUAGE_POLICY.md)

---

## 1. Tujuan

Sumber utama keterlacakan aktif adalah [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) (RTM). Matriks yang disematkan di `DUPL.md` adalah snapshot untuk keterbacaan dokumen pengujian, bukan sumber status independen; tanggal dan versi snapshot harus merujuk RTM aktif.

Memastikan setiap Kebutuhan Fungsional (`FR-*`) dan Kebutuhan Nonfungsional (`NFR-*`) pada `SKPL.md` selalu tertaut dua arah ke:
- Aturan Bisnis (`BR-*`) dan Kasus Penggunaan (`UC-*`);
- Rancangan Teknis (`DPPL.md`, komponen, tabel atau RPC, serta *endpoint* API);
- Berkas Implementasi Nyata di `web/`, `api/`, dan `backend/`; serta
- Kasus Uji (`TC-*`) dan Bukti Hasil Uji (`DUPL.md`) yang terverifikasi.

---

## 2. Definisi Status Verifikasi yang Tidak Ambigu

Dilarang menggunakan satu label seragam `PASS` untuk menutupi ketidaksamaan antara pengujian unit lokal dan verifikasi lingkungan *live*. Gunakan status enum resmi berikut secara disiplin (padanan naratif mengacu pada [Kebijakan Bahasa dan Standar Editorial](EDITORIAL_AND_LANGUAGE_POLICY.md)):

| Status Keterlacakan (Enum) | Padanan Naratif | Arti Operasional | Bukti Minimal yang Diperlukan |
|---|---|---|---|
| `Not Implemented` | Belum Diimplementasikan | Spesifikasi ada di SKPL/Usulan, implementasi belum dibangun | Dokumen SKPL / Proposal P4 tanpa kode produksi. |
| `Implemented (Unverified)` | Diimplementasikan (Belum Diverifikasi) | Kode atau skema ada di repositori, belum ada pengujian otomatis maupun *live* | *Commit* atau path kode serta inspeksi statis. |
| `Unit Tested` | Teruji Unit | Lulus uji logika atau skema/store dengan dependensi termock atau terisolasi | Output eksekusi `unittest` / `vitest` / `node --test` terbaru. |
| `Integration Tested` | Teruji Integrasi | Komponen atau rute API diuji berinteraksi bersama (lokal / *mock* upstream) | Pengujian integrasi rute/pipeline, `next build`, dan `tsc`. |
| `Live Verified` | Terverifikasi Live | Diverifikasi langsung *end-to-end* terhadap Supabase, Edge Function, dan penyedia AI aktif | Log SQL/UAT atau tangkapan hasil rilis live pada `DUPL.md`. |
| `Pending Live Verification` | Menunggu Verifikasi Live | Kode dan pengujian unit sudah ada, tetapi pembuktian runtime *live*/performa/WCAG belum dieksekusi | Catatan gap spesifik di `DUPL.md` (mis. migrasi `P2` di Supabase cloud). |
| `Partial / Needs Alignment` | Sebagian / Perlu Penyelarasan | Implementasi ada sebagian atau terdapat perbedaan antara dokumen, kode, dan kontrak | Rujukan temuan audit spesifik. |
| `Blocked` | Terhambat | Eksekusi verifikasi terhambat prasyarat eksternal (misal sandbox luring untuk `pip-audit`) | Penjelasan kendala faktual. |

---

## 3. Larangan Mutlak dalam Pemeliharaan RTM dan DUPL

1. **Dilarang Menulis Path Fiktif:** Setiap path kode atau berkas uji pada RTM wajib terverifikasi eksistensinya di repositori sebelum di-*merge*.
2. **Dilarang Mengarang Nomor Kasus Uji atau Angka Uji:** Hanya cantumkan jumlah kasus uji yang benar-benar terlihat dari eksekusi suite terbaru.
3. **Pengujian Unit Bukan Bukti Penerapan Live:** Lulusnya pengujian Vitest atau Unittest dengan *mock* Supabase/AI tidak boleh dicatat sebagai bukti bahwa migrasi SQL atau Edge Function sudah berjalan di produksi.
4. **Sinkronisasi Dua Arah:** Setiap perubahan jumlah pengujian di `api/tests/` atau `web/` wajib memperbarui angka pada [DUPL.md](../testing/DUPL.md), [traceability-matrix.md](../testing/traceability-matrix.md), dan `README.md` dalam periode revisi yang sama.
5. **RTM sebagai SSOT:** Perubahan hubungan requirement–desain–test dan status traceability dicatat dahulu pada `docs/testing/traceability-matrix.md`. Salinan matriks DUPL harus disalin dari RTM tersebut pada revisi yang sama dan diberi versi/tanggal snapshot; RTM lama yang berstatus `Superseded` tetap dipertahankan sebagai arsip.

## 4. Riwayat Revisi

| Versi | Tanggal | Ringkasan Perubahan | Dasar |
|---|---|---|---|
| `1.1.0` | `2026-12-28` | Menetapkan RTM aktif sebagai sumber utama keterlacakan dan matriks pada DUPL sebagai snapshot bertanggal/berversi. | DOC-CONSISTENCY-AUDIT-001; HEAD `f1641865fc9946b404d636727b74964e85f21675`. |
