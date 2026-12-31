# Laporan Pengukuran Metrik Berorientasi Objek (*OO Metric*) Terkini — PahaMIn

- **ID Dokumen:** `QA-OOM-002`
- **Versi Dokumen:** `2.2.0`
- **Status:** `In Review` *(Pengukuran ulang aktual terhadap `HEAD` terbaru `4f21d95`, penataan ulang struktur Bagian 1–8, penyederhanaan bahasa mengikuti gaya SKPL, serta tindak lanjut temuan `VER-01` s.d. `VER-04`)*
- **Tanggal Pengukuran:** `2026-12-31`
- **Branch dan Commit:** `main` (`4f21d95033c109b9e8e5594806dd8190df878a0e`, singkat `4f21d95`)
- **Baseline Historis (Arsip):** [LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md) (`Historical Baseline / Archived` — `v0.3.0` commit `992d604` dan pasca-Sprint 3 `PR #1`)
- **Dokumen Verifikasi Terkait:** [OO-METRIC-VERIFICATION-2026-12-31.md](OO-METRIC-VERIFICATION-2026-12-31.md) (`QA-OOM-VER-20261231` — verifikasi terbatas pada baseline commit `1176b18`, *Verdict:* `PASS WITH FINDINGS`; seluruh temuan `VER-01` s.d. `VER-04` telah diperbaiki dan dipertahankan pada versi ini)
- **Kebijakan Editorial:** [EDITORIAL_AND_LANGUAGE_POLICY.md](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)

> [!NOTE]
> **Pemisahan dari Baseline Historis:** Sesuai [Kebijakan Bahasa dan Standar Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md), laporan [LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md) dipertahankan utuh sebagai arsip historis (`Historical Baseline / Archived`). Dokumen ini menyajikan hasil pengukuran terbaru pada branch `main` commit `4f21d95` secara terpisah agar perkembangan metrik dapat dibandingkan secara terbuka. Ringkasan kesesuaian terhadap laporan sebelumnya disajikan pada Bagian 7, sedangkan landasan teori dan referensi materi disajikan pada Bagian 8.

## Daftar Isi

1. [Metodologi Pengukuran Aktual, Alat Ukur, Cakupan, dan Definisi Operasional](#1-metodologi-pengukuran-aktual-alat-ukur-cakupan-dan-definisi-operasional)
2. [Hasil Pengukuran Metrik Berorientasi Objek](#2-hasil-pengukuran-metrik-berorientasi-objek)
3. [Hasil Pengukuran Kompleksitas Kode](#3-hasil-pengukuran-kompleksitas-kode)
4. [Analisis dan Evaluasi Hasil Pengukuran](#4-analisis-dan-evaluasi-hasil-pengukuran)
5. [Rekomendasi Perbaikan](#5-rekomendasi-perbaikan)
6. [Kesimpulan](#6-kesimpulan)
7. [Status Kesesuaian Laporan Sebelumnya terhadap Kode Saat Ini](#7-status-kesesuaian-laporan-sebelumnya-terhadap-kode-saat-ini)
8. [Landasan Teori dan Referensi Materi OO Metric](#8-landasan-teori-dan-referensi-materi-oo-metric)

---

## 1. Metodologi Pengukuran Aktual, Alat Ukur, Cakupan, dan Definisi Operasional

### 1.1 Penerapan Kerangka Goal–Question–Metric (GQM)

Pengukuran pada PahaMIn menggunakan kerangka **Goal–Question–Metric (GQM)** (Basili, Caldiera, & Rombach, 1994) agar setiap angka memiliki tujuan teknis yang jelas:

- **Tujuan (*Goal*):** Menjaga agar kode backend AI (`api/`) dan frontend web (`web/`) PahaMIn tetap mudah dirawat, mudah diuji, dan aman dikembangkan tanpa penumpukan kompleksitas.
- **Pertanyaan (*Question*):**
  1. Kelas mana di backend yang memiliki beban kompleksitas metode paling tinggi sehingga memerlukan jalur uji (*basis path testing*) paling banyak?
  2. Seberapa besar ketergantungan antarkelas (*coupling*) dan seberapa erat keterkaitan metode di dalam tiap kelas (*cohesion*)?
  3. Fungsi atau komponen mana di backend Python maupun frontend TypeScript yang memiliki kompleksitas percabangan paling tinggi?
- **Metrik (*Metric*):**
  - **Metrik Berorientasi Objek (Suite CK per kelas):** `WMC`, `DIT`, `NOC`, `CBO`, `RFC`, dan `LCOM1`, dilengkapi `NMC` (jumlah metode) dan `LOC` (jumlah baris kode) sebagai konteks ukuran.
  - **Metrik Kompleksitas Kode Lintas Bahasa:** *Cyclomatic Complexity* (`CC` / `CCN` — ukuran jumlah jalur percabangan kode), *Maintainability Index* (`MI` — indeks keterpeliharaan kode), `NLOC` (baris logika kode tanpa baris kosong dan komentar), serta persentase duplikasi kode.

> [!IMPORTANT]
> **Perbedaan Metrik CK per Kelas dan Metrik Kompleksitas Fungsi:** Metrik Suite CK (`WMC`, `DIT`, `NOC`, `CBO`, `RFC`, `LCOM`) mengukur **struktur desain pada tingkat kelas** (berlaku untuk `36` kelas Python di `api/` dan `1` kelas TypeScript `AiApiError` di `web/lib/ai/client.ts`). Sementara itu, **Radon**, **Lizard**, dan **ESLint `complexity`** mengukur **kompleksitas percabangan pada tingkat fungsi, metode, atau komponen fungsional** dan tidak menghitung `DIT`, `NOC`, `CBO`, `RFC`, atau `LCOM` secara bawaan. Skor antar-alat tidak dapat disamakan begitu saja karena aturan penghitungan percabangannya berbeda.

### 1.2 Alat Ukur, Versi, Perintah, Cakupan, dan Pengecualian

Alat ukur OO klasik seperti JHawk hanya mendukung bahasa Java. Karena PahaMIn dibangun dengan Python (`api/`) dan TypeScript/React (`web/`), pengukuran menggunakan kombinasi **Radon**, **Lizard**, **ESLint `complexity`**, serta inspeksi *Abstract Syntax Tree* (AST — struktur pohon sintaks kode) Python untuk metrik CK per kelas.

| Alat Ukur | Versi Terverifikasi | Perintah Reproduksi (Windows PowerShell) | Cakupan Berkas Terverifikasi | Pengecualian (*Exclusions*) |
|---|---|---|---|---|
| **Radon CC** | `6.0.1` (`Python 3.10.4` di `api\.venv`) | `api\.venv\Scripts\radon.exe cc api -i .venv,tests -a -s` | `19` berkas `.py` produksi pada `api/` (`147` blok) | `api/.venv/`, `api/tests/` |
| **Radon MI** | `6.0.1` | `api\.venv\Scripts\radon.exe mi api -i .venv,tests -s` | `19` berkas `.py` produksi pada `api/` | `api/.venv/`, `api/tests/` |
| **Lizard** | `1.26.2` | `api\.venv\Scripts\lizard.exe api web -x "*/.venv/*" -x "*/tests/*" -x "*/node_modules/*" -x "*/.next/*" -x "*/coverage/*" -x "*/dist/*" -x "*/__tests__/*" -x "*.test.*" -x "*.spec.*" -Eduplicate` | **`243` berkas** (`19` berkas `api/` + `224` berkas `web/`, termasuk `3` berkas konfigurasi root `web/eslint.config.mjs`, `web/next.config.ts`, `web/postcss.config.mjs`; `0` berkas uji) | `.venv/`, `tests/`, `node_modules/`, `.next/`, `coverage/`, `dist/`, `__tests__/`, `*.test.*`, `*.spec.*` |
| **ESLint (`complexity`)** | `9.39.5` (`Node v24.19.0`) | `Push-Location web; npx eslint . --rule "complexity: [warn, 10]"; Pop-Location` | Seluruh berkas `.ts`, `.tsx`, `.js`, `.mjs` di `web/`, **termasuk `38` berkas uji** (`__tests__/*.test.*`, `tests/ruang-paham.test.mjs`), **`1` berkas *mock helper*** (`web/tests/mocks/server-only.ts`), dan **`3` berkas konfigurasi root** (`0` peringatan berasal dari berkas uji maupun *mock helper*) | Mengikuti `globalIgnores` pada `web/eslint.config.mjs`: `.next/**`, `out/**`, `build/**`, `next-env.d.ts` |
| **Inspeksi AST Python (CK)** | `Python 3.10.4` (`ast`, `radon.complexity.cc_visit`, dan runtime `__mro__`) | Inspeksi statis seluruh `ast.ClassDef` non-uji pada `api/` ditambah verifikasi MRO runtime dan pemeriksaan manual kode sumber | `36` kelas Python pada `api/` (`11` kelas bermetode, `25` kelas DTO/model data) dan `1` kelas TypeScript (`AiApiError`) | `api/.venv/`, `api/tests/`, berkas uji `web/` |

*Tabel 1. Daftar alat ukur, versi aktual, perintah reproduksi, cakupan berkas, dan pengecualian (`VER-02`).*

> [!NOTE]
> **Perilaku *Exit Code* Lizard (`VER-04`):** Perintah Lizard standar pada Tabel 1 mengembalikan **`exit code 1`**. Hal ini bukan tanda gagal eksekusi atau output terpotong, melainkan perilaku bawaan `lizard.main` ketika minimal satu fungsi melewati ambang peringatan (`warning_count > 0`, yaitu `35` fungsi dengan `CCN > 15`). Uji ulang dengan ambang tinggi (`-C 999 -L 9999 -a 999`) menghasilkan `exit code 0` dengan angka agregat yang sama persis (`24.120` NLOC dan `1.609` fungsi pada commit `4f21d95`).

### 1.3 Definisi Operasional Metrik

1. **`NMC` (*Number of Methods per Class*):** Jumlah seluruh metode (`def` / `async def` di Python, `constructor`/metode di TypeScript) yang ditulis langsung di dalam kelas, termasuk `__init__` dan validator `@field_validator`.
2. **`WMC` (*Weighted Methods per Class*):** Jumlah nilai *Cyclomatic Complexity* (`CC`) dari seluruh metode di dalam satu kelas ($\text{WMC} = \sum \text{CC}$). Nilai utama memakai bobot **`CC` Radon** (`radon.complexity.cc_visit`) agar dapat diulang secara otomatis. Jika ada selisih dengan perhitungan manual ($\text{CC} = \text{jumlah kondisi sederhana} + 1$), misalnya pada klausa `for` di *list comprehension*, selisih tersebut dicatat secara terbuka.
3. **`DIT` (*Depth of Inheritance Tree* — Berdasarkan Python MRO, `VER-01`):**
   - *Method Resolution Order* (MRO) adalah urutan pencarian pewarisan kelas di Python (`cls.__mro__`).
   - **Varian Utama (Kelas Akar = `0`, Tidak Menghitung `object`):** Dihitung dengan `len(cls.__mro__) - 2`. Kelas tanpa induk eksplisit (`[Kelas, object]`) bernilai `0`; kelas turunan `BaseModel` (`[StrictModel, BaseModel, object]`) bernilai `1`; kelas turunan `StrictModel`, `Exception` (`[AppError, Exception, BaseException, object]`), atau `Protocol` (`[AiClient, Protocol, Generic, object]`) bernilai **`2`**.
   - **Varian Pembanding (Menghitung `object` sebagai Akar = `0`):** Dihitung dengan `len(cls.__mro__) - 1`, sehingga nilainya lebih tinggi `+1` (`1`, `2`, dan `3`). Kedua nilai ditampilkan pada tabel agar tetap mudah dibandingkan dengan baseline historis `v0.3.0`.
4. **`NOC` (*Number of Children*):** Jumlah subkelas langsung yang mewarisi sebuah kelas di dalam kode produksi proyek.
5. **`CBO` (*Coupling Between Objects*):**
   - **Varian Utama (`CBO` Kelas Proyek, Non-Pewarisan):** Jumlah kelas proyek lain yang berbeda (*distinct*) yang dirujuk langsung di dalam kelas (melalui tipe parameter/atribut, pemanggilan metode, pembuatan objek, atau pelemparan *exception*). Kelas induk pewarisan serta tipe pustaka standar atau pihak ketiga (`UUID`, `str`, `dict`, `BaseModel`) tidak dihitung.
   - **Varian Inklusif Pewarisan (`CBO*`):** Jika hubungan pewarisan ke kelas proyek (`StrictModel`) ikut dihitung, nilainya bertambah `+1` pada subkelas DTO `StrictModel` dan dicatat dalam tanda kurung pada tabel.
6. **`RFC` (*Response For a Class*):** Mengacu pada Chidamber dan Kemerer (1994), $\text{RFC} = |M| + |R|$, yaitu jumlah metode milik kelas (`NMC`) ditambah jumlah fungsi atau metode eksternal berbeda yang dipanggil langsung (kedalaman 1 tingkat) dari metode kelas tersebut. Pemanggilan ke metode milik kelas sendiri (`self.<metode>`) tidak dihitung ulang.
7. **`LCOM` (*Lack of Cohesion in Methods* — Varian `LCOM1`, Chidamber dan Kemerer, 1994):**
   - Dari seluruh pasangan metode di dalam kelas (sebanyak $N(N-1)/2$ pasangan), $Q$ adalah jumlah pasangan yang berbagi minimal satu atribut objek (`self.<atribut>`), sedangkan $P$ adalah jumlah pasangan yang tidak berbagi atribut objek. Nilainya adalah $\text{LCOM1} = \max(0, P - Q)$.
   - **Keterbatasan `LCOM1`:** Kelas *stateless* (kelas tanpa atribut `self.*`, seperti `OllamaClient`, `GeminiClient`, dan `AiClient`) atau kelas dengan metode pembungkus yang hanya meneruskan panggilan ke metode `self.<lain>()` (seperti `DocumentProcessingService`) akan mendapat nilai `LCOM1 > 0`. Varian berbasis graf pemanggilan (`LCOM4`) menilai metode yang saling memanggil tersebut tetap berada dalam satu alur yang kohesif.
8. **Perbedaan Penghitungan Kompleksitas Antar-Alat (Radon, Lizard, dan ESLint):**
   - **Radon** menghitung percabangan Python meliputi `if`, `elif`, `for`, `while`, `except`, operator `and`/`or`, ekspresi *ternary*, serta klausa `for` dan `if` pada *comprehension*.
   - **Lizard** menghitung `CCN` lintas bahasa dari token kendali alur. Pada TypeScript, konstruksi seperti *optional chaining* (`?.`), *nullish coalescing* (`??`), atau *callback* bersarang dapat memberi skor berbeda dari ESLint.
   - **ESLint (`complexity`)** menghitung setiap jalur percabangan AST TypeScript/JavaScript secara rinci termasuk `?.`, `??`, `&&`, `||`, `?:`, `case`, `catch`, dan *default parameter*. Karena itu, skor ESLint pada frontend sering lebih tinggi dari Lizard (misalnya `addTask` bernilai `51` di ESLint dibanding `39` di Lizard, dan `sendMessage` bernilai `52` dibanding `47`).

---

## 2. Hasil Pengukuran Metrik Berorientasi Objek

### 2.1 Ringkasan Tiga Kelas dengan WMC Tertinggi

Dari seluruh **`36` kelas Python** pada `api/` dan **`1` kelas TypeScript** (`AiApiError`) pada `web/`, tidak ada nilai seri pada tiga peringkat teratas `WMC` (`31 > 30 > 27 > 15`). Tabel 2 merangkum tiga kelas dengan beban kompleksitas tertinggi pada commit `4f21d95` (identik dengan commit `1176b18` karena tidak ada perubahan kode pada `api/` maupun kelas TypeScript di `web/`).

| Peringkat | Kelas | Berkas Sumber | `NMC` | `WMC` *(Radon CC)* | `CBO` *(Kelas Proyek)* | `LCOM1` *(`max(0, P - Q)`)* | `RFC` | `DIT` *(Tanpa `object` / +`object`)* | `NOC` |
|---:|---|---|---:|---:|---:|---:|---:|---|---:|
| **1** | **`DocumentProcessingService`** | [`api/services/pdf_service.py`](../../api/services/pdf_service.py#L105-L282) | 7 | **31** | **5** (`AiClient`, `AppError`, `ChunkData`, `PageText`, `SupabaseClient`) | **9** *(`P = 15, Q = 6`)* | 31 | `0` / `1` | 0 |
| **2** | **`SupabaseClient`** | [`api/clients/supabase_client.py`](../../api/clients/supabase_client.py#L82-L219) | 11 | **30** | **1** (`AppError`) | **0** *(`P = 0, Q = 55`)* | 26 | `0` / `1` | 0 |
| **3** | **`RagChatService`** | [`api/services/rag_service.py`](../../api/services/rag_service.py#L229-L391) | 5 | **27** | **4** (`AiClient`, `ChatResponse`, `SourceItem`, `SupabaseClient`) | **0** *(`P = 0, Q = 10`)* | 34 | `0` / `1` | 0 |

*Tabel 2. Tiga kelas dengan nilai `WMC` tertinggi pada PahaMIn (`main` commit `4f21d95`).*

**Analisis singkat tiga besar:** Kelas yang paling perlu diprioritaskan untuk perbaikan struktur (*refactoring*) adalah **`DocumentProcessingService`** (`api/services/pdf_service.py`). Kelas ini mencatat `WMC` tertinggi (**`31`**), ketergantungan proyek pada batas ambang heuristik (`CBO = 5`), dan `LCOM1 = 9`. Nilai `LCOM1 = 9` sebagian muncul karena tiga metode penerus (`process_in_background`, `process_sync`, `run_processing`) memanggil metode lain di `self` tanpa menyentuh `self.supabase` atau `self.ollama` secara langsung. Masalah utamanya ada pada satu metode besar, yaitu **`prepare_processing`** (`93` baris, `CC = 20`, menyumbang `64,5%` dari total `WMC` kelas) yang menggabungkan validasi status dokumen, perhitungan kenaikan versi, klaim kunci proses, pengunduhan PDF, ekstraksi halaman, dan pencatatan galat sekaligus. Memecah metode ini menjadi beberapa fungsi pembantu akan menurunkan kompleksitas per metode dan mempermudah pengujian jalur independen tanpa mengubah kontrak API.

### 2.2 Rincian Perhitungan WMC Kelas Paling Kompleks (`DocumentProcessingService`)

Pada baseline historis `v0.3.0`, kelas paling kompleks adalah `SupabaseClient` (`WMC = 26`). Pada kode saat ini (`4f21d95`), posisi tersebut dipegang oleh **`DocumentProcessingService`** (`api/services/pdf_service.py`, baris `105–282`, `178` baris):

| No | Metode (Baris) | `LOC` | Rincian Percabangan / Kondisi | `CC` (Manual: kondisi + 1) | `CC` Radon | Atribut `self.*` Diakses Langsung |
|---:|---|---:|---|---:|---:|---|
| 1 | `__init__` (`L106–L108`) | 3 | Tidak ada percabangan | 1 | A (1) | `ollama`, `supabase` |
| 2 | `prepare_processing` (`L110–L202`) | 93 | `if diarsipkan` (1); `or` status/error (2); `if PROCESSING` (1); `if READY and not reprocess` (2); `if FAILED and ... and not bump_version` (3); *ternary* `allowed_statuses` + `and` (3); `if bump_version` (1); `or` versi (1); `if not claimed` (1); `or` `lokasi_file` (1); `except AppError` unduh (1); `except AppError` ekstrak (1); `if exc.status_code == 413` (1) → `19` kondisi | **20** | **C (20)** | `supabase` |
| 3 | `process_in_background` (`L204–L211`) | 8 | Delegasi `asyncio.to_thread(self.run_processing, ...)` tanpa cabang | 1 | A (1) | *(tidak ada; memanggil `self.run_processing`)* |
| 4 | `process_sync` (`L213–L219`) | 7 | Delegasi `self.run_processing(...)` tanpa cabang | 1 | A (1) | *(tidak ada; memanggil `self.run_processing`)* |
| 5 | `run_processing` (`L221–L244`) | 24 | `except AppError` (1); `except Exception` (1) → `2` kondisi | 3 | A (3) | *(tidak ada; memanggil `_embed_and_save`, `_mark_failed_safe`)* |
| 6 | `_embed_and_save` (`L246–L272`) | 27 | `2` *list comprehension* (`for chunk in chunks`, `for chunk, embedding in zip(...)`) → `2` perulangan | 3 | A (3) | `ollama`, `supabase` |
| 7 | `_mark_failed_safe` (`L274–L282`) | 9 | `except AppError` (1) → `1` kondisi | 2 | A (2) | `supabase` |
| **Total** | **`7` Metode** | **171** | **`24` kondisi/cabang** | **`WMC = 31`** | **`31` (`Avg A (5)`)** | `2` atribut (`supabase`, `ollama`) |

*Tabel 3. Rincian perhitungan Cyclomatic Complexity dan `WMC` pada `DocumentProcessingService`.*

**Catatan tentang `SupabaseClient` (peringkat 2):** Dibandingkan `v0.3.0`, `SupabaseClient` bertambah satu metode, yaitu `claim_document_processing` (`L112–L127`, `CC = 2`). Hasilnya adalah `NMC = 11` dan `WMC = 30` menurut Radon (`1 + 5 + 1 + 2 + 4 + 2 + 2 + 4 + 4 + 4 + 1 = 30`; atau `28` jika klausa `for` pada dua *list comprehension* di `list_document_chunks` dan `search_similar_chunks` tidak dihitung seperti pada tabel manual `v0.3.0`).

### 2.3 Ringkasan Lengkap Metrik CK Seluruh Kelas (`api/` dan `web/`)

Kode produksi PahaMIn memiliki **`36` kelas Python** pada `api/` (`11` kelas bermetode dan `25` kelas DTO/skema/`@dataclass` tanpa metode) serta **`1` kelas TypeScript** (`AiApiError`) pada `web/`:

| Kelas | Berkas Sumber | `NMC` | `WMC` *(Radon)* | Rata-rata CC Radon | `DIT` *(MRO tanpa `object` / +`object`)* | `NOC` | `RFC` | `CBO` *(Proyek)* | `LCOM1` | `LOC` Kelas |
|---|---|---:|---:|---|---|---:|---:|---:|---:|---:|
| **`DocumentProcessingService`** | `api/services/pdf_service.py` | 7 | **31** | `A (5)` | `0` / `1` | 0 | 31 | 5 | **9** | 178 |
| **`SupabaseClient`** | `api/clients/supabase_client.py` | **11** | **30** | `A (3)` | `0` / `1` | 0 | 26 | 1 | 0 | 138 |
| **`RagChatService`** | `api/services/rag_service.py` | 5 | **27** | `B (6)` | `0` / `1` | 0 | **34** | 4 | 0 | 163 |
| **`OllamaClient`** | `api/clients/ollama_client.py` | 4 | 15 | `A (5)` | `0` / `1` | 0 | 14 | 1 | 6 | 68 |
| **`TaskExtractionService`** | `api/services/extraction_service.py` | 3 | 14 | `B (6)` | `0` / `1` | 0 | 22 | **6** | 0 | 63 |
| **`SummaryService`** | `api/services/rag_service.py` | 4 | 13 | `A (4)` | `0` / `1` | 0 | 29 | 5 | 0 | 80 |
| **`GeminiClient`** | `api/clients/gemini_client.py` | 4 | 11 | `A (4)` | `0` / `1` | 0 | 14 | 0 | 6 | 53 |
| **`AiClient`** *(Protocol)* | `api/clients/ai_client.py` | 4 | 4 | `A (2)` | **`2` / `3`** | 0 | 4 | 0 | 6 | 13 |
| **`ChatRequest`** | `api/schemas.py` | 1 | 2 | `A (3)` | `2` / `3` | 0 | 4 | 0 *(1\*)* | 0 | 12 |
| **`TaskParseRequest`** | `api/schemas.py` | 1 | 2 | `A (3)` | `2` / `3` | 0 | 4 | 0 *(1\*)* | 0 | 12 |
| **`AppError`** | `api/core/errors.py` | 1 | 1 | `A (2)` | **`2` / `3`** | 0 | 3 | 0 | 0 | 13 |
| **`StrictModel`** | `api/schemas.py` | 0 | 0 | `A (1)` | `1` / `2` | **21** | 0 | 0 | 0 | 2 |
| *`24` Kelas DTO / Skema / `@dataclass` lain* | `schemas.py`, `security.py`, `pdf_service.py`, `extraction_service.py` | 0 | 0 | `A (1)` | `0–2` / `1–3` | 0 | 0 | `0–2` *(0–3\*)* | 0 | `2–9` |
| **`AiApiError`** *(TypeScript)* | `web/lib/ai/client.ts` | 1 | 1 | *(TS: CC `1`)* | `1` / `2` | 0 | 2 | 0 | 0 | 10 |

*\*Nilai dalam tanda kurung pada kolom `CBO` menunjukkan hasil jika kelas induk pewarisan proyek (`StrictModel`) ikut dihitung. Nilai `DIT` pada `AppError` (`AppError -> Exception -> BaseException -> object`) dan `AiClient` (`AiClient -> Protocol -> Generic -> object`) mengikuti MRO Python aktual (`VER-01`). Pada kelas TypeScript `AiApiError`, nilai `DIT` (`1 / 2`) mengikuti konvensi yang sama terhadap rantai pewarisan `AiApiError -> Error -> Object` (`1` tanpa `Object` / `2` termasuk `Object`).*

*Tabel 4. Hasil lengkap metrik CK untuk seluruh 36 kelas Python (`api/`) dan 1 kelas TypeScript (`web/`).*

**Catatan tentang `OllamaClient`, `GeminiClient`, dan `AiClient`:** Ketiga kelas ini memperoleh `LCOM1 = 6` (`4` metode menghasilkan `6` pasangan dengan $Q = 0$) karena dirancang *stateless* (tanpa atribut `self.*`) atau berupa antarmuka `Protocol`, bukan karena mencampur beberapa tanggung jawab yang tidak berhubungan.

---

## 3. Hasil Pengukuran Kompleksitas Kode

### 3.1 Backend Python — Radon CC dan Radon MI (`api/`)

Hasil pengukuran `radon cc api -i .venv,tests -a -s` pada commit `4f21d95` memindai **`19` berkas** dan **`147` blok** (kelas, fungsi, dan metode) dengan rata-rata kompleksitas **`A (3.29)`** (`3.292517006802721`). Dibandingkan baseline pasca-Sprint 3 (`74` blok, `0` blok Grade `C+`), saat ini terdapat **`5` blok Grade `C`** (`CC` `11–20`) yang muncul seiring penambahan fitur pengolahan versi PDF, rekomendasi tugas AI, penguraian tugas AI, dan pengambilan konteks RAG:

| Blok / Fungsi / Metode | Berkas Sumber | Jenis | Skor `CC` Radon | Grade |
|---|---|---|---:|---|
| `DocumentProcessingService.prepare_processing` | `api/services/pdf_service.py:110` | Metode Kelas | **20** | **C** |
| `recommend_tasks_with_ai` | `api/services/recommend_service.py:98` | Fungsi Modul | **20** | **C** |
| `_local_fallback_recommendations` | `api/services/recommend_service.py:38` | Fungsi Modul | **13** | **C** |
| `parse_tasks_with_ai` | `api/routers/tasks.py:53` | Fungsi Modul | **11** | **C** |
| `RagChatService.answer_question` | `api/services/rag_service.py:291` | Metode Kelas | **11** | **C** |

*Tabel 5. Daftar lengkap blok Grade `C` pada backend Python berdasarkan Radon CC (`main` commit `4f21d95`).*

Sementara itu, hasil `radon mi api -i .venv,tests -s` menunjukkan seluruh **`19` berkas Python** berada pada **Grade `A`**. Skor tertinggi adalah `100.00` (`api/routers/health.py` dan `api/routers/__init__.py`), sedangkan skor terendah tetap berada di Grade `A`, yaitu `api/services/rag_service.py` (`22.05`), `api/services/pdf_service.py` (`25.01`), dan `api/clients/supabase_client.py` (`29.36`).

### 3.2 Gabungan Multi-Bahasa — Lizard (`api/` dan `web/`)

Hasil pengukuran Lizard `1.26.2` terhadap **`243` berkas** (`19` berkas `api/` dan `224` berkas `web/`, ambang peringatan bawaan: `CCN > 15`, `NLOC > 1000`, atau `parameter > 100`) pada commit `4f21d95` dirangkum pada Tabel 6:

| Cakupan | Total `NLOC` | Rata-rata `NLOC` | Rata-rata `CCN` | Rata-rata Token | Jumlah Fungsi | Peringatan (`CCN > 15`) | `Fun Rt` | `nloc Rt` | Duplikasi (`-Eduplicate`) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **Backend (`api/` saja)** | `2.192` | `13.8` | `3.7` | `93.9` | `117` | `2` | `0.02` | `0.10` | *(diukur pada gabungan)* |
| **Frontend (`web/` saja)** | `21.928` | `12.0` | `2.9` | `60.5` | `1.492` | `33` | `0.02` | `0.18` | *(diukur pada gabungan)* |
| **Gabungan (`api/` + `web/`)** | **`24.120`** | **`12.1`** | **`2.9`** | **`62.9`** | **`1.609`** | **`35`** | **`0.02`** | **`0.17`** | **`1,89%`** (`98,41%` unik) |

*Tabel 6. Ringkasan pengukuran Lizard secara terpisah dan gabungan pada `main` commit `4f21d95`.*

Dibandingkan pengukuran sebelumnya pada commit `1176b18` (`24.121` NLOC, `1.610` fungsi, `98,43%` unik), optimasi deteksi beban kalender pada commit `4f21d95` (`web/lib/schemas/calendar.ts`) mengurangi `1` baris logika (`NLOC`) dan `1` fungsi pada `web/`, tanpa mengubah jumlah peringatan (`35`) maupun tingkat duplikasi (`1,89%`).

**Lima titik panas (*hotspot*) tertinggi pada Lizard (`CCN` tertinggi):**
1. `sendMessage` (`web/lib/stores/ruang-paham-store.ts:1132`) — `NLOC = 239`, `CCN = 47`
2. `SidebarNav` (`web/components/layout/sidebar-nav.tsx:26`) — `NLOC = 128`, `CCN = 42`
3. `updateTaskDetails` (`web/lib/stores/matrix-store.ts:950`) — `NLOC = 204`, `CCN = 42`
4. `addTask` (`web/lib/stores/matrix-store.ts:512`) — `NLOC = 144`, `CCN = 39`
5. `setTaskStatus` (`web/lib/stores/matrix-store.ts:691`) — `NLOC = 137`, `CCN = 37`

Pada backend `api/`, dua peringatan Lizard adalah `prepare_processing` (`NLOC = 88`, `CCN = 20`) dan `recommend_tasks_with_ai` (`NLOC = 78`, `CCN = 20`). Tingkat duplikasi gabungan tetap rendah (`1,89%`), yang sebagian besar berasal dari *boilerplate* impor halaman Next.js, ikon SVG, dan pola validasi berulang pada *store* Zustand.

### 3.3 Frontend TypeScript — ESLint `complexity` Rule (`web/`)

Hasil pengukuran `npx eslint . --rule "complexity: [warn, 10]"` di dalam `web/` pada commit `4f21d95` (termasuk `38` berkas uji, `1` berkas *mock helper* `web/tests/mocks/server-only.ts`, dan `3` berkas konfigurasi sesuai `web/eslint.config.mjs`) menghasilkan **`79` peringatan dan `0` galat**, dengan **`0` peringatan dari berkas uji maupun *mock helper***:
- **`76` peringatan aturan `complexity`** (fungsi atau komponen dengan skor `> 10`), seluruhnya berada pada kode produksi (`web/app/`, `web/components/`, `web/lib/`, dan `web/proxy.ts`).
- **`3` peringatan bawaan `@next/next/no-img-element`** pada `web/components/auth/social-auth-buttons.tsx` (baris `21`, `33`, `45`).

| Peringkat | Fungsi / Metode / Komponen | Berkas Sumber | Skor ESLint `complexity` | Skor Lizard `CCN` |
|---:|---|---|---:|---:|
| 1 | `sendMessage` | `web/lib/stores/ruang-paham-store.ts:1132` | **52** | 47 |
| 2 | `addTask` | `web/lib/stores/matrix-store.ts:512` | **51** | 39 |
| 3 | `setTaskStatus` | `web/lib/stores/matrix-store.ts:691` | **44** | 37 |
| 4 | `updateTaskDetails` | `web/lib/stores/matrix-store.ts:950` | **43** | 42 |
| 5 | `SidebarNav` | `web/components/layout/sidebar-nav.tsx:26` | **42** | 42 |
| 6 | `DocumentStatusBanner` | `web/components/ruang-paham/document-status-banner.tsx:46` | **34** | 34 |
| 7 | `ChatWorkspace` | `web/components/ruang-paham/chat-workspace.tsx:37` | **31** | 29 |
| 8 | `confirmDraft` | `web/lib/stores/task-draft-store.ts:308` | **31** | 31 |
| 9 | `RuangPahamPage` | `web/app/ruang-paham/page.tsx:34` | **27** | 21 |
| 10 | `proxy` | `web/proxy.ts:26` | **26** | 21 |

*Tabel 7. Sepuluh titik panas kompleksitas tertinggi pada frontend TypeScript menurut ESLint dan pembanding Lizard (`main` commit `4f21d95`).*

---

## 4. Analisis dan Evaluasi Hasil Pengukuran

> [!NOTE]
> **Cara Membaca Ambang Heuristik:** Mengacu pada landasan teori pada Bagian 8.4, ambang *warning signs* dan heuristik Mark Lorenz (Lorenz & Kidd, 1994) berfungsi sebagai **alarm awal** untuk pemeriksaan lanjutan, bukan syarat kelulusan yang kaku. Keputusan perbaikan struktur kode harus melihat konteks arsitektur dan menghindari **Hukum Goodhart** (mengejar angka metrik secara artifisial tanpa memperbaiki kualitas desain).

### 4.1 Evaluasi *Warning Signs* per Kelas (`api/` — `36` Kelas)

| Heuristik *Warning Sign* (Lorenz & Kidd, 1994) | Nilai Aktual Tertinggi di `api/` | Status Indikatif | Analisis Kontekstual |
|---|---|---|---|
| `WMC > 100` | Maksimum **`31`** (`DocumentProcessingService`) | Di bawah ambang | Jauh di bawah batas alarm `100`, tetapi sebaran `CC` di dalam `DocumentProcessingService` tidak merata karena `prepare_processing` sendiri bernilai `20`. |
| `RFC > 100` | Maksimum **`34`** (`RagChatService`) | Di bawah ambang | Masih jauh di bawah ambang `100`. |
| `RFC > 5 × NMC` | `RagChatService` (`34 > 25`), `TaskExtractionService` (`22 > 15`), `SummaryService` (`29 > 20`) | **Melewati alarm heuristik** | Ketiga kelas berperan sebagai layanan pengatur alur (*orchestrator*) dengan jumlah metode sedikit (`3–5`) yang memanggil beberapa fungsi pembantu dan model Pydantic. Pola ini wajar pada Python modular, tetapi tetap memerlukan uji unit dan integrasi yang rapi. |
| `CBO > 5` | **`TaskExtractionService` (`CBO = 6`)**; `DocumentProcessingService` (`5`); `SummaryService` (`5`) | **Melewati alarm heuristik (`1` kelas)** | `TaskExtractionService` merujuk `6` kelas proyek (`AiClient`, `AppError`, `ExtractTasksResponse`, `ExtractedTaskDraft`, `SupabaseClient`, `_RawExtractionPayload`). Sebagian ketergantungan berasal dari model data respons dan validasi internal; dependensi layanan baru sebaiknya tidak ditambahkan ke kelas ini. |
| `NMC > 40` | Maksimum **`11`** (`SupabaseClient`) | Di bawah ambang | Jumlah metode tiap kelas tergolong ringkas. |

*Tabel 8. Evaluasi heuristik warning signs pada kelas backend Python (`api/`).*

### 4.2 Evaluasi Heuristik Mark Lorenz pada `api/`

| Kriteria Heuristik Mark Lorenz | Acuan Heuristik | Hasil Aktual `api/` (`4f21d95`) | Keterangan (`VER-03`) |
|---|---|---|---|
| Rata-rata ukuran metode | `< 24 LOC` (C++) | **`16,36` *physical* LOC** (`736 / 45`) / **`15,96` NLOC** non-kosong (`718 / 45`) | Berada di bawah batas acuan, meski ada dua metode panjang: `prepare_processing` (`93` LOC) dan `answer_question` (`66` LOC). *Physical* LOC dihitung dari rentang baris AST (`end_lineno - lineno + 1`). |
| Rata-rata metode per kelas | `< 20` | **`4,09`** (`11` kelas bermetode) / **`1,25`** (seluruh `36` kelas) | Berada di bawah batas acuan. |
| Rata-rata variabel instans per kelas | `< 6` | **`1,27`** (`14 / 11` kelas bermetode; maksimum **`4`** pada `AppError`; `0,39` pada seluruh `36` kelas) | Menghitung atribut `self.*` pada `11` kelas bermetode (tidak menghitung deklarasi *field* model Pydantic/dataclass pada `25` DTO). |
| Kedalaman hierarki pewarisan | `< 6` | Maksimum **`2`** (MRO tanpa `object`) / **`3`** (MRO menghitung `object`) | Hierarki sangat dangkal karena layanan memakai *dependency injection* dan komposisi, bukan pewarisan dalam. |
| Rata-rata baris komentar per metode | `> 1` | **`0`** komentar deskriptif *(terdapat **`2`** pragma teknis `# type: ignore[return-value]`)* | Aturan proyek [`.cursorrules`](../panduan/.cursorrules) melarang komentar deskriptif agar kode tetap jelas dibaca sendiri dan dokumentasi disimpan terpisah di `docs/`. Dua pragma teknis pada `api/routers/tasks.py:49` dan `api/services/recommend_service.py:34` termasuk pengecualian resmi `.cursorrules`. |

*Tabel 9. Evaluasi heuristik Mark Lorenz pada backend Python (`api/`).*

### 4.3 Keterbatasan Pengukuran, Bukti, dan Status Verifikasi

1. **Status Dokumen Verifikasi Terkait:** Verifikasi terbatas pada [OO-METRIC-VERIFICATION-2026-12-31.md](OO-METRIC-VERIFICATION-2026-12-31.md) (`QA-OOM-VER-20261231`) memeriksa angka, cakupan berkas, rumus CK, dan perilaku *exit code* Lizard pada baseline commit `1176b18`. Keempat temuannya (`VER-01` s.d. `VER-04`) sudah diterapkan pada laporan ini. Pengukuran ulang pada commit `4f21d95` merupakan eksekusi ulang langsung terhadap `HEAD` terbaru (bukan bagian dari cakupan verifikasi `1176b18`) dan menunjukkan perubahan terbatas pada `web/lib/schemas/calendar.ts` (`-1` NLOC, `-1` fungsi pada Lizard).
2. **Bukti Eksekusi CLI tanpa Tangkapan Layar Baru:** Pengukuran terkini pada commit `4f21d95` dijalankan langsung lewat terminal (PowerShell) menggunakan `radon 6.0.1`, `lizard 1.26.2`, `eslint 9.39.5`, dan `python 3.10.4`. Tidak ada tangkapan layar baru yang dibuat pada sesi ini. Bukti tangkapan layar historis (`v0.3.0`) tetap tersimpan di `docs/qa/assets/oo-metric/01..09`, sedangkan hasil terbaru dapat diperiksa ulang langsung melalui perintah pada Tabel 1.
3. **Perbedaan Paradigma Backend dan Frontend:** Frontend `web/` memakai komponen fungsional React dan *store* Zustand (hanya memiliki `1` kelas, yaitu `AiApiError`). Karena itu, metrik Suite CK tidak menggambarkan kompleksitas utama frontend. Kompleksitas frontend dinilai lewat Lizard dan ESLint `complexity`, yang memperlihatkan bahwa logika paling padat berada di *store* Zustand (`ruang-paham-store.ts`, `matrix-store.ts`, `task-draft-store.ts`) dan komponen antarmuka (`SidebarNav`, `DocumentStatusBanner`, `ChatWorkspace`).
4. **Keterbatasan `CBO` dan `RFC` Berbasis AST Statis Python:** Karena Python bertipe dinamis, perhitungan `CBO` bergantung pada nama kelas proyek yang terlihat statis di AST (anotasi tipe, pembuatan objek, dan *exception*), sementara `RFC` menghitung pemanggilan unik tingkat pertama secara statis tanpa melacak polimorfisme saat program berjalan.
5. **Keterbatasan `LCOM1`:** Nilai `LCOM1` pada `DocumentProcessingService` (`9`) serta kelas *stateless* (`OllamaClient`, `GeminiClient`, `AiClient` = `6`) muncul karena `LCOM1` hanya menghitung akses langsung ke `self.<atribut>`, bukan otomatis menandakan *God Class*.

---

## 5. Rekomendasi Perbaikan

Dokumen ini adalah laporan pengukuran dan **tidak** mengubah kode produksi aplikasi. Apabila tim melakukan *refactoring* pada iterasi berikutnya, prioritas perbaikan berbasis data adalah:

1. **Backend Berorientasi Objek (`api/`):**
   - Pecah metode `DocumentProcessingService.prepare_processing` (`CC = 20`, `93` LOC) menjadi beberapa fungsi pembantu terpisah (validasi status/arsip, penyusunan *payload* klaim versi, dan unduh/ekstraksi PDF).
   - Pantau ketergantungan pada `TaskExtractionService` (`CBO = 6`) agar tidak bertambah, serta sederhanakan percabangan pada `RagChatService.answer_question` (`CC = 11`).
2. **Backend Fungsional (`api/`):**
   - Sederhanakan tiga fungsi modul yang masih berada di Grade `C` pada Radon: `recommend_tasks_with_ai` (`CC = 20`), `_local_fallback_recommendations` (`CC = 13`), dan `parse_tasks_with_ai` (`CC = 11`).
3. **Frontend TypeScript/React (`web/`):**
   - Pecah aksi *store* Zustand dengan kompleksitas tertinggi — `sendMessage` (ESLint `52`), `addTask` (`51`), `setTaskStatus` (`44`), dan `updateTaskDetails` (`43`) — menjadi fungsi pembantu murni yang lebih ringkas dan mudah diuji unit.
   - Sederhanakan komponen `SidebarNav` (ESLint `42`), `DocumentStatusBanner` (`34`), dan `ChatWorkspace` (`31`) dengan memisahkan logika pemetaan status atau menu ke utilitas terpisah.

---

## 6. Kesimpulan

1. **Kualitas Desain Backend (`api/`) Terjaga Baik, tetapi Ada Beberapa Titik Padat:** Seluruh `19` berkas Python berada pada *Maintainability Index* Grade `A`, rata-rata kompleksitas Radon tetap rendah di `A (3.29)`, dan hierarki pewarisan sangat dangkal (`DIT <= 2` tanpa `object`). Namun, ada `5` blok Grade `C` (`CC` `11–20`), dengan beban kelas tertinggi pada `DocumentProcessingService` (`WMC = 31`, `LCOM1 = 9`) dan ketergantungan tertinggi pada `TaskExtractionService` (`CBO = 6`).
2. **Kompleksitas Terbesar Berada pada Frontend (`web/`):** Dari `35` peringatan Lizard (`CCN > 15`), sebanyak `33` peringatan berasal dari `web/`. Pada ESLint (`complexity > 10`), terdapat `76` peringatan kompleksitas yang terkonsentrasi pada *store* Zustand dan beberapa komponen UI utama. Meski demikian, rata-rata kompleksitas gabungan tetap rendah (`AvgCCN = 2.9`) dan tingkat duplikasi kecil (`1,89%`).
3. **Sinkron dengan Kode Terbaru (`4f21d95`):** Pengukuran ulang pada `HEAD` terbaru menunjukkan perubahan minimal dari commit `1176b18` (`-1` NLOC dan `-1` fungsi akibat optimasi `web/lib/schemas/calendar.ts`). Seluruh angka pada laporan ini dapat direproduksi langsung menggunakan perintah pada Tabel 1.

---

## 7. Status Kesesuaian Laporan Sebelumnya terhadap Kode Saat Ini

Hasil pemeriksaan menunjukkan bahwa metrik pada laporan baseline historis ([LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md)) **tidak lagi menggambarkan kondisi kode saat ini** pada branch `main` (`4f21d95`), dan berbeda pula dari catatan audit `2026-12-27` pada [repository-documentation-audit.md](../audit/repository-documentation-audit.md). Selain itu, terdapat satu perubahan kode sumber setelah pengukuran `1176b18`, yaitu commit `4f21d95` (`perf: optimize calendar workload detection`) yang mengoptimasi `web/lib/schemas/calendar.ts`.

| Sumber / Snapshot | Referensi Git | Radon CC (`api/`) | Lizard (`api/` + `web/`) | ESLint `complexity` (`web/`) |
|---|---|---|---|---|
| **Baseline Historis `v0.3.0`** *(arsip)* | `main` (`992d604`) | `70` blok, Avg `A (2.69)`, `1` blok Grade `C` | `4.728` NLOC, `305` fungsi, `AvgCCN = 2.4`, `3` peringatan, duplikasi `0,70%` | `12` peringatan (`8` kompleksitas `> 10`, `4` `no-img-element`) |
| **Baseline Historis Pasca-Sprint 3 + PR #1** *(arsip)* | `main` (pasca-PR #1) | `74` blok, Avg `A (2.64)`, `0` blok Grade `C+` | `6.344` NLOC, `421` fungsi, `AvgCCN = 2.4`, `3` peringatan, duplikasi `1,71%` | `16` peringatan (`0` galat) |
| **Audit Dokumentasi (`2026-12-27`)** *(historis)* | `397b434` + working tree `P2` | `147` blok, Avg `A (3.29)`, `5` blok Grade `C` | `23.027` NLOC, `1.570` fungsi, `AvgCCN = 2.9`, `32` peringatan, duplikasi `1,82%` | Tidak mencatat aturan `complexity` |
| **Pengukuran Terkini v2.1.0 (`2026-12-31`)** *(terverifikasi `QA-OOM-VER-20261231`)* | `main` (`1176b18`) | `147` blok, Avg `A (3.29)`, `5` blok Grade `C` | `24.121` NLOC, `1.610` fungsi, `AvgCCN = 2.9`, `35` peringatan, duplikasi `1,89%` | `79` peringatan (`0` galat) — `76` kompleksitas `> 10`, `3` `no-img-element` |
| **Pengukuran Terbaru v2.2.0 (`2026-12-31`)** | `main` (`4f21d95`) | **`147` blok**, Avg **`A (3.29)`**, **`5` blok Grade `C`** | **`24.120` NLOC**, **`1.609` fungsi**, **`AvgCCN = 2.9`**, **`35` peringatan**, duplikasi **`1,89%`** | **`79` peringatan (`0` galat)** — **`76` kompleksitas `> 10`** dan **`3` `no-img-element`** |

*Tabel 10. Perbandingan metrik lintas snapshot dari baseline historis hingga kondisi kode terbaru (`main` commit `4f21d95`).*

**Catatan kondisi *working tree* saat pengukuran:** Pemeriksaan `git status --short` pada `2026-12-31` memastikan tidak ada perubahan kode sumber yang belum di-*commit* pada direktori `api/` maupun `web/` (perubahan lokal hanya berupa aset gambar panduan di `docs/panduan/assets/` dan pembaruan dokumentasi QA di `docs/qa/`). Dengan demikian, seluruh angka pengukuran pada laporan ini mewakili kode produksi commit `4f21d95` secara tepat.

---

## 8. Landasan Teori dan Referensi Materi OO Metric

> [!NOTE]
> **Lampiran Teoritis (Pemisahan dari Hasil Pengukuran Aktual):** Seluruh definisi, rumus, dan ilustrasi contoh pada Bagian 8 ini dirangkum dari materi perkuliahan *W14 IMPAL — OO Metric* dan *# CAK3BAK3 #14 — OO Metric* (Teaching Team KK SEAL, Telkom University) sebagai landasan teori penutup laporan. Contoh kelas teoritis (seperti `Transaksi.java`, `Pembayaran`, `Kasir`, dan `StrukLaporan.java`) **bukan** bagian dari kode sumber maupun hasil pengukuran PahaMIn; hasil pengukuran aktual PahaMIn disajikan pada Bagian 1 hingga Bagian 7.

### 8.1 Konsep Pengukuran, Tujuan, dan Validasi Metrik Perangkat Lunak

Pengukuran perangkat lunak diperlukan karena kualitas desain tidak dapat dikendalikan hanya dengan intuisi (*“You cannot control what you cannot measure”* — Tom DeMarco; *“To measure is to know”* — Clerk Maxwell) dan menjadi sarana belajar untuk mengenali praktik yang berhasil maupun yang gagal (Victor Basili). Dalam rekayasa perangkat lunak modern — termasuk penulisan kode cepat dengan bantuan AI — metrik berperan sebagai bahasa bersama bagi pengembang, penguji, dan manajer proyek serta menjadi dasar *quality gate* pada *pipeline* integrasi berkelanjutan (*Continuous Integration* / CI).

Mengacu pada **Norman Fenton**, pengukuran adalah proses pemberian angka atau simbol pada atribut entitas dunia nyata berdasarkan aturan yang jelas agar atribut tersebut dapat dijelaskan secara objektif (seperti skala Celsius atau Fahrenheit, bukan perasaan subjektif seperti “demam”). Agar tujuan proyek bersifat terukur (*measurable*), definisi metrik harus memenuhi lima syarat: **jelas**, **tidak ambigu**, **dipahami sama oleh semua pihak**, **dapat diulang (*replicability*)**, dan **akurat (*accuracy*)**.

Jika suatu tim merancang metrik baru, materi kuliah menetapkan tiga tahap formal:
1. **Definisi formal:** Menentukan atribut yang diukur beserta sifat utamanya, domain objek yang diukur, dan rumus formalnya.
2. **Validasi teoritis:** Membuktikan sifat atribut terpenuhi, dimensi metrik masuk akal, tipe skala jelas, serta memenuhi ***representation condition*** (Norman Fenton) — yaitu memastikan angka yang dihasilkan benar-benar mewakili atribut yang dimaksud.
3. **Validasi praktis:** Merancang cara pengukuran yang dapat diotomasi, tidak mengganggu kerja pengembang, dan diuji pada beberapa proyek nyata.

**Keterbatasan *Lines of Code* (`LOC`):** Meskipun `LOC` memenuhi sifat positif dan aditif pada domain baris berakhiran `\n` (*absolute scale type*), `LOC` terlalu sederhana untuk menilai kualitas desain. Nilainya dipengaruhi gaya penulisan, bahasa pemrograman, dan kode *boilerplate*, serta sering dipaksakan untuk mewakili terlalu banyak aspek kualitas sekaligus. Karena itu, validasi empiris terhadap metrik yang sudah mapan lebih bermanfaat daripada membuat metrik baru.

### 8.2 Perbedaan Proyek Berorientasi Objek (*Object-Oriented*)

Proyek berorientasi objek memerlukan metrik yang membaca struktur kelas dan relasi antarkelas karena tiga perbedaan mendasar dibanding pengembangan prosedural:
1. **Struktur kode:** Berpusat pada **enkapsulasi**, **abstraksi data melalui kelas**, **pewarisan (*inheritance*)**, dan **polimorfisme**, sehingga jumlah baris kode tidak cukup menggambarkan kompleksitas desain.
2. **Prioritas pakai ulang (*reuse*):** Penggunaan ulang terjadi melalui pustaka/kerangka kerja (*framework*), pewarisan, serta pola desain dan objek bisnis. Hal ini mengubah sisi ekonomi pengembangan: membangun komponen *reusable* menjadi investasi (*Cost → Investment*), sedangkan memakai ulang komponen memberi pengembalian (*Saving → Return on Investment*).
3. **Proses pengembangan iteratif:** Perangkat lunak tumbuh bertahap per iterasi dengan perubahan yang direncanakan dan pengelolaan risiko, sehingga metrik perlu dikumpulkan sejak awal dan diperbarui di setiap iterasi.

### 8.3 Kategori, Rumus, Interpretasi, dan Hubungan Enam Metrik Suite CK

Suite metrik **Chidamber dan Kemerer (1994)** mengelompokkan enam metrik utama ke dalam empat kategori desain kelas: **Kompleksitas** (`WMC`, `RFC`), **Pewarisan** (`DIT`, `NOC`), **Ketergantungan** (`CBO`), dan **Kohesi** (`LCOM`).

#### A. Dasar *McCabe's Cyclomatic Complexity* (`CC`)
Kompleksitas siklomatik (McCabe, 1976) dihitung dari graf alir kendali (*control flow graph*) suatu metode untuk menentukan jumlah jalur independen linear sekaligus batas minimum kasus uji pada *basis path testing*:
- **Rumus standar (*# CAK3BAK3 #14*, Slide 14):** $V(G) = E - N + 2P$, dengan $E$ = jumlah *edge*, $N$ = jumlah *node*, dan $P$ = jumlah komponen terhubung (*module*; untuk satu metode tunggal, $P = 1$ sehingga $V(G) = E - N + 2$). *(Catatan perbedaan notasi antar-slide: pada W14 IMPAL Slide 26 tertulis `no. of edges - no of nodes + modules`, yang mengabaikan koefisien 2; dalam perhitungan standar dan alat ukur, dipakai bentuk baku $E - N + 2P$.)*
- **Cara cepat untuk satu metode (Slide 14 dan 41):** $\text{CC} = \text{jumlah kondisi sederhana} + 1$, dengan menghitung percabangan seperti `if`, `for`, `while`, `case`, `catch`/`except`, `&&`/`and`, `||`/`or`, dan operator *ternary* `?:`.
- **Contoh teoritis slide (*bukan kode PahaMIn*):** Pada ilustrasi `Transaksi.java`, metode `hitungTotal()` memiliki `1` `for`, `1` `if` dengan `&&` (`+2`), dan `1` `if` tambahan (`+1`) sehingga $\text{CC} = 4 + 1 = 5$.

#### B. Ringkasan Enam Metrik CK, Ilustrasi Teoritis, dan Dampak Pengujian

| Kategori | Metrik | Rumus / Definisi | Ilustrasi Teoritis Slide *(Bukan Kode PahaMIn)* | Makna Nilai Tinggi dan Dampak ke Pengujian | Keterbatasan / Catatan Varian |
|---|---|---|---|---|---|
| **Kompleksitas** | **`WMC`** (*Weighted Methods per Class*) | $\text{WMC} = \sum_{i=1}^{n} c_i$ (jumlah `CC` seluruh metode dalam kelas) | `Transaksi.java` (`6` metode: `2+3+5+5+2+1`) → `WMC = 18` | Kelas kompleks, lama dibuat/dirawat, subkelas ikut menanggung beban, sulit dipakai ulang; **memerlukan banyak jalur uji dan kasus uji**. | Bergantung pada aturan bobot `CC` tiap alat ukur (lihat Bagian 1.3). |
| **Pewarisan** | **`DIT`** (*Depth of Inheritance Tree*) | Panjang jalur maksimum dari kelas hingga akar pohon pewarisan | `Pembayaran` (`DIT = 0`) → `NonTunai` (`DIT = 1`) → `QRIS` (`DIT = 2`) | Lebih banyak metode diwarisi sehingga perilaku sulit ditebak, namun potensi *reuse* naik; **metode warisan perlu diuji ulang**. | Konvensi kelas akar `DIT = 0` berbeda `+1` bila bahasa/alat menghitung `java.lang.Object` atau `object` Python. |
| **Pewarisan** | **`NOC`** (*Number of Children*) | Jumlah subkelas langsung (*immediate subclasses*) | `Pembayaran` (`NOC = 2`), `NonTunai` (`NOC = 3`), daun (`NOC = 0`) | *Reuse* tinggi, tetapi dapat menandakan abstraksi induk keliru (*misuse of sub-classing*); **metode kelas induk harus diuji lebih teliti**. | Hanya menghitung keturunan langsung (tidak menghitung cucu/subkelas bertingkat). |
| **Ketergantungan** | **`CBO`** (*Coupling Between Objects*) | Jumlah kelas lain yang terhubung/dirujuk oleh kelas | `Kasir` terhubung ke `7` kelas (`Transaksi`, `Pajak`, `Produk`, `Member`, `Printer`, `DbKoneksi`, `Diskon`) → `CBO = 7` | Perubahan mudah menjalar dan menghambat *reuse*; **memerlukan banyak *mock*/*stub* serta uji integrasi ketat**. | Varian alat berbeda dalam mengikutsertakan kelas induk pewarisan atau tipe pustaka standar. |
| **Kompleksitas** | **`RFC`** (*Response For a Class*) | $\text{RFC} = \|M\| + \|R\|$ (metode milik kelas + metode eksternal yang dapat terpanggil) | `Kasir`: `6` metode sendiri + `14` metode kelas lain → `RFC = 20` | Respons kelas luas dan rumit (*worst-case response*); **membutuhkan waktu pengujian dan *debugging* lebih besar**. | Resolusi pemanggilan polimorfik sulit sempurna pada analisis statis bahasa dinamis. |
| **Kohesi** | **`LCOM`** (*Lack of Cohesion in Methods*) | Varian `LCOM1` (Slide 19): $\max(0, P - Q)$, dengan $P$ = pasangan metode tidak berbagi *field*, $Q$ = pasangan berbagi *field* | `StrukLaporan.java` (`4` metode, `6` pasangan, $Q = 2$, $P = 4$) → `LCOM = 4 - 2 = 2` | Kelas mengerjakan beberapa tanggung jawab sekaligus dan kurang kohesif; **kandidat dipecah menjadi beberapa kelas sebelum diuji**. | Terdapat varian **`LCOM1` hingga `LCOM5`**; kelas *stateless* atau metode delegator memberi nilai `LCOM1 > 0` meski alurnya kohesif. |

*Tabel 11. Ringkasan teoritis enam metrik CK (Chidamber dan Kemerer, 1994) berdasarkan materi kuliah "W14 IMPAL — OO Metric" dan "# CAK3BAK3 #14 — OO Metric".*

#### C. Hubungan Antar-Metrik
Keenam metrik CK saling berkaitan dan sebaiknya tidak dibaca satu per satu:
- **`WMC` dan `LCOM`:** `WMC` tinggi disertai `LCOM > 0` menandakan penumpukan percabangan dari beberapa tanggung jawab berbeda (*God Class*), sedangkan `WMC` tinggi dengan `LCOM = 0` menandakan logika rumit yang terpusat pada satu domain atau satu metode besar.
- **`CBO` dan `RFC`:** Kenaikan `CBO` biasanya diikuti kenaikan `RFC` karena semakin banyak kelas kolaborator yang dipanggil, semakin luas respons kelas dan semakin besar biaya pengujian (*mocking* dan *debugging*).
- **`DIT`, `NOC`, dan `WMC`:** Kelas induk dengan `WMC` tinggi dan `NOC` besar memperbesar dampak perubahan ke seluruh subkelas, sedangkan `DIT` yang terlalu dalam membuat perilaku metode warisan sulit ditebak walau potensi *reuse* naik.
- **Metrik vs Kelulusan *Unit Test* (Slide 21):** Lulusnya seluruh *unit test* tidak otomatis berarti desain sudah sehat; kelas dengan `WMC`, `CBO`, dan `LCOM` tinggi tetap menaikkan biaya perawatan dan pengujian jangka panjang.

### 8.4 Program Metrik, Heuristik Pengalaman Industri, dan Budaya Kualitas

1. **Tujuh Langkah Program Metrik Barbara Kitchenham (Slide 23 / 33):** (1) Tetapkan tujuan, (2) pilih ukuran yang mendukung tujuan, (3) rencanakan program metrik, (4) siapkan pengumpulan data *(penerapan modern: dijalankan otomatis di CI setiap `push` dan ditampilkan pada pull request)*, (5) analisis data untuk pengambilan keputusan, (6) tinjau tujuan berdasarkan hasilnya, dan (7) perbarui cara pengumpulan data.
2. **Pengalaman Empiris Mark Lorenz dan Industri (*Experience I–V*, W14 IMPAL Slide 34–39 dan CAK3BAK3 Slide 24):**
   - ***Experience I* (11 Heuristik Desain OO):** (1) rata-rata ukuran metode `< 8 LOC` (Smalltalk) / `< 24 LOC` (C++); (2) rata-rata metode per kelas `< 20`; (3) rata-rata variabel instans per kelas `< 6`; (4) kedalaman hierarki kelas `< 6`; (5) relasi antar-subsistem lebih sedikit daripada rata-rata relasi antarkelas dalam subsistem; (6) relasi antarkelas dalam subsistem relatif tinggi; (7) pola pemakaian variabel instans oleh metode dipakai mendeteksi cacat desain; (8) rata-rata baris komentar `> 1`; (9) jumlah laporan masalah per kelas rendah; (10) frekuensi *reuse* kelas lintas aplikasi dapat mengindikasikan kebutuhan desain ulang; (11) pembuangan kelas/metode terjadi pada laju stabil sepanjang proyek.
   - ***Experience II* (Observasi Ukuran dan Evolusi Kelas):** Kelas prototipe umumnya memiliki `10–15` metode (`5–10` LOC, `±1` *person-week*), sedangkan kelas produksi `20–30` metode (`10–20` LOC, `±8` *person-weeks*); kode C++ `2–3×` lebih panjang dari Smalltalk; volume kode cenderung membesar pada paruh pertama proyek lalu menyusut pada paruh kedua setelah peninjauan dan pembersihan; hierarki dalam meningkatkan kompleksitas, *coupling* rendah meningkatkan *reusability*, dan kohesi tinggi terjadi bila metode memakai himpunan variabel instans yang serupa.
   - ***Experience III* (Estimasi Manajemen Proyek):** Jumlah rata-rata *support classes* per *key class*, *man-days* per kelas aplikasi, kelas per pengembang, jumlah iterasi utama, serta keselarasan jumlah subsistem dengan domain bisnis.
   - ***Experience IV* dan Hukum Goodhart (Budaya Kualitas — Slide 25 / 38):** Organisasi berkinerja tinggi (sering mencapai kematangan proses setara SEI Level 4–5) **tidak mengkriminalisasi kesalahan**, terbuka membahas cacat untuk perbaikan, tidak memakai data metrik untuk menghukum individu, dan menjadikan pengukuran kebiasaan kerja. Sesuai **Hukum Goodhart**, ketika angka metrik dijadikan target kaku (misalnya memaksa `CC < 10` dengan memecah metode secara asal), tim cenderung mengejar angka dan bukan perbaikan kualitas desain.
   - ***Experience V* (5 *Warning Signs* per Kelas):** `WMC > 100`, `RFC > 100`, `RFC > 5 × NMC`, `CBO > 5`, dan `NMC > 40`. Materi kuliah menegaskan bahwa seluruh angka ini adalah **pengalaman industri era 1990-an yang dipakai sebagai alarm awal**, lalu dikalibrasi dengan data tim sendiri.

### 8.5 Referensi Pustaka

- Basili, V. R., Caldiera, G., & Rombach, H. D. (1994). *The Goal Question Metric approach*. Encyclopedia of Software Engineering. Wiley.
- Chidamber, S. R., & Kemerer, C. F. (1994). A metrics suite for object oriented design. *IEEE Transactions on Software Engineering*, 20(6), 476–493.
- Fenton, N., & Bieman, J. (2014). *Software Metrics: A Rigorous and Practical Approach* (3rd ed.). CRC Press.
- Lorenz, M., & Kidd, J. (1994). *Object-Oriented Software Metrics*. Prentice Hall.
- McCabe, T. J. (1976). A complexity measure. *IEEE Transactions on Software Engineering*, SE-2(4), 308–320.
- Verbruggen, R. *Object-Oriented Metrics*. School of Computing, Dublin City University (materi asal *W14 IMPAL — OO Metric* dan *# CAK3BAK3 #14 — OO Metric*, Teaching Team KK SEAL, Telkom University).
