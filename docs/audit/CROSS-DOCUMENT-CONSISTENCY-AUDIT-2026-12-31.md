# Final Cross-Document Consistency Audit — PahaMIn

> **Tindak lanjut remediasi 2026-12-31**  
> Temuan dan rekomendasi di bawah merekam kondisi saat audit tersebut. Hasil koreksi terarah, batas bukti, dan keputusan yang masih diperlukan tercatat pada [DOC-R05-REMEDIATION](DOC-R05-REMEDIATION-2026-12-31.md). Status F01 dan keputusan keamanan tetap mengikuti [keputusan pemilik](OWNER-DECISIONS-2026-12-31.md).


**ID Dokumen:** `AUD-XDOC-2026-12-31`  
**Tanggal Audit:** `2026-12-31`  
**Peran:** Senior Software Documentation Auditor & Independent System Analyst  
**Baseline Git:** Branch `main`, `HEAD` `6699c04de942fadf8a75d17b2964f71eac03c0ed`  
**Status Audit:** `FINAL` *(Audit dokumentasi pasca-remediasi `AUD-01`, `AUD-03`, Language Audit `2026-12-31`, dan Targeted Language Review)*  
**Status Perlindungan DOCX:** `docs/testing/DUPL_PahaMIn_v2.0.0.docx` **TIDAK DISENTUH** *(tidak dibaca, disunting, dikonversi, dipindahkan, atau diganti)*

---

## 1. Executive Verdict

**Verdict: `PASS WITH FINDINGS`**

Dokumen induk aktif PahaMIn (`SKPL.md v2.5.1`, `DPPL.md v2.5.1`, `DUPL.md v2.6.6`, `traceability-matrix.md v2.4.2`, `USER_MANUAL.md v2.3.0`, `README.md`, `F01-LIVE-TEST-PACK.md`, `AUD-03-follow-up.md`, dan `ADR-01..15`) telah konsisten pada seluruh invariant utama: jumlah dan ID kebutuhan (`87 FR`, `54 NFR`, `22 UC`, `25 BR`), pemisahan jalur CRUD `Next.js ↔ Supabase` vs pemrosesan PDF/AI via `FastAPI → AiClient`, status `ADR-13` (`Accepted`, Opsi A) dengan baseline uji otomatis `F05` (`224/224 PASS` pada `45` berkas), status `F01` (`OPEN / NOT RUN`), serta status keamanan `AUD-01` (`OPEN / HIGH`), `AUD-02` (`OPEN / HIGH`), `AUD-03` (`OPEN / HIGH — DEFERRED TO NEXT DEVELOPMENT PHASE` dengan `DES-01..DES-12`), dan `AUD-04` (selesai hanya dalam cakupan remediasi yang telah diverifikasi). Pemeriksaan tautan relatif pada seluruh dokumen aktif menghasilkan **`0` tautan rusak**.

Meskipun demikian, audit ini menemukan sejumlah inkonsistensi dokumentasi lintas berkas yang perlu dicatat dan ditindaklanjuti:
- **9 koreksi dokumentasi kecil, jelas, dan terbukti** telah diterapkan pada audit awal (`DUPL.md`, `DPPL.md`, `architecture.md`, `process-design.md`, `ADR/README.md`, `USER_MANUAL.md`, `F01-LIVE-TEST-PACK.md`, `functional-requirements.md`, dan `non-functional-requirements.md`) tanpa mengubah versi dokumen, kode sumber, SQL, konfigurasi, hasil uji, maupun berkas DOCX.
- **Pembaruan pasca-tindak lanjut (`2026-12-31`, rujuk [OWNER-DECISIONS-2026-12-31.md](OWNER-DECISIONS-2026-12-31.md)):** Temuan **`XDOC-DOC-01`** (`HIGH`, ketertinggalan `126` baris snapshot RTM `DUPL.md` §5 terhadap SSOT `traceability-matrix.md v2.4.2`) kini berstatus **`FIXED`** (`141/141` baris identik, `0` selisih). Selain itu, perapihan rujukan faktual pada `functional-requirements.md`, `acceptance-criteria.md`, `process-design.md`, `deployment-design.md`, `F01-PACK-A..E`, dan `docs/qa/README.md` telah diselesaikan.
- **Ringkasan temuan terbuka saat ini (total `18` temuan: `5` `FIXED`, `13` terbuka/tercatat — Verdict tetap `PASS WITH FINDINGS`):**
  - **`HIGH` (`7` total — `2` `FIXED`, `5` terbuka):** `XDOC-TECH-01` (`AUD-01`), `XDOC-TECH-02` (`AUD-03`), `XDOC-EV-01` (`F01` `OPEN / NOT RUN`), `XDOC-DEC-01` (`AUD-01` ditunda), `XDOC-DEC-02` (`AUD-02`/`AUD-03` ditunda). *(Tutup: `XDOC-DOC-01`, `XDOC-DOC-03`.)*
  - **`MEDIUM` (`5` total — `2` `FIXED`, `3` terbuka):** `XDOC-DOC-06` (`DOC-R05` & register audit), `XDOC-EV-02` (model Vercel `USER-CONFIRMED` & *header* `Set-Cookie` *runtime* hosting), `XDOC-DEC-03` (`ADR-14`/`ADR-15` `Proposed`, `DOC-R05`, pengesahan `Draft`). *(Tutup: `XDOC-DOC-02`, `XDOC-DOC-04`.)*
  - **`LOW` (`6` total — `1` `FIXED`, `5` terbuka/historis):** `XDOC-DOC-07`, `XDOC-TECH-03`, `XDOC-EV-03`, `XDOC-HIST-01`, `XDOC-HIST-02`. *(Tutup: `XDOC-DOC-05`.)*

Audit ini **tidak** mengklaim seluruh proyek bebas inkonsistensi untuk dokumen di luar ruang lingkup dokumen aktif (arsip historis, prompt, atau berkas DOCX yang dilindungi).

---

## 2. Audit Scope

### 2.1 Klasifikasi Dokumen Aktif vs Non-Aktif

Audit memisahkan dokumen secara ketat agar arsip historis tidak dicampur dengan spesifikasi aktif:
- **Dokumen Aktif yang Diperiksa (`55` berkas Markdown):**
  - **Kebutuhan (`7`):** `docs/requirements/SKPL.md`, `system-scope.md`, `functional-requirements.md`, `non-functional-requirements.md`, `use-case-specification.md`, `business-rules.md`, `acceptance-criteria.md`.
  - **Desain (`10`):** `docs/design/DPPL.md`, `architecture.md`, `component-design.md`, `database-design.md`, `api-contract.md`, `process-design.md`, `security-design.md`, `ui-design.md`, `error-handling.md`, `deployment-design.md`.
  - **Keputusan Arsitektur (`16`):** `docs/decisions/architecture-decision-records/README.md` dan `ADR-01` s.d. `ADR-15`.
  - **Pengujian (`10`):** `docs/testing/DUPL.md`, `traceability-matrix.md`, `test-plan.md`, `test-case.md`, `F01-LIVE-TEST-PACK.md`, `F01-PACK-A-TASK-RLS.md`, `F01-PACK-B-RAG-DOCUMENT.md`, `F01-PACK-C-PERFORMANCE-RELIABILITY.md`, `F01-PACK-D-UX-ADMIN-OAUTH.md`, `F01-PACK-E-SECURITY.md`.
  - **Pendukung, Tata Kelola, dan Audit Aktif (`12`):** `README.md`, `docs/panduan/USER_MANUAL.md`, `docs/panduan/README.md`, `docs/panduan/RUNBOOK_LOKAL.md`, `docs/panduan/UI_DESIGN_REFERENCE.md`, `docs/INVENTARIS-DOKUMENTASI.md`, `docs/qa/README.md`, `docs/governance/RELEASE_BASELINE.md`, `docs/governance/DOCUMENTATION_VERSIONING_POLICY.md`, `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `docs/audit/AUD-03-follow-up.md`, `docs/audit/DOCUMENTATION-AUDIT-REGISTER.md` *(serta `LANGUAGE-AUDIT-2026-12-31.md` dan `TARGETED-LANGUAGE-REVIEW-2026-12-31.md` sebagai konteks audit sebelumnya)*.
- **Tidak Tersedia:** `docs/README.md` belum tersedia di repositori.
- **Dokumen Historis, Arsip, Superseded, dan Redirect (Dipertahankan Tanpa Diubah):** `docs/arsip/*`, `docs/spesifikasi/*`, `docs/perancangan/*`, `docs/qa/RTM_PahaMIn.md`, `docs/qa/DUPL_PahaMIn_INTERCORP.md`, `docs/qa/sprint-*.md`, `docs/user-manual/MANUAL-PENGGUNA.md`, serta laporan audit terdahulu di `docs/audit/`.
- **Berkas Terlindungi:** `docs/testing/DUPL_PahaMIn_v2.0.0.docx` — **tidak disentuh sama sekali**.

### 2.2 Bukti Pembanding Kode Sumber dan SQL

Sebagai bukti pembanding *read-only*, audit memeriksa langsung:
- `api/core/config.py`, `api/routers/tasks.py`, `api/routers/chat.py`, `api/routers/documents.py`, `api/routers/health.py`, dan pemindaian `consent`/`persetujuan` pada seluruh `api/**/*.py`.
- `web/lib/supabase/client.ts`, `web/lib/supabase/server.ts`, `web/lib/supabase/admin.ts`, `web/app/api/**/route.ts`, dan `web/app/auth/callback/route.ts`.
- `backend/supabase/migrations/*.sql` (`11` berkas migrasi).
- `.github/workflows/ci.yml`.
- Inventaris statis berkas uji pada `api/tests/`, `web/tests/`, dan `web/**/*.test.ts*` (tidak termasuk `node_modules`).

---

## 3. Git Baseline

### 3.1 Kondisi Git Sebelum Audit

| Atribut Git | Nilai Sebelum Audit |
|---|---|
| **Branch** | `main` |
| **`HEAD`** | `6699c04de942fadf8a75d17b2964f71eac03c0ed` |
| **Tracked Modified (Unstaged)** | `44` berkas (`README.md`, `SKPL.md`, `DPPL.md`, `DUPL.md`, `traceability-matrix.md`, `USER_MANUAL.md`, ADR/design/requirements/testing/qa/panduan/governance docs, dan `2` berkas PNG `bantuan-faq.png`, `pengaturan-chat.png` dari tahap remediasi `AUD-01`, `AUD-03`, Language Audit, dan Targeted Review sebelumnya) |
| **Staged** | `0` berkas |
| **Deleted** | `0` berkas |
| **Untracked** | `32` berkas (`docs/audit/AUD-03-follow-up.md`, `docs/audit/LANGUAGE-AUDIT-2026-12-31.md`, `docs/audit/TARGETED-LANGUAGE-REVIEW-2026-12-31.md`, serta `29` aset gambar sanitasi `*-aman.*` dan tangkapan layar manual) |

Seluruh perubahan pra-audit dipertahankan utuh tanpa ditimpa, di-reset, atau dihapus.

### 3.2 Ringkasan Perubahan Tambahan oleh Audit Ini

- **Berkas terlacak yang disunting secara terbatas (`9` berkas):**
  - `docs/testing/DUPL.md` *(sudah termodifikasi pra-audit)*
  - `docs/design/DPPL.md` *(sudah termodifikasi pra-audit)*
  - `docs/design/architecture.md` *(sudah termodifikasi pra-audit)*
  - `docs/design/process-design.md` *(sudah termodifikasi pra-audit)*
  - `docs/panduan/USER_MANUAL.md` *(sudah termodifikasi pra-audit)*
  - `docs/requirements/functional-requirements.md` *(sudah termodifikasi pra-audit)*
  - `docs/requirements/non-functional-requirements.md` *(sudah termodifikasi pra-audit)*
  - `docs/decisions/architecture-decision-records/README.md` *(baru termodifikasi pada audit ini)*
  - `docs/testing/F01-LIVE-TEST-PACK.md` *(baru termodifikasi pada audit ini)*
- **Berkas baru yang dibuat (`1` berkas):** `docs/audit/CROSS-DOCUMENT-CONSISTENCY-AUDIT-2026-12-31.md`.
- **Perubahan pada source code, SQL, konfigurasi, gambar, atau DOCX:** **`0` berkas**.

---

## 4. Dokumen Aktif yang Diperiksa

| Kelompok | Dokumen | Versi | Tanggal | Status | Catatan Peran |
|---|---|---:|---|---|---|
| Kebutuhan | `docs/requirements/SKPL.md` | `2.5.1` | `2026-12-31` | `Draft` | Dokumen Induk SKPL (SSOT Kebutuhan) |
| Kebutuhan | `docs/requirements/system-scope.md` | `2.4.1` | `2026-12-29` | `Draft` | Modular (`v2.1.0` isi, `DOC-R05`) |
| Kebutuhan | `docs/requirements/functional-requirements.md` | `2.4.1` | `2026-12-29` | `Draft` | Modular (`87 FR`, `AUD-01` diselaraskan) |
| Kebutuhan | `docs/requirements/non-functional-requirements.md` | `2.4.1` | `2026-12-29` | `Draft` | Modular (`54 NFR`, `AUD-01` diselaraskan) |
| Kebutuhan | `docs/requirements/use-case-specification.md` | `2.4.1` | `2026-12-29` | `Draft` | Modular (`UC-01..22`) |
| Kebutuhan | `docs/requirements/business-rules.md` | `2.4.1` | `2026-12-29` | `Draft` | Modular (`BR-01..25`) |
| Kebutuhan | `docs/requirements/acceptance-criteria.md` | `2.4.1` | `2026-12-29` | `Draft` | Modular (`DOC-R05`) |
| Desain | `docs/design/DPPL.md` | `2.5.1` | `2026-12-31` | `Draft` | Dokumen Induk DPPL (SSOT Desain) |
| Desain | `docs/design/architecture.md` | `2.5.1` | `2026-12-31` | `Draft` | Modular (`AUD-01` & `ADR-13` diselaraskan) |
| Desain | `docs/design/security-design.md` | `2.5.1` | `2026-12-31` | `Draft` | Modular (`AUD-01` & `AUD-03` selaras) |
| Desain | `docs/design/component-design.md` | `2.4.2` | `2026-12-29` | `Draft` | Modular (`DOC-R05`) |
| Desain | `docs/design/database-design.md` | `2.4.2` | `2026-12-29` | `Draft` | Modular (`DOC-R05`) |
| Desain | `docs/design/api-contract.md` | `2.4.2` | `2026-12-29` | `Draft` | Modular (`ADR-13` sudah tercatat) |
| Desain | `docs/design/process-design.md` | `2.4.2` | `2026-12-29` | `Draft` | Modular (`AUD-03` diselaraskan; `FR-TASK-13` `DOC-R05`) |
| Desain | `docs/design/ui-design.md` | `2.4.2` | `2026-12-29` | `Draft` | Modular (`DOC-R05`) |
| Desain | `docs/design/error-handling.md` | `2.4.2` | `2026-12-29` | `Draft` | Modular (`DOC-R05`) |
| Desain | `docs/design/deployment-design.md` | `2.4.2` | `2026-12-29` | `Draft` | Modular (`AUD-03` selaras; CI Python `DOC-R05`) |
| Keputusan | `docs/decisions/architecture-decision-records/README.md` | `2.1.0` | `2026-12-31` | Aktif | Indeks `ADR-01..15` |
| Keputusan | `ADR-01` s.d. `ADR-13` (`13` berkas) | — | s.d. `2026-12-31` | `Accepted` | `ADR-06` memuat klarifikasi `AUD-01`; `ADR-13` Opsi A |
| Keputusan | `ADR-14`, `ADR-15` (`2` berkas) | — | `2026-12-27` | `Proposed` | Rekomendasi pasca-audit |
| Pengujian | `docs/testing/traceability-matrix.md` | `2.4.2` | `2026-12-31` | `Draft` | SSOT RTM (`87 FR + 54 NFR = 141`) |
| Pengujian | `docs/testing/DUPL.md` | `2.6.6` | `2026-12-31` | `Draft` | DUPL Induk Markdown |
| Pengujian | `docs/testing/test-plan.md` | `2.1.0` | `2026-12-27` | `Approved` *(historis `v2.0.0`)* | Turunan tertinggal (`DOC-R05`) |
| Pengujian | `docs/testing/test-case.md` | `2.1.0` | `2026-12-27` | `Draft` | Turunan tertinggal (`DOC-R05`) |
| Pengujian | `docs/testing/F01-LIVE-TEST-PACK.md` | `1.2.0` | `2026-12-30` | `Ready` / `F01 OPEN` | Indeks Paket Uji Live F01 |
| Pengujian | `docs/testing/F01-PACK-A..E` (`5` berkas) | `1.2.0`–`1.2.3` | `2026-12-30` | `NOT RUN` / `BLOCKED` | Paket Uji Live Modular |
| Pendukung | `README.md` | — | `2026-12-30`+ | Aktif | Dokumentasi pintu masuk repositori |
| Pendukung | `docs/panduan/USER_MANUAL.md` | `2.3.0` | `2026-12-31` | `Draft` | Manual pengguna kanonis |
| Pendukung | `docs/panduan/README.md`, `RUNBOOK_LOKAL.md`, `UI_DESIGN_REFERENCE.md` | — | `2026-12-27` | Aktif | Panduan teknis dan desain |
| Pendukung | `docs/qa/README.md` | — | `2026-12-27` | Aktif | Indeks QA |
| Pendukung | `docs/INVENTARIS-DOKUMENTASI.md` | — | `2026-12-29` | Aktif *(pre-F05)* | Inventaris dokumentasi |
| Audit & Gov | `docs/audit/AUD-03-follow-up.md` | — | `2026-12-31` | `OPEN / HIGH — DEFERRED` | Register `DES-01..DES-12` |
| Audit & Gov | `docs/audit/DOCUMENTATION-AUDIT-REGISTER.md` | `1.3.7` | `2026-12-29` | `Draft` *(pre-F05)* | Register audit dokumentasi |
| Audit & Gov | `RELEASE_BASELINE.md`, `DOCUMENTATION_VERSIONING_POLICY.md`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md` | `1.0.0`–`1.1.0` | `2026-12-27` | `Approved`/`Draft` | Tata kelola dokumentasi |

---

## 5. Consistency Matrix

| Area | Dokumen Sumber | Dokumen Pembanding | Hasil | Bukti | Tindak Lanjut |
|---|---|---|---|---|---|
| **A. ID & Hitungan Requirement** | `SKPL.md v2.5.1` | `functional-requirements.md`, `non-functional-requirements.md`, `use-case-specification.md`, `business-rules.md`, `traceability-matrix.md v2.4.2`, `DUPL.md v2.6.6` | **CONSISTENT** | `87 FR`, `54 NFR`, `22 UC`, `25 BR` identik `100%` (`0` hilang, `0` duplikat) (`VERIFIED`) | Pertahankan SSOT ID |
| **A. Status Requirement Induk vs Modular** | `SKPL.md v2.5.1` | `functional-requirements.md`, `non-functional-requirements.md`, `acceptance-criteria.md` (`v2.4.1`) | **PARTIAL (FIXED PARTIAL)** | `AUD-01` pada `FR-AUTH-02`/`NFR-SEC-05` diselaraskan pada audit ini; `FR-TASK-13` & `209/209` di modular masih baseline lama (`DOC-R05`) (`VERIFIED`) | Jadwalkan sinkronisasi `DOC-R05` atau pertahankan catatan *companion* |
| **B. Arsitektur CRUD vs AI & F05 (`ADR-13`)** | `DPPL.md v2.5.1`, `ADR-13` (`Accepted`) | `api/routers/tasks.py`, `web/app/api/`, `architecture.md`, `process-design.md` | **CONSISTENT (WITH MODULAR LAG)** | `8` endpoint FastAPI, `8` route Next.js, `confirm/route.ts` tidak ada (`VERIFIED`); `architecture.md` L95 diperbaiki; `process-design.md` L26 masih teks lama (`DOC-R05`) | Sinkronkan `process-design.md` pada tahap `DOC-R05` |
| **B. Model AI (Ollama vs Gemini)** | `README.md`, `SKPL.md`, `DPPL.md`, `traceability-matrix.md` | `api/core/config.py` | **CONSISTENT** | Default repo `qwen2.5:3b`/`nomic-embed-text` & `gemini-2.5-flash`/`gemini-embedding-001` (`VERIFIED`); `Gemini 3.5 Flash Lite` Vercel ditandai `USER-CONFIRMED` | Pertahankan pemisahan `VERIFIED` vs `USER-CONFIRMED` |
| **B. DB, RLS, RPC, Storage** | `DPPL.md v2.5.1`, `SKPL.md v2.5.1`, `DUPL.md v2.6.6` | `backend/supabase/migrations/*.sql` (`11` berkas) | **CONSISTENT** | `14` tabel `public`, `14` `ENABLE ROW LEVEL SECURITY`, `4` policy Storage (`VERIFIED`); uji 2 akun `14` tabel tetap `NOT RUN` | Eksekusi `F01-PACK-A` pada staging |
| **C. Keamanan `AUD-01` (Cookie Sesi)** | `SKPL.md v2.5.1`, `DPPL.md v2.5.1`, `security-design.md`, `ADR-06`, `RTM v2.4.2`, `DUPL v2.6.6` | `web/lib/supabase/client.ts`, `server.ts`, `admin.ts`, `functional-requirements.md`, `non-functional-requirements.md` | **CONSISTENT (POST-FIX)** | `@supabase/ssr` tanpa `httpOnly: true`; `pahamin-admin` `httpOnly: true` (`VERIFIED`); `AUD-01` tetap `OPEN / HIGH`; modular FR/NFR & `F01-LIVE-TEST-PACK.md` diselaraskan | Keputusan arsitektur & ADR baru pemilik proyek |
| **C. Keamanan `AUD-03` (Consent AI Cloud)** | `AUD-03-follow-up.md`, `SKPL.md`, `DPPL.md`, `security-design.md`, `deployment-design.md`, `ADR-07` | `api/**/*.py` (`0` referensi consent/persetujuan), `process-design.md` | **CONSISTENT (POST-FIX)** | FastAPI tidak menegakkan consent (`VERIFIED`); `DES-01..DES-12` utuh; `AUD-03` tetap `OPEN / HIGH — DEFERRED`; `process-design.md` L37 diselaraskan | Tindak lanjut fase pengembangan berikutnya |
| **C. Keamanan `AUD-02` & `AUD-04`** | `LANGUAGE-AUDIT-2026-12-31.md`, `AUD-03-follow-up.md`, `TARGETED-LANGUAGE-REVIEW-2026-12-31.md` | Dokumen aktif & kode lokal | **CONSISTENT** | `AUD-02` tidak diklaim resolved; `AUD-04` dibatasi pada cakupan terverifikasi (`VERIFIED`) | Pertahankan status hingga ada bukti implementasi & uji |
| **D. Baseline Uji F05 (`224/224`) & F01 (`OPEN / NOT RUN`)** | `DUPL.md v2.6.6`, `traceability-matrix.md v2.4.2`, `SKPL.md v2.5.1`, `DPPL.md v2.5.1`, `README.md` | `api/tests/` (`7`/`46`), `web/tests/` (`1`/`14`), `web/**/*.test.ts*` (`37`/`164`) | **CONSISTENT (POST-FIX)** | Total statis `45` berkas / `224` test (`VERIFIED`); `DUPL.md` §1/§1.1/§4.1/§4.3 diselaraskan; `F01` tetap `OPEN / NOT RUN` | Pertahankan pemisahan unit/mock vs live |
| **D. Paritas RTM SSOT vs DUPL §5** | `traceability-matrix.md v2.4.2` | `DUPL.md v2.6.6` §5 | **CONSISTENT (`FIXED`)** | Awalnya `126` baris berbeda (`XDOC-DOC-01`); telah disinkronkan penuh pada tindak lanjut `OWNER-DECISIONS-2026-12-31.md` menjadi `141/141` baris identik (`0` selisih) (`VERIFIED`) | Pertahankan sinkronisasi setiap kali SSOT `traceability-matrix.md` berubah |
| **E. Versi & Metadata** | `SKPL.md v2.5.1`, `DPPL.md v2.5.1`, `DUPL.md v2.6.6`, `RTM v2.4.2` | `USER_MANUAL.md`, `F01-LIVE-TEST-PACK.md`, `F01-PACK-A..E`, `ADR/README.md`, `DOCUMENTATION-AUDIT-REGISTER.md` | **PARTIAL (FIXED PARTIAL)** | `DPPL.md` L47, `USER_MANUAL.md` L9, `ADR/README.md` L5/L17, `F01-LIVE-TEST-PACK.md` L8–9 diperbaiki; `F01-PACK-A..E` masih merujuk `DUPL v2.6.5`; Register masih `v1.3.7` (`2026-12-29`) | Pembaruan terkontrol register & header paket F01 bila diperlukan |
| **F. Bahasa & Terminologi** | `EDITORIAL_AND_LANGUAGE_POLICY.md`, `TARGETED-LANGUAGE-REVIEW-2026-12-31.md` | Seluruh dokumen aktif | **CONSISTENT** | `0` kemunculan `tervalidasi aman` pada dokumen aktif; `0` klaim `catatan_admin` pada `umpan_balik`; identifier dalam backticks terjaga (`VERIFIED`) | Pertahankan konvensi |
| **G. Referensi Silang & Tautan** | `55` dokumen aktif | Sistem berkas repositori | **CONSISTENT** | **`0` tautan relatif rusak** pada seluruh dokumen aktif (`VERIFIED`) | Pertahankan pemeriksaan tautan pada revisi mendatang |

---

## 6. Findings

### 6.1 Documentation Inconsistency

#### `XDOC-DOC-01` (`HIGH` — **`FIXED` pada Tindak Lanjut `2026-12-31`**) — Desinkronisasi `126` Baris Snapshot RTM di `DUPL.md` §5 terhadap SSOT `traceability-matrix.md v2.4.2`
1. **Nama file:** `docs/testing/DUPL.md` dan `docs/testing/traceability-matrix.md`.
2. **Lokasi atau nomor baris:** `docs/testing/DUPL.md:95, 250–445` vs `docs/testing/traceability-matrix.md:45–226`.
3. **Kutipan atau ringkasan pernyataan (kondisi awal sebelum perbaikan):** Sebelum perbaikan, `DUPL.md:95` menyatakan `paritas 100% dengan traceability-matrix.md (v2.4.2)`. Namun hasil perbandingan baris-per-baris menemukan `126` dari `141` baris pada snapshot `DUPL.md` §5 berbeda dari `traceability-matrix.md v2.4.2`: `96` baris menggunakan label lama `Unit Tested` (alih-alih `Unit/Mock Tested`) dan `30` baris memiliki perbedaan substantif/cakupan (mis. `FR-AI-02` belum memuat `TC-LIVE-08`, `FR-AUTH-06` masih berlabel `Configured` bukan `Implemented`, `FR-DOC-12,14` belum memuat catatan batas `30` total / gap pesan UI, serta `FR-TASK-19,20`/`FR-PRIV-01` belum memuat rujukan tindak lanjut `F07` di `F01-PACK-D`).
4. **Bukti pembanding & bukti penutupan:**
   - *Bukti awal:* Perbandingan otomatis baris-per-baris terhadap SSOT `docs/testing/traceability-matrix.md` (`v2.4.2`) menunjukkan `126` selisih baris.
   - *Bukti penutupan (`2026-12-31`, rujuk [OWNER-DECISIONS-2026-12-31.md](OWNER-DECISIONS-2026-12-31.md)):* Snapshot `DUPL.md` §5 telah disinkronkan penuh dari SSOT `traceability-matrix.md v2.4.2` dan diverifikasi ulang secara otomatis menghasilkan **`141/141` baris identik (`0` selisih)** tanpa mengubah ID requirement, status kebutuhan, maupun hasil pengujian (`F01` tetap `OPEN / NOT RUN`, `F05` tetap `224/224 PASS`).
5. **Klasifikasi bukti:** `VERIFIED` *(semula `CONTRADICTED`; kini **`FIXED`**)*.
6. **Dampak inkonsistensi:** Semula pembaca snapshot §5 di `DUPL.md` memperoleh label status dan catatan cakupan yang tertinggal dibanding SSOT RTM; kini telah selaras penuh.
7. **Rekomendasi:** Pertahankan [traceability-matrix.md](../testing/traceability-matrix.md) sebagai SSOT dan salin setiap pembaruan resmi ke `DUPL.md` §5 pada revisi yang sama.

#### `XDOC-DOC-02` (`MEDIUM` — **FIXED IN AUDIT**) — Aritmetika & Metadata Internal `DUPL.md` (§1, §1.1, §4.1, §4.3) Tertinggal Pasca-`AUD-01` dan `F05`
1. **Nama file:** `docs/testing/DUPL.md`.
2. **Lokasi atau nomor baris:** Baris `55`, `76`, `186`, `209`, `211`, `217`.
3. **Kutipan atau ringkasan pernyataan:** Baris `217` masih menuliskan `61/141 (43.26%) Unit Tested saja, 9/141 (6.38%) Partial`, baris `209`/`211` masih menyebut `v2.6.5` / `HEAD a5fa008`, baris `186` menyebut `sembilan area` padahal tabel berisi `10` baris (pasca-penambahan `AUD-01`), serta baris `55` & `76` masih menyebut header `HEAD 01720eb` / `F02` pada tabel yang berisi angka `224` (`F05`).
4. **Bukti pembanding:** `docs/testing/DUPL.md:4,6,95,188–198` (`v2.6.6`, `60` Unit/Mock, `10` Partial, `10` baris §4.1) dan `docs/testing/traceability-matrix.md:46–47`.
5. **Klasifikasi bukti:** `CONTRADICTED` / `VERIFIED`.
6. **Dampak inkonsistensi:** Kontradiksi internal angka persentase RTM dan versi di dalam dokumen yang sama.
7. **Rekomendasi:** **Telah diperbaiki** pada audit ini.

#### `XDOC-DOC-03` (`HIGH` — **FIXED IN AUDIT**) — Kontradiksi `AUD-01` pada Dokumen Modular Kebutuhan (`FR-AUTH-02`, `NFR-SEC-05`) dan `F01-LIVE-TEST-PACK.md`
1. **Nama file:** `docs/requirements/functional-requirements.md`, `docs/requirements/non-functional-requirements.md`, `docs/testing/F01-LIVE-TEST-PACK.md`.
2. **Lokasi atau nomor baris:** `functional-requirements.md:24`, `non-functional-requirements.md:37`, `F01-LIVE-TEST-PACK.md:48`.
3. **Kutipan atau ringkasan pernyataan:** `functional-requirements.md:24` (`FR-AUTH-02`) menyatakan `sesi cookie HTTP-only dibuat` tanpa catatan `AUD-01`; `non-functional-requirements.md:37` (`NFR-SEC-05`) berstatus `Unit Tested (actions.test.ts) dan terinspeksi.`; `F01-LIVE-TEST-PACK.md:48` menulis `security headers & cookie HttpOnly`.
4. **Bukti pembanding:** `web/lib/supabase/client.ts:1–8` dan `web/lib/supabase/server.ts:1–34` tidak menetapkan `httpOnly: true` pada `@supabase/ssr`; `SKPL.md v2.5.1:238,397` dan `traceability-matrix.md v2.4.2:184` menandai `NFR-SEC-05` sebagai `Partial / Needs Alignment` (`AUD-01`).
5. **Klasifikasi bukti:** `CONTRADICTED` / `VERIFIED`.
6. **Dampak inkonsistensi:** Bertentangan dengan remediasi `AUD-01` dan dapat menimbulkan kesan keliru bahwa cookie sesi Supabase pengguna biasa sudah memenuhi `HttpOnly`.
7. **Rekomendasi:** **Telah diperbaiki** pada audit ini.

#### `XDOC-DOC-04` (`MEDIUM` — **FIXED IN AUDIT**) — Rujukan Usang `/api/tasks/confirm` pada `architecture.md` dan Redaksi `CloudAiConsentDialog` pada `process-design.md`
1. **Nama file:** `docs/design/architecture.md` dan `docs/design/process-design.md`.
2. **Lokasi atau nomor baris:** `architecture.md:95`, `process-design.md:37`.
3. **Kutipan atau ringkasan pernyataan:** `architecture.md:95` masih mencantumkan `/api/tasks/confirm` sebagai rute degradasi aman; `process-design.md:37` menyatakan `memastikan persetujuan cloud (CloudAiConsentDialog) sudah tercatat` tanpa catatan ketiadaan penegakan server (`AUD-03`).
4. **Bukti pembanding:** `web/app/api/tasks/confirm/route.ts` tidak ada (`ADR-13` `Accepted`, Opsi A); pemindaian `api/**/*.py` menghasilkan `0` penegakan consent di FastAPI (`AUD-03-follow-up.md`).
5. **Klasifikasi bukti:** `CONTRADICTED` / `VERIFIED`.
6. **Dampak inkonsistensi:** Rujukan endpoint mati dan potensi misinterpretasi cakupan consent AI Cloud.
7. **Rekomendasi:** **Telah diperbaiki** pada audit ini.

#### `XDOC-DOC-05` (`LOW` — **FIXED IN AUDIT**) — Ketidakselarasan Versi Rujukan & Status Git pada `DPPL.md`, `USER_MANUAL.md`, `ADR/README.md`, dan `F01-LIVE-TEST-PACK.md`
1. **Nama file:** `docs/design/DPPL.md`, `docs/panduan/USER_MANUAL.md`, `docs/decisions/architecture-decision-records/README.md`, `docs/testing/F01-LIVE-TEST-PACK.md`.
2. **Lokasi atau nomor baris:** `DPPL.md:47`, `USER_MANUAL.md:9`, `ADR/README.md:5,17`, `F01-LIVE-TEST-PACK.md:8–9`.
3. **Kutipan atau ringkasan pernyataan:** `DPPL.md:47` menyebut dirinya `2.5.0` dan 9 modular `2.4.2` (padahal `DPPL.md`, `architecture.md`, `security-design.md` sudah `2.5.1`); `USER_MANUAL.md:9` merujuk `SKPL v2.5.0`/`DPPL v2.5.0`; `ADR/README.md:5` tertanggal `2026-12-27` meski memuat `ADR-13` `2026-12-30` dan belum mencatat klarifikasi `AUD-01` pada `ADR-06`; `F01-LIVE-TEST-PACK.md:8–9` menyebut berkas F01 masih `untracked` dan merujuk `DUPL v2.6.5` / `RTM v2.3.1`.
4. **Bukti pembanding:** Header `DPPL.md:5`, `SKPL.md:5`, `DUPL.md:4`, `traceability-matrix.md:4`, `ADR-06:4`, dan `git rev-parse HEAD` (`6699c04`).
5. **Klasifikasi bukti:** `CONTRADICTED` / `VERIFIED`.
6. **Dampak inkonsistensi:** Kebingungan rujukan versi lintas dokumen induk dan status commit F01.
7. **Rekomendasi:** **Telah diperbaiki** pada audit ini.

#### `XDOC-DOC-06` (`MEDIUM`) — Ketertinggalan Isi Dokumen Turunan Modular (`DOC-R05`), `F01-PACK-A..E`, `docs/qa/README.md`, dan Register Audit
1. **Nama file:** `docs/requirements/functional-requirements.md`, `docs/requirements/acceptance-criteria.md`, `docs/design/process-design.md`, `docs/design/deployment-design.md`, `docs/testing/test-plan.md`, `docs/testing/test-case.md`, `docs/testing/F01-PACK-A..E`, `docs/qa/README.md`, `docs/INVENTARIS-DOKUMENTASI.md`, `docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`.
2. **Lokasi atau nomor baris:** `functional-requirements.md:47` (`FR-TASK-13` lama), `acceptance-criteria.md:35` (`209/209`), `process-design.md:26` (`/tasks/confirm` lama), `deployment-design.md:55` (CI `Python 3.12` vs aktual `3.10`), `test-plan.md:7,54` (`209/209`, `/tasks/confirm`), `test-case.md:4–7`, `F01-PACK-A..E:4` (`DUPL v2.6.5`), `docs/qa/README.md:10,12,44` (`209/209`, `TC-LIVE-01..09`), `DOCUMENTATION-AUDIT-REGISTER.md:4,6,26` (`v1.3.7`, `2026-12-29`, `HEAD 10e7d5d`), `INVENTARIS-DOKUMENTASI.md:3–4` (`2026-12-29`, `HEAD 10e7d5d`).
3. **Kutipan atau ringkasan pernyataan:** Seluruh lokasi di atas masih mencerminkan baseline pra-`F05` (`209/209` atau `212` definisi, `/tasks/confirm` belum diputuskan) atau versi rujukan `DUPL v2.6.5`.
4. **Bukti pembanding:** `.github/workflows/ci.yml:21` (`python-version: "3.10"`), `ADR-13` (`Accepted`, Opsi A), `DUPL.md v2.6.6` (`224/224 PASS`), dan `HEAD 6699c04`.
5. **Klasifikasi bukti:** `VERIFIED` *(ketertinggalan terdokumentasi di bawah `DOC-R05` untuk dokumen turunan)*.
6. **Dampak inkonsistensi:** Risiko pembaca merujuk angka lama (`209/209`, `Python 3.12`, atau `/tasks/confirm` lama) jika membuka berkas turunan tanpa melalui dokumen induk.
7. **Rekomendasi:** Jadwalkan pemutakhiran terpadu `DOC-R05` (dan pembaruan `DOCUMENTATION-AUDIT-REGISTER.md` serta `INVENTARIS-DOKUMENTASI.md`) dalam satu sesi sinkronisasi setelah keputusan pemilik proyek atas temuan terbuka.

#### `XDOC-DOC-07` (`LOW`) — Subheader Konsolidasi Internal `SKPL.md` §4 Menyebut `v2.5.0` dan `HEAD f1641865`
1. **Nama file:** `docs/requirements/SKPL.md`.
2. **Lokasi atau nomor baris:** `docs/requirements/SKPL.md:90–93`.
3. **Kutipan atau ringkasan pernyataan:** `REQ-SCP-001 (Terkonsolidasi dalam SKPL.md v2.5.0; berkas modular terpisah tetap di v2.1.0)` dan `Selaras dengan kode repositori hingga HEAD f1641865fc9946b404d636727b74964e85f21675`.
4. **Bukti pembanding:** Header `SKPL.md:5–6` berada pada `2.5.1` dengan baseline audit `HEAD 6699c04`, dan metadata modular `system-scope.md:4` berada pada `2.4.1` (dengan baseline isi teknis `v2.1.0`).
5. **Klasifikasi bukti:** `VERIFIED`.
6. **Dampak inkonsistensi:** Minor; dapat menimbulkan pertanyaan kecil soal perbedaan baseline subbagian vs dokumen induk.
7. **Rekomendasi:** Selaraskan catatan subheader konsolidasi §4 pada revisi terkontrol `SKPL.md` berikutnya (tidak diubah saat ini karena tidak mengubah makna teknis).

---

### 6.2 Technical Inconsistency

#### `XDOC-TECH-01` (`HIGH`) — Kesenjangan `NFR-SEC-05` (`AUD-01`): Cookie Sesi `@supabase/ssr` Tanpa `HttpOnly`
1. **Nama file:** `docs/requirements/SKPL.md` (`NFR-SEC-05`), `docs/design/security-design.md` (`G-SEC-08`), `docs/decisions/architecture-decision-records/ADR-06-zustand-stores-and-ssr-session.md`.
2. **Lokasi atau nomor baris:** `SKPL.md:397`, `security-design.md:17,42`, `ADR-06:17,28–41`.
3. **Kutipan atau ringkasan pernyataan:** Persyaratan `NFR-SEC-05` mewajibkan cookie sesi `HttpOnly` berumur pendek, sedangkan implementasi `@supabase/ssr` pengguna biasa menggunakan default `httpOnly: false`, `Max-Age` 400 hari, tanpa `Secure` eksplisit.
4. **Bukti pembanding:** `web/lib/supabase/client.ts:1–8` (`createBrowserClient` tanpa opsi `httpOnly`) dan `web/lib/supabase/server.ts:1–34` (`createServerClient`).
5. **Klasifikasi bukti:** `VERIFIED` *(sudah terdokumentasi jujur sebagai `AUD-01: OPEN / HIGH` dan `Partial / Needs Alignment`)*.
6. **Dampak inkonsistensi:** Ketidaksesuaian teknis antara persyaratan keamanan `NFR-SEC-05` dan implementasi aktual jalur browser `ADR-01`.
7. **Rekomendasi:** Pertahankan status `AUD-01: OPEN / HIGH`; lakukan analisis dampak arsitektur dan tetapkan ADR pengganti `ADR-06` atas keputusan pemilik proyek.

#### `XDOC-TECH-02` (`HIGH`) — Kesenjangan `FR-PRIV-03` / `NFR-PRV-06` (`AUD-03`): Ketiadaan Penegakan Consent AI Cloud di FastAPI
1. **Nama file:** `docs/audit/AUD-03-follow-up.md`, `docs/requirements/SKPL.md`, `docs/design/security-design.md`.
2. **Lokasi atau nomor baris:** `AUD-03-follow-up.md:1–40`, `SKPL.md:354,467`, `security-design.md:24`.
3. **Kutipan atau ringkasan pernyataan:** UI menampilkan `CloudAiConsentDialog` dan menyimpan timestamp di preferensi profil, tetapi FastAPI belum memeriksa consent sebelum mengirim data ke Gemini.
4. **Bukti pembanding:** Pemindaian seluruh `api/**/*.py` menunjukkan `0` pemeriksaan consent/persetujuan (`VERIFIED`).
5. **Klasifikasi bukti:** `VERIFIED` *(terdokumentasi sebagai `OPEN / HIGH — DEFERRED TO NEXT DEVELOPMENT PHASE` dengan `DES-01..DES-12`)*.
6. **Dampak inkonsistensi:** Permintaan langsung ke backend dengan token sah berpotensi melewati dialog persetujuan UI.
7. **Rekomendasi:** Pertahankan status `OPEN / HIGH — DEFERRED TO NEXT DEVELOPMENT PHASE` dan gunakan `AUD-03-follow-up.md` (`DES-01..12`) sebagai acuan fase pengembangan berikutnya.

#### `XDOC-TECH-03` (`LOW`) — Celah Pemetaan Error Kuota `30` Total pada Klien (`FR-DOC-12,14`) dan `deleteTask` Tanpa Optimistic Lock (`NFR-REL-07`)
1. **Nama file:** `docs/requirements/SKPL.md`, `docs/testing/traceability-matrix.md`, `docs/decisions/architecture-decision-records/ADR-09-optimistic-locking-and-dag-guard.md`.
2. **Lokasi atau nomor baris:** `traceability-matrix.md:119,121`, `ADR-09:24`, `SKPL.md:454`.
3. **Kutipan atau ringkasan pernyataan:** Trigger SQL menegakkan batas `10` aktif (`QUOTA_EXCEEDED`) dan `30` total (`ARCHIVE_QUOTA_EXCEEDED`), namun UI store menyamakan `P0001` ke pesan batas `10`; `deleteTask()` belum memakai penjaga `diperbarui_pada`.
4. **Bukti pembanding:** Sudah dicatat konsisten di `SKPL.md`, `RTM`, `USER_MANUAL.md` §6.5, dan `ADR-09`.
5. **Klasifikasi bukti:** `VERIFIED`.
6. **Dampak inkonsistensi:** Teknis minor (pesan UI kurang spesifik untuk batas 30 dan potensi hapus paralel); dokumentasi sudah konsisten mengungkapkannya.
7. **Rekomendasi:** Jadwalkan perbaikan kode pada fase pengembangan berikutnya (di luar cakupan audit dokumentasi).

---

### 6.3 Missing Evidence

#### `XDOC-EV-01` (`HIGH`) — Seluruh Paket Uji *Live* `F01` (`TC-LIVE-01..10` & Persistensi *Live* `FR-TASK-13`) Masih `OPEN / NOT RUN`
1. **Nama file:** `docs/testing/DUPL.md`, `docs/testing/traceability-matrix.md`, `docs/testing/F01-LIVE-TEST-PACK.md`.
2. **Lokasi atau nomor baris:** `DUPL.md:136–170`, `traceability-matrix.md:30–50`, `F01-LIVE-TEST-PACK.md:116–132`.
3. **Kutipan atau ringkasan pernyataan:** Uji isolasi 2 akun `14` tabel (`TC-LIVE-01`), ketahanan RAG pada `main`/Cloud (`TC-LIVE-02`), *cold start* `NFR-PERF-02` (`TC-LIVE-03`), responsif/WCAG rute `P1/P2` (`TC-LIVE-04`), admin/maintenance *hosting* (`TC-LIVE-05`), versi PDF & *stopwatch* hapus akun (`TC-LIVE-06`), Google OAuth (`TC-LIVE-07`), beban `100` tugas & korpus `5` PDF (`TC-LIVE-08`), audit CVE/LAN/WCAG/`pg_cron` (`TC-LIVE-09`), UAT akademik/kalender/produktivitas (`TC-LIVE-10`), serta persistensi *live* `FR-TASK-13` belum dieksekusi.
4. **Bukti pembanding:** Tidak terdapat log eksekusi *live* baru di repositori; seluruh status jujur dicatat `NOT RUN`, `PARTIAL`, `UNVERIFIED`, atau `BLOCKED`.
5. **Klasifikasi bukti:** `UNVERIFIED` *(bukti eksekusi *live* belum ada)*.
6. **Dampak inkonsistensi:** Exit criteria rilis pada `DUPL.md` §1.3 belum terpenuhi; kelulusan `224/224` unit/mock test tidak dapat digeneralisasi sebagai lulus *live*.
7. **Rekomendasi:** Pertahankan `F01` sebagai `OPEN / NOT RUN` hingga eksekusi paket `F01-PACK-A..E` pada lingkungan staging selesai dan buktinya diverifikasi.

#### `XDOC-EV-02` (`MEDIUM`) — Model AI Hosting Vercel (`Gemini 3.5 Flash Lite`) dan *Header* `Set-Cookie` *Runtime* Hosting Belum Terverifikasi dari Repositori
1. **Nama file:** `docs/requirements/SKPL.md`, `docs/design/DPPL.md`, `docs/testing/traceability-matrix.md`, `README.md`.
2. **Lokasi atau nomor baris:** `traceability-matrix.md:40`, `README.md:174`, `DPPL.md:40–41`, `SKPL.md:35–36`.
3. **Kutipan atau ringkasan pernyataan:** Model generatif hosting Vercel (`Gemini 3.5 Flash Lite`) dikonfigurasi melalui env di luar repositori (`USER-CONFIRMED`), dan perilaku *header* `Set-Cookie` *runtime* hosting pada `AUD-01` berstatus `Not Verified`.
4. **Bukti pembanding:** `api/core/config.py:42–44` menetapkan default `gemini-2.5-flash`; tidak ada bukti respons HTTP *live* hosting di repositori.
5. **Klasifikasi bukti:** `USER-CONFIRMED` (model Vercel) dan `UNVERIFIED` (*header* *runtime* hosting).
6. **Dampak inkonsistensi:** Tidak ada kontradiksi karena dokumen sudah memisahkan `USER-CONFIRMED` vs `VERIFIED`, namun bukti *runtime* tetap diperlukan sebelum penutupan audit produksi.
7. **Rekomendasi:** Verifikasi `GET /api/ai/limits` dan *header* `Set-Cookie` saat eksekusi `F01-PACK-E` di staging/hosting.

#### `XDOC-EV-03` (`LOW`) — Klaim `214/214` pada DOCX dan Rubrik/Template Khusus Dosen (W10 / GL03)
1. **Nama file:** `docs/testing/DUPL.md`, `docs/panduan/USER_MANUAL.md`, `docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`.
2. **Lokasi atau nomor baris:** `DUPL.md:14,44,71`, `USER_MANUAL.md:387`, `DOCUMENTATION-AUDIT-REGISTER.md:7,67`.
3. **Kutipan atau ringkasan pernyataan:** Berkas `api/tests/test_get_owned_document_paths.py` untuk klaim DOCX `214/214` tidak ada di repositori (`UNVERIFIED`); template GL03 asli dan rubrik penilaian khusus dosen berada di luar repositori (`NOT VERIFIABLE`).
4. **Bukti pembanding:** Inventaris `api/tests/` (`7` berkas, `46` test); berkas template eksternal tidak tersimpan di repo.
5. **Klasifikasi bukti:** `UNVERIFIED`.
6. **Dampak inkonsistensi:** Terkendali karena semua dokumen aktif sudah membatasi klaim dengan jujur.
7. **Rekomendasi:** Pertahankan klasifikasi `UNVERIFIED` / `NOT VERIFIABLE`; selaraskan DOCX hanya setelah instruksi eksplisit pemilik proyek pasca-`F01`.

---

### 6.4 Owner Decision Required

#### `XDOC-DEC-01` (`HIGH`) — Keputusan Arsitektur Remediasi `AUD-01` (`NFR-SEC-05` vs `ADR-01`/`ADR-06`)
1. **Nama file:** `docs/decisions/architecture-decision-records/ADR-06-zustand-stores-and-ssr-session.md`, `docs/design/security-design.md`.
2. **Lokasi atau nomor baris:** `ADR-06:39–41`, `security-design.md:42`.
3. **Kutipan atau ringkasan pernyataan:** Penerapan `HttpOnly` pada cookie sesi pengguna biasa berdampak pada pola `createBrowserClient` (`ADR-01`) dan memerlukan analisis arsitektur serta ADR pengganti.
4. **Bukti pembanding:** `web/lib/supabase/client.ts` dan `ADR-01`.
5. **Klasifikasi bukti:** `VERIFIED` — **`NEEDS OWNER DECISION`**.
6. **Dampak inkonsistensi:** `AUD-01` tetap `OPEN / HIGH` hingga pemilik proyek menetapkan arah arsitektur (migrasi ke BFF/server-only atau pengecualian risiko formal).
7. **Rekomendasi:** Tetapkan keputusan melalui ADR baru yang secara eksplisit menyatakan relasi `Supersedes` terhadap manajemen sesi di `ADR-06`.

#### `XDOC-DEC-02` (`HIGH`) — Persetujuan Desain dan Jadwal Implementasi `AUD-02` dan `AUD-03` (`DES-01..DES-12`)
1. **Nama file:** `docs/audit/AUD-03-follow-up.md`, `docs/audit/LANGUAGE-AUDIT-2026-12-31.md`.
2. **Lokasi atau nomor baris:** `AUD-03-follow-up.md:1–40`, `LANGUAGE-AUDIT-2026-12-31.md:43–46`.
3. **Kutipan atau ringkasan pernyataan:** `AUD-02` tetap `OPEN / HIGH`; `AUD-03` tetap `OPEN / HIGH — DEFERRED TO NEXT DEVELOPMENT PHASE`, termasuk keputusan hukum/institusi untuk retensi data pasca-hapus akun (`DES-06`) dan pengelolaan versi kebijakan (`DES-08`).
4. **Bukti pembanding:** `AUD-03-follow-up.md:13–32`.
5. **Klasifikasi bukti:** `USER-CONFIRMED` / `VERIFIED` — **`NEEDS OWNER DECISION`**.
6. **Dampak inkonsistensi:** Implementasi tidak dapat dimulai tanpa persetujuan desain final dan kebijakan retensi.
7. **Rekomendasi:** Tetapkan jadwal fase berikutnya dan putuskan `DES-06` serta `DES-08` sebelum implementasi.

#### `XDOC-DEC-03` (`MEDIUM`) — Disposisi `ADR-14`, `ADR-15`, Sinkronisasi `DOC-R05`, dan Pengesahan Dokumen `Draft`
1. **Nama file:** `ADR-14`, `ADR-15`, `SKPL.md`, `DPPL.md`, `DUPL.md`, `traceability-matrix.md`, `USER_MANUAL.md`.
2. **Lokasi atau nomor baris:** Header status masing-masing dokumen (`Draft` / `Proposed`).
3. **Kutipan atau ringkasan pernyataan:** Seluruh dokumen induk aktif saat ini berstatus `Draft`; `ADR-14` dan `ADR-15` masih `Proposed`; sinkronisasi `DOC-R05` dan pembaruan `DUPL_PahaMIn_v2.0.0.docx` masih tertunda.
4. **Bukti pembanding:** Header dokumen dan `DOCUMENTATION-AUDIT-REGISTER.md`.
5. **Klasifikasi bukti:** `VERIFIED` — **`NEEDS OWNER DECISION`**.
6. **Dampak inkonsistensi:** Belum ada pengesahan resmi (`Approved`) untuk revisi dokumentasi pasca-`v2.1.0`.
7. **Rekomendasi:** Pemilik proyek memutuskan kapan `DOC-R05` disinkronkan, kapan `F01` dieksekusi, dan kapan pengesahan formal serta regenerasi DOCX dijalankan.

---

### 6.5 Historical Inconsistency

#### `XDOC-HIST-01` (`LOW`) — Perbedaan Target Tag Lokal `v2.0.0` (`c8a3011`) vs Catatan Tag Remote `origin` (`37d39cf`)
1. **Nama file:** `docs/governance/RELEASE_BASELINE.md`, `docs/INVENTARIS-DOKUMENTASI.md`, `docs/requirements/SKPL.md`, `docs/testing/traceability-matrix.md`.
2. **Lokasi atau nomor baris:** `RELEASE_BASELINE.md:15`, `INVENTARIS-DOKUMENTASI.md:83`, `SKPL.md:6`, `traceability-matrix.md:5`.
3. **Kutipan atau ringkasan pernyataan:** Tag lokal `v2.0.0` menunjuk `c8a3011e3b527819b2b79b4af002d799e31db103`, sedangkan catatan historis `origin` menyebut `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`.
4. **Bukti pembanding:** Telah dijelaskan secara konsisten dan transparan di seluruh dokumen induk (`DOC-C02`).
5. **Klasifikasi bukti:** `VERIFIED` *(inkonsistensi historis Git yang terdokumentasi dengan benar)*.
6. **Dampak inkonsistensi:** Rendah selama kedua SHA tetap dibedakan dan tidak disamakan.
7. **Rekomendasi:** Pertahankan catatan rekonsiliasi; jangan mengubah tag historis secara sepihak.

#### `XDOC-HIST-02` (`LOW`) — Rekaman Historis `209/209` dan Rujukan Lama pada Arsip QA/Audit
1. **Nama file:** `docs/qa/sprint-*.md`, `docs/audit/DOC-*.md`, `docs/spesifikasi/*`, `docs/perancangan/*`.
2. **Lokasi atau nomor baris:** Seluruh arsip historis (`42` berkas historis/pengalihan).
3. **Kutipan atau ringkasan pernyataan:** Memuat angka historis (`209/209`, `6` tabel RLS, `ADR-13` `Proposed`) sesuai tanggal penyusunannya.
4. **Bukti pembanding:** `EDITORIAL_AND_LANGUAGE_POLICY.md` dan `docs/qa/README.md:17`.
5. **Klasifikasi bukti:** `VERIFIED` *(rekaman kronologis sah)*.
6. **Dampak inkonsistensi:** Nihil selama diklasifikasikan sebagai arsip historis dan tidak dijadikan dasar klaim kondisi terkini.
7. **Rekomendasi:** Pertahankan utuh tanpa suntingan retroaktif.

---

## 7. Confirmed Consistencies

1. **Paritas ID Kebutuhan (`VERIFIED`):** `87 FR`, `54 NFR`, `22 UC`, dan `25 BR` identik 100% di `SKPL.md`, berkas modular kebutuhan, `traceability-matrix.md`, dan `DUPL.md`.
2. **Arsitektur Jalur CRUD vs AI (`VERIFIED`):** Seluruh dokumen induk dan `ADR-01` konsisten dengan kode sumber (`Next.js ↔ Supabase` via `@supabase/ssr` + RLS untuk CRUD; `Next.js → FastAPI → AiClient` untuk PDF/AI; `8` endpoint FastAPI dan `8` route Next.js termasuk `/auth/callback`).
3. **Resolusi F05 / `ADR-13` (`VERIFIED`):** `ADR-13` berstatus `Accepted` (Opsi A), `web/app/api/tasks/confirm/route.ts` telah dihapus, dan seluruh dokumen induk mencatat `224/224` automated tests `PASS` (`46` Python + `14` Node + `164` Vitest pada `45` berkas) secara konsisten dengan inventaris statis kode (`45` berkas / `224` definisi test).
4. **Status `F01` (`VERIFIED`):** `F01` konsisten berstatus `OPEN / NOT RUN` pada `DUPL.md`, `traceability-matrix.md`, `SKPL.md`, `DPPL.md`, `README.md`, dan `F01-LIVE-TEST-PACK.md`.
5. **Status Keamanan `AUD-01` s.d. `AUD-04` (`VERIFIED`):**
   - `AUD-01` tetap `OPEN / HIGH`; tidak ada klaim `HttpOnly` untuk cookie sesi Supabase pengguna biasa pada dokumen aktif; tiga jenis cookie (`@supabase/ssr`, `pahamin-admin`, `pahamin-admin-demo`) dibedakan tegas.
   - `AUD-02` tetap `OPEN / HIGH` dan tidak dinyatakan selesai.
   - `AUD-03` tetap `OPEN / HIGH — DEFERRED TO NEXT DEVELOPMENT PHASE`; seluruh `DES-01` sampai `DES-12` tercatat lengkap di `docs/audit/AUD-03-follow-up.md`; tidak ada klaim consent AI Cloud sudah ditegakkan backend.
   - `AUD-04` dibatasi pada cakupan remediasi yang telah diverifikasi.
6. **Skema SQL & RLS (`VERIFIED`):** `11` migrasi SQL memuat `14` tabel `public`, `14` pernyataan `ENABLE ROW LEVEL SECURITY`, dan `4` policy Storage; kolom `catatan_admin`/`diperbarui_pada` tidak lagi diklaim ada pada `public.umpan_balik`.
7. **Validasi Pengalihan `FR-AUTH-05` (`VERIFIED`):** Tidak ada lagi frasa overclaim `tervalidasi aman` di `SKPL.md` maupun `functional-requirements.md`.
8. **Integritas Tautan Relatif (`VERIFIED`):** **`0` tautan relatif rusak** pada seluruh `55` dokumen aktif yang diperiksa.

---

## 8. Needs Owner Decision

1. **Arah Arsitektur `AUD-01` (`NFR-SEC-05`):** Memutuskan apakah sesi pengguna biasa akan dimigrasikan ke pola server-side/BFF agar mendukung `HttpOnly` (memerlukan ADR pengganti `ADR-06` dan perubahan `ADR-01`) atau menerima risiko secara formal dengan kontrol kompensasi.
2. **Jadwal & Cakupan Implementasi `AUD-02`:** Menetapkan rencana implementasi dan kriteria pengujian penutupan `AUD-02`.
3. **Persetujuan Desain & Kebijakan Retensi `AUD-03` (`DES-01..DES-12`):** Menetapkan keputusan hukum/institusi untuk retensi riwayat consent pasca-penghapusan akun (`DES-06`), pengelolaan versi kebijakan aktif (`DES-08`), dan jadwal implementasi fase berikutnya.
4. **Disposisi `ADR-14` dan `ADR-15`:** Menetapkan apakah usulan penguatan gateway/rate-limit (`ADR-14`) dan audit trail (`ADR-15`) diterima untuk fase pengembangan berikutnya.
5. **Prioritas Sinkronisasi `DOC-R05` dan `DUPL.md` §5:** Menentukan apakah sinkronisasi `DUPL.md` §5 (`126` baris terhadap SSOT `RTM v2.4.2`) serta berkas modular `DOC-R05` dilakukan sebelum atau sesudah eksekusi `F01`.
6. **Pengesahan Formal & Regenerasi DOCX:** Memberikan instruksi eksplisit setelah `F01` dan sinkronisasi Markdown selesai sebelum mengubah status `Draft` ke `Approved` atau menyentuh `docs/testing/DUPL_PahaMIn_v2.0.0.docx`.

---

## 9. Deferred Technical Findings

Seluruh temuan teknis berikut tetap terbuka/ditunda sesuai kebijakan proyek dan tidak diubah dalam audit dokumentasi ini:
- **`AUD-01` (`OPEN / HIGH`):** Kesenjangan atribut `HttpOnly`, `Max-Age` 400 hari, dan `Secure` eksplisit pada cookie sesi `@supabase/ssr` pengguna biasa (`NFR-SEC-05`, `G-SEC-08`); verifikasi *header* `Set-Cookie` *runtime* hosting belum berjalan.
- **`AUD-02` (`OPEN / HIGH`):** Tetap terbuka tanpa klaim penyelesaian sampai tersedia bukti implementasi dan pengujian.
- **`AUD-03` (`OPEN / HIGH — DEFERRED TO NEXT DEVELOPMENT PHASE`):** Penegakan consent AI Cloud di sisi server FastAPI + tabel/RPC consent khusus, mencakup seluruh 12 butir **`DES-01` s.d. `DES-12`** dalam [AUD-03-follow-up.md](AUD-03-follow-up.md).
- **`AUD-04`:** Selesai hanya dalam cakupan remediasi yang telah diverifikasi.
- **`ADR-14` (`Proposed`):** Penguatan gateway fail-closed, audit CVE CI (`npm audit`/`pip-audit`, `NFR-SEC-15`), dan rate limiter terdistribusi.
- **`ADR-15` (`Proposed`):** Tabel `audit_admin` (`BR-22`) dan trigger basis data `riwayat_aktivitas` (`BR-23`).
- **`DOC-R05` & `DOC-R06`:** Sinkronisasi lanjutan dokumen turunan modular (`test-plan.md`, `test-case.md`, dll.) dan regenerasi `docs/testing/DUPL_PahaMIn_v2.0.0.docx` (Tahap 4B, menunggu instruksi eksplisit).

---

## 10. Changes Applied

| No. | Berkas | Lokasi | Ringkasan Perubahan | Dasar Bukti |
|---:|---|---|---|---|
| 1 | `docs/testing/DUPL.md` | L55, L76, L186, L209, L211, L217, L95 | Menyelaraskan definisi `PASS` & header tabel §1.1 ke `F02/F05` (`224/224`), memperbarui hitungan area §4.1 (`9` → `10`, `2026-12-31`), versi §4.3 (`v2.6.5` → `v2.6.6`), rekap RTM §4.3 (`60/141` `42.55%` Unit/Mock, `10/141` `7.09%` Partial), dan meluruskan catatan paritas §1.2 terhadap SSOT `RTM v2.4.2`. | `DUPL.md:4,6,188–198`, `traceability-matrix.md:46–47` |
| 2 | `docs/design/DPPL.md` | L47 | Menyelaraskan catatan versi induk (`2.5.0` → `2.5.1`) dan rincian `2` modular `2.5.1` (`architecture.md`, `security-design.md`) vs `7` modular `2.4.2`. | Header `DPPL.md`, `architecture.md`, `security-design.md` |
| 3 | `docs/design/architecture.md` | L95 | Menghapus rujukan rute mati `/api/tasks/confirm` pada tabel *Failure Boundaries* dan menambahkan catatan `ADR-13` (`Accepted`, Opsi A). | `ADR-13`, `web/app/api/tasks/` (`confirm/route.ts` tidak ada) |
| 4 | `docs/design/process-design.md` | L37 | Menyelaraskan redaksi `CloudAiConsentDialog` agar tidak menyiratkan penegakan server dan menautkan `AUD-03-follow-up.md`. | `api/**/*.py` (`0` consent check), `AUD-03-follow-up.md` |
| 5 | `docs/decisions/architecture-decision-records/README.md` | L5, L17 | Memperbarui tanggal indeks (`2026-12-27` → `2026-12-31`) dan menambahkan catatan klarifikasi `AUD-01` (`2026-12-31`) pada baris `ADR-06`. | `ADR-06:4`, `ADR-13:4` |
| 6 | `docs/panduan/USER_MANUAL.md` | L9 | Memperbarui rujukan versi `SKPL.md` dan `DPPL.md` dari `v2.5.0` ke `v2.5.1` tanpa mengubah versi manual (`2.3.0`). | `SKPL.md:5`, `DPPL.md:5` |
| 7 | `docs/testing/F01-LIVE-TEST-PACK.md` | L8–9, L48 | Memperbarui status Git F01 (`untracked` → committed pada `6699c04`), rujukan SSOT (`DUPL v2.6.6`, `RTM v2.4.2`), dan redaksi cookie Pack E agar selaras dengan `AUD-01`. | `git rev-parse HEAD`, `DUPL.md:4`, `traceability-matrix.md:4`, `AUD-01` |
| 8 | `docs/requirements/functional-requirements.md` | L24 | Menyelaraskan redaksi `FR-AUTH-02` agar tidak mengklaim cookie sesi pengguna biasa `HttpOnly` bertentangan dengan `AUD-01`. | `SKPL.md:238`, `web/lib/supabase/client.ts` |
| 9 | `docs/requirements/non-functional-requirements.md` | L37 | Menyelaraskan status bukti `NFR-SEC-05` ke `Partial / Needs Alignment` (`AUD-01`) merujuk `SKPL.md v2.5.1`. | `SKPL.md:397`, `traceability-matrix.md:184` |
| 10 | `docs/audit/CROSS-DOCUMENT-CONSISTENCY-AUDIT-2026-12-31.md` | Baru + Pembaruan | Laporan akhir audit konsistensi lintas dokumen; diperbarui untuk mencatat penutupan `XDOC-DOC-01` (`FIXED`) pasca-sinkronisasi `DUPL.md` §5 (`141/141` baris identik, `0` selisih). | Hasil audit ini & `OWNER-DECISIONS-2026-12-31.md` |
| 11 | `docs/testing/DUPL.md` *(tindak lanjut)* | §1.2, §5, §6.1 | Sinkronisasi penuh snapshot §5 terhadap SSOT `traceability-matrix.md v2.4.2` (`141/141` baris identik, `0` selisih) — menutup `XDOC-DOC-01`. | [OWNER-DECISIONS-2026-12-31.md](OWNER-DECISIONS-2026-12-31.md) |
| 12 | `functional-requirements.md`, `acceptance-criteria.md`, `process-design.md`, `deployment-design.md`, `F01-PACK-A..E`, `docs/qa/README.md` *(tindak lanjut)* | Rujukan faktual | Perapihan rujukan `FR-TASK-13`/`ADR-13`, `224/224`, CI `Python 3.10`, dan `DUPL v2.6.6`. | [OWNER-DECISIONS-2026-12-31.md](OWNER-DECISIONS-2026-12-31.md) |

---

## 11. Validation Results

| Pemeriksaan | Hasil | Bukti / Catatan |
|---|---|---|
| **ID Parity (`FR`/`NFR`/`UC`/`BR`)** | **PASS** | `87 FR`, `54 NFR`, `22 UC`, `25 BR` identik di `SKPL.md`, modular, `RTM`, dan `DUPL.md`. |
| **Relative Link Integrity (`55` Dokumen Aktif)** | **PASS (`0` broken)** | Seluruh tautan Markdown dan aset gambar aktif terverifikasi eksis. |
| **Static Test Inventory vs Klaim `F05`** | **PASS (`45` berkas / `224` test)** | `7` Python (`46`) + `1` Node (`14`) + `37` Vitest (`164`) = `224` definisi statis (`VERIFIED`). |
| **Perlindungan Source Code, SQL, Config, Gambar, DOCX** | **PASS (`0` perubahan)** | Tidak ada file non-Markdown atau `docs/testing/DUPL_PahaMIn_v2.0.0.docx` yang disentuh. |
| **`git diff --check`** | **PASS (exit `0`)** | Dijalankan pasca-penyuntingan tanpa *whitespace errors* atau *conflict markers*. |

---

## 12. Remaining Risks

1. ~~**Drift Snapshot RTM pada `DUPL.md` §5 (`XDOC-DOC-01`)**~~ — **`MITIGATED / FIXED` (`2026-12-31`):** Paritas `141/141` baris (`0` selisih) terhadap SSOT `traceability-matrix.md v2.4.2` telah dipulihkan.
2. **Belum Dieksekusinya `F01` (`XDOC-EV-01`):** Risiko regresi *runtime* pada isolasi RLS `14` tabel, hosting `/admin`/`/maintenance`, Google OAuth, persistensi *live* `FR-TASK-13`, dan performa browser belum terverifikasi.
3. **Risiko Keamanan Terbuka (`AUD-01`, `AUD-02`, `AUD-03`):** Cookie sesi pengguna biasa tanpa `HttpOnly`, celah `AUD-02`, serta ketiadaan penegakan consent AI Cloud di backend FastAPI tetap menjadi risiko terbuka hingga remediasi teknis pada fase pengembangan berikutnya (ditunda sesuai [OWNER-DECISIONS-2026-12-31.md](OWNER-DECISIONS-2026-12-31.md)).
4. **Ketertinggalan Dokumen Turunan (`DOC-R05`):** Sisa dokumen modular, `test-plan.md`, `test-case.md`, dan register audit (`DOCUMENTATION-AUDIT-REGISTER.md v1.3.7`, `INVENTARIS-DOKUMENTASI.md`) masih tertinggal dari baseline `2026-12-31` (rincian klasifikasi tersedia di [DOC-R05-FOLLOW-UP-2026-12-31.md](DOC-R05-FOLLOW-UP-2026-12-31.md)).

---

## 13. Final Recommendation

1. **Pertahankan seluruh dokumen induk (`SKPL.md v2.5.1`, `DPPL.md v2.5.1`, `DUPL.md v2.6.6`, `traceability-matrix.md v2.4.2`) sebagai acuan utama** dan jangan menurunkan status temuan `AUD-01`, `AUD-02`, `AUD-03`, maupun `F01` tanpa bukti baru.
2. **Tindak lanjuti inventarisasi `DOC-R05` secara bertahap** berdasarkan klasifikasi pada [DOC-R05-FOLLOW-UP-2026-12-31.md](DOC-R05-FOLLOW-UP-2026-12-31.md) (dimulai dari butir *Safe to Fix Now*, diikuti verifikasi teknis terbatas dan pembaruan `DOCUMENTATION-AUDIT-REGISTER.md`). *Catatan: sinkronisasi `DUPL.md` §5 (`XDOC-DOC-01`) telah selesai (`FIXED`).*
3. **Laksanakan paket uji *live* `F01` (`F01-PACK-A..E`)** pada lingkungan staging dan rekonsiliasikan buktinya ke `traceability-matrix.md` dan `DUPL.md`.
4. **Evaluasi kembali item tertunda pada fase pengembangan berikutnya** (`AUD-01`, `AUD-02`, `AUD-03` / `DES-01..12`, `ADR-14`, `ADR-15`) sesuai [OWNER-DECISIONS-2026-12-31.md](OWNER-DECISIONS-2026-12-31.md).
5. **Tunda pemutakhiran `docs/testing/DUPL_PahaMIn_v2.0.0.docx`** hingga seluruh dokumentasi Markdown, pengujian *live* `F01`, final audit selesai, dan ada instruksi eksplisit dari pemilik proyek.
