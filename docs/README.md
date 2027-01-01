# Dokumentasi PahaMIn

Indeks utama dokumentasi proyek. Seluruh lokasi folder di bawah `docs/` dipertahankan sesuai keputusan pemilik proyek (`2026-12-31`).

---

## 1. Dokumen Aktif dan Canonical

### Kebutuhan (`docs/requirements/`)

- **Canonical:** [SKPL](requirements/SKPL.md)
- **Supporting:** [System Scope](requirements/system-scope.md) | [Functional Requirements (`87 FR`)](requirements/functional-requirements.md) | [Non-Functional Requirements (`54 NFR`)](requirements/non-functional-requirements.md) | [Use Case Specification (`22 UC`)](requirements/use-case-specification.md) | [Business Rules](requirements/business-rules.md) | [Acceptance Criteria](requirements/acceptance-criteria.md)

### Perancangan, Keputusan Arsitektur, dan Diagram

- **Canonical:** [DPPL](design/DPPL.md)
- **Supporting (`docs/design/`):** [Architecture](design/architecture.md) | [Component Design](design/component-design.md) | [Database Design](design/database-design.md) | [API Contract](design/api-contract.md) | [Process Design](design/process-design.md) | [Security Design](design/security-design.md) | [UI Design](design/ui-design.md) | [Error Handling](design/error-handling.md) | [Deployment Design](design/deployment-design.md)
- **Canonical ADR (`docs/decisions/`):** [Indeks Architecture Decision Records (`ADR-01..15`)](decisions/architecture-decision-records/README.md)
- **Acuan UI Aktif (`docs/design-reference/`):** [Design Brief](design-reference/design-brief.md) | [Ekspor Figma](design-reference/figma-exports/README.md)
- **Diagram Aktif (`docs/diagrams/`):** [System Architecture](diagrams/architecture/system-architecture.md) | [Use Case](diagrams/use-case/use-case-diagram.md) | [ERD Logical](diagrams/database/erd-logical.md) | [ERD Physical](diagrams/database/erd-physical.md) | [Sequence Core Flows](diagrams/sequence/core-flows.md) | [Activity Lifecycles](diagrams/activity/document-and-task-lifecycles.md) | [Deployment](diagrams/deployment/deployment-diagram.md)

### Pengujian (`docs/testing/`)

- **Canonical:** [DUPL Markdown](testing/DUPL.md) | [Traceability Matrix (SSOT RTM)](testing/traceability-matrix.md) | [F01 Live Test Pack](testing/F01-LIVE-TEST-PACK.md) ([Pack A](testing/F01-PACK-A-TASK-RLS.md), [Pack B](testing/F01-PACK-B-RAG-DOCUMENT.md), [Pack C](testing/F01-PACK-C-PERFORMANCE-RELIABILITY.md), [Pack D](testing/F01-PACK-D-UX-ADMIN-OAUTH.md), [Pack E](testing/F01-PACK-E-SECURITY.md))
- **Supporting:** [Test Plan](testing/test-plan.md) | [Test Case](testing/test-case.md)
- **Template historis noncanonical:** [DUPL v2.0.0 (DOCX)](testing/DUPL_PahaMIn_v2.0.0.docx) bukan artefak pengumpulan resmi. Berkas dipertahankan di `docs/testing/` karena masih memuat flowgraph `get_owned_document` yang belum tersedia sebagai aset terpisah; hasil dan status terkini mengikuti [DUPL Markdown canonical](testing/DUPL.md).

### User Manual Canonical (`docs/panduan/`)

- **Canonical:** [User Manual — satu-satunya manual canonical](panduan/USER_MANUAL.md)

### Governance, Panduan, Prompt, dan Audit Aktif

- **Governance (`docs/governance/`):** [Editorial & Language Policy](governance/EDITORIAL_AND_LANGUAGE_POLICY.md) | [Release Baseline](governance/RELEASE_BASELINE.md) | [Versioning Policy](governance/DOCUMENTATION_VERSIONING_POLICY.md) | [Change Management](governance/CHANGE_MANAGEMENT_PROCEDURE.md) | [Review Checklist](governance/DOCUMENTATION_REVIEW_CHECKLIST.md) | [Release Checklist](governance/RELEASE_DOCUMENTATION_CHECKLIST.md) | [Traceability Guidelines](governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md)
- **Audit & Inventaris:** [Documentation Audit Register](audit/DOCUMENTATION-AUDIT-REGISTER.md) | [Owner Decisions (2026-12-31)](audit/OWNER-DECISIONS-2026-12-31.md) | [Inventaris Dokumentasi](INVENTARIS-DOKUMENTASI.md) | [Laporan Cleanup Folder Dokumentasi](audit/DOCUMENTATION-FOLDER-CLEANUP-REPORT-2026-12-31.md)
- **Panduan (`docs/panduan/`):** [Indeks Panduan](panduan/README.md) | [Aturan `.cursorrules`](panduan/.cursorrules) *(lokasi dipertahankan karena dirujuk oleh `AGENTS.md`)* | [Runbook Lokal](panduan/RUNBOOK_LOKAL.md) | [Acuan UI Figma](panduan/UI_DESIGN_REFERENCE.md) | [Konstruksi, SCM & Code Standard](panduan/KONSTRUKSI_SCM_DAN_CODE_STANDARD.md) | [Persiapan Tim](panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.md) | [Panduan Prompt AI](panduan/Panduan_Prompt_AI.md)
- **Prompt Peran AI (`docs/prompts/`):** [The Documenter](prompts/the-documenter.md) | [Handoff Scaffolding](prompts/handoff-scaffolding.md) | [API Designer](prompts/api-designer.md) | [QA Tester](prompts/qa-tester.md) | [Quality Checker](prompts/quality-checker.md) | [Task Breakdown](prompts/task-breakdown.md) | [AI Optimizer](prompts/ai-optimizer.md) | [The Fixer](prompts/the-fixer.md)

---

## 2. Dokumentasi Historis

Berkas berikut tetap dipertahankan di lokasi sekarang untuk konteks, bukti audit, dan kompatibilitas referensi historis sesuai keputusan pemilik proyek. Berkas ini bukan pengganti dokumen canonical aktif di atas.

- **QA Historis (`docs/qa/`):** [Indeks QA historis dan artefaknya](qa/README.md)
- **Spesifikasi Historis (`docs/spesifikasi/`):** [PRD `project-requirements.md`](spesifikasi/project-requirements.md) | [SKPL v1.4](spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md)
- **Perancangan Historis (`docs/perancangan/`):** [DPPL v1.4](perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) | [Class Diagram](perancangan/Class_Diagram_PahaMIn.md) | [Pemodelan Prosedural & Navigasi](perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md)
- **Arsip Awal (`docs/arsip/`):** [Laporan Responsi Progress](arsip/Laporan_Responsi_Progress_PahaMIn.md) | [Konsep Awal PahaMIn](arsip/PahaMIn_Asisten_Produktivitas_dan_Belajar_Mahasiswa.md) | [Backend Requirements Awal](arsip/BACKEND_REQUIREMENTS.md)

---

## 3. Dokumen Superseded / Pointer Kompatibilitas

Berkas berikut berstatus `Superseded` dan dipertahankan hanya untuk menjaga kompatibilitas tautan lama:

- [`user-manual/MANUAL-PENGGUNA.md`](user-manual/MANUAL-PENGGUNA.md) → gunakan [User Manual canonical](panduan/USER_MANUAL.md)
- [`spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md`](spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md) → gunakan [SKPL canonical](requirements/SKPL.md)
- [`perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md`](perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md) → gunakan [DPPL canonical](design/DPPL.md)
- [`qa/DUPL_PahaMIn_INTERCORP.md`](qa/DUPL_PahaMIn_INTERCORP.md) → gunakan [DUPL canonical](testing/DUPL.md)
- [`qa/RTM_PahaMIn.md`](qa/RTM_PahaMIn.md) → gunakan [Traceability Matrix canonical](testing/traceability-matrix.md)
