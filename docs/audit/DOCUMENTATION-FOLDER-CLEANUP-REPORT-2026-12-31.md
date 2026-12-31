# Laporan Cleanup Folder Dokumentasi PahaMIn — 2026-12-31

## 1. Executive Summary

Indeks utama `docs/README.md` dibuat untuk menunjuk dokumen canonical yang telah dikenal dalam inventaris saat ini. Cleanup struktural fisik belum dilakukan karena sejumlah folder historis dan aset memiliki referensi masuk aktif, termasuk dari dokumen yang telah berubah lokal sebelum cleanup. Tidak ada dokumen, aset, hasil uji, atau status audit yang dihapus, dipindahkan, atau diedit oleh tahap ini. Setelah keputusan pemilik pada 2026-12-31, lokasi folder yang dipertahankan telah ditetapkan. Hasil cleanup dokumentasi pada cakupan yang disepakati: **PASS**.

## 2. Struktur sebelum dan sesudah

Struktur sebelum dan sesudah tetap sama kecuali penambahan `docs/README.md` dan laporan ini. Folder yang ada: `arsip/`, `audit/`, `decisions/`, `design/`, `design-reference/`, `diagrams/`, `governance/`, `panduan/`, `perancangan/`, `prompts/`, `qa/`, `requirements/`, `spesifikasi/`, `testing/`, dan `user-manual/`.

Struktur sesudah tetap menggunakan lokasi yang ada. Keputusan pemilik menetapkan `design-reference/`, `diagrams/`, `qa/`, `arsip/`, `spesifikasi/`, dan `perancangan/` tetap pada lokasi sekarang; tidak ada migrasi folder.

## 3. Berkas yang dipindahkan

Tidak ada.

## 4. Berkas yang diarsipkan

Tidak ada. Materi yang sudah berada di `docs/arsip/` tetap di lokasi semula.

## 5. Dokumen redundan

- `docs/user-manual/MANUAL-PENGGUNA.md` menyatakan dirinya sebagai pointer superseded ke `docs/panduan/USER_MANUAL.md`; dipertahankan untuk kompatibilitas tautan.
- Inventaris sebelumnya mengidentifikasi beberapa sumber requirement, desain, dan QA lama yang berhubungan dengan dokumen canonical. Tidak ada yang dihapus atau digabungkan karena sumber tersebut membawa bukti historis dan sebagian masih dirujuk.
- Salinan aset screenshot dengan sufiks `-aman` dan tanpa sufiks dipertahankan. Tidak ada penghapusan berdasarkan kemiripan nama.

## 6. Berkas yang dihapus

Tidak ada.

## 7. Berkas yang dipertahankan

Semua berkas dokumentasi dan aset yang ada sebelum tahap ini dipertahankan. Ini mencakup SKPL, DPPL, requirements, ADR, DUPL Markdown, DOCX DUPL, F01 packs, traceability matrix, manual pengguna, business rules, laporan audit, aset aman, dan bukti QA historis. Status yang diminta tetap dicatat: AUD-01/02/03 OPEN/HIGH; AUD-03 DEFERRED TO NEXT DEVELOPMENT PHASE; AUD-04 hanya selesai pada cakupan terverifikasi; F01 OPEN/NOT RUN; F05 224/224 PASS sebagai hasil unit/mock historis; ADR-14/15 Proposed; DOC-R05 RESOLVED — DOCUMENTATION SCOPE ONLY. Tahap ini tidak mengubah status tersebut.

## 8. Perubahan referensi Markdown dan aset

Tidak ada path tautan atau aset yang diubah. README baru menggunakan tautan relatif ke dokumen canonical yang sudah ada. Aset tidak dipindahkan atau diedit.

## 9. Hasil validasi tautan

Semua tautan lokal pada `docs/README.md` diperiksa dan targetnya ada. Validasi ini memeriksa path target, bukan setiap anchor heading di seluruh dokumentasi. Tautan historis tidak diubah.

## 10. Git integrity

Baseline sebelum cleanup: branch `main`, HEAD `6699c04de942fadf8a75d17b2964f71eac03c0ed`. Working tree sudah berisi perubahan lokal pada `README.md`, inventaris, banyak dokumen requirement/desain/testing/audit, dan aset; semua dianggap perubahan pra-eksisting dan tidak ditimpa. Sebelum resolusi keputusan pemilik, working tree sudah memuat banyak perubahan lokal yang tercantum dalam baseline Git turn sebelumnya; semuanya dipertahankan. Untuk tahap resolusi ini, `docs/README.md` dan laporan sudah ada sebagai berkas untracked dari tahap sebelumnya, sedangkan `docs/INVENTARIS-DOKUMENTASI.md` sudah modified. Sesudah tahap ini, hanya isi ketiga dokumen tersebut yang diperbarui; status perubahan pra-eksisting lain tetap dipertahankan. DOCX `docs/testing/DUPL_PahaMIn_v2.0.0.docx` tetap di lokasi asal dan tidak dibuka atau diedit. SHA-256 teramati: `a62c3e2833164a1b0705e9d7507c00b1d57e58798f3930b960097572f3e04cc4`. Tidak ada commit atau push.

## 11. Keputusan pemilik — RESOLVED

Seluruh temuan lokasi dan canonical pada bagian ini diselesaikan oleh keputusan pemilik proyek tanggal 2026-12-31:

1. **RESOLVED:** `docs/design-reference/` dan `docs/diagrams/` tetap di lokasi sekarang; tidak dimigrasikan ke `docs/design/`.
2. **RESOLVED:** `docs/qa/` tetap menjadi lokasi dokumentasi QA historis; tidak dipindahkan ke `docs/archive/qa/`.
3. **RESOLVED:** `docs/spesifikasi/`, `docs/perancangan/`, dan `docs/arsip/` tetap di lokasi sekarang. Indeks menandai bahan lama sebagai historis bila relevan; seluruh folder tidak dipindahkan.
4. **RESOLVED:** `docs/panduan/.cursorrules` tetap di lokasi sekarang karena dirujuk oleh `AGENTS.md`; referensi tersebut tidak diubah.
5. **RESOLVED:** `docs/panduan/USER_MANUAL.md` adalah satu-satunya User Manual canonical. `docs/user-manual/MANUAL-PENGGUNA.md` tetap sebagai pointer superseded untuk kompatibilitas tautan.
6. **RESOLVED (Owner-Approved Asset Cleanup, 2026-12-31):** `8` berkas PNG duplikat di `docs/user-manual/assets/` disetujui untuk dihapus (tanpa menghapus folder `docs/user-manual/` maupun `MANUAL-PENGGUNA.md`). Aset non-`-aman` di `docs/panduan/assets/`, aset non-`-aman` di `docs/qa/assets/` dan `docs/qa/assets/oo-metric/`, serta `docs/design-reference/figma-exports/Group 23.png` sengaja dipertahankan atas keputusan eksplisit pemilik.

Tidak ada keputusan pemilik yang masih terbuka dalam cakupan bagian 11.

---

## 12. Pembaruan Fase 2 — Audit Isi, Klasifikasi, dan Sinkronisasi Referensi (2026-12-31)

### 12.1 Inventarisasi Aktual `docs/`
Total berkas di bawah `docs/` adalah **`239` berkas** pada `15` subfolder plus `2` berkas root (`docs/README.md` dan `docs/INVENTARIS-DOKUMENTASI.md`):
- **CANONICAL:** `docs/README.md`, `docs/INVENTARIS-DOKUMENTASI.md`, `docs/requirements/SKPL.md`, `docs/design/DPPL.md`, `docs/testing/DUPL.md`, `docs/testing/traceability-matrix.md`, `docs/testing/F01-LIVE-TEST-PACK.md` (`+ F01-PACK-A..E`), `docs/panduan/USER_MANUAL.md`, `docs/panduan/.cursorrules`, `docs/decisions/architecture-decision-records/*`, `docs/governance/*`, `docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`, `docs/audit/OWNER-DECISIONS-2026-12-31.md`, `docs/design-reference/*` *(acuan desain aktif)*, `docs/diagrams/*` *(diagram aktif)*.
- **SUPPORTING:** `6` berkas modular `docs/requirements/`, `9` berkas modular `docs/design/`, `docs/testing/test-plan.md`, `docs/testing/test-case.md`, `docs/panduan/` (`README.md`, `RUNBOOK_LOKAL.md`, `UI_DESIGN_REFERENCE.md`, `KONSTRUKSI_SCM_DAN_CODE_STANDARD.md`, `Panduan_Persiapan_Tim_Proyek_PahaMIn.md`, `Panduan_Prompt_AI.md`, dan aset aktif yang dirujuk `USER_MANUAL.md`), `docs/prompts/*` (`8` berkas).
- **HISTORICAL / AUDIT EVIDENCE:** `docs/qa/` *(kecuali `2` pointer superseded)*, `docs/spesifikasi/` (`SKPL v1.4`, `project-requirements.md`), `docs/perancangan/` (`DPPL v1.4`, `Class_Diagram_PahaMIn.md`, `Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`), `docs/arsip/*` (`3` berkas), dan `32` laporan audit historis di `docs/audit/`.
- **SUPERSEDED / REDIRECT:** `docs/user-manual/MANUAL-PENGGUNA.md`, `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md`, `docs/perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md`, `docs/qa/DUPL_PahaMIn_INTERCORP.md`, `docs/qa/RTM_PahaMIn.md`.
- **PROTECTED:** `docs/testing/DUPL_PahaMIn_v2.0.0.docx` (SHA-256 terverifikasi tetap `A62C3E2833164A1B0705D9E7507C00B1D57E58798F3930B960097572F3E04CC4`).

### 12.2 Temuan Duplikasi Berbasis Isi (SHA-256 dan Referensi Silang)
1. **`docs/user-manual/assets/` (`8` PNG) — `DUPLICATE` (DIHAPUS ATAS PERSETUJUAN EKSPLISIT PEMILIK, 2026-12-31):**
   - `6` berkas (`landing-page.png`, `login-page.png`, `matrix-eisenhower.png`, `matrix-kalender-tenggat.png`, `ruang-paham-ringkasan.png`, `settings-tema.png`) identik byte-per-byte (SHA-256 sama) dengan `docs/panduan/assets/*`.
   - `2` berkas (`bantuan-faq.png`, `pengaturan-chat.png`) identik byte-per-byte dengan `HEAD:docs/panduan/assets/{bantuan-faq,pengaturan-chat}.png` sebelum modifikasi lokal.
   - Memiliki **`0` referensi aktif** (`MANUAL-PENGGUNA.md` hanya pointer `20` baris tanpa gambar; hanya disebut sebagai catatan audit historis pada `DOC-R11-CONTROLLED-CORRECTION-001.md:50`).
   - Ke-`8` berkas PNG telah dihapus berdasarkan persetujuan eksplisit pemilik (`2026-12-31`); folder `docs/user-manual/` dan pointer `docs/user-manual/MANUAL-PENGGUNA.md` tetap dipertahankan.
2. **Pasangan aset non-`-aman` vs `-aman` di `docs/panduan/assets/` (`18` berkas tidak dirujuk `USER_MANUAL.md`) dan `docs/qa/assets/` (`9` berkas terlacak tidak dirujuk dokumen QA aktif) — SENGAJA DIPERTAHANKAN (Keputusan Pemilik, 2026-12-31):**
   - Versi `-aman` digunakan pada referensi `USER_MANUAL.md`, `docs/qa/README.md`, `sprint-2`, `sprint-3`, dan `LAPORAN_OO_METRIC.md`. Salinan non-`-aman` sengaja dipertahankan tanpa dihapus atau diubah nama sesuai keputusan pemilik. Pembersihan aset ini tidak mengklaim seluruh persoalan privasi telah selesai.
3. **Ekspor Figma di `docs/design-reference/figma-exports/` — SENGAJA DIPERTAHANKAN (Keputusan Pemilik, 2026-12-31):**
   - `FULL Landing Page.png` == `Group 23.png` (`Group 23.png` tidak dirujuk), `Group 21.png` == `LOGIN.png` (keduanya dirujuk `design-brief.md`), `Group 22.png` == `SIGN IN.png` (keduanya dirujuk `design-brief.md`). `Group 23.png` dan seluruh paket ekspor Figma sengaja dipertahankan sesuai keputusan pemilik.

### 12.3 Perubahan Fisik dan Sinkronisasi Fase 2 & Owner-Approved Asset Cleanup
- **Berkas dipindahkan / diarsipkan:** **`0`**.
- **Berkas dihapus (persetujuan eksplisit pemilik, 2026-12-31):** tepat **`8`** berkas PNG duplikat di `docs/user-manual/assets/` (`bantuan-faq.png`, `landing-page.png`, `login-page.png`, `matrix-eisenhower.png`, `matrix-kalender-tenggat.png`, `pengaturan-chat.png`, `ruang-paham-ringkasan.png`, `settings-tema.png`). Tidak ada folder, pointer, aset panduan/QA, maupun ekspor Figma yang dihapus.
- **Sinkronisasi referensi yang dilakukan:**
  - `docs/README.md`: dilengkapi agar mencakup seluruh dokumen canonical, supporting, historis, dan `5` pointer superseded di bawah `docs/` (tidak merujuk `docs/user-manual/assets/`).
  - `docs/INVENTARIS-DOKUMENTASI.md`: menambahkan entri `docs/README.md`, `docs/prompts/*`, laporan cleanup, serta memperbarui status `docs/user-manual/assets/*` menjadi `DELETED — DISETUJUI PEMILIK (2026-12-31)` tanpa mengubah status audit (`DOC-R05`, `F01`, `F05`, `AUD-01..04`, `ADR-14/15`).
  - Laporan ini (`docs/audit/DOCUMENTATION-FOLDER-CLEANUP-REPORT-2026-12-31.md`): memperbarui Bagian `11` dan `12` untuk mencatat eksekusi penghapusan `8` PNG dan pemertahanan aset non-`-aman` serta `Group 23.png`.
