# Log Code Review dan Refactoring — PahaMIn (Tim INTERCORP)

> [!NOTE]
> **Status Dokumen:** `Historical Baseline / Archived` *(Catatan peninjauan kode historis Sprint 0–3 — dipertahankan utuh tanpa penyuntingan retroaktif sesuai [Kebijakan Bahasa dan Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)). Rujukan audit repositori mutakhir berada pada [`repository-documentation-audit.md`](../audit/repository-documentation-audit.md).*

Dokumen ini mendokumentasikan praktik **Modern Code Review** (evaluasi *tool-based* dan inspeksi manual berbasis daftar periksa) serta catatan **Refactoring** yang diterapkan sepanjang Sprint 0 hingga Sprint 3 (`main`), selaras dengan materi **Code Review & Refactoring (`CAK3BAB3 #11`)** dan aturan arsitektur [`.cursorrules`](../panduan/.cursorrules).

---

## 1. Metode Code Review yang Diterapkan

Mengacu pada prinsip *Modern Lightweight Code Review* (informal, berbasis alat, dan berkelanjutan pada setiap perubahan), proses review pada repositori PahaMIn menggabungkan dua lapisan:

1. **Checklist Inspeksi Manual (`docs/prompts/quality-checker.md`):**
   - **Aturan Nol Komentar:** tidak ada komentar atau docstring deskriptif di kode produksi/uji (kecuali direktif Next.js seperti `"use client"`).
   - **Keamanan & Secret Boundary:** nol kredensial/layanan internal (`SUPABASE_SERVICE_ROLE_KEY`, URL Ollama) di komponen klien; panggilan AI selalu melewati Next.js gateway `/api/ai/*` (`DD-01`) dan JWT pengguna (`DD-02`).
   - **Integritas UI/UX:** wajib Tailwind CSS + `cn()` tanpa *inline style* (`style={{...}}`); state Matriks memakai Zustand (`useMatrixStore`) alih-alih React Context.
   - **Kualitas Backend Python:** *type hints* lengkap dan skema Pydantic `BaseModel` dengan `extra="forbid"`.
   - **Anti-Silent Fail:** setiap blok `catch` dan respons `{ error }` Supabase wajib dicatat (`console.error` / logger backend) serta memberi umpan balik pengguna yang aman (toast Sonner / kode error terstruktur).
   - **Anti-Spaghetti (Batas Monolitik):** setiap berkas `.tsx` di `web/` dan fungsi Python di `api/` dijaga **`<= 200` baris**.
2. **Alat Bantu Statis & Otomatis (*Tool-Based Review*):**
   - Frontend: TypeScript strict check (`tsc --noEmit`), `ESLint` (`npm --prefix web run lint`), `next build` (Turbopack), dan `node --test` (disertai `--experimental-test-coverage`).
   - Backend: `python -m unittest`, `python -m compileall`, serta pengukuran kompleksitas siklomatik Basis Path (`radon cc`).
   - CI Otomatis: workflow [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) menjalankan seluruh pemeriksaan di atas setiap `push` dan `pull_request` ke `main`.

---

## 2. Log Temuan Code Review & Perbaikan Keamanan/Logika (Sprint 0 – Sprint 3)

| ID / Sumber | Berkas Target | Temuan Review | Tindakan Perbaikan | Status Verifikasi |
|---|---|---|---|---|
| `CR-01` (`3abcee7` / `DEF-01`) | `web/proxy.ts` | Rute privat belum mengarahkan pengguna tanpa sesi ke halaman login | Menambahkan redirect terproteksi ke `/login?next=...` untuk prefiks privat (termasuk `/bantuan` pada Sprint 3) | **Closed** (`v0.2.0`, diperluas Sprint 3) |
| `CR-02` (`DEF-02`, `DEF-03`, `DEF-05`) | `api/core/config.py`, `api/services/pdf_service.py`, `web/lib/ai/ruang-paham-actions.ts` | Mismatch default `STORAGE_BUCKET` (`"dokumen"` vs `"dokumen-pdf"`), pemetaan `kode_error` `"CORRUPT"` vs `"INVALID_PDF"`, serta payload `status_proses` ditolak `42501` oleh column-level `GRANT` SQL | Disamakan ke `"dokumen-pdf"`, `"INVALID_PDF"`, dan mengandalkan `DEFAULT 'PENDING'` pada database | **Closed** (`v0.3.0`) |
| `CR-03` (`DEF-04`, `DEF-09`) | `web/components/auth/login-form.tsx`, `register-form.tsx`, `web/lib/profile/profile-actions.ts` | `nextPath` berisiko *open redirect* (`//`), label tautan auth belum konsisten, beberapa blok `catch` / `{ error }` terlewat, dan `.upsert()` ke `profil_pengguna` ditolak `42501` di browser | Menambahkan `resolveSafeRedirectPath`, memperbaiki label/aksi toast, menambahkan `console.error`, serta mengganti `.upsert()` menjadi `.update({ diperbarui_pada })` sesuai SQL grant (`0` error di UAT live) | **Closed** (Sprint 3, `e16dde1`) |
| `CR-04` (`DEF-06`, `DEF-07`, `DEF-11`) | `web/lib/schemas/auth.ts`, `web/next.config.ts`, `web/package.json`, `api/requirements.txt`, `api/core/security.py` | Password login `min(6)` belum selaras dengan `min(8)`, `next@16.3.5` terkena advisory keamanan, header CSP/keamanan belum dipasang, `requirements.txt` belum dipin eksak, dan `_rate_buckets` menumpuk key kosong | Menyelaraskan `min(8)`, upgrade `next` & `eslint-config-next` ke `16.5.3`, memasang `headers()` CSP/XFO/nosniff, pinning eksak `requirements.txt`, dan ekstraksi `_prune_empty_buckets(now)` | **Closed** (Sprint 3, `e16dde1`) |
| `CR-05` (UAT Browser `QA-S3-06`) | `web/components/layout/app-sidebar.tsx`, `app-header.tsx`, `matrix/task-composer-bar.tsx`, `quadrant-card.tsx`, `chat-composer.tsx` | `<aside>` selebar `260px` memicu overflow di `360x780`, dropdown header tertutup kartu di `<main>`, komposer `/matrix` menumpuk tautan sidebar di `1280x800`, `<header>`/`<aside>` tetap putih saat tema gelap, dan beberapa komponen melebihi `200` baris | Menambahkan mobile off-canvas drawer (`useUiStore`), `relative z-30` / `z-50` header, `absolute` positioning komposer `/matrix`, kelas tema gelap merata, `min-w-0` + `flex-wrap`, serta pemecahan komponen | **Closed** (Sprint 3, `e16dde1`) |
| `CR-06` (`PR #1` / `f0bbedd`) | `api/clients/supabase_client.py`, `api/services/rag_service.py`, `api/schemas.py`, `api/routers/chat.py`, `web/lib/schemas/ruang-paham.ts`, `web/lib/ai/client.ts`, `use-ruang-paham.ts` | `_request_json` masih mencapai Grade `C (11)`, endpoint `/summary` sempat membocorkan parafrase pada 2 dari 5 PDF prompt injection (`QA-S3-02`), dan pilihan mode chat UI (`santai`/`analogi`/`step-by-step`) belum dikirim ke API | Mengekstrak `_read_json_response` & `_is_retryable_error` (`_request_json` turun ke `B (9)`), mengenkode `<konteks>` JSON + escaping `\u003c`/`\u003e` + `SUMMARY_CONTEXT_POLICY`, dan menyambungkan `style` dengan Zod + Pydantic end-to-end | **Closed (`main`)** *(uji live mode `style`, `_request_json`, & `/summary` tercatat di QA Sprint 3)* |
| `CR-07` (`Opsi B` + Discord) | `web/lib/stores/ruang-paham-store.ts`, `web/lib/authApi.ts`, `web/components/matrix/*`, `web/components/auth/*`, `web/components/layout/workspace-shell.tsx`, `web/lib/tasks/task-gateway.ts` | Merge `6c71463` / `5c5ae4a` meninggalkan ~40 modul *orphaned*, placeholder `ruang-paham-store.ts`, `profil_pengguna.upsert()`, celah PKCE `?code=` `/reset-password`, `/api/tasks/*` tanpa CSRF/`getUser()`, `Permissions-Policy` memblokir `microphone`, 13 warning ESLint, dan 4 `.tsx` > 200 baris | Unifikasi Opsi B (RAG nyata + Matrix + `/pengaturan/chat`), hapus 10 berkas duplikat/lama, ekstrak `WorkspaceShell`/`AuthField`/`forwardTaskRequest`, tambah `202612240001_tugas_tenggat.sql`, gabung `feat/discord-oauth`, dan aktifkan Vitest di CI | **Closed (`main`)** *(rincian lengkap pada [AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md](AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md))* |

---

## 3. Catatan Refactoring (Pemetaan ke Katalog Week #11)

Sesuai definisi refactoring (*menyusun ulang struktur internal kode tanpa mengubah perilaku eksternal*):

### 3.1 Teknik Refactoring yang Diterapkan

| Teknik Refactoring | Target Berkas / Commit | Kondisi Sebelumnya | Hasil Setelah Refactoring |
|---|---|---|---|
| **Extract Class / Module** *(Sprint 2, `09f49e6`)* | `web/components/ruang-paham/ruang-paham-view.tsx` | Orkestrasi upload, polling 2 detik, ringkasan, chat state, banner status, dan composer tergabung dalam komponen besar | Dipecah menjadi view shell [`ruang-paham-view.tsx`](../../web/components/ruang-paham/ruang-paham-view.tsx) (**85** baris saat Sprint 2) + [`chat-composer.tsx`](../../web/components/ruang-paham/chat-composer.tsx), [`chat-message-list.tsx`](../../web/components/ruang-paham/chat-message-list.tsx), [`document-status-banner.tsx`](../../web/components/ruang-paham/document-status-banner.tsx), `use-ruang-paham.ts`, dan [`ruang-paham-actions.ts`](../../web/lib/ai/ruang-paham-actions.ts) *(pada `CR-07`/Opsi B disatukan ke [`ruang-paham-store.ts`](../../web/lib/stores/ruang-paham-store.ts))* |
| **Extract Class / Module** *(Sprint 3, `e16dde1`)* | `web/components/matrix/matrix-view.tsx` | Logika store, mutasi Supabase, kuadran kartu, dialog edit/hapus, dan composer berada dalam satu komponen (> 200 baris) | Dipecah menjadi [`matrix-view.tsx`](../../web/components/matrix/matrix-view.tsx), [`quadrant-card.tsx`](../../web/components/matrix/quadrant-card.tsx), `task-composer-bar.tsx`, `task-dialogs.tsx`, `use-matrix-store.ts`, dan `task-mutations.ts` *(pada `CR-07`/Opsi B disatukan ke [`matrix-store.ts`](../../web/lib/stores/matrix-store.ts), [`matrix-composer.tsx`](../../web/components/matrix/matrix-composer.tsx), [`edit-task-popover.tsx`](../../web/components/matrix/edit-task-popover.tsx), dan [`delete-task-dialog.tsx`](../../web/components/matrix/delete-task-dialog.tsx))* |
| **Extract Class / Module** *(Sprint 3, `e16dde1`)* | `web/components/profile/profile-view.tsx`, `app-sidebar.tsx`, `settings-view.tsx`, `help-view.tsx` | Masing-masing komponen sempat melampaui batas `200` baris (`profile-view` 206, `app-sidebar` 203, `settings-view` 232, `help-view` 203) | Dipisahkan ke [`profile-stats-card.tsx`](../../web/components/profile/profile-stats-card.tsx), [`profile-actions.ts`](../../web/lib/profile/profile-actions.ts), `sidebar-document-list.tsx` *(diganti [`sidebar-documents.tsx`](../../web/components/layout/sidebar-documents.tsx) pada `CR-07`)*, [`settings-data.ts`](../../web/components/settings/settings-data.ts), [`preference-panels.tsx`](../../web/components/settings/preference-panels.tsx), [`feedback-history-panel.tsx`](../../web/components/settings/feedback-history-panel.tsx), serta [`workspace-shell.tsx`](../../web/components/layout/workspace-shell.tsx) |
| **Extract Method** *(Sprint 3, `e16dde1`)* | [`api/core/security.py`](../../api/core/security.py), [`web/components/layout/app-sidebar.tsx`](../../web/components/layout/app-sidebar.tsx), [`web/lib/schemas/auth.ts`](../../web/lib/schemas/auth.ts) | Logika pembersihan timestamp di `enforce_rate_limit`, kelas tautan sidebar berulang, dan pengecekan `nextPath` bercampur inline | Diekstrak menjadi `_prune_empty_buckets(now)`, helper `navItemClass(active)`, dan `resolveSafeRedirectPath(nextPath)` yang mudah diuji terpisah |
| **Separate Query from Modifier & Organizing Data** | [`web/types/domain.ts`](../../web/types/domain.ts), [`api/core/config.py`](../../api/core/config.py) | Tipe domain berulang antar fitur dan angka batas/threshold tersebar | Tipe domain dipusatkan di `web/types/domain.ts` dan konstanta RAG/batas (`MAX_PAGES`, `SIMILARITY_THRESHOLD = 0.65`) dipusatkan di `api/core/config.py` |
| **Decompose Conditional & Remove Warning Hook** | [`web/components/ruang-paham/chat-composer.tsx`](../../web/components/ruang-paham/chat-composer.tsx), [`web/components/profile/profile-view.tsx`](../../web/components/profile/profile-view.tsx) | Pengecekan tipe file drag-drop gagal pada MIME kosong di browser tertentu, dan penggunaan `watch()` memicu peringatan ESLint React Compiler | Validasi PDF dipisah ke `validateSelectedPdf(file)` (fallback ekstensi `.pdf`), sedangkan header profil memakai state `displayName` eksplisit (menghilangkan warning linter) |
| **Extract Method & Context Hardening** *(PR #1, `f0bbedd`)* | [`api/clients/supabase_client.py`](../../api/clients/supabase_client.py), [`api/services/rag_service.py`](../../api/services/rag_service.py) | `_request_json` menyatukan pembacaan stream HTTP dan klasifikasi retry error (`C / 11`), sedangkan konteks ringkasan memakai raw delimiter `<konteks>` | Diekstrak ke `_read_json_response()` (`A / 2`), `_is_retryable_error()` (`A / 2`), dan `_format_summary_context()` (`A / 1` dengan escaping JSON `\u003c`/`\u003e`); kompleksitas `_request_json` turun ke **`B (9)`** |

---

## 4. Pembaruan Model & Penjagaan Regresi

Sesuai materi Week #11 bagian **Model Update** dan **Dangers of Refactoring**:

1. **Sinkronisasi Model Perancangan:**
   - [Class_Diagram_PahaMIn.md](../perancangan/Class_Diagram_PahaMIn.md) (Bab 8.2–8.4) diperbarui agar mencerminkan seluruh kelas, store, dan modul hasil pemecahan komponen Sprint 2 & Sprint 3.
   - [DPPL_PahaMIn_INTERCORP_v1.4.md](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) (Bab `5.3`, `5.6`, `6.4.5`, `6.4.7`, `9.3`) dan [SKPL_PahaMIn_INTERCORP_v1.4.md](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md) diselaraskan ke Baseline `v1.4` + PR #1.
2. **Penjagaan Regresi (*Automated Verification Gate*):**
   - Backend unit test: `api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v` → **19/19 OK** (`0.130s`, termasuk `test_supabase_client.py` & uji mode `style`/delimiter ringkasan).
   - Backend Basis Path (`radon cc api -i .venv,tests -s -a`): **74 blok**, rata-rata **`A (2.64)`** (`0` blok Grade `C+`).
   - Frontend/gateway unit test: `node --test web/tests/ruang-paham.test.mjs` → **9/9 PASS**.
   - Statis & compliance `.cursorrules`: `next typegen web` + `tsc --noEmit` (**exit `0`**), `npm --prefix web run lint` (**0 error**, 4 warning bawaan `@next/next/no-img-element`), serta penjagaan batas monolitik & larangan komentar/`any`.
