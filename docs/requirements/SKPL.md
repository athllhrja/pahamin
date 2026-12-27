# Spesifikasi Kebutuhan Perangkat Lunak (SKPL) PahaMIn

**ID Dokumen:** `REQ-SKPL-001`  
**Judul:** Spesifikasi Kebutuhan Perangkat Lunak PahaMIn (*Dokumen Induk SKPL*)  
**Versi Dokumen:** `2.1.0`  
**Referensi Rilis Aplikasi:** PahaMIn `v2.0.0` *(Commit dan Tag `v2.0.0` dari `37d39cf`: `P0+P1+P2`, `Opsi A`, dan `dashboardAdmin`)*  
**Status:** `Approved` *(Disetujui Pemilik Proyek untuk Target Rilis `v2.0.0` pada `2026-12-27`, dengan Pengecualian Backlog Pasca-`v2.0.0` pada Catatan Revisi)*  
**Peran Penanggung Jawab:** Requirements Engineer dan Arsitek Perangkat Lunak Senior  
**Terakhir Diperbarui:** `2026-12-27`  
**Baseline Referensi:** [Pemetaan Baseline Rilis](../governance/RELEASE_BASELINE.md) | [Kebijakan Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)  
**Dokumen Induk dan Turunan Terkait:**
- [system-scope.md](system-scope.md) — Tujuan bisnis, batasan sistem, aktor, ketergantungan eksternal, asumsi, dan keputusan produk (`KD-01..18`)
- [functional-requirements.md](functional-requirements.md) — Spesifikasi atomik **87 Kebutuhan Fungsional (`FR-*`)**
- [non-functional-requirements.md](non-functional-requirements.md) — Spesifikasi terukur **54 Kebutuhan Nonfungsional (`NFR-*`)**
- [use-case-specification.md](use-case-specification.md) — Spesifikasi terstruktur **22 Kasus Penggunaan (`UC-01..22`)**
- [business-rules.md](business-rules.md) — Katalog **25 Aturan Bisnis (`BR-01..25`)**, 15 analisis *edge-case*, **6 *Decision Table***, dan **4 *State Transition Table***
- [acceptance-criteria.md](acceptance-criteria.md) — Matriks kriteria penerimaan (*acceptance criteria*) teruji per kelompok kebutuhan
- [DPPL.md](../design/DPPL.md) — Dokumen Induk Perancangan Perangkat Lunak (`DPPL`)
- [traceability-matrix.md](../testing/traceability-matrix.md) dan [DUPL.md](../testing/DUPL.md) — Keterlacakan kebutuhan (*requirement traceability*) dan bukti pengujian aktual

---

## Riwayat Revisi

| Versi | Tanggal | Peran / Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `1.0` – `1.3` | 1–7 Okt 2026 | Tim INTERCORP | Penetapan SRS awal, pemecahan atomik FR/NFR, `KD-01..15`, dan delegasi `DD-01..05`. |
| `1.4` | 20–26 Des 2026 | Tim INTERCORP | Baseline historis `v1.0.0`–`v1.2.0` (`59 FR`, `42 NFR`, `15 UC`, `4 BR`). Diarsipkan di [SKPL v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md). |
| `2.0` | 26 Des 2026 | Tim INTERCORP | Ekspansi Blueprint `P0+P1+P2` menjadi `5 BG`, `21 BR`, `87 FR`, `54 NFR`, `22 UC`, `6 DT`, `4 STT`, `KD-16..18`, `DD-09..12`. |
| **`2.1.0`** | **27 Des 2026** | **Requirements Engineer / Auditor dan Pemilik Proyek** | **Restrukturisasi, Sinkronisasi Audit, dan Pengesahan `v2.0.0`:** (1) memecah dokumen ke struktur modular `docs/requirements/` tanpa duplikasi; (2) menyinkronkan implementasi `P0+P1+P2`, `Opsi A`, dan perluasan `dashboardAdmin` (pemantauan dan pemeliharaan) beserta verifikasi *live* Supabase **`14` tabel `rls=true`**, `/admin`, dan `hapus-akun-mandiri`; (3) melengkapi seluruh `UC-01..UC-22`; (4) memperluas `BR-01..25` beserta 15 analisis *edge-case* serta usulan `P4-01..05`; serta (5) menetapkan status `Approved` untuk `v2.0.0` dengan pengecualian backlog terencana pasca-`v2.0.0`. |

---

## 1. Ringkasan Eksekutif dan Struktur Spesifikasi

Dokumen ini menjadi titik masuk utama (*single entry point*) untuk seluruh spesifikasi kebutuhan **PahaMIn (*Partner Belajar Mahasiswa Indonesia*)**. Pemisahan ke tujuh berkas di `docs/requirements/` dilakukan agar spesifikasi kebutuhan, aturan bisnis, kasus penggunaan (*use case*), dan kriteria penerimaan mudah ditelusuri, diaudit, dan dipelihara tanpa menumpuk detail rancangan teknis (yang berada pada [DPPL.md](../design/DPPL.md)).

### 1.1 Peta Artefak Kebutuhan (`REQ-SKPL-001`)

| Komponen Spesifikasi | Jumlah | Status Baseline Saat Ini (`2026-12-27`) | Berkas Rujukan |
|---|---:|---|---|
| **Tujuan Bisnis (`BG-*`)** | 5 | Aktif dan tervalidasi terhadap implementasi `v1.3.0` dan `P2` | [system-scope.md](system-scope.md) |
| **Aturan Bisnis (`BR-*`)** | 25 | `21` berasal dari baseline (`BR-01..21`) dan `4` usulan atau identifikasi celah (`BR-22..25`); terklasifikasi tegas terhadap kode | [business-rules.md](business-rules.md) |
| **Tabel Keputusan dan Status** | 10 | `6` *Decision Table* (`DT-01..06`) dan `4` *State Transition Table* (`STT-01..04`) terkalibrasi terhadap SQL dan FastAPI | [business-rules.md](business-rules.md) |
| **Kebutuhan Fungsional (`FR-*`)** | 87 | Seluruh `87` ID (`v1.4` `59` dan `v2.0` `28`) dipertahankan; dibedakan status rilis `v1.3.0`, `P2` (`v2.0.0`), dan `Partial` | [functional-requirements.md](functional-requirements.md) |
| **Kebutuhan Nonfungsional (`NFR-*`)** | 54 | Seluruh `54` ID dilengkapi target, kondisi ukur, dan status bukti aktual (`Pending Live Verification` ditandai jujur) | [non-functional-requirements.md](non-functional-requirements.md) |
| **Kasus Penggunaan (`UC-*`)** | 22 | Spesifikasi penuh `UC-01..22` (mengisi kekurangan `v2.0` yang sebelumnya hanya merujuk `UC-01..15` di arsip `v1.4`) | [use-case-specification.md](use-case-specification.md) |
| **Kriteria Penerimaan** | 19 grup | Kriteria penerimaan per domain serta pemetaan metode verifikasi (`Unit` vs `Integration` vs `Live`) | [acceptance-criteria.md](acceptance-criteria.md) |

---

## 2. Konvensi Penulisan dan Penandaan Status Implementasi

1. **Penamaan ID:** `FR-<GRUP>-<NN>` (`AUTH`, `TASK`, `ACAD`, `DOC`, `SUM`, `CHAT`, `AI`, `PROF`, `PROD`, `SET`, `UI`, `PRIV`, `ADM`), `NFR-<GRUP>-<NN>` (`PERF`, `SEC`, `NET`, `UX`, `REL`, `PRV`), `BR-<NN>`, `UC-<NN>`, `DT-<NN>`, `STT-<NN>`. ID historis tidak pernah diubah untuk menjaga konsistensi keterlacakan lintas tag Git.
2. **Prioritas MoSCoW:** `Must Have`, `Should Have`, `Could Have`, `Won't Have`.
3. **Status Realisasi Repositori Aktual (Membedakan Kode vs Verifikasi Live):**
   - `Implemented (v1.3.0 Live-Tag Base)` — kode dan pengujian unit tersedia serta diberi tag pada `v1.3.0`; detail *runtime live* tertentu tetap merujuk `DUPL.md`.
   - `Implemented (P2)` — implementasi lengkap dalam rilis `v2.0.0` (`37d39cf`: `web/`, `api/`, `202612260003_p2_features.sql`); bukti verifikasi basis data *live* vs UAT antarmuka per item dirinci pada `DUPL.md` dan `RTM`.
   - `Implemented (Partial)` — sebagian fungsionalitas tersedia dengan keterbatasan faktual tercatat (contoh: `FR-SET-04` bahasa Inggris pada 8 berkas UI, `POST /tasks/confirm` menggunakan mekanisme cadangan lokal).
   - `Pending Live Verification` — kode, skema, dan pengujian *mock* tersedia, sedangkan pembuktian di lingkungan produksi/*live* (misalnya `/admin`, OAuth Google, `pip-audit`, WCAG, dan *benchmark* 100 tugas/5 dokumen) belum dijalankan.
4. **Diagram Konseptual Terkait:**
   - [Diagram Kasus Penggunaan (`UC-01..UC-22`)](../diagrams/use-case/use-case-diagram.md)
   - [Model Konseptual Domain (`ERD Logis`)](../diagrams/database/erd-logical.md)

---

## 3. Batasan Arsitektural dan Ruang Lingkup Ringkas

PahaMIn mempertahankan pemisahan tanggung jawab sistem yang wajib diikuti pada setiap perubahan kebutuhan maupun perancangan:
- **Jalur CRUD Langsung:** Operasi autentikasi, tugas Matriks, perencanaan akademik, kalender, profil, preferensi, notifikasi, riwayat aktivitas, dan metadata dokumen menggunakan jalur `Next.js Frontend ↔ Supabase` melalui `@supabase/ssr` dan *Row Level Security* (`RLS`).
- **Jalur Pemrosesan Cerdas dan PDF:** Ekstraksi teks PyMuPDF, pemecahan teks (*chunking*), vektor semantik (*embedding*) `vector(768)`, pencarian vektor RAG, ringkasan, ekstraksi draf tugas dari PDF, *parsing* kalimat natural, dan rekomendasi prioritas menggunakan jalur `Next.js Server Gateway → FastAPI Backend → AiClient (Ollama lokal default / Gemini cloud alternatif)`.
- **Jalur Operasi Istimewa Terisolasi:** Pembuatan dan penghapusan pengguna oleh Administrator serta penghapusan akun mandiri mahasiswa berjalan di `Supabase Edge Functions` (`admin-pengguna` dan `hapus-akun-mandiri`) tanpa mengekspos `SUPABASE_SERVICE_ROLE_KEY` ke browser, Next.js, atau FastAPI.

Rincian penuh batasan, asumsi, pengecualian ruang lingkup (*Out of Scope*), dan keterlacakan hulu `Business Goal → BR → FR/NFR` dijabarkan pada [system-scope.md](system-scope.md).
