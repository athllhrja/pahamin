# Indeks Panduan dan Dokumentasi PahaMIn

Folder ini memuat panduan kerja tim, *runbook* penyiapan lokal, panduan pengguna, aturan pemrograman otoritatif (`.cursorrules`), dan acuan visual Figma. Seluruh dokumen spesifikasi kebutuhan, perancangan, diagram, pengujian, ADR, dan tata kelola telah distandarkan ke subfolder terstruktur di bawah `docs/`.

## 1. Isi Folder `docs/panduan/`

- [Panduan Persiapan Tim](Panduan_Persiapan_Tim_Proyek_PahaMIn.md): pembagian tanggung jawab PIC dan persiapan kerja tim awal.
- [Konstruksi, SCM, Pemrograman Defensif, dan Standar Kode](KONSTRUKSI_SCM_DAN_CODE_STANDARD.md): rangkuman materi SCM, pemrograman defensif, dan standar kode tim.
- [Panduan Pengguna Akhir (*End-User Manual*)](USER_MANUAL.md): panduan fitur aplikasi PahaMIn untuk mahasiswa dan administrator.
- [Runbook Instalasi dan Administrasi Lokal](RUNBOOK_LOKAL.md): panduan penyiapan Supabase (`11` migrasi dan `2` Edge Functions), `.env`, Ollama/Gemini, serta menjalankan layanan lokal maupun Docker (baseline aplikasi `v2.1.0`).
- [Panduan Prompt AI](Panduan_Prompt_AI.md): cara memilih prompt peran, menyusun brief, dan memeriksa hasil AI.
- [Acuan UI/UX Figma](UI_DESIGN_REFERENCE.md): aturan penerapan UI sesuai ekspor desain Figma.
- [Aturan Pemrograman dan Arsitektur](.cursorrules): sumber kebenaran lengkap standar penulisan kode dan arsitektur PahaMIn (`AGENTS.md` menunjuk ke berkas ini).

## 2. Dokumentasi Terstandar PahaMIn (`docs/`)

- **Audit dan Kepatuhan:** [`docs/audit/repository-documentation-audit.md`](../audit/repository-documentation-audit.md) | [`docs/audit/editorial-language-audit.md`](../audit/editorial-language-audit.md)
- **Tata Kelola dan Baseline Rilis:** [`docs/governance/RELEASE_BASELINE.md`](../governance/RELEASE_BASELINE.md), [`EDITORIAL_AND_LANGUAGE_POLICY.md`](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md), [`DOCUMENTATION_VERSIONING_POLICY.md`](../governance/DOCUMENTATION_VERSIONING_POLICY.md), [`CHANGE_MANAGEMENT_PROCEDURE.md`](../governance/CHANGE_MANAGEMENT_PROCEDURE.md), [`DOCUMENTATION_REVIEW_CHECKLIST.md`](../governance/DOCUMENTATION_REVIEW_CHECKLIST.md), [`RELEASE_DOCUMENTATION_CHECKLIST.md`](../governance/RELEASE_DOCUMENTATION_CHECKLIST.md), [`TRACEABILITY_MAINTENANCE_GUIDELINES.md`](../governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md)
- **Kebutuhan Sistem (`SKPL v2.1.0`):** [`docs/requirements/SKPL.md`](../requirements/SKPL.md) (`system-scope`, `functional-requirements` [`87 FR`], `non-functional-requirements` [`54 NFR`], `use-case-specification` [`22 UC`], `business-rules` [`25 BR`, `6 DT`, `4 STT`], dan `acceptance-criteria`) | Arsip PRD: [project-requirements.md](../spesifikasi/project-requirements.md)
- **Perancangan Teknis (`DPPL v2.1.0`):** [`docs/design/DPPL.md`](../design/DPPL.md) (`architecture`, `component-design`, `database-design` [`13` tabel], `api-contract`, `process-design`, `security-design`, `ui-design`, `error-handling`, dan `deployment-design`)
- **Diagram Terstruktur:** [`docs/diagrams/`](../diagrams/architecture/system-architecture.md) (`use-case`, `architecture`, `database`, `sequence`, `activity`, `deployment`)
- **Architecture Decision Records (`ADR-01..15`):** [`docs/decisions/architecture-decision-records/README.md`](../decisions/architecture-decision-records/README.md)
- **Pengujian dan Keterlacakan:** [`docs/testing/DUPL.md`](../testing/DUPL.md), [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md), [`test-plan.md`](../testing/test-plan.md), [`test-case.md`](../testing/test-case.md), dan arsip Sprint QA [`docs/qa/README.md`](../qa/README.md)
- **Skrip Verifikasi SQL:** [`backend/supabase/queries/verifikasi_crud_dan_rls.sql`](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) *(saat ini mencakup 6 tabel awal)*
- **Acuan UI/UX dan Prompt Peran:** [`design-brief.md`](../design-reference/design-brief.md), [`figma-exports`](../design-reference/figma-exports/README.md), [`docs/arsip/`](../arsip/Laporan_Responsi_Progress_PahaMIn.md), dan [`docs/prompts/`](../prompts/handoff-scaffolding.md)

## 3. Urutan Membaca

1. Baca [Panduan Persiapan Tim](Panduan_Persiapan_Tim_Proyek_PahaMIn.md) dan [RELEASE_BASELINE.md](../governance/RELEASE_BASELINE.md) untuk memahami pembagian peran dan status rilis terkini.
2. Baca [SKPL.md](../requirements/SKPL.md) dan [DPPL.md](../design/DPPL.md) beserta subdokumen terkait fitur yang dikerjakan.
3. Sebelum mengubah kode, baca `AGENTS.md` serta [.cursorrules](.cursorrules), dan ikuti [Checklist Review Dokumentasi](../governance/DOCUMENTATION_REVIEW_CHECKLIST.md).
4. Untuk tugas UI, rujuk [UI_DESIGN_REFERENCE.md](UI_DESIGN_REFERENCE.md), [design-brief.md](../design-reference/design-brief.md), dan layar di `docs/design-reference/figma-exports/`.
