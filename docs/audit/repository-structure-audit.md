# Laporan Audit Struktur Repositori dan Organisasi Folder PahaMIn (Tahap A dan Tahap B)

**ID Dokumen:** `AUD-STR-001`  
**Versi Dokumen:** `1.1.0`  
**Tanggal Audit:** `2026-12-27`  
**Status:** `Approved` *(Tahap A dan Eksekusi Tahap B Opsi 1 Selesai — Reorganisasi Berkelompok, Pembaruan Referensi, Dokumentasi Pengecualian `M-06`, serta Validasi Menyeluruh Lulus)*  
**Peran Penanggung Jawab:** Arsitek Perangkat Lunak Senior, Pemelihara Repositori, dan Spesialis Manajemen Konfigurasi Perangkat Lunak (SCM)  
**Kebijakan Acuan:** [EDITORIAL_AND_LANGUAGE_POLICY.md](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md) (`GOV-EDT-001`) | [DOCUMENTATION_REVIEW_CHECKLIST.md](../governance/DOCUMENTATION_REVIEW_CHECKLIST.md) (`GOV-CHK-001`) | [the-documenter.md](../prompts/the-documenter.md)

---

## A. Ringkasan Eksekutif (*Executive Summary*)

Audit struktur repositori menyeluruh (**Tahap A**) dan reorganisasi aman terkontrol (**Tahap B — Opsi 1**) telah dilaksanakan terhadap repositori PahaMIn mulai dari direktori root (`c:\Users\Lenov\pahamin`). Inventarisasi awal mencatat **`565` berkas** di luar direktori dependensi/build/cache berskala besar (`.git/`, `node_modules/`, `.next/`, `.venv/`, `__pycache__/`, `.pytest_cache/`), yang terdiri atas **`7`** berkas tingkat root dan **`9`** direktori tingkat atas: `.agent/` (`62`), `.agents/` (`3`), `.github/` (`1`), `.impeccable/` (`2`), `api/` (`33`), `backend/` (`16`), `docs/` (`150`), dan `web/` (`291`). Dari seluruh direktori tersebut, `0` folder ditemukan dalam keadaan kosong sejati, dan `8` artefak lokal/lingkungan (`.env`, `dev-server.log`, `tsconfig.tsbuildinfo`, `next-env.d.ts`, `backend/supabase/.temp/*`, `.impeccable/hook.cache.json`) telah tertangani oleh `.gitignore`.

Secara arsitektural, pemisahan batas utama antara frontend (`web/` Next.js App Router), backend AI (`api/` FastAPI Python), dan basis data (`backend/supabase/`) **sudah sangat baik dan sesuai dengan konvensi masing-masing *framework***. Berdasarkan persetujuan atas proposal **Opsi 1** serta keputusan tindak lanjut **`M-06`**, seluruh langkah Tahap B berikut telah selesai dieksekusi tanpa mengubah logika bisnis, kontrak API, skema basis data, maupun rute publik aplikasi:
1. **Keputusan `M-06` pada `GOV-EDT-001` §3.3:** Format `Implemented (<versi>)` pada [functional-requirements.md](../requirements/functional-requirements.md) dipertahankan dan didokumentasikan sebagai pengecualian resmi pada [EDITORIAL_AND_LANGUAGE_POLICY.md](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md).
2. **Kelompok A (`web/lib/utils/` → `web/lib/tasks/`):** `web/lib/utils/classify-task.ts` beserta `web/lib/utils/__tests__/classify-task.test.ts` dipindahkan ke `web/lib/tasks/` (menghilangkan tabrakan *sibling* dengan `web/lib/utils.ts`), direktori kosong sisa pemindahan dihapus, dan `15` berkas TS/TSX (`14` pemanggil + `1` uji) diperbarui.
3. **Kelompok B (`web/components/pengaturan/` → `web/components/settings/`):** Seluruh `4` berkas di `web/components/pengaturan/` dikonsolidasikan ke `web/components/settings/`, direktori kosong sisa pemindahan dihapus, dan `5` referensi impor diperbarui sambil mempertahankan rute App Router `web/app/pengaturan/`.
4. **Kelompok C (`web/README.md`, Referensi Dokumen Aktif, dan Penahanan Struktur `docs/`):** [`web/README.md`](../../web/README.md) disinkronkan ke kondisi aktual `v2.0.0`, path rujukan pada [test-case.md](../testing/test-case.md) serta [Class_Diagram_PahaMIn.md](../perancangan/Class_Diagram_PahaMIn.md) diperbarui, catatan historis dibiarkan utuh, dan struktur direktori `docs/` tetap dipertahankan (*Opsi 1*).
5. **Validasi Penuh Pascareorganisasi:** Seluruh pemeriksaan backend Python (`compileall` dan `46/46` unittest), frontend (`14/14` Node test, `149/149` Vitest pada `37` berkas, `next typegen`, `tsc --noEmit`, `eslint` `0` error / `3` warning lama, dan `next build` `30/30` rute lokal), pemindaian nol path lama, serta verifikasi tautan dokumentasi (`BROKEN_LINKS = 0`, `BROKEN_ANCHORS = 0`) terkonfirmasi lulus.

---

## B. Struktur Repositori Saat Ini (*Current Repository Structure* — Fase 1)

### B.1 Inventarisasi Menyeluruh Berdasarkan Fungsi Aktual

| Path | Jumlah Berkas | Fungsi Aktual | Kategori | Kondisi | Rekomendasi |
|---|---:|---|---|---|---|
| `/` *(root)* | `7` | Titik masuk dokumentasi proyek (`README.md`, `CHANGELOG.md`), orkestrasi kontainer (`docker-compose.yml`), aturan/instruksi agen (`AGENTS.md`, `.cursorrules`, `skills-lock.json`), dan `.gitignore`. | Konfigurasi, Dokumen Root, dan Pengarah Agen | **Sesuai** *(dengan catatan pointer ganda `.cursorrules`)* | **Pertahankan** |
| `.github/workflows/` | `1` | Pipeline CI GitHub Actions (`ci.yml`: Python `compileall`/`unittest`, Node test, Vitest, `next typegen`, `tsc`, ESLint, `next build`). | CI/CD | **Sesuai** | **Pertahankan** |
| `.agent/` | `62` | Pemasangan *skill* `impeccable` beserta skrip dan referensinya yang dirujuk oleh root `AGENTS.md`. | Perkakas Agen UI/UX | **Sesuai** *(terikat pada `AGENTS.md`)* | **Pertahankan** |
| `.agents/` | `3` | Pemasangan *skill* `web-design-guidelines` dan `hooks.json` yang dirujuk `skills-lock.json` dan `AGENTS.md`. | Perkakas Agen UI/UX | **Sesuai** *(dua akar skill terpisah perlu didokumentasikan)* | **Pertahankan / Tinjau** |
| `.impeccable/` | `2` | Konfigurasi lokal *tool* UI (`config.json`) dan *cache* runtime (`hook.cache.json` diabaikan Git). | Konfigurasi Perkakas | **Sesuai** | **Pertahankan** |
| `web/` *(root)* | `20` | Konfigurasi Next.js/TS/Vitest/ESLint/Docker (`package.json`, `tsconfig.json`, `vitest.config.mts`, `components.json`, `proxy.ts`, `Dockerfile`, `.env.example`), catatan lokal (`README.md`), serta artefak lokal terabaikan (`dev-server.log`, `.env.local`, `next-env.d.ts`, `tsconfig.tsbuildinfo`). | Frontend Konfigurasi | **Sesuai** *(diperbarui dari kondisi awal `v0.3.0` pada Tahap B)* | **Dipertahankan dan Diperbarui** (`web/README.md` sinkron ke `v2.0.0`) |
| `web/app/` | `47` | Rute Next.js App Router (halaman UI privat/publik, `loading.tsx`, Server Actions admin/profil, serta Route Handler `/api/ai/*`, `/api/tasks/*`, `/auth/callback`). *(Catatan: rute `[document_id]` berisi `route.ts`)* | Frontend Routing dan API Gateway | **Sesuai Konvensi Next.js** *(rute `/pengaturan` dan `/settings` terikat URL publik)* | **Dipertahankan** *(impor halaman `/pengaturan/chat` disesuaikan ke `@/components/settings/`)* |
| `web/components/` | `142` | Komponen UI per domain: `academic/`, `activity/`, `admin/`, `auth/`, `calendar/`, `layout/`, `matrix/`, `productivity/`, `profile/`, `providers/`, `ruang-paham/`, `sections/`, `settings/` *(kini menampung eks `pengaturan/`)*, `tasks/`, dan `ui/` (`ui/icons/`), beserta uji unit `__tests__/`. | Frontend UI | **Sesuai** *(konsolidasi `pengaturan/` ke `settings/` selesai pada Tahap B; `tasks/` sengaja berfungsi sebagai widget bersama)* | **Selesai Dikonsolidasikan** (`pengaturan/` → `settings/`) |
| `web/content/` | `1` | Data konten statis halaman depan (`landing.ts`). | Frontend Konten | **Sesuai** | **Pertahankan** |
| `web/lib/` | `68` | Utilitas dan logika klien/server (`activity/`, `admin/`, `ai/`, `hooks/`, `i18n/`, `notifications/`, `productivity/`, `profile/`, `schemas/`, `stores/`, `supabase/`, `tasks/`, ditambah `api.ts`, `authApi.ts`, `utils.ts`, `validators.ts`). | Frontend Logika dan State | **Sesuai** *(tabrakan awal `web/lib/utils.ts` vs `web/lib/utils/` selesai dibereskan pada Tahap B)* | **Selesai Dipindahkan** (`web/lib/utils/classify-task.ts` → `web/lib/tasks/`) |
| `web/public/` | `10` | Aset statis gambar publik (`logo_pahamin.png`, `images/*`). | Frontend Aset Statis | **Sesuai** *(ada `logo_pahamin.png` dan `images/logo.svg` dengan format berbeda)* | **Pertahankan** |
| `web/tests/` | `2` | Pengujian integrasi ringan `node:test` (`ruang-paham.test.mjs`) dan *mock* `mocks/server-only.ts`. | Frontend Pengujian Integrasi | **Sesuai** *(Vitest ko-lokasi di `__tests__/`, Node test di `tests/`)* | **Pertahankan** |
| `web/types/` | `1` | Kontrak tipe domain TypeScript bersama (`domain.ts`). | Frontend Tipe | **Sesuai** | **Pertahankan** |
| `api/` | `33` | Backend AI FastAPI terstruktur modular: `main.py`, `schemas.py`, `clients/` (`4`), `core/` (`3`), `routers/` (`5`), `services/` (`5`), `tests/` (`7`), plus konfigurasi Docker/Vercel (`Dockerfile`, `vercel.json`, `.env.example`) dan `.env` terabaikan. | Backend AI | **Sesuai Konvensi FastAPI** | **Pertahankan** |
| `backend/supabase/` | `16` | Skema SQL `migrations/` (`11`), Deno Edge Functions `functions/` (`2`), kueri verifikasi `queries/` (`1`), dan `.temp/` (`2` berkas CLI lokal terabaikan `.gitignore`). | Basis Data dan Edge Functions | **Sesuai** | **Pertahankan** |
| `docs/requirements/` | `7` | Dokumen kebutuhan aktif terstandar (`SKPL.md`, `system-scope.md`, `functional-requirements.md`, `non-functional-requirements.md`, `use-case-specification.md`, `business-rules.md`, `acceptance-criteria.md`). | Dokumentasi Kebutuhan | **Sesuai** | **Pertahankan** |
| `docs/design/` | `10` | Dokumen perancangan teknis aktif terstandar (`DPPL.md`, `architecture.md`, `component-design.md`, `database-design.md`, `api-contract.md`, `process-design.md`, `security-design.md`, `ui-design.md`, `error-handling.md`, `deployment-design.md`). | Dokumentasi Perancangan | **Sesuai** | **Pertahankan** |
| `docs/diagrams/` | `7` | Diagram Mermaid terstruktur berdasarkan kategori (`use-case/`, `architecture/`, `database/`, `sequence/`, `activity/`, `deployment/`). | Dokumentasi Diagram | **Sesuai** | **Pertahankan** |
| `docs/decisions/` | `16` | Catatan keputusan arsitektur (`architecture-decision-records/README.md` dan `ADR-01` s.d. `ADR-15`). | Dokumentasi ADR | **Sesuai** | **Pertahankan** |
| `docs/testing/` | `4` | Dokumen pengujian aktif terstandar (`DUPL.md`, `test-plan.md`, `test-case.md`, `traceability-matrix.md`). | Dokumentasi Pengujian | **Sesuai** | **Pertahankan** |
| `docs/governance/` | `7` | Kebijakan tata kelola, bahasa/editorial (`GOV-EDT-001`), versi, daftar periksa PR/rilis, baseline rilis, dan keterlacakan. | Dokumentasi Tata Kelola | **Sesuai** | **Pertahankan** |
| `docs/audit/` | `3` | Laporan audit repositori, audit editorial awal, audit integritas pascapenyuntingan *(ditambah `repository-structure-audit.md` setelah laporan ini disimpan)*. | Dokumentasi Audit | **Sesuai** | **Pertahankan** |
| `docs/design-reference/` | `33` | Panduan visual `design-brief.md` dan `32` berkas ekspor Figma (`31` PNG + `README.md`) di `figma-exports/`. | Referensi Desain UI | **Sesuai** | **Pertahankan** |
| `docs/prompts/` | `8` | Prompt peran agen AI (`the-documenter.md`, `handoff-scaffolding.md`, `api-designer.md`, `qa-tester.md`, `quality-checker.md`, `task-breakdown.md`, `ai-optimizer.md`, `the-fixer.md`). | Instruksi Agen AI | **Sesuai** *(berpasangan dengan `docs/panduan/Panduan_Prompt_AI.md`)* | **Pertahankan** |
| `docs/panduan/` | `17` | Berisi `.cursorrules`, `README.md`, `USER_MANUAL.md`, `RUNBOOK_LOKAL.md`, `UI_DESIGN_REFERENCE.md`, `KONSTRUKSI_SCM_DAN_CODE_STANDARD.md`, `Panduan_Persiapan_Tim_Proyek_PahaMIn.md`, `Panduan_Prompt_AI.md`, dan `assets/` (`8` PNG). | Panduan Campuran (Pengguna, Pengembang, Aturan, Tim) | **Tumpang Tindih Peran** | **Tinjau Pemisahan** *(lihat Opsi Tahap B)* |
| `docs/spesifikasi/` | `3` | Berisi PRD aktif (`project-requirements.md`), pengalihan `Superseded` (`SKPL_v2.0.md`), dan arsip `v1.4` (`SKPL_v1.4.md`). | Dokumentasi Campuran Aktif dan Historis | **Tidak Konsisten** (dokumen aktif bercampur arsip historis) | **Pindahkan / Arsipkan pada Tahap B** |
| `docs/perancangan/` | `4` | Berisi pemodelan aktif (`Class_Diagram_PahaMIn.md`, `Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`), pengalihan `Superseded` (`DPPL_v2.0.md`), dan arsip `v1.4` (`DPPL_v1.4.md`). | Dokumentasi Campuran Aktif dan Historis | **Tidak Konsisten** (aktif bercampur arsip; penamaan *PascalCase*) | **Pindahkan / Arsipkan pada Tahap B** |
| `docs/qa/` | `29` | Berisi `README.md`, `2` pengalihan `Superseded`, `4` arsip `sprint-0..3`, `5` catatan historis `Historical Baseline / Archived`, dan `17` gambar bukti uji di `assets/` serta `assets/oo-metric/`. | Dokumentasi QA Historis dan Aset Bukti | **Tumpang Tindih** (aset bukti aktif dipakai `DUPL.md` berada di folder historis `qa/`) | **Tinjau Pemisahan Aset vs Arsip** |
| `docs/arsip/` | `3` | Dokumen konsep awal pra-integrasi (`BACKEND_REQUIREMENTS.md`, `Laporan_Responsi_Progress_PahaMIn.md`, `PahaMIn_Asisten_...md`). | Arsip Historis | **Belum Menampung Semua Arsip** (`v1.4` dan `sprint-*` masih terpisah) | **Pertahankan / Konsolidasi Arsip** |

### B.2 Ringkasan Artefak Hasil *Build*, Dependensi, Log, dan Sementara
Seluruh direktori dependensi, *build*, dan sementara berikut terdeteksi pada sistem berkas lokal dan **sudah tercakup dalam `.gitignore`**:
- Dependensi dan lingkungan virtual: `web/node_modules/`, `api/.venv/`.
- Keluaran *build* dan kompilasi: `web/.next/`, `web/tsconfig.tsbuildinfo`, `web/next-env.d.ts`, `api/**/__pycache__/`, `.pytest_cache/`.
- Log dan berkas runtime sementara: `web/dev-server.log`, `backend/supabase/.temp/` (`cli-latest`, `linked-project.json`), `.impeccable/hook.cache.json`.
- Rahasia lingkungan lokal: `web/.env.local`, `api/.env`.

---

## C. Temuan Struktural (*Structural Findings* — Fase 2)

Evaluasi berdasarkan prinsip *Separation of Concerns*, *Single Responsibility Principle* (SRP), *High Cohesion*, *Low Coupling*, konvensi penamaan, dan keterlacakan:

### Prioritas Tinggi (Struktural dan Keterlacakan `docs/`)
1. **Tumpang Tindih Folder Kebutuhan/Perancangan/QA Lama vs Terstandar (`docs/spesifikasi/`, `docs/perancangan/`, `docs/qa/`):**
   - `docs/spesifikasi/` menyimpan dokumen PRD aktif (`project-requirements.md`) sekaligus pengalihan usang dan baseline historis `v1.4`, sementara dokumen kebutuhan standar telah berada di `docs/requirements/`.
   - `docs/perancangan/` menyimpan dua artefak pemodelan aktif penting (`Class_Diagram_PahaMIn.md`, `Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`) bersebelahan dengan `DPPL_v1.4.md` dan `DPPL_v2.0.md`, terpisah dari `docs/design/` dan `docs/diagrams/`.
   - `docs/qa/` menampung arsip sprint dan catatan QA historis, **namun** subdirektori `docs/qa/assets/` (`17` tangkapan layar termasuk bukti `/admin` `2026-12-27`) masih menjadi sumber gambar aktif yang ditautkan oleh `docs/testing/DUPL.md`.
2. **Campuran Tanggung Jawab di dalam `docs/panduan/`:**
   - Satu folder `docs/panduan/` menampung lima fungsi berbeda: dokumentasi pengguna akhir (`USER_MANUAL.md` + `assets/`), panduan operasi administrator (`RUNBOOK_LOKAL.md`), aturan standar pemrograman otoritatif (`.cursorrules`), panduan visual (`UI_DESIGN_REFERENCE.md`), orientasi tim/kuliah (`Panduan_Persiapan_Tim_Proyek_PahaMIn.md`, `KONSTRUKSI_SCM_DAN_CODE_STANDARD.md`), serta panduan memakai prompt AI (`Panduan_Prompt_AI.md`).

### Prioritas Sedang (Organisasi Modul `web/` dan Konfigurasi Root)
3. **Tabrakan Nama Berkas vs Direktori pada `web/lib/utils.ts` dan `web/lib/utils/` *(Terselesaikan pada Tahap B)*:**
   - Pada inventarisasi awal (`web/lib/`), berkas [`utils.ts`](../../web/lib/utils.ts) (diekspor oleh `web/components.json` sebagai `"utils": "@/lib/utils"`) berdampingan dengan direktori `web/lib/utils/` yang berisi `classify-task.ts`. Pemindahan `classify-task.ts` dan berkas ujinya ke [`web/lib/tasks/classify-task.ts`](../../web/lib/tasks/classify-task.ts) serta penghapusan direktori kosong `web/lib/utils/` telah menuntaskan konflik *sibling* ini.
4. **Pemisahan Komponen Pengaturan pada `web/components/pengaturan/` vs `web/components/settings/` *(Terselesaikan pada Tahap B)*:**
   - Evaluasi aktual menunjukkan [`settings-view.tsx`](../../web/components/settings/settings-view.tsx) sudah mengimpor `ExplanationStyleList` dari `@/components/pengaturan/` dan seluruh `4` berkas di `web/components/pengaturan/` menangani preferensi gaya penjelasan (*Settings / Explanation Style*). Keempat berkas tersebut telah dikonsolidasikan ke `web/components/settings/`, sementara rute publik `/pengaturan` dan `/pengaturan/chat` tetap dipertahankan.
5. **Instruksi Agen AI Tersebar di Root (`AGENTS.md`, `.cursorrules`, `.agent/`, `.agents/`, `web/AGENTS.md`, `web/CLAUDE.md`):**
   - `.cursorrules` di root hanya berupa penunjuk satu baris ke `docs/panduan/.cursorrules`, sementara `AGENTS.md` juga menunjuk ke `docs/panduan/.cursorrules` sekaligus mengelola *skill* di dua folder mirip (`.agent/` dan `.agents/`). Adapun ketertinggalan isi [`web/README.md`](../../web/README.md) (`v0.3.0` dan catatan CORS lama) **telah diselesaikan pada Tahap B**.

### Pengecualian Penting (Terlihat Serupa, Tetap Wajib Dipisahkan)
- **`web/components/tasks/` vs `web/components/matrix/`:** **TIDAK redundan.** Inspeksi impor membuktikan `web/components/tasks/` (`DeadlineCalendar`, `DeadlinePicker`, `QuadrantPicker`, `PastDeadlineConfirmDialog`, `calendar-grid.ts`) dipakai bersama oleh tiga modul berbeda (`academic/`, `matrix/`, dan `ruang-paham/`), sedangkan `web/components/matrix/` berisi UI khusus halaman Matriks. Pemindahan atau penggabungan paksa justru melanggar *High Cohesion*.
- **`web/app/pengaturan/` vs `web/app/settings/`:** **Wajib dipertahankan pada App Router.** Nama direktori di `web/app/` menentukan rute URL publik (`/pengaturan/chat` dan `/settings`), dan seluruh tautan navigasi/uji/dokumen (`FR-SET-01`) bergantung padanya.
- **`web/app/api/ai/extract-tasks/[document_id]/` dan `web/app/api/ai/summary/[document_id]/`:** Keduanya **tidak kosong**; masing-masing berisi `route.ts` untuk endpoint dinamis Next.js Route Handler.
- **`api/` dan `backend/supabase/`:** Struktur `clients/`, `core/`, `routers/`, `services/`, `tests/` serta `migrations/`, `functions/`, `queries/` sudah bersih, berkohesi tinggi, dan mengikuti standar ekosistem Python/Supabase tanpa tumpang tindih.

---

## D. Rancangan Struktur Target (*Target Repository Structure* — Fase 3)

Sesuai arahan kehati-hatian agar tidak memaksakan *monorepo* buatan atau mengubah struktur internal Next.js dan FastAPI yang sudah baku, rancangan target disajikan dalam **dua pilihan terkontrol** untuk Tahap B:

### D.1 Pohon Direktori Target yang Disetujui dan Diterapkan (Opsi 1 — Rekomendasi Aman)

Prinsip utama: mempertahankan struktur `api/`, `backend/`, `web/app/`, dan pohon terstandar `docs/` (`requirements/`, `design/`, `diagrams/`, `decisions/`, `testing/`, `governance/`, `audit/`, `design-reference/`, `prompts/` serta folder historis/pendukung yang sudah ada), sambil menuntaskan reorganisasi aman `web/lib/tasks/` + `web/components/settings/` dan memperbarui `web/README.md` serta rujukan aktif terkait:

```text
pahamin/
├── .github/workflows/ci.yml        # Pipeline CI tunggal
├── .agent/                         # Skill terpasang pihak ketiga (impeccable)
├── .agents/                        # Skill terpasang (web-design-guidelines) & hooks
├── .impeccable/                    # Konfigurasi perkakas UI lokal
├── .cursorrules                    # Penunjuk root -> docs/panduan/.cursorrules
├── AGENTS.md                       # Instruksi induk agen AI (tetap merujuk .cursorrules & GOV-EDT-001)
├── CHANGELOG.md
├── README.md
├── docker-compose.yml
├── skills-lock.json
├── api/                            # Backend AI FastAPI (dipertahankan apa adanya)
│   ├── clients/
│   ├── core/
│   ├── routers/
│   ├── services/
│   ├── tests/
│   ├── main.py, schemas.py, requirements.txt, Dockerfile, vercel.json
├── backend/                        # Basis data Supabase & Deno Edge Functions (dipertahankan apa adanya)
│   └── supabase/
│       ├── functions/              # admin-pengguna, hapus-akun-mandiri
│       ├── migrations/             # 11 migrasi SQL kronologis
│       └── queries/                # Skrip verifikasi RLS/CRUD SQL
├── web/                            # Frontend Next.js App Router
│   ├── app/                        # Rute & API gateway (dipertahankan apa adanya)
│   ├── components/
│   │   ├── settings/               # Terkonsolidasi: preferensi + chat-style (eks pengaturan/)
│   │   ├── tasks/                  # Dipertahankan: widget bersama (picker kalender/kuadran)
│   │   └── ...                     # Domain lain tetap terpisah jelas
│   ├── content/
│   ├── lib/
│   │   ├── tasks/                  # Menampung classify-task.ts (+ __tests__) bersama parse-tasks.ts
│   │   ├── utils.ts                # Bebas tabrakan direktori utils/
│   │   └── ...
│   ├── public/
│   ├── tests/
│   └── types/
└── docs/
    ├── requirements/               # Kebutuhan aktif (SKPL, FR, NFR, UC, BR, Scope, AC)
    ├── design/                     # Perancangan teknis aktif (DPPL + 9 subdokumen)
    ├── diagrams/                   # Diagram Mermaid per kategori
    ├── decisions/architecture-decision-records/ # ADR-01..15
    ├── testing/                    # DUPL, test-plan, test-case, RTM
    ├── governance/                 # Kebijakan, editorial (GOV-EDT-001), checklist PR/rilis, baseline
    ├── audit/                      # Seluruh laporan audit repositori, editorial, integritas, struktur
    ├── design-reference/           # design-brief.md & figma-exports/
    ├── prompts/                    # Role prompt + Master Prompt Dokumentasi
    ├── panduan/                    # Panduan pengguna, runbook lokal, aturan kode (.cursorrules), tim
    ├── spesifikasi/                # PRD project-requirements.md (Opsi 1 tetap) / arsip & redirect v1.4/v2.0
    ├── perancangan/                # Pemodelan OO & DFD/Navigasi aktif (Opsi 1 tetap) / redirect v1.4/v2.0
    ├── qa/                         # Indeks QA historis, sprint-0..3, screenshot bukti (assets/)
    └── arsip/                      # Arsip historis awal
```

### D.2 Opsi Konsolidasi `docs/` Lebih Lanjut (Opsi 2 — Membutuhkan Persetujuan Perubahan Referensi Lintas Dokumen)
Apabila pemilik proyek menginginkan struktur `docs/` paling bersih tanpa dokumen aktif tersisa di `spesifikasi/` dan `perancangan/`:
- Pindahkan dokumen **aktif** [`docs/spesifikasi/project-requirements.md`](../spesifikasi/project-requirements.md) ke `docs/requirements/project-requirements.md`.
- Pindahkan [`Class_Diagram_PahaMIn.md`](../perancangan/Class_Diagram_PahaMIn.md) dan [`Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md) ke `docs/design/` (atau subdirektori `docs/design/models/`).
- Pindahkan [`Panduan_Prompt_AI.md`](../panduan/Panduan_Prompt_AI.md) ke `docs/prompts/README.md` (menjadikan `docs/prompts/` mandiri lengkap dengan panduan pemakaiannya).
- Satukan aset bukti uji aktif `docs/qa/assets/` ke `docs/testing/assets/`, lalu konsolidasikan dokumen historis murni (`*_v1.4.md`, `sprint-*`, snapshot QA non-sprint) ke `docs/arsip/` (dengan atau tanpa berkas pengalihan tipis agar tautan historis pada `CHANGELOG.md` dan tag rilis lama tetap terjaga).
- **Alasan Pemisahan Opsi:** Pemindahan berkas di `docs/` memengaruhi **`~39` berkas** yang saat ini memuat tautan relatif ke folder-folder tersebut, sehingga membutuhkan penyuntingan tautan massal dan peninjauan jejak histori `CHANGELOG.md`.

---

## E. Catatan Perubahan (*Change Log*)

### E.1 Perubahan pada Tahap A (Audit dan Proposal)
- **Jumlah berkas sumber/konfigurasi yang dipindahkan, diganti nama, atau dihapus:** **`0`** (sesuai ketentuan wajib Tahap A).
- **Berkas laporan yang dibuat:** [`docs/audit/repository-structure-audit.md`](repository-structure-audit.md).

### E.2 Perubahan Aktual pada Tahap B (Opsi 1 dan Keputusan `M-06`)

| Berkas / Folder Awal | Berkas / Folder Baru | Jenis Perubahan | Alasan Arsitektural |
|---|---|---|---|
| `docs/governance/EDITORIAL_AND_LANGUAGE_POLICY.md` (§3.3) | `docs/governance/EDITORIAL_AND_LANGUAGE_POLICY.md` (§3.3) | Penambahan Kebijakan Pengecualian Resmi (`M-06`) | Mendokumentasikan konvensi `Implemented (<versi>)` pada `functional-requirements.md` sebagai pengecualian resmi agar riwayat versi implementasi tidak hilang. |
| `web/lib/utils/classify-task.ts` dan `web/lib/utils/__tests__/classify-task.test.ts` | `web/lib/tasks/classify-task.ts` dan `web/lib/tasks/__tests__/classify-task.test.ts` | Pemindahan Modul + Penghapusan Direktori Kosong Sisa | Menghilangkan tabrakan *sibling* dengan `web/lib/utils.ts` sekaligus menyatukan fungsi tenggat/klasifikasi ke domain `web/lib/tasks/`. |
| `15` berkas TS/TSX pemanggil dan penguji `classify-task` (`ai-recommend-dialog.tsx`, `manual-task-form.tsx`, `task-card-meta.tsx`, `task-card.tsx`, `task-review-card.tsx`, `calendar-grid.ts`, `deadline-calendar.tsx`, `deadline-picker.tsx`, `reminders.ts`, `stats.ts`, `matrix-store.ts`, `notification-store.ts`, `ruang-paham-store.ts`, `parse-tasks.ts`, `classify-task.test.ts`) | Sama (`web/components/*`, `web/lib/*`) | Pembaruan Path Impor (`@/lib/utils/classify-task` → `@/lib/tasks/classify-task`) | Memastikan resolusi modul dan pengujian unit tetap valid pascapemindahan Kelompok A. |
| `web/components/pengaturan/` (`chat-settings-view.tsx`, `explanation-style-list.tsx`, `style-option-card.tsx`, `__tests__/explanation-style-list.test.tsx`) | `web/components/settings/` (`chat-settings-view.tsx`, `explanation-style-list.tsx`, `style-option-card.tsx`, `__tests__/explanation-style-list.test.tsx`) | Konsolidasi Domain Komponen + Penghapusan Direktori Kosong Sisa | Menyatukan UI preferensi gaya chat dengan modul `settings/` setelah terverifikasi berbagi domain dan sudah diimpor oleh `settings-view.tsx`, sambil tetap menjaga rute publik `web/app/pengaturan/`. |
| `5` berkas TS/TSX terkait `pengaturan` (`web/app/pengaturan/chat/page.tsx`, `web/components/settings/settings-view.tsx`, `chat-settings-view.tsx`, `explanation-style-list.tsx`, `__tests__/explanation-style-list.test.tsx`) | Sama | Pembaruan Path Impor (`@/components/pengaturan/` → `@/components/settings/`) | Memastikan rute `/pengaturan/chat`, halaman `/settings`, dan Vitest ko-lokasi terhubung bersih pascapemindahan Kelompok B. |
| `web/README.md` | `web/README.md` | Pembaruan Teks Dokumen (`v0.3.0` → `v2.0.0`) | Menyinkronkan daftar rute App Router dan gateway `/api/*`, skrip uji (`npm test`, `node --test`, `next typegen`, `tsc`, `eslint`, `build`), penjelasan arsitektur gateway tanpa `CORSMiddleware` untuk peramban, serta tautan ke `SKPL.md`, `DPPL.md`, `RUNBOOK_LOKAL.md`, `GOV-EDT-001`, dan `GOV-CHK-001`. |
| `docs/testing/test-case.md` (`TC-WEB-MAT`, `TC-WEB-SETPRIV`) dan `docs/perancangan/Class_Diagram_PahaMIn.md` (§8.4) | Sama | Pembaruan Rujukan Path Dokumen Aktif | Memperbarui daftar berkas uji Vitest dan direktori komponen `FeedbackService` (`web/components/settings/*`) tanpa mengubah makna spesifikasi maupun mengedit dokumen historis. |

### E.3 Catatan Mekanisme Pemindahan Git pada Lingkungan Eksekusi
Di dalam lingkungan *sandbox* standar, perintah `git mv` gagal membuat berkas kunci `.git/index.lock` (`Permission denied`). Seluruh pemindahan berkas Kelompok A dan Kelompok B dieksekusi dengan `Move-Item` disertai pembersihan direktori kosong sisa pemindahan setelah seluruh berkas di dalamnya terverifikasi berpindah (`0` berkas sumber atau dokumen dihapus). Pada *working tree* Git, berkas-berkas tersebut tampak sebagai pasangan `D` (path lama) dan `??` (path baru) hingga proses `git add` dijalankan agar Git mencatat riwayat *rename*.

*(Catatan: Opsi 2 untuk konsolidasi penuh subdirektori `docs/` tetap **tidak dieksekusi** pada tahap ini sesuai keputusan menyetujui Opsi 1.)*

---

## F. Analisis Dampak Dependensi (*Dependency Impact Analysis*)

Hasil verifikasi dampak aktual setelah seluruh perubahan Tahap B diterapkan:

1. **Dampak pada Frontend (`web/`):**
   - **Kelompok A (`classify-task`):** Memengaruhi **`2` berkas dipindahkan** dan **`15` berkas TS/TSX pembaruan impor** (`14` berkas produksi/store/utilitas + `1` berkas uji `web/lib/tasks/__tests__/classify-task.test.ts`). Alias `"utils": "@/lib/utils"` pada `web/components.json` tetap menunjuk bersih ke [`web/lib/utils.ts`](../../web/lib/utils.ts).
   - **Kelompok B (`pengaturan` → `settings`):** Memengaruhi **`4` berkas dipindahkan** dan **`5` berkas TS/TSX pembaruan impor** ([`web/app/pengaturan/chat/page.tsx`](../../web/app/pengaturan/chat/page.tsx), [`settings-view.tsx`](../../web/components/settings/settings-view.tsx), [`chat-settings-view.tsx`](../../web/components/settings/chat-settings-view.tsx), `explanation-style-list.tsx`, dan `explanation-style-list.test.tsx`). Rute URL publik (`/pengaturan`, `/pengaturan/chat`, `/settings`) tidak berubah.
   - **Pemeriksaan path lama lintas kode:** Pemindaian pada `web/`, `api/`, `backend/`, `.github/`, `README.md`, `CHANGELOG.md`, dan `docker-compose.yml` mengonfirmasi **`0` referensi tersisa** ke `lib/utils/classify-task` ataupun `components/pengaturan`.
2. **Dampak pada Backend (`api/` dan `backend/`):**
   - **`0` perubahan berkas maupun impor**; seluruh skrip Python `api/`, `Dockerfile`, `api/vercel.json`, dan urutan migrasi `backend/supabase/migrations/` tetap utuh.
3. **Dampak pada CI/CD dan Docker (`.github/workflows/ci.yml`, `docker-compose.yml`):**
   - **`0` perubahan definisi workflow maupun kontainer**; seluruh langkah CI (`unittest`, `node --test`, `npm test`, `next typegen`, `tsc`, `eslint`, `next build`) berjalan normal dengan konfigurasi yang ada.
4. **Dampak pada Dokumentasi (`docs/` dan `web/README.md`):**
   - Selain pembaruan `web/README.md`, [`EDITORIAL_AND_LANGUAGE_POLICY.md`](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md) (`M-06`), dan laporan audit ini, hanya **`2` dokumen aktif** yang memerlukan penyesuaian path ([`test-case.md`](../testing/test-case.md) dan [`Class_Diagram_PahaMIn.md`](../perancangan/Class_Diagram_PahaMIn.md)). Catatan perubahan historis ([`DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md`](../qa/DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md)) tetap dipertahankan sebagaimana aslinya tanpa penyuntingan retroaktif.

---

## G. Hasil Validasi (*Validation Results*)

### G.1 Validasi Dasar Tahap A

| Pemeriksaan | Perintah / Mekanisme | Hasil Aktual | Keterangan |
|---|---|---|---|
| **Inventarisasi Berkas dan Direktori** | Pemindaian Python (`Path.rglob`) dan PowerShell (`Get-ChildItem`) di root, `api/`, `backend/`, `docs/`, `web/` | **Selesai** (`565` berkas terdata di luar cache/dependensi raksasa; `0` berkas hilang/berubah akibat audit) | Pemetaan fungsi aktual sebelum usulan pemindahan. |
| **Pemeriksaan Direktori Kosong** | Pemeriksaan Python atas seluruh subdirektori di luar `.git/`, `node_modules/`, `.venv/`, `.next/` | **`0` direktori kosong sejati** | Mengonfirmasi rute dinamis `[document_id]` di `web/app/api/ai/` masing-masing terisi `route.ts`. |
| **Status `.gitignore` dan Artefak Sementara** | `git status --ignored -s` | **Terverifikasi** (`8` artefak lokal seperti `dev-server.log`, `tsconfig.tsbuildinfo`, `.temp/`, `.env*` diabaikan Git) | Tidak ada artefak cache atau secret `.env` yang terlacak Git. |

### G.2 Validasi Bertahap Kelompok A dan Kelompok B (Tahap B)

| Tahapan | Pemeriksaan yang Dijalankan | Hasil Aktual |
|---|---|---|
| **Setelah Kelompok A** (`classify-task` → `web/lib/tasks/`) | Pemindaian sisa `lib/utils/classify-task`; `node --test web/tests/ruang-paham.test.mjs`; `npm --prefix web test`; `./web/node_modules/.bin/next typegen web`; `./web/node_modules/.bin/tsc --noEmit -p web/tsconfig.json`; `npm --prefix web run lint` | **`0` sisa impor lama**; Node test **`14/14` lulus**; Vitest **`37/37` berkas (`149/149` kasus) lulus**; `typegen` dan `tsc` exit **`0`**; ESLint **`0` error** (`3` warning praeksisten di `web/components/auth/social-auth-buttons.tsx:21,33,45`). |
| **Setelah Kelompok B** (`pengaturan/` → `settings/`) | Pemindaian sisa `components/pengaturan`; `node --test web/tests/ruang-paham.test.mjs`; `npm --prefix web test`; `./web/node_modules/.bin/next typegen web`; `./web/node_modules/.bin/tsc --noEmit -p web/tsconfig.json`; `npm --prefix web run lint` | **`0` sisa impor lama**; Node test **`14/14` lulus**; Vitest **`37/37` berkas (`149/149` kasus) lulus** (termasuk `components/settings/__tests__/explanation-style-list.test.tsx`); `typegen` dan `tsc` exit **`0`**; ESLint **`0` error** (`3` warning praeksisten yang sama). |

### G.3 Validasi Menyeluruh Akhir Tahap B (Setelah Kelompok C)

| Pemeriksaan | Perintah Aktual | Hasil Aktual dan Keterbatasan |
|---|---|---|
| **Pemindaian Sisa Path Lama Lintas Repositori** | `Select-String` untuk `lib/utils/classify-task\|components/pengaturan` di `api/`, `backend/`, `.github/`, `web/`, `README.md`, `CHANGELOG.md`, `docker-compose.yml` | **Lulus (`0` temuan)** — exit `0`. |
| **Kompilasi dan Unit Test Backend Python** | `api\.venv\Scripts\python.exe -m compileall -q api` dan `api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v` (`PYTHONPATH=api`) | **Lulus (`46/46` tests OK dalam `0.185s`, exit `0`)**. *Keterbatasan:* uji unit memakai stub/mock klien AI dan Supabase tanpa pemanggilan jaringan live ke Ollama, Gemini, ataupun proyek Supabase remote. |
| **Unit Test Kontrak Zod dan CSRF Frontend** | `node --test web/tests/ruang-paham.test.mjs` | **Lulus (`14/14` pass, `0` fail, `0` skipped, exit `0`)**. |
| **Suite Unit Test Vitest Frontend** | `npm --prefix web test` (`vitest run`) | **Lulus (`37/37` test files passed, `149/149` tests passed, exit `0`)**. *Keterbatasan:* menggunakan lingkungan uji mock DOM/store tanpa server Next.js atau basis data live. |
| **Next.js Typegen dan TypeScript Check** | `./web/node_modules/.bin/next typegen web` dan `./web/node_modules/.bin/tsc --noEmit -p web/tsconfig.json` | **Lulus (`exit 0`, `0` error)**. |
| **ESLint Frontend** | `npm --prefix web run lint` | **Lulus (`exit 0`, `0` errors)** — tersisa **`3` warnings praeksisten** (`@next/next/no-img-element` pada `web/components/auth/social-auth-buttons.tsx:21,33,45`). |
| **Next.js Production Build** | `npm --prefix web run build` | **Lulus (`exit 0`, `Compiled successfully in 2.3s`, `Finished TypeScript in 8.2s`, `30/30` halaman/rute tergenerasi termasuk `/pengaturan`, `/pengaturan/chat`, `/settings`)**. *Catatan lingkungan:* berjalan memakai `.env.local` lokal; pada alur CI tanpa berkas lokal, `.github/workflows/ci.yml` menggunakan variabel placeholder publik. |
| **Pemeriksaan Tautan, Anchor, dan ID `docs/` serta `web/README.md`** | `verify_docs.py` dan pemeriksaan tautan `web/README.md` | **Lulus (`TOTAL_MD = 94`, `ACTIVE_MD = 85`, `EXCLUDED_MD = 9`, `BROKEN_LINKS = 0`, `BROKEN_ANCHORS = 0`, ID konsisten `FR 87`, `NFR 54`, `BR 26`, `UC 23`)**. *(Verifikasi ulang `verify_docs.py` serta tautan `web/README.md` dijalankan kembali segera setelah laporan ini dimutakhirkan.)* |

---

## H. Masalah Tersisa yang Membutuhkan Keputusan Manusia (*Remaining Issues*)

1. **Opsi 2 Konsolidasi Penuh `docs/` *(Ditunda Sesuai Keputusan Opsi 1)*:**
   - Memindahkan [`project-requirements.md`](../spesifikasi/project-requirements.md) ke `docs/requirements/`, pemodelan aktif di `docs/perancangan/` ke `docs/design/`, [`Panduan_Prompt_AI.md`](../panduan/Panduan_Prompt_AI.md) ke `docs/prompts/`, serta menyatukan `docs/qa/assets/` ke `docs/testing/assets/` dan arsip historis ke `docs/arsip/` tetap menjadi opsi terbuka untuk siklus tersendiri (memengaruhi **`~39` berkas** rujukan relatif).
2. **Dua Akar *Skill* `.agent/` vs `.agents/`:**
   - Kedua direktori dipasang oleh perkakas agen AI berbeda (`impeccable` di `.agent/` dan `web-design-guidelines` + `skills-lock.json` di `.agents/`). Tetap dipertahankan agar penemuan *skill* otomatis oleh IDE/CLI tidak terputus.
3. **Kandidat Peninjauan Teknis (Di Luar Cakupan Reorganisasi Opsi 1 — Tidak Dihapus/Diubah):**
   - `web/app/api/tasks/confirm/route.ts` memanggil endpoint FastAPI yang belum tersedia (`404` → *fallback* lokal; keputusan arsitektural tertunda pada `ADR-13`).
   - `.cursorrules` di root dan `docs/panduan/.cursorrules` mempertahankan mekanisme penunjuk dua lapis; `docs/panduan/.cursorrules` masih memuat butir utang teknis terdokumentasi di `repository-documentation-audit.md` §5.3 (`OLLAMA_HOST` vs `OLLAMA_URL`).
   - Rujukan path lama pada dokumen historis murni ([`DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md`](../qa/DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md)) sengaja dibiarkan utuh sesuai larangan mengubah dokumentasi historis secara retroaktif.
4. **Staging Git dan Commit Akhir:**
   - Karena pembatasan `.git/index.lock` di dalam *sandbox*, perubahan pemindahan Tahap B masih berada pada *working tree* (`D` + `??`). Pengelola repositori perlu meninjau `git status` dan menjalankan `git add` agar Git mencatat sejarah *rename* sebelum commit final.

---

## I. Penilaian Akhir (*Final Assessment*)

Secara arsitektural, struktur repositori PahaMIn (`web/`, `api/`, `backend/supabase/`, `.github/`, dan `docs/`) kini berada pada kondisi **stabil, bersih, dan terverifikasi penuh** sesuai batasan **Opsi 1**. Seluruh konflik struktural yang disetujui pada Tahap B—yaitu tabrakan *sibling* `web/lib/utils.ts` vs `web/lib/utils/`, pemisahan komponen `web/components/pengaturan/` vs `web/components/settings/`, ketertinggalan `web/README.md`, sinkronisasi rujukan dokumen aktif, serta pengecualian resmi `M-06` pada `GOV-EDT-001`—telah tuntas dibereskan tanpa mengubah logika bisnis, kontrak API, skema basis data, ataupun rute publik. Seluruh rangkaian pemeriksaan kompilasi, pengujian unit (`46` Python + `14` Node + `149` Vitest), *typecheck*, ESLint, production build `next build`, serta pemeriksaan tautan dokumentasi terkonfirmasi lulus pascaperubahan.
