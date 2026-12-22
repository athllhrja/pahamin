# LAPORAN PROJECT TUGAS BESAR
# IMPLEMENTASI PERANGKAT LUNAK
# APLIKASI “PahaMIn”

**TUGAS WEEK #14 – OO METRIC & EKSPLORASI APLIKASI**

Disusun oleh:
**Tim INTERCORP (IMPAL-03-07)**

| No | Nama Mahasiswa | NIM |
|---|---|---|
| 1. | Calvin Immanuel Lado | 103072400158 |
| 2. | Andi Athallah Radja Maliq Muhammad | 103072400034 |
| 3. | Krisna Putra Wicaksana | 103072400079 |
| 4. | Hierelda Talahatu | 103072400028 |

**IMPLEMENTASI PERANGKAT LUNAK**
**FAKULTAS DIREKTORAT KAMPUS SURABAYA**
**UNIVERSITAS TELKOM**
**2026/2027**

---

## 1. Tujuan dan Eksplorasi Aplikasi OO Metric

Mengacu pada kerangka **Goal–Question–Metric (GQM)** (Materi Week #14, slide 11 & 33) dan instruksi **Tugas Eksplorasi** (slide 42), pengukuran ini bertujuan menilai kompleksitas, modularitas, serta *maintainability* kode sumber aplikasi **PahaMIn** (snapshot awal Week 14 pada branch `main`, commit `992d604`, baseline `v0.3.0`) sebelum pengerjaan Sprint 3 (`v1.0.0`), dilengkapi pemutakhiran perbandingan metrik pasca-Sprint 3 pada Bagian 6.

Pada materi slide disebutkan contoh aplikasi **JHawk 6.1.3**, namun hasil penelusuran menunjukkan bahwa **JHawk hanya mendukung bahasa Java**. Karena PahaMIn dibangun menggunakan **Python 3.10 + FastAPI (`api/`)** pada backend dan **TypeScript + Next.js (`web/`)** pada frontend, tim mengeksplorasi beberapa aplikasi padanan yang mendukung stack tersebut:

| Aplikasi / Tool | Dukungan Bahasa | Metrik Utama | Kesesuaian untuk PahaMIn |
|---|---|---|---|
| **JHawk 6.1.3** *(acuan slide)* | Java saja | CK Metrics (`WMC`, `DIT`, `NOC`, `RFC`, `CBO`, `LCOM`), CC, LOC | Tidak dapat memindai Python (`api/`) maupun TypeScript (`web/`). |
| **Radon** | Python | McCabe Cyclomatic Complexity (`cc` grade `A`–`F`), Maintainability Index (`mi` grade `A`–`C`), Raw & Halstead Metrics | **Dipilih untuk backend `api/`** karena ringan, cepat, dan menghasilkan grade CC serta MI langsung dari source Python. |
| **Lizard** | Multi-bahasa (Python, TypeScript, JS, Java, C++, dll.) | Cyclomatic Complexity (`CCN`), `NLOC`, token, parameter, deteksi duplikasi (`-Eduplicate`) | **Dipilih untuk audit multi-bahasa `api/` + `web/`** sekaligus dalam satu kali pemindaian. |
| **ESLint (`complexity` rule)** | TypeScript / JavaScript | McCabe Cyclomatic Complexity per fungsi/komponen React | **Dipilih untuk frontend `web/`** menggunakan konfigurasi linter yang sudah terpasang di proyek. |
| **SciTools Understand / SonarQube** | 25+ bahasa (Python, TS, Java, dll.) | CK Metrics lengkap, CFG, Cognitive Complexity, Technical Debt | Alternatif berlisensi komersial (*Understand*) dan berbasis server CI/CD (*SonarQube*). |

*Tabel 1. Perbandingan aplikasi penghitung OO Metric sebagai padanan JHawk 6.1.3.*

**Ruang Lingkup Kode yang Diukur (Snapshot `v0.3.0`):**
- **Backend (`api/`):** Berbasis paradigma *Object-Oriented* dengan **19 kelas** (6 kelas layanan/domain utama: `SupabaseClient`, `OllamaClient`, `DocumentProcessingService`, `SummaryService`, `RagChatService`, `AppError`; 1 kelas schema bermetode `ChatRequest`; serta 12 kelas model data/DTO `StrictModel` dan `@dataclass`).
- **Frontend (`web/`):** Berbasis komponen fungsional React/TypeScript (**0 deklarasi `class`**). Kompleksitas logika diukur pada level fungsi/komponen menggunakan Lizard dan ESLint.

---

## 2. Pengukuran OO Metric dan Penyelesaian Class Exercise

### 2.1 Ringkasan CK Metrics Backend (`api/`)

Berdasarkan pemindaian source code `api/` (tidak termasuk folder `api/tests/`) menggunakan Python AST dan verifikasi silang Radon:

| Kelas | Berkas Sumber | `NMC` | `WMC` *(Slide 41)* | Rata-rata CC `Radon` | `DIT` | `NOC` | `RFC` | `CBO` *(Proyek)* | `LCOM` *(CK)* | `LOC` Kelas |
|---|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| **`SupabaseClient`** | `api/clients/supabase_client.py` | **10** | **26** *(28 di Radon)* | **`A (3)`** | 1 | 0 | 22 | 1 (`AppError`) | **0** | 121 |
| **`SummaryService`** | `api/services/rag_service.py` | 4 | **12** | **`A (4)`** | 1 | 0 | **24** | **5** | 0 | 77 |
| **`OllamaClient`** | `api/clients/ollama_client.py` | 4 | **12** | **`A (5)`** | 1 | 0 | 14 | 1 (`AppError`) | **6** | 68 |
| **`DocumentProcessingService`** | `api/services/pdf_service.py` | 5 | **11** | **`A (3)`** | 1 | 0 | 22 | **5** | 0 | 96 |
| **`RagChatService`** | `api/services/rag_service.py` | 3 | **6** | **`A (4)`** | 1 | 0 | 19 | 4 | 0 | 69 |
| **`ChatRequest`** | `api/schemas.py` | 1 | **2** | — | **3** | 0 | 4 | 1 (`StrictModel`) | 0 | 11 |
| **`AppError`** | `api/core/errors.py` | 1 | **1** | **`A (2)`** | 2 | 0 | 2 | 0 | 0 | 13 |
| **`StrictModel`** | `api/schemas.py` | 0 | 0 | — | 2 | **9** | 0 | 0 | 0 | 2 |
| *8 Subkelas `StrictModel` lain & 3 Dataclass* | `schemas.py`, `security.py`, `pdf_service.py` | 0 | 0 | `A (1)` *(Dataclass)* | 1–3 | 0 | 0 | 0–2 | 0 | 2–6 |

*Tabel 2. Hasil pengukuran CK Metrics kelas-kelas backend PahaMIn.*

**Interpretasi singkat:**
- Hierarki pewarisan sangat dangkal (`DIT <= 3`, `NOC = 9` hanya pada model DTO `StrictModel`), karena kelas layanan menerapkan *dependency injection* (`DIT = 1`).
- Kelas layanan inti memiliki kohesi sempurna (`LCOM = 0`) karena metode berbagi atribut `self.*`. `OllamaClient` mencatat `LCOM = 6` semata-mata karena bersifat *stateless* (tanpa variabel instans `self.*`).

### 2.2 Perhitungan Class Exercise: Kelas Paling Kompleks (`SupabaseClient`)

Sesuai instruksi **Class Exercise (Tubes Group)** pada Slide 41 (*“Calculate Weighted Method (Cyclomatic Complexity) dari suatu Class yang paling kompleks. CC : number of simple condition + 1”*), kelas paling kompleks adalah **`SupabaseClient`** (`api/clients/supabase_client.py` baris 76–196) dengan **10 metode** dan **`WMC = 26`**:

| No | Nama Metode (Baris) | `LOC` | Rincian Kondisi Sederhana | Jumlah Kondisi | `CC` (Slide 41) | `CC` Radon |
|---|---|---:|---|---:|---:|---:|
| 1 | `__init__` (`L77-L79`) | 3 | Tidak ada percabangan | 0 | **1** | A (1) |
| 2 | `get_owned_document` (`L81-L94`) | 14 | `L89`: `not isinstance(rows, list)`, `not rows`, `not isinstance(rows[0], dict)` (3); `L92`: `str(row.get("user_id")) != str(self.user_id)` (1) | 4 | **5** | A (5) |
| 3 | `update_document` (`L96-L104`) | 9 | Tidak ada percabangan | 0 | **1** | A (1) |
| 4 | `download_pdf_bytes` (`L106-L122`) | 17 | `L117`: `except HTTPError` (1); `L118`: `exc.code in (400, 404)` (1); `L121`: `except (URLError, TimeoutError, OSError)` (1) | 3 | **4** | A (4) |
| 5 | `delete_storage_file` (`L124-L133`) | 10 | `L132`: `except AppError` (1) | 1 | **2** | A (2) |
| 6 | `replace_document_chunks` (`L135-L150`) | 16 | `L143`: `if chunks` (1) | 1 | **2** | A (2) |
| 7 | `list_document_chunks` (`L152-L160`) | 9 | `L160`: `if isinstance(r, dict)` dalam list comprehension (1) + ternary `if isinstance(rows, list)` (1) *(Radon +1 untuk `for`)* | 2 | **3** | A (4) |
| 8 | `search_similar_chunks` (`L162-L175`) | 14 | `L175`: `if isinstance(r, dict)` dalam list comprehension (1) + ternary `if isinstance(rows, list)` (1) *(Radon +1 untuk `for`)* | 2 | **3** | A (4) |
| 9 | `next_chat_sequence` (`L177-L187`) | 11 | `L185`: `isinstance(rows, list)`, `rows`, `isinstance(rows[0], dict)` (3) | 3 | **4** | A (4) |
| 10 | `insert_chat_messages` (`L189-L196`) | 8 | Tidak ada percabangan | 0 | **1** | A (1) |
| **Total** | **10 Metode** | **111** | — | **16** | **`WMC = 26`** | **28 (`Avg A (3)`)** |

*Tabel 3. Rincian perhitungan Cyclomatic Complexity dan WMC kelas `SupabaseClient`.*

$$\text{WMC}(\text{SupabaseClient}) = 1 + 5 + 1 + 4 + 2 + 2 + 3 + 3 + 4 + 1 = \mathbf{26}$$

---

## 3. Bukti Pengukuran Aplikasi OO Metric (Screenshot Tool — Snapshot `v0.3.0`)

### 3.1 Hasil Radon Cyclomatic Complexity (`radon cc api -i .venv,tests -a -s`)

![Radon CC api/clients/supabase_client.py](assets/oo-metric/01_radon_cc_supabase_client.jpg)

*Gambar 1. Hasil Radon CC pada `api\clients\supabase_client.py` (`SupabaseClient - A (3)`, fungsi modul `_request_json - C (11)`).*

![Radon CC api/services/pdf_service.py](assets/oo-metric/02_radon_cc_pdf_service.jpg)

*Gambar 2. Hasil Radon CC pada `api\services\pdf_service.py` (`DocumentProcessingService - A (3)`).*

![Radon CC api/services/rag_service.py](assets/oo-metric/03_radon_cc_rag_service.jpg)

*Gambar 3. Hasil Radon CC pada `api\services\rag_service.py` (`SummaryService - A (4)` dan `RagChatService - A (4)`).*

![Radon CC api/clients/ollama_client.py](assets/oo-metric/04_radon_cc_ollama_client.png)

*Gambar 4. Hasil Radon CC pada `api\clients\ollama_client.py` (`OllamaClient - A (5)`).*

![Radon CC api/core/errors.py](assets/oo-metric/05_radon_cc_errors.png)

*Gambar 5. Hasil Radon CC pada `api\core\errors.py` (`AppError - A (2)`).*

![Radon CC Summary Footer](assets/oo-metric/06_radon_cc_summary.png)

*Gambar 6. Ringkasan akhir Radon CC (`70 blocks analyzed`, `Average complexity: A (2.6857142857142855)`).*

Dari Gambar 1–6 terlihat bahwa rata-rata kompleksitas seluruh 70 blok backend adalah **`A (2.69)`**. Satu-satunya blok di backend yang mencapai Grade `C` adalah fungsi utilitas tingkat modul `_request_json` dengan skor **`11`**, sedangkan seluruh kelas dan metode OOP berada pada Grade **`A` (`1–5`)** atau **`B` (`6–9`)**.

### 3.2 Hasil Radon Maintainability Index (`radon mi api -i .venv,tests -s`)

![Radon Maintainability Index api/](assets/oo-metric/07_radon_mi_api.jpg)

*Gambar 7. Hasil Radon Maintainability Index untuk seluruh 13 berkas Python pada `api/`.*

Seluruh **13 berkas sumber Python** di `api/` memperoleh peringkat **`A`** (skor `30.75` pada `supabase_client.py` hingga `100.00` pada `main.py`, `routers/chat.py`, `routers/health.py`, dan `routers/__init__.py`), menandakan kode backend memiliki tingkat keterpeliharaan yang baik.

### 3.3 Hasil Lizard Multi-Bahasa (`api/` + `web/`)

![Lizard Multi-Language Analysis api + web](assets/oo-metric/08_lizard_api_web.jpg)

*Gambar 8. Hasil Lizard untuk gabungan backend Python (`api/`) dan frontend TypeScript (`web/`) beserta analisis duplikasi (`-Eduplicate`).*

Ringkasan metrik gabungan yang diperoleh Lizard pada Gambar 8 adalah:
- **Total NLOC:** `4.728` baris logika kode, **Rata-rata NLOC/fungsi:** `12,6`, **Rata-rata CCN:** `2,4`, **Rata-rata token:** `59,7`, **Jumlah fungsi/metode terdeteksi:** `305`.
- **Peringatan kompleksitas (`CCN > 15`):** hanya **3 fungsi** (`Fun Rt = 0.01`, `nloc Rt = 0.06`), ketiganya berada di frontend `web/`:
  1. `AppSidebar` (`web\components\layout\app-sidebar.tsx:35–195`) — `NLOC = 90`, `CCN = 25`
  2. `DocumentStatusBanner` (`web\components\ruang-paham\document-status-banner.tsx:30–154`) — `NLOC = 92`, `CCN = 23`
  3. `ProfilePage` (`web\app\profile\page.tsx:10–86`) — `NLOC = 67`, `CCN = 18`
- **Tingkat duplikasi (`-Eduplicate`):** **`0,70%`** (`99,25%` unik); hanya terdeteksi duplikasi blok import boilerplate di baris `1–15` antara `web\app\matrix\page.tsx` dan `web\app\profile\page.tsx`.

### 3.4 Hasil ESLint Complexity Frontend (`web/`)

![ESLint Complexity Rule pada web/](assets/oo-metric/09_eslint_complexity_web.jpg)

*Gambar 9. Hasil pemeriksaan `eslint --rule "complexity: [warn, 10]"` pada `web/`.*

ESLint mendeteksi **12 peringatan (`0 error`)**, terdiri atas **8 fungsi** dengan kompleksitas `> 10` (`AppSidebar = 25`, `DocumentStatusBanner = 23`, `ProfilePage = 20`, `RuangPahamPage = 16`, `forwardAiRequest = 16`, callback polling `use-ruang-paham.ts = 15`, `MatrixPage = 12`, `parseSavedSummary = 11`) dan 4 peringatan bawaan `@next/next/no-img-element`. *(Catatan: `ProfilePage` tercatat `20` pada ESLint vs `18` pada Lizard karena perbedaan penghitungan operator optional chaining `?.` dan nullish coalescing `??` TypeScript.)*

---

## 4. Evaluasi terhadap Warning Signs & Lorenz Experience

| Aturan Warning Sign (Slide 39) | Nilai Tertinggi di `api/` | Status | Analisis |
|---|---|---|---|
| `RFC > 100` | Maksimum `24` (`SummaryService`) | **Aman** | Masih jauh di bawah ambang kritis 100. |
| `RFC > 5 * NMC` | `RagChatService` (`19 > 15`), `SummaryService` (`24 > 20`) | **Perhatian Minor** | Terjadi karena kedua kelas hanya memiliki sedikit metode (`3`–`4` termasuk `__init__`) namun metode orkestrasi tunggalnya memanggil beberapa helper dan DTO. |
| `CBO > 5` | Maksimum `5` (`DocumentProcessingService`, `SummaryService`) | **Aman (di batas)** | Perlu dijaga pada Sprint 3 agar tidak menerima injeksi kelas baru langsung. |
| `WMC > 100` | Maksimum `26` (`SupabaseClient`) | **Aman** | Jauh di bawah batas kompleksitas kelas. |
| `NMC > 40` | Maksimum `10` (`SupabaseClient`) | **Aman** | Jumlah metode tiap kelas tergolong ringkas. |

*Tabel 4. Evaluasi Warning Signs pada kelas backend `api/`.*

| Kriteria Experience I (Slide 34–35) | Acuan Slide | Hasil Aktual `api/` | Kesimpulan |
|---|---|---|---|
| Rata-rata ukuran metode | `< 24 LOC` | **15,07 LOC** (28 metode) | Memenuhi. |
| Rata-rata metode per kelas | `< 20` | **4,0** (7 kelas bermetode) | Memenuhi. |
| Rata-rata variabel instans per kelas | `< 6` | **0–4** variabel | Memenuhi. |
| Tingkat pewarisan (*nesting level*) | `< 6` | Maksimal **3** | Memenuhi. |
| Rata-rata baris komentar (`#`) | `> 1` | **0** komentar `#` | Aturan proyek `.cursorrules` melarang komentar penjelas kode demi kode *self-documenting* & dokumentasi eksternal `docs/`. |

*Tabel 5. Evaluasi standar Mark Lorenz pada backend `api/`.*

---

## 5. Kesimpulan dan Tindak Lanjut (`v0.3.0` → Sprint 3)

Berdasarkan hasil pengukuran **Radon CC**, **Radon MI**, **Lizard**, dan **ESLint Complexity** pada snapshot Week 14 (`992d604`):
1. Seluruh **19 kelas** pada backend Python (`api/`) berstatus sehat dengan rata-rata kompleksitas **`A (2.69)`** (`70` blok), indeks pemeliharaan **Grade `A`** pada seluruh **13 berkas**, serta tidak melewati batas kritis *warning sign* (`WMC > 100`, `RFC > 100`, `CBO > 5`, `NMC > 40`).
2. Secara keseluruhan gabungan backend dan frontend (`4.728` NLOC, `305` fungsi/metode), tingkat kompleksitas rata-rata berada pada **`AvgCCN = 2,4`** dengan tingkat duplikasi sangat rendah (**`0,70%`** / `99,25%` unik).

---

## 6. Pemutakhiran Metrik Pasca-Sprint 3 & Integrasi PR #1 (`main`)

Setelah penambahan fitur penuh `/matrix` (DnD + Zustand + dialog CRUD), `/settings`, `/bantuan`, mobile drawer `360px`, security headers, ekstraksi helper ([CODE_REVIEW_DAN_REFACTORING.md](CODE_REVIEW_DAN_REFACTORING.md)), serta integrasi PR #1 (`feat/backend-finalization`, termasuk refactoring `_request_json` di `api/clients/supabase_client.py` dan `_format_summary_context` di `rag_service.py`), pengukuran ulang pada branch `main` menghasilkan:

| Alat / Metrik | Snapshot Week 14 (`v0.3.0`) | Pasca-Sprint 3 + PR #1 (`main`) | Catatan Perubahan |
|---|---|---|---|
| **Radon CC (`api/`)** | `70` blok, Avg **`A (2.69)`** | **`74` blok**, Avg **`A (2.64)`** | `_request_json` turun dari **`C (11)` → `B (9)`** lewat ekstraksi `_read_json_response` (`A / 2`) & `_is_retryable_error` (`A / 2`); `_format_summary_context` bernilai `A (1)`. **Seluruh 74 blok backend kini berada pada Grade `A` atau `B` (`0` blok Grade `C+`).** |
| **Radon MI (`api/`)** | 13 berkas Grade **`A`** (`30.75–100.00`) | **13 berkas Grade `A`** (`30.59–100.00`) | `supabase_client.py` `30.59` (A), `rag_service.py` `33.69` (A), `security.py` `44.53` (A); seluruh 13 modul tetap Grade `A`. |
| **Lizard (`api/` + `web/`)** | `4.728` NLOC, `305` fungsi, `AvgCCN = 2,4`, `3` warnings, duplikasi `0,70%` | **`6.344` NLOC**, **`421` fungsi**, **`AvgCCN = 2,4`**, `3` warnings (`Fun Rt = 0.01`, `nloc Rt = 0.05`), duplikasi **`1,71%`** (`99,13%` unik) | Penambahan fitur Sprint 3 dan hardening PR #1 menjaga `AvgCCN = 2,4`; `AppSidebar` turun dari `CCN 25` → **`CCN 23`** setelah ekstraksi `SidebarDocumentList` & `navItemClass`. |
| **ESLint Complexity (`web/`)** | `12` warnings (`0` error) | **`16` warnings (`0` error)** | Bertambah halaman & view baru (`BantuanPage = 11`, `SettingsPage = 11`, `HelpView = 11`, `ProfileView = 12`); `AppSidebar` turun `25` → `23`. |

**Sumber Bukti:**
Output eksekusi lokal `radon cc api -i .venv,tests -a -s`, `radon mi api -i .venv,tests -s`, `lizard ... -Eduplicate`, dan `eslint --rule "complexity: [warn, 10]"` (Gambar 1–9 & pengukuran ulang pasca-integrasi PR #1 di `main`); serta [Class_Diagram_PahaMIn.md](../perancangan/Class_Diagram_PahaMIn.md) dan materi perkuliahan *CAK3BAB3 Week #14 — OO Metric*.
