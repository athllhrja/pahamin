# Prosedur Manajemen Perubahan Dokumentasi & Analisis Dampak

**ID Dokumen:** GOV-CHG-001  
**Versi Dokumen:** 1.0.0  
**Tanggal Ditetapkan:** 2026-12-27  
**Status:** Draft (Menunggu Review Tim)

---

## 1. Alur Tata Kelola Perubahan (*Review & Approval Workflow*)

Setiap perubahan signifikan pada spesifikasi kebutuhan, skema basis data, kontrak API, aturan bisnis, atau mekanisme keamanan wajib mengikuti tahapan berikut tanpa melompati analisis dampak:

1. **Proposed Change (`Draft`):** Pengusul mencatat perubahan kebutuhan/teknis beserta alasan dan ruang lingkup (fitur baru, bug fix berdampak kontrak, atau utang teknis).
2. **Impact Analysis:** Identifikasi dokumen, tabel SQL, endpoint, komponen frontend, dan test case terdampak menggunakan Matriks Dampak pada Bagian 2.
3. **Documentation Update (`In Review`):** Pembaruan dokumen induk dan pendukung yang relevan terlebih dahulu (atau dalam PR yang sama dengan implementasi) tanpa menduplikasi teks secara manual.
4. **Technical Review:** Peninjauan oleh peran Architect / Developer (Next.js, FastAPI, Supabase RLS) untuk memastikan constraint arsitektural PahaMIn tidak dilanggar.
5. **QA Review:** Peninjauan oleh QA Lead untuk memastikan seluruh acceptance criteria terukur, test case tersedia, dan status RTM/DUPL memisahkan uji unit lokal dari verifikasi lingkungan live.
6. **Approval (`Approved`):** Status dokumen hanya boleh diubah menjadi `Approved` setelah peninjauan teknis dan QA selesai secara faktual oleh pihak berwenang; dilarang menuliskan status disetujui secara fiktif.
7. **Merge:** Penggabungan perubahan ke branch aktif setelah seluruh pemeriksaan CI dan cek tautan dokumen lulus.
8. **Release Baseline:** Pencatatan versi aplikasi dan versi dokumen pada [RELEASE_BASELINE.md](RELEASE_BASELINE.md) dan `CHANGELOG.md` saat tag rilis dibuat.

---

## 2. Matriks Analisis Dampak Perubahan (*Change Impact Matrix*)

| Jenis Perubahan | Dokumen yang Wajib Diperiksa & Diperbarui |
|---|---|
| **Business Rule / Scope berubah** | `docs/requirements/system-scope.md`, `business-rules.md`, `acceptance-criteria.md`, `SKPL.md`, `traceability-matrix.md`, `DUPL.md` |
| **Functional Requirement (FR) baru / berubah** | `docs/requirements/SKPL.md`, `functional-requirements.md`, `use-case-specification.md`, `acceptance-criteria.md`, `DPPL.md`, `traceability-matrix.md`, `test-case.md`, `DUPL.md` |
| **Non-Functional Requirement (NFR) baru / berubah** | `docs/requirements/SKPL.md`, `non-functional-requirements.md`, `DPPL.md`, `test-plan.md`, `traceability-matrix.md`, `DUPL.md` |
| **Database Schema / Migration / RLS berubah** | `docs/design/DPPL.md`, `database-design.md`, `docs/diagrams/database/*`, `security-design.md`, `backend/supabase/queries/verifikasi_crud_dan_rls.sql`, `traceability-matrix.md`, `DUPL.md` |
| **API Endpoint / Gateway / RPC / Edge Function berubah** | `docs/design/DPPL.md`, `api-contract.md`, `error-handling.md`, `security-design.md`, `docs/diagrams/sequence/*`, `traceability-matrix.md`, `test-case.md`, `DUPL.md` |
| **Arsitektur Sistem / Provider AI berubah** | `docs/design/DPPL.md`, `architecture.md`, `deployment-design.md`, `docs/diagrams/architecture/*`, `docs/decisions/architecture-decision-records/*` (ADR baru/superseded), `traceability-matrix.md` |
| **Kontrol Keamanan / Privasi berubah** | `docs/requirements/non-functional-requirements.md` (bila menyentuh NFR), `docs/design/security-design.md`, `error-handling.md`, `traceability-matrix.md`, `test-case.md`, `DUPL.md` |
| **UI / Navigasi / Komponen Utama berubah** | `docs/design/ui-design.md`, `component-design.md`, `process-design.md`, `docs/panduan/USER_MANUAL.md` |
| **Test Case / Hasil Eksekusi Pengujian berubah** | `docs/testing/test-plan.md`, `test-case.md`, `DUPL.md`, `traceability-matrix.md` |
| **Rilis Baru Diterbitkan (Tag Git)** | `RELEASE_BASELINE.md`, `CHANGELOG.md`, `README.md`, `docs/panduan/RUNBOOK_LOKAL.md`, `docs/panduan/USER_MANUAL.md` |

---

## 3. Prinsip Menjaga Konsistensi Sumber Tunggal

- Setiap perubahan hanya mengubah detail teknis pada **dokumen pendukung terkait** (misalnya `database-design.md` atau `api-contract.md`), sementara dokumen induk (`SKPL.md` dan `DPPL.md`) memuat ringkasan eksekutif, daftar artefak, dan tautan silang agar tidak timbul salinan ganda yang mudah bertentangan.
- Jika implementasi sementara tertinggal dari rancangan (contoh: `POST /tasks/confirm` belum tersedia di `api/routers/tasks.py`), kontrak wajib ditandai secara eksplisit sebagai `Planned / Client-Fallback-Only`, bukan diklaim aktif.
