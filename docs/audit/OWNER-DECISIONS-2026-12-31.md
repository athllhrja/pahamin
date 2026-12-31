# Owner Decision Record — Documentation Audit Follow-Up (2026-12-31)

**ID Dokumen:** `AUD-ODR-2026-12-31`  
**Tanggal Penetapan:** `2026-12-31`  
**Dasar Rujukan:** [CROSS-DOCUMENT-CONSISTENCY-AUDIT-2026-12-31.md](CROSS-DOCUMENT-CONSISTENCY-AUDIT-2026-12-31.md)  
**Baseline Git:** Branch `main`, `HEAD` `6699c04de942fadf8a75d17b2964f71eac03c0ed`  
**Cakupan:** Disposisi sementara pemilik proyek atas temuan audit, sinkronisasi snapshot `DUPL.md` §5 terhadap SSOT `traceability-matrix.md v2.4.2`, dan perapihan dokumentasi yang dapat diselesaikan saat ini tanpa memperluas ruang lingkup implementasi.  
**Perlindungan DOCX:** `docs/testing/DUPL_PahaMIn_v2.0.0.docx` **TIDAK DISENTUH**.

---

## 1. Keputusan Sementara Pemilik Proyek

Pemilik proyek menetapkan keputusan sementara berikut tanpa menambah ruang lingkup implementasi kode, skema basis data, maupun konfigurasi pada tahap ini:

1. **Penundaan Implementasi Teknis `AUD-01`, `AUD-02`, dan `AUD-03`:** Seluruh remediasi teknis dan keputusan arsitektur/kebijakan mendalam untuk `AUD-01` sampai `AUD-03` ditunda ke fase pengembangan berikutnya. Tidak ada temuan yang dinyatakan selesai (*resolved*) maupun diterima risikonya secara formal tanpa bukti baru.
2. **Pemertahanan `ADR-14` dan `ADR-15` sebagai `Proposed`:** Kedua usulan ADR tidak dinaikkan ke `Accepted` dan akan dievaluasi kembali pada fase pengembangan berikutnya.
3. **Prioritas Sinkronisasi Dokumentasi Saat Ini:**
   - Menetapkan [traceability-matrix.md](../testing/traceability-matrix.md) (`v2.4.2`) sebagai *Single Source of Truth* (SSOT) keterlacakan dan menyinkronkan penuh snapshot `DUPL.md` §5 (`141/141` baris identik) tanpa mengubah ID, status kebutuhan, atau hasil pengujian.
   - Merapikan inkonsistensi rujukan faktual yang jelas pada dokumen modular aktif, paket uji `F01-PACK-A..E`, dan indeks QA (`docs/qa/README.md`) tanpa melakukan migrasi folder besar atau menghapus dokumen historis.
   - Mempertahankan `F01` sebagai `OPEN / NOT RUN` hingga tersedia bukti *live testing* aktual, serta menahan pekerjaan atas `docs/testing/DUPL_PahaMIn_v2.0.0.docx` hingga seluruh dokumentasi Markdown, *live testing*, final audit selesai, dan ada instruksi eksplisit dari pemilik proyek.

---

## 2. Status Setiap AUD

| ID Audit | Status Resmi | Disposisi Pemilik Proyek (`2026-12-31`) | Batasan Tegas |
|---|---|---|---|
| **`AUD-01`** | **`OPEN / HIGH — DEFERRED TO NEXT DEVELOPMENT PHASE`** | Implementasi migrasi sesi ke BFF/`HttpOnly` **belum disetujui**; penerimaan risiko formal **juga belum disetujui**; keputusan arsitektur (termasuk ADR pengganti `ADR-06`) **ditunda ke fase pengembangan berikutnya**. | Tidak boleh dinyatakan *resolved* hanya karena dokumentasi cookie telah dikoreksi. |
| **`AUD-02`** | **`OPEN / HIGH — DEFERRED TO NEXT DEVELOPMENT PHASE`** | Jadwal implementasi dan verifikasi teknis **ditunda** ke fase pengembangan berikutnya. | Tidak boleh dinyatakan *resolved* tanpa bukti implementasi dan pengujian. |
| **`AUD-03`** | **`OPEN / HIGH — DEFERRED TO NEXT DEVELOPMENT PHASE`** | Seluruh `12` butir tindak lanjut desain (**`DES-01` s.d. `DES-12`** pada [AUD-03-follow-up.md](AUD-03-follow-up.md)) **tetap dipertahankan**. Kebijakan retensi, pengelolaan versi kebijakan (*policy version*), dan keterkaitan penghapusan akun (*account deletion*) **belum disahkan**. | Tidak boleh dinyatakan *resolved*; tidak boleh ada klaim consent AI Cloud sudah ditegakkan backend. |
| **`AUD-04`** | **Selesai pada cakupan terverifikasi** | Dipertahankan sesuai cakupan remediasi yang telah diverifikasi sebelumnya; tidak diperluas di luar bukti yang ada. | Tidak mengklaim penutupan di luar cakupan yang sudah diverifikasi. |

---

## 3. Status `ADR-14` dan `ADR-15`

| ID ADR | Berkas | Status Resmi | Keputusan Pemilik Proyek |
|---|---|---|---|
| **`ADR-14`** | [ADR-14-proposed-security-gateway-and-rate-limit-hardening.md](../decisions/architecture-decision-records/ADR-14-proposed-security-gateway-and-rate-limit-hardening.md) | **`Proposed`** | Dipertahankan sebagai `Proposed` (jangan diubah ke `Accepted`); dievaluasi kembali pada fase pengembangan berikutnya. |
| **`ADR-15`** | [ADR-15-proposed-accountability-audit-trails.md](../decisions/architecture-decision-records/ADR-15-proposed-accountability-audit-trails.md) | **`Proposed`** | Dipertahankan sebagai `Proposed` (jangan diubah ke `Accepted`); dievaluasi kembali pada fase pengembangan berikutnya. |

---

## 4. Urutan Tindak Lanjut

1. **Tahap 1 — Selesai pada sesi ini (`2026-12-31`):**
   - Mencatat keputusan sementara pemilik proyek (`OWNER-DECISIONS-2026-12-31.md`).
   - Menyinkronkan penuh snapshot `DUPL.md` §5 terhadap SSOT `traceability-matrix.md v2.4.2` (`141/141` baris identik, `0` selisih).
   - Merapikan rujukan faktual yang jelas pada `functional-requirements.md` (`FR-TASK-13`), `acceptance-criteria.md` (`Gerbang B` `224/224`), `process-design.md` (`ADR-13` Opsi A), `deployment-design.md` (CI `Python 3.10`), `F01-PACK-A..E` (`DUPL v2.6.6`), dan `docs/qa/README.md` (`224/224` & `TC-LIVE-01..10`).
2. **Tahap 2 — Menunggu eksekusi lapangan (Live Testing `F01`):**
   - Menjalankan paket `F01-PACK-A` s.d. `F01-PACK-E` pada lingkungan staging nyata dan mengumpulkan bukti aktual bebas kredensial.
   - Merekonsiliasi hasil aktual `F01` ke `traceability-matrix.md` dan `DUPL.md`.
3. **Tahap 3 — Sinkronisasi lanjutan `DOC-R05` & Register Audit:**
   - Memutakhirkan berkas turunan yang masih tertinggal (`test-plan.md`, `test-case.md`, `DOCUMENTATION-AUDIT-REGISTER.md`, `INVENTARIS-DOKUMENTASI.md`, serta sisa metadata modular) setelah hasil `F01` tersedia.
4. **Tahap 4 — Fase Pengembangan Berikutnya (Keputusan & Implementasi Teknis):**
   - Menetapkan keputusan arsitektur/kebijakan serta implementasi untuk `AUD-01`, `AUD-02`, `AUD-03` (`DES-01..12`), `ADR-14`, dan `ADR-15`.
5. **Tahap 5 — Final Audit & Regenerasi DOCX (Hanya Atas Instruksi Eksplisit):**
   - Melaksanakan final audit pasca-`F01` dan pemutakhiran `docs/testing/DUPL_PahaMIn_v2.0.0.docx` hanya setelah seluruh Markdown serta *live testing* selesai dan pemilik proyek memberikan instruksi eksplisit.

---

## 5. Pekerjaan yang Ditunda

### 5.1 Teknis & Keputusan Arsitektur (Ditunda ke Fase Pengembangan Berikutnya)
- **`AUD-01`:** Analisis dan keputusan arsitektur migrasi sesi ke BFF/`HttpOnly` (atau penerimaan risiko formal) beserta ADR pengganti `ADR-06`.
- **`AUD-02`:** Implementasi dan verifikasi teknis remediasi `AUD-02`.
- **`AUD-03` (`DES-01` s.d. `DES-12`):** Implementasi penegakan consent AI Cloud di FastAPI, tabel/RPC consent khusus, penetapan kebijakan retensi & penghapusan akun (`DES-06`), dan pengelolaan versi kebijakan aktif (`DES-08`).
- **`ADR-14` & `ADR-15`:** Evaluasi ulang penguatan gateway/rate-limit/CVE CI dan tabel audit administratif (`audit_admin` / trigger `riwayat_aktivitas`).

### 5.2 Dokumen Turunan `DOC-R05`, Register Audit, dan DOCX (Belum Disinkronkan Penuh)

| Dokumen | Versi / Tanggal Saat Ini | Ketertinggalan & Dependensi | Status |
|---|---|---|---|
| `docs/testing/test-plan.md` | `2.1.0` (`2026-12-27`, `Approved` historis) | Masih merujuk `209/209` dan backlog `POST /tasks/confirm`; menunggu konsolidasi pasca-`F01` (`DOC-R05`). | Ditunda |
| `docs/testing/test-case.md` | `2.1.0` (`2026-12-27`, `Draft`) | Masih merujuk `209/209` dan pemetaan `TC-LIVE-01..09` lama; bergantung pada hasil `F01` (`DOC-R05`). | Ditunda |
| `docs/audit/DOCUMENTATION-AUDIT-REGISTER.md` | `1.3.7` (`2026-12-29`, `Draft`) | Masih pada baseline `HEAD 10e7d5d` (pra-`F05`, pra-`6699c04`, pra-`AUD-01`/`AUD-03`); perlu pemutakhiran register terpadu. | Ditunda |
| `docs/INVENTARIS-DOKUMENTASI.md` | `2026-12-29` | Masih mencatat `HEAD 10e7d5d` dan `212` definisi test statis; perlu pemutakhiran setelah siklus audit/F01 selesai. | Ditunda |
| Berkas modular `docs/requirements/*.md` (`6` berkas) & `docs/design/*.md` (`7` berkas) | Metadata `2.4.1` / `2.4.2` (`2026-12-29`), isi dasar `v2.1.0` | Rujukan faktual utama (`AUD-01`, `AUD-03`, `FR-TASK-13`, CI `3.10`, `224/224`) sudah dirapikan; sinkronisasi metadata/isi menyeluruh tetap di bawah `DOC-R05` dengan `SKPL.md v2.5.1` dan `DPPL.md v2.5.1` sebagai acuan otoritatif. | Ditunda sebagian (`DOC-R05`) |
| `docs/testing/DUPL_PahaMIn_v2.0.0.docx` | `2.4.0` *(terlindungi)* | Wajib tidak disentuh hingga seluruh Markdown, *live testing* `F01`, final audit selesai, dan ada instruksi eksplisit pemilik proyek (`DOC-R06`, `DOC-C05`). | Ditunda (Terlindungi) |

---

## 6. Pekerjaan yang Menunggu Bukti

- **`F01` (`OPEN / NOT RUN`):** Seluruh skenario *live testing* pada `F01-PACK-A` s.d. `F01-PACK-E` (`FR-TASK-13` persistensi *live* Supabase, `TC-LIVE-01..10`, dan tindak lanjut `F07`), termasuk verifikasi *header* `Set-Cookie` *runtime* hosting (`F01-SEC-02`) dan `GET /api/ai/limits` hosting.
- **Alat Terblokir (`BLOCKED`):** `npm audit` / `pip-audit` (`NFR-SEC-15`) dan `axe-core` (`NFR-UX-06`) menunggu prasyarat lingkungan/paket.
- **Bukti Eksternal (`UNVERIFIED` / `NOT VERIFIABLE`):** Klaim DOCX `214/214` (berkas `test_get_owned_document_paths.py` tidak ada di repositori) serta template GL03 / rubrik khusus dosen di luar repositori.

---

## 7. File yang Berubah

### 7.1 Berkas yang Diperbarui pada Tahap Ini (`11` Berkas)
1. `docs/testing/DUPL.md` — sinkronisasi penuh snapshot §5 terhadap SSOT `traceability-matrix.md v2.4.2` (`141/141` baris identik, `0` selisih), pembaruan catatan paritas §1.2, dan penyelarasan rujukan `v2.6.6` pada §6.1.
2. `docs/requirements/functional-requirements.md` — penyelarasan `FR-TASK-13` terhadap `ADR-13` (`Accepted`, Opsi A) dan `SKPL.md v2.5.1`.
3. `docs/requirements/acceptance-criteria.md` — penyelarasan `Gerbang B` ke baseline `F05` (`224/224 PASS`) sambil mempertahankan angka historis `209/209`.
4. `docs/design/process-design.md` — penyelarasan alur konfirmasi draf `FR-TASK-13` terhadap `ADR-13` (`Accepted`, Opsi A).
5. `docs/design/deployment-design.md` — koreksi versi Python CI `.github/workflows/ci.yml` (`3.12` → `3.10`, selaras `DPPL.md` §3.9.3).
6. `docs/testing/F01-PACK-A-TASK-RLS.md` — pembaruan rujukan header `DUPL.md v2.6.5` → `v2.6.6`.
7. `docs/testing/F01-PACK-B-RAG-DOCUMENT.md` — pembaruan rujukan header `DUPL.md v2.6.5` → `v2.6.6`.
8. `docs/testing/F01-PACK-C-PERFORMANCE-RELIABILITY.md` — pembaruan rujukan header `DUPL.md v2.6.5` → `v2.6.6`.
9. `docs/testing/F01-PACK-D-UX-ADMIN-OAUTH.md` — pembaruan rujukan header `DUPL.md v2.6.5` → `v2.6.6`.
10. `docs/testing/F01-PACK-E-SECURITY.md` — pembaruan rujukan header `DUPL.md v2.6.5` → `v2.6.6`.
11. `docs/qa/README.md` — penyelarasan ringkasan `DUPL.md` (`224/224` checkpoint `F05`, `TC-LIVE-01..10`) dan catatan `test-case.md` (`DOC-R05`) dengan tetap mempertahankan angka historis `209/209`.

### 7.2 Berkas Baru yang Dibuat (`1` Berkas)
1. `docs/audit/OWNER-DECISIONS-2026-12-31.md` — dokumen catatan keputusan sementara pemilik proyek ini.

*Catatan:* Tidak ada perubahan pada source code, SQL/migration, konfigurasi, basis data, gambar, dokumen historis, ataupun `docs/testing/DUPL_PahaMIn_v2.0.0.docx`.

---

## 8. Hasil Validasi Git

| Pemeriksaan | Baseline Sebelum Tahap Ini | Hasil Akhir Sesudah Tahap Ini |
|---|---|---|
| **Branch & `HEAD`** | `main` @ `6699c04de942fadf8a75d17b2964f71eac03c0ed` | `main` @ `6699c04de942fadf8a75d17b2964f71eac03c0ed` *(tanpa commit/push)* |
| **Tracked Modified** | `46` berkas *(termasuk perubahan pra-audit dan audit konsistensi sebelumnya)* | `48` berkas *(`+2` berkas baru termodifikasi: `F01-PACK-A-TASK-RLS.md` dan `F01-PACK-E-SECURITY.md`; `9` berkas lain yang diperbarui sudah termodifikasi sebelumnya)* |
| **Staged / Deleted** | `0` staged / `0` deleted | `0` staged / `0` deleted |
| **Untracked** | `34` berkas | `35` berkas *(`+1`: `docs/audit/OWNER-DECISIONS-2026-12-31.md`)* |
| **Paritas `traceability-matrix.md` vs `DUPL.md` §5** | `126` selisih baris | **`0` selisih baris (`141/141` identik 100%)** |
| **Perlindungan `DUPL_PahaMIn_v2.0.0.docx`** | Tidak tersentuh | **Tidak tersentuh (`False` pada `git status`)** |
| **`git diff --check`** | `exit code 0` | **`PASS` (`exit code 0`)** |
