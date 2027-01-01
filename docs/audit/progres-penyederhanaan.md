# Progres Penyederhanaan Dokumentasi PahaMIn

**Mulai:** `2027-01-01`  
**Commit dasar (*baseline*):** `9735299` (`docs(testing): record 2027-01-01 live test results and FR-ACAD evidence`)

---

## 1. Kondisi Awal (Baseline Sebelum Penyederhanaan)

| Dokumen | Versi & Status Awal | Kata | Baris | Heading (`H1–H3`) | Mermaid / Gambar | Tautan | ID Unik (`FR` / `NFR` / `UC` / `BR` / `TC`) |
|---|---|---:|---:|---:|---:|---:|---|
| `docs/requirements/SKPL.md` | `2.5.2` (`Draft`) | `21.430` | `833` | `50` | `1` / `0` | `43` | `87 FR`, `54 NFR`, `22 UC`*, `25 BR`*, `8 TC` |
| `docs/design/DPPL.md` | `2.5.2` (`Draft`) | `26.338` | `3.178` | `84` | `19` / `0` | `91` | `26 FR`, `11 NFR`, `23 UC`, `22 BR`, `0 TC` |
| `docs/testing/DUPL.md` | `2.6.8` (`Draft`) | `22.637` | `662` | `24` | `0` / `0` | `34` | `87 FR`, `54 NFR`, `22 UC`, `20 BR`, `38 TC` |
| `docs/panduan/USER_MANUAL.md` | `2.3.0` (`Draft`) | `4.647` | `398` | `37` | `0` / `23` | `14` | `0` |

*\*Catatan baseline ID `SKPL.md`: pemindaian regex awal sempat menghitung `23 UC` dan `26 BR` karena ikut menangkap potongan ID dokumen bagian (`REQ-UC-001` / `REQ-BR-001`) atau rentang. Jumlah ID kebutuhan sebenarnya adalah **`22 UC`** (`UC-01` s.d. `UC-22`) dan **`25 BR`** (`BR-01` s.d. `BR-25`).*

**Baseline Status Pengujian (`DUPL.md v2.6.8` & `traceability-matrix.md v2.4.3`):**
- **§2 Kasus Uji Otomatis:** `15` baris (`45` berkas / `224` test) `PASS` (`46` Python + `14` Node + `164` Vitest).
- **§3 Kasus Uji Sistem / Live (`TC-LIVE-01..10`):** `2` `PASS` (historis `v1.0.0`), `4` `PARTIAL`, `1` `UNVERIFIED`, `2` `NOT RUN`, `1` `BLOCKED`, `0` `FAIL`.
- **§4 Pekerjaan Terbuka (`14` butir):** `7` `NOT RUN`, `5` `PARTIAL`, `2` `BLOCKED`, `0` `UNVERIFIED`.
- **§5 Snapshot RTM (`141` requirement):**
  - `87 FR`: `48` Live Verified (`44` historis + `4` live `2027-01-01`), `32` Unit/Mock Tested, `6` Partial, `1` Implemented (`Configured`).
  - `54 NFR`: `11` Live Verified (historis), `22` Unit/Mock Tested, `6` Partial, `7` Implemented (`Inspected`), `6` Not Verified, `1` Blocked, `1` Not Implemented.

---

## 2. Daftar Tahap dan Status

| Tahap | Cakupan | Status | File Berubah |
|---|---|---|---|
| **Tahap 1** | Contoh gaya pada `SKPL.md` bagian Manajemen Tugas (`FR-TASK-01..20`) + `Lampiran A.2` | Selesai dan disetujui | `docs/requirements/SKPL.md`, `docs/audit/progres-penyederhanaan.md` |
| **Tahap 2** | Sisa `SKPL.md` (`v2.6.0`: Daftar Isi, penomoran bab `1.`–`10.`, seluruh `87 FR`, `Lampiran A.1`–`A.6`) | Selesai dan disetujui *(catatan: penyelarasan status uji *live* `2027-01-01` & commit terakhir dilakukan di Tahap 6)* | `docs/requirements/SKPL.md`, `docs/audit/progres-penyederhanaan.md` |
| **Tahap 3** | `DPPL.md` (`v2.6.0`: Daftar Isi, penomoran bab `1.`–`13.`, uraian terstruktur 7 modul utama + seluruh `19` diagram, skema `14` tabel, kontrak API, keamanan, galat, deployment utuh) | Menunggu persetujuan | `docs/design/DPPL.md`, `docs/audit/progres-penyederhanaan.md` |
| **Tahap 4** | `DUPL.md` | Belum dimulai | — |
| **Tahap 5** | `USER_MANUAL.md` | Belum dimulai | — |
| **Tahap 6** | `README.md`, dokumen pendukung, dan pemeriksaan silang | Belum dimulai | — |

---

## 3. Standar Gaya yang Diusulkan (Tahap 1 Revisi — SKPL)

- **Tabel kebutuhan utama:** Dua kolom (`| ID | Perilaku Sistem |`), berisi `1–3` kalimat pendek formal (maksimal sekitar `20` kata per kalimat).
- **Subjek langsung:** Menggunakan `"Mahasiswa dapat..."` atau `"Sistem..."` secara langsung (selaras gaya ringkas dokumen FinTrack).
- **Pemisahan implementasi:** Istilah implementasi (*optimistic locking*, *rollback*, *Human-in-the-Loop*) serta nama fungsi, komponen UI, tabel/kolom SQL, migrasi, berkas uji, kriteria penerimaan terukur, status fase, dan relasi `BR`/`UC` dipindahkan ke **Lampiran A** di bagian akhir `SKPL.md` (tidak dihapus).
- **Keutuhan spesifikasi:** Seluruh perilaku sistem, batas nilai, validasi, dan rujukan aturan (`DT-01`, `BR-21`) dipertahankan utuh di tabel utama.

---

## 4. Status Akhir (`2027-01-01`)

| Tahap | Status | Keterangan |
|---|---|---|
| Tahap 1–3 | Selesai | `SKPL v2.6.0`, `DPPL v2.6.0` (Daftar Isi, bab berurutan, 7 modul terstruktur) |
| Tahap 4 | Selesai | `DUPL v2.7.0`: pembuka berurutan, tabel utama 5 kolom, Lampiran E (rincian + commit baseline), Lampiran F (evaluasi historis GL03 utuh + catatan konteks `30 Desember 2026`) |
| Tahap 5 | Selesai | `USER_MANUAL v2.4.0`; catatan W10 dipindah ke [USER-MANUAL-W10-AUDIT-NOTES.md](USER-MANUAL-W10-AUDIT-NOTES.md) |
| Tahap 6 | Selesai | `README`, `RTM v2.4.4`, dan 17 dokumen modular disamakan; status `Final Januari 2027` |

Catatan: DPPL kini memuat `FR-UI-01` dan `FR-UI-02` pada keterlacakan antarmuka (`§8.6`), sehingga hitungan ID `FR` unik pada dokumen itu naik dari `26` ke `28`; tidak ada ID baru di tingkat proyek (`87 FR`). Anchor daftar isi Manual bagian 4 memakai dua tanda hubung (aturan slug GitHub).
