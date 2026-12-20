# LAPORAN RESPONSI & KESELARASAN PROGRESS PAHAMIN

**Organisasi:** INTERCORP  
**Baseline Acuan:** Project Management Plan (PMP) PahaMIn – Proyek 40 Minggu (Revisi Final) & Project Charter  
**Tanggal pembaruan:** 20 Desember 2026  
**Dasar pemeriksaan:** Inspeksi aktual kode prototipe (`web/`, `api/`, `backend/`) dan dokumentasi pada branch `manajemen-proyek-TIK`

## 1. Ringkasan Eksekutif

Branch `manajemen-proyek-TIK` menyelaraskan seluruh artefak manajemen proyek dan dokumen rekayasa (PRD, SKPL, DPPL, Class Diagram, Design Brief, dan Panduan Tim) dengan baseline **PMP 40 Minggu INTERCORP** pasca-revisi:

- **Keputusan Konsep AI:** Tetap menggunakan pendekatan **Retrieval-Augmented Generation (RAG)** dengan justifikasi akurasi sitasi halaman ≥90%, efisiensi token cloud, latensi ≤5 detik, dan isolasi data per pengguna.
- **Pelatihan & Dukungan AI Tim:** Hanya satu pelatihan wajib yaitu **Pelatihan Penggunaan AI secara Efektif dan Aman (W03)** dengan justifikasi pemberian langganan **ChatGPT Pro gratis** oleh INTERCORP kepada enam anggota tim (Rp0 pada anggaran proyek).
- **Strategi Team Bonding:** Enam mekanisme konkret berbasis tahapan Tuckman (ice-breaking & working agreement W02, 20 pertemuan tatap muka luring, cross-role pairing & sharing ChatGPT Pro, blameless retrospective, peer recognition/Employee of the Month, serta showcase/farewell penutupan).
- **Status Kode Prototipe:** Kode aplikasi di `web/`, `api/`, dan `backend/` dipertahankan tanpa modifikasi sebagai prototipe fungsional awal (Next.js + Supabase SSR/pgvector + FastAPI + Ollama lokal) sebelum adaptasi penuh ke lingkungan target pilot AWS Jakarta (EC2, RDS pgvector, S3, Amazon Bedrock, Cognito, CloudWatch) dan integrasi Midtrans (Free/Plus) sesuai jadwal Construction PMP.

## 2. Pemetaan Status Aktual Prototipe vs Target PMP 40 Minggu

| Area | Status Prototipe Lokal Saat Ini (`web/`, `api/`, `backend/`) | Cakupan Tambahan pada Baseline PMP 40 Minggu |
|---|---|---|
| **Frontend (`web/`)** | Tersedia halaman landing, login, register, Matriks Tugas (`/matrix`), Ruang Paham (`/ruang-paham`), dan Profil (`/profile`). | UI preferensi aksesibilitas lengkap, umpan balik, serta halaman subscription **Free/Plus** dan pembayaran **Midtrans** (WBS 3.5–3.7). |
| **Autentikasi & Otorisasi** | Implementasi prototipe memakai Supabase Auth + `web/proxy.ts` dan verifikasi JWT pada FastAPI. | Target pilot AWS menggunakan layanan keamanan AWS (Cognito, IAM, WAF, Secrets Manager, SSL/TLS). |
| **Database & Storage** | Migrasi SQL prototipe pada `backend/supabase/migrations/` untuk tabel profil, tugas, dokumen, potongan, chat, dan umpan balik dengan RLS & `pgvector`. | Target pilot AWS memakai Amazon RDS for PostgreSQL (`pgvector`, Multi-AZ saat pilot) dan Amazon S3 + AWS Backup. |
| **Ruang Paham (RAG)** | FastAPI menyediakan `/health`, `/documents/process`, `/documents/{document_id}/summary`, dan `/chat` dengan PyMuPDF + Ollama lokal + `pgvector`. | Target pilot AWS mengganti inferensi/embedding lokal ke **Amazon Bedrock** dengan evaluasi mutu sitasi ≥90% dan target AI mulai merespons ≤5 detik. |
| **Subscription & Midtrans** | Belum tersedia pada kode prototipe lokal (`web/` & `api/`). | Paket **Free** (2 PDF & 15 AI/bulan) dan **Plus** (Rp39.000/bulan; 20 PDF & 200 AI/bulan), pembatasan kuota, serta webhook Midtrans (WBS 4.6–4.7, 6.6). |
| **DevOps, QA & Pilot** | Pengujian unit dasar tersedia pada `web/tests/` dan `api/tests/`; belum ada pipeline AWS/CloudWatch aktif. | CI/CD GitHub Actions, CloudWatch monitoring/alert, Security/AI/Performance Testing (25 pengguna bersamaan), UAT (W28), dan Pilot 8 minggu (W30–W37). |

## 3. Kesimpulan & Tindak Lanjut Fase Berikutnya

1. **Artefak Manajemen Proyek & Spesifikasi:** Seluruh dokumen PC, PMP, HR Plan, Diagram (WBS, Gantt 40 Minggu, OBS, Histogram 40 Minggu), Slide Presentasi, PRD, SKPL, DPPL, Class Diagram, dan Panduan Tim pada branch `manajemen-proyek-TIK` telah konsisten dengan baseline 40 minggu INTERCORP.
2. **Eksekusi Konstruksi (W13–W24):** Migrasi layanan data/AI dari prototipe lokal ke AWS Jakarta (RDS pgvector, S3, Amazon Bedrock), penambahan modul kuota Free/Plus, serta integrasi Midtrans dilaksanakan mengikuti jadwal 6 sprint pada PMP.
3. **Verifikasi Mutu (W25–W29):** Seluruh target ISO/IEC 25010:2023 pada Tabel 8 PMP (termasuk akurasi sitasi RAG ≥90%, p95 ≤2,5 detik, uji beban 25 pengguna bersamaan, dan uji sandbox Midtrans) diverifikasi oleh QA Engineer (Bagas Pratama) bersama tim teknis sebelum UAT (W28) dan deployment pilot (W29).
