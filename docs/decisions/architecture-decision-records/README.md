# Indeks Catatan Keputusan Arsitektur (ADR) PahaMIn

**ID Dokumen:** `ADR-IDX-001`  
**Versi:** `2.1.0`  
**Terakhir Diperbarui:** `2026-12-31`\
**Acuan Terkait:** [SKPL.md](../../requirements/SKPL.md) | [DPPL.md](../../design/DPPL.md) | [Kebijakan Editorial](../../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)

Indeks ini memetakan seluruh keputusan arsitektur PahaMIn (`DD-01` s.d. `DD-12` dari `DPPL v1.4`/`v2.0` serta **3 usulan ADR pasca-audit**) agar setiap pilihan desain dan batas penolakan alternatifnya dapat ditelusuri dengan jelas antara keputusan yang sudah diterima (`Accepted`) dan rekomendasi audit yang masih diusulkan (`Proposed`).

| ID ADR | Kode Desain | Judul Keputusan | Status | Tanggal Verifikasi | Berkas |
|---|---|---|---|---|---|
| **ADR-01** | `DD-01` | Pemisahan Jalur CRUD Next.js–Supabase dan Gerbang Layanan SSR Menuju FastAPI AI | `Accepted` | `2026-10-07` *(diperluas `2026-12-26`)* | [ADR-01-crud-and-ai-gateway.md](ADR-01-crud-and-ai-gateway.md) |
| **ADR-02** | `DD-02` | Penerusan JWT Pengguna (RLS Aktif) Tanpa `SUPABASE_SERVICE_ROLE_KEY` di Aplikasi | `Accepted` | `2026-10-07` | [ADR-02-rls-user-jwt-and-no-service-key.md](ADR-02-rls-user-jwt-and-no-service-key.md) |
| **ADR-03** | `DD-03` | Unggah Metadata Terlebih Dahulu dan Validasi Biner PDF di Server | `Accepted` | `2026-10-07` | [ADR-03-upload-receipt-and-binary-validation.md](ADR-03-upload-receipt-and-binary-validation.md) |
| **ADR-04** | `DD-04` | Penyamaran `404 NOT_FOUND` Identik untuk Pencegahan Enumerasi Kepemilikan | `Accepted` | `2026-10-07` | [ADR-04-404-anti-enumeration.md](ADR-04-404-anti-enumeration.md) |
| **ADR-05** | `DD-05` | Pemrosesan PDF Asinkron (`202 Accepted` dan *Polling* Supabase serta Mode Sinkron Opsional) | `Accepted` | `2026-10-07` *(`v1.1.0` sync flag)* | [ADR-05-async-pdf-processing-and-polling.md](ADR-05-async-pdf-processing-and-polling.md) |
| **ADR-06** | `DD-06` | Manajemen State Frontend Berbasis Store Zustand per Domain dan Sesi Cookie SSR | `Accepted` *(klarifikasi `AUD-01` `2026-12-31`)* | `2026-12-20` *(klarifikasi `2026-12-31`)* | [ADR-06-zustand-stores-and-ssr-session.md](ADR-06-zustand-stores-and-ssr-session.md) |
| **ADR-07** | `DD-07` | Abstraksi Dual-Provider `AiClient` (`Ollama` Lokal Default vs `Gemini` Cloud `768d`) | `Accepted` | `2026-12-25` (`v1.1.0`) | [ADR-07-ai-provider-abstraction-and-deployment.md](ADR-07-ai-provider-abstraction-and-deployment.md) |
| **ADR-08** | `DD-08` | Isolasi Autentikasi Panel Administrasi (`/admin`), RPC Terproteksi, dan Edge Function | `Accepted` | `2026-12-26` (`v1.2.0`) | [ADR-08-admin-panel-isolation.md](ADR-08-admin-panel-isolation.md) |
| **ADR-09** | `DD-09` | Pengendalian Konkurensi Penguncian Optimistis (`diperbarui_pada`) dan Anti-Siklus SQL | `Accepted` | `2026-12-26` (`v1.3.0`/`P2`) | [ADR-09-optimistic-locking-and-dag-guard.md](ADR-09-optimistic-locking-and-dag-guard.md) |
| **ADR-10** | `DD-10` | Kunci Transisi Atomik Pemrosesan PDF dan Identitas `embed_provider` / `embed_model` | `Accepted` | `2026-12-26` (`v1.3.0`) | [ADR-10-pdf-state-guard-and-vector-identity.md](ADR-10-pdf-state-guard-and-vector-identity.md) |
| **ADR-11** | `DD-11` | Pipeline RAG Ketat Berambang `0,65`, Sitasi Deterministik, dan Asistensi AI Berpola HITL | `Accepted` | `2026-12-26` (`v1.3.0`/`P2`) | [ADR-11-rag-pipeline-and-hitl-ai-tasks.md](ADR-11-rag-pipeline-and-hitl-ai-tasks.md) |
| **ADR-12** | `DD-12` | Hapus Akun Mandiri Bersih via Edge Function Terisolasi dan Pemicu Notifikasi Idempoten | `Accepted` | `2026-12-26` (`v1.3.0`) | [ADR-12-self-delete-and-idempotent-notifications.md](ADR-12-self-delete-and-idempotent-notifications.md) |
| **ADR-13** | *Audit P4* | Resolusi Kontrak Konfirmasi Draf Tugas (`FR-TASK-13`, Opsi A `Next.js → Supabase`) | `Accepted` | `2026-12-30` | [ADR-13-proposed-tasks-confirm-resolution.md](ADR-13-proposed-tasks-confirm-resolution.md) |
| **ADR-14** | *Audit P4* | Penguatan Gateway, Audit CVE CI, dan Koordinasi Pembatas Laju Lintas-Worker | `Proposed` | `2026-12-27` | [ADR-14-proposed-security-gateway-and-rate-limit-hardening.md](ADR-14-proposed-security-gateway-and-rate-limit-hardening.md) |
| **ADR-15** | *Audit P4* | Jejak Audit Administratif (`audit_admin`) dan Trigger Basis Data untuk `riwayat_aktivitas` | `Proposed` | `2026-12-27` | [ADR-15-proposed-accountability-audit-trails.md](ADR-15-proposed-accountability-audit-trails.md) |
