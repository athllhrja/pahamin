# Laporan Pengukuran Metrik Berorientasi Objek (*OO Metric*) Terkini — PahaMIn

- **ID Dokumen:** `QA-OOM-002`
- **Versi Dokumen:** `2.1.0`
- **Status:** `In Review` *(Pengukuran ulang aktual terhadap `HEAD` repositori, diperbarui dengan integrasi materi kuliah Week 14 dan koreksi `VER-01` s.d. `VER-04`)*
- **Tanggal Pengukuran:** `2026-12-31`
- **Branch dan Commit:** `main` (`1176b1867f0f2b047e9f3060e99e479076cefb53`, singkat `1176b18`)
- **Baseline Historis (Dipertahankan Utuh):** [LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md) (`Historical Baseline / Archived` — `v0.3.0` commit `992d604` dan pasca-Sprint 3 `PR #1`)
- **Laporan Verifikasi Terkait:** [OO-METRIC-VERIFICATION-2026-12-31.md](OO-METRIC-VERIFICATION-2026-12-31.md) (`QA-OOM-VER-20261231` — *Verdict:* `PASS WITH FINDINGS`, seluruh temuan `VER-01` s.d. `VER-04` telah ditindaklanjuti pada versi ini)
- **Acuan Materi Kuliah:** *W14 IMPAL — OO Metric* dan *# CAK3BAK3 #14 — OO Metric* (Teaching Team KK SEAL, Telkom University)
- **Kebijakan Editorial:** [EDITORIAL_AND_LANGUAGE_POLICY.md](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)

> [!NOTE]
> **Pemisahan dari Baseline Historis:** Sesuai [Kebijakan Bahasa dan Standar Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md), laporan [LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md) berstatus `Historical Baseline / Archived` dan dipertahankan utuh tanpa penyuntingan retroaktif. Dokumen ini menyajikan hasil pengukuran aktual pada branch `main` commit `1176b18` secara terpisah agar evolusi metrik dapat dibandingkan secara jujur, dilengkapi landasan teori OO Metric pada bagian penutup (Bagian 8).

---

## 1. Status Kesesuaian Laporan Sebelumnya terhadap Kode Saat Ini

Hasil pemeriksaan menunjukkan bahwa metrik pada laporan baseline historis ([LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md)) **sudah tidak lagi mencerminkan kondisi kode sumber saat ini** pada branch `main` (`1176b18`), dan sedikit berbeda pula dari catatan audit `2026-12-27` pada [repository-documentation-audit.md](../audit/repository-documentation-audit.md):

| Sumber / Snapshot | Referensi Git | Radon CC (`api/`) | Lizard (`api/` + `web/`) | ESLint `complexity` (`web/`) |
|---|---|---|---|---|
| **Baseline Historis `v0.3.0`** *(arsip)* | `main` (`992d604`) | `70` blok, Avg `A (2.69)`, `1` blok Grade `C` | `4.728` NLOC, `305` fungsi, `AvgCCN = 2.4`, `3` peringatan, duplikasi `0,70%` | `12` peringatan (`8` kompleksitas `> 10`, `4` `no-img-element`) |
| **Baseline Historis Pasca-Sprint 3 + PR #1** *(arsip)* | `main` (pasca-PR #1) | `74` blok, Avg `A (2.64)`, `0` blok Grade `C+` | `6.344` NLOC, `421` fungsi, `AvgCCN = 2.4`, `3` peringatan, duplikasi `1,71%` | `16` peringatan (`0` galat) |
| **Audit Dokumentasi (`2026-12-27`)** *(historis)* | `397b434` + working tree `P2` | `147` blok, Avg `A (3.29)`, `5` blok Grade `C` | `23.027` NLOC, `1.570` fungsi, `AvgCCN = 2.9`, `32` peringatan, duplikasi `1,82%` | Tidak mencatat aturan `complexity` |
| **Pengukuran Terkini (`2026-12-31`)** | `main` (`1176b18`) | **`147` blok**, Avg **`A (3.29)`**, **`5` blok Grade `C`** | **`24.121` NLOC**, **`1.610` fungsi**, **`AvgCCN = 2.9`**, **`35` peringatan**, duplikasi **`1,89%`** | **`79` peringatan (`0` galat)** — terdiri atas **`76` kompleksitas `> 10`** dan **`3` `no-img-element`** |

*Tabel 1. Perbandingan metrik lintas snapshot dari baseline historis hingga kondisi kode terkini.*

**Catatan kondisi *working tree* saat pengukuran:** Pemeriksaan `git status -sb` pada `2026-12-31` menunjukkan tidak ada perubahan kode sumber yang belum di-*commit* pada direktori `api/` maupun `web/` (perubahan lokal hanya berupa aset gambar panduan di `docs/panduan/assets/`). Dengan demikian, seluruh angka pada dokumen ini merepresentasikan kode produksi commit `1176b18` secara persis.

---

## 2. Metodologi Pengukuran Aktual, Alat Ukur, Cakupan, dan Definisi Operasional

### 2.1 Penerapan Kerangka Goal–Question–Metric (GQM) pada PahaMIn

- **Tujuan (*Goal*):** Menjaga agar modul backend AI (`api/`) dan frontend web (`web/`) PahaMIn tetap mudah dirawat, diuji, dan dikembangkan secara iteratif tanpa akumulasi kompleksitas tersembunyi.
- **Pertanyaan (*Question*):**
  1. Kelas mana pada backend yang memiliki beban kompleksitas metode paling tinggi sehingga memerlukan jalur uji (*basis path testing*) terbanyak?
  2. Seberapa kuat ketergantungan antarkelas (*coupling*) dan seberapa kohesif metode dalam kelas (*cohesion*)?
  3. Fungsi atau komponen lintas bahasa mana yang menjadi titik panas (*hotspot*) kompleksitas siklomatik pada backend Python maupun frontend TypeScript?
- **Metrik (*Metric*):**
  - **Metrik Berorientasi Objek / Suite CK per kelas:** `WMC`, `DIT`, `NOC`, `CBO`, `RFC`, dan `LCOM1` (beserta `NMC` dan `LOC` kelas sebagai konteks ukuran).
  - **Metrik Kompleksitas Fungsi Lintas Bahasa:** *Cyclomatic Complexity* (`CC` / `CCN`), *Maintainability Index* (`MI`), `NLOC`, dan persentase duplikasi kode.

> [!IMPORTANT]
> **Pemisahan Metrik CK per Kelas vs Metrik Kompleksitas Fungsi:** Metrik Suite CK (`WMC`, `DIT`, `NOC`, `CBO`, `RFC`, `LCOM`) mengukur **struktur desain pada level kelas** (berlaku untuk `36` kelas Python di `api/` dan `1` kelas TypeScript `AiApiError` di `web/lib/ai/client.ts`). Sebaliknya, **Radon**, **Lizard**, dan **ESLint `complexity`** mengukur **kompleksitas percabangan pada level fungsi, metode, atau komponen fungsional** lintas bahasa dan **tidak** menghitung `DIT`, `NOC`, `CBO`, `RFC`, atau `LCOM` secara bawaan. Angka antar-alat tidak boleh disamakan mentah-mentah tanpa memperhatikan perbedaan definisi penghitungan percabangan.

### 2.2 Alat Ukur, Versi, Perintah, Cakupan, dan Pengecualian

Sesuai daftar alat ukur modern pada Slide 26 (karena JHawk hanya mendukung Java), PahaMIn menggunakan kombinasi **Radon** (Python), **Lizard** (multi-bahasa Python dan TypeScript), **ESLint `complexity`** (TypeScript/React), serta inspeksi AST Python untuk metrik CK per kelas:

| Alat Ukur | Versi Terverifikasi | Perintah yang Dapat Dijalankan Ulang (Windows PowerShell) | Cakupan Berkas Terverifikasi | Pengecualian (*Exclusions*) |
|---|---|---|---|---|
| **Radon CC** | `6.0.1` (`Python 3.10.4` di `api\.venv`) | `api\.venv\Scripts\radon.exe cc api -i .venv,tests -a -s` | `19` berkas `.py` produksi pada `api/` (`147` blok) | `api/.venv/`, `api/tests/` |
| **Radon MI** | `6.0.1` | `api\.venv\Scripts\radon.exe mi api -i .venv,tests -s` | `19` berkas `.py` produksi pada `api/` | `api/.venv/`, `api/tests/` |
| **Lizard** | `1.26.2` | `api\.venv\Scripts\lizard.exe api web -x "*/.venv/*" -x "*/tests/*" -x "*/node_modules/*" -x "*/.next/*" -x "*/coverage/*" -x "*/dist/*" -x "*/__tests__/*" -x "*.test.*" -x "*.spec.*" -Eduplicate` | **`243` berkas** (`19` berkas `api/` + `224` berkas `web/`, termasuk `3` berkas konfigurasi root `web/eslint.config.mjs`, `web/next.config.ts`, `web/postcss.config.mjs`; `0` berkas uji) | `.venv/`, `tests/`, `node_modules/`, `.next/`, `coverage/`, `dist/`, `__tests__/`, `*.test.*`, `*.spec.*` |
| **ESLint (`complexity`)** | `9.39.5` (`Node v24.19.0`) | `Push-Location web; npx eslint . --rule "complexity: [warn, 10]"; Pop-Location` | Seluruh berkas `.ts`, `.tsx`, `.js`, `.mjs` di `web/`, **termasuk `38` berkas pengujian** (`__tests__/*.test.*`, `tests/ruang-paham.test.mjs`) dan **`3` berkas konfigurasi root** (`0` peringatan berasal dari berkas uji) | Mengikuti `globalIgnores` pada `web/eslint.config.mjs`: `.next/**`, `out/**`, `build/**`, `next-env.d.ts` |
| **Inspeksi AST Python (CK)** | `Python 3.10.4` (`ast`, `radon.complexity.cc_visit`, dan Python runtime `__mro__`) | Inspeksi statis seluruh `ast.ClassDef` non-uji pada `api/` + verifikasi MRO runtime dan verifikasi manual kode sumber kelas | `36` kelas Python pada `api/` (`11` kelas bermetode, `25` kelas DTO/model data) dan `1` kelas TypeScript (`AiApiError`) | `api/.venv/`, `api/tests/`, berkas uji `web/` |

*Tabel 2. Daftar alat ukur, versi aktual, perintah reproduksi, cakupan berkas terverifikasi (`VER-02`), dan pengecualian.*

> [!NOTE]
> **Perilaku *Exit Code* Lizard (`VER-04`):** Perintah Lizard standar di atas menghasilkan **`exit code 1`** bukan karena kegagalan eksekusi atau output terpotong, melainkan karena perilaku bawaan `lizard.main` yang mengembalikan kode `1` apabila ditemukan minimal satu fungsi melebihi ambang peringatan (`warning_count > 0`, dalam hal ini `35` fungsi dengan `CCN > 15`). Verifikasi ulang pada [OO-METRIC-VERIFICATION-2026-12-31.md](OO-METRIC-VERIFICATION-2026-12-31.md) dengan menaikkan ambang (`-C 999 -L 9999 -a 999`) menghasilkan `exit code 0` dengan agregat yang identik (`24.121` NLOC, `1.610` fungsi).

### 2.3 Definisi Operasional dan Varian Metrik pada Pengukuran PahaMIn

1. **`NMC` (*Number of Methods per Class*):** Jumlah seluruh metode (`def` / `async def` di Python, `constructor`/metode di TypeScript) yang didefinisikan langsung di tubuh kelas, termasuk `__init__` dan validator `@field_validator`.
2. **`WMC` (*Weighted Methods per Class*):** Jumlah nilai *Cyclomatic Complexity* (`CC`) seluruh metode yang didefinisikan langsung di dalam kelas ($\text{WMC} = \sum \text{CC}$). Nilai utama menggunakan bobot **`CC` Radon** (`radon.complexity.cc_visit`) agar konsisten dan dapat direproduksi otomatis lintas seluruh kelas; perbedaan dengan perhitungan manual Slide 14/41 dijelaskan secara eksplisit bila ada (misalnya pada *list comprehension* yang memiliki klausa `for`).
3. **`DIT` (*Depth of Inheritance Tree* — Berdasarkan Python MRO, `VER-01`):**
   - **Varian Utama (Konvensi Slide 17 — Kelas Akar = `0`, Tidak Menghitung `object`):** Dihitung dari rantai pewarisan aktual Python *Method Resolution Order* (`len(cls.__mro__) - 2`). Kelas tanpa pewarisan eksplisit (`[Kelas, object]`) bernilai `DIT = 0`; kelas yang mewarisi `BaseModel` (`[StrictModel, BaseModel, object]`) bernilai `DIT = 1`; kelas yang mewarisi `StrictModel` (`[ChatRequest, StrictModel, BaseModel, object]`), `Exception` (`[AppError, Exception, BaseException, object]`), atau `Protocol` (`[AiClient, Protocol, Generic, object]`) bernilai **`DIT = 2`**.
   - **Varian Pembanding (Menghitung `object` sebagai Akar = `0`, `len(cls.__mro__) - 1`):** Menambah `+1` pada setiap kelas Python (`DIT_obj = DIT_slide17 + 1`), sehingga kelas tanpa induk eksplisit bernilai `1`, `StrictModel` bernilai `2`, serta `ChatRequest`, `AppError`, dan `AiClient` bernilai **`3`**. Kedua nilai ditampilkan pada tabel agar perbandingan dengan baseline `v0.3.0` tetap transparan.
4. **`NOC` (*Number of Children*):** Jumlah subkelas langsung (*immediate subclasses*) di dalam kode produksi proyek (`api/` non-uji atau `web/` non-uji).
5. **`CBO` (*Coupling Between Objects*):**
   - **Varian Utama (`CBO` Kelas Proyek, Non-Pewarisan):** Jumlah kelas proyek lain yang berbeda (*distinct*) yang dirujuk langsung di dalam tubuh kelas (anotasi tipe parameter/atribut, pemanggilan metode, instansiasi, atau pelemparan eksepsi), **tidak** menghitung kelas induk pewarisan maupun tipe pustaka standar/pihak ketiga (`UUID`, `str`, `dict`, `BaseModel`).
   - **Catatan Varian Inklusif Pewarisan (`CBO*`):** Apabila hubungan pewarisan terhadap kelas proyek (seperti `StrictModel`) ikut dihitung, nilainya bertambah `+1` pada subkelas DTO `StrictModel` (dicatat terpisah pada keterangan tabel).
6. **`RFC` (*Response For a Class*):** Mengikuti formula Slide 18 ($\text{RFC} = |M| + |R|$), yaitu jumlah metode milik kelas (`NMC`) ditambah jumlah pemanggilan fungsi atau metode eksternal berbeda (*distinct*) yang dipanggil langsung (kedalaman 1 tingkat) dari dalam metode-metode kelas tersebut, tidak menghitung ulang pemanggilan ke metode sendiri (`self.<metode>`).
7. **`LCOM` (*Lack of Cohesion in Methods* — Varian `LCOM1` / CK 1994, Slide 19):**
   - Untuk seluruh pasangan tak berurutan dari metode di dalam kelas (sebanyak $N(N-1)/2$ pasangan), $Q$ adalah jumlah pasangan yang berbagi minimal satu atribut instans (`self.<atribut>`), dan $P$ adalah jumlah pasangan yang tidak berbagi atribut instans. Nilai dihitung sebagai $\text{LCOM1} = \max(0, P - Q)$.
   - **Catatan Keterbatasan Varian `LCOM1`:** Pada kelas *stateless* (tanpa atribut `self.*`, seperti `OllamaClient`, `GeminiClient`, dan protokol `AiClient`) atau kelas yang memiliki metode delegator yang hanya memanggil metode `self.<lain>()` tanpa menyentuh `self.<atribut>` secara langsung (seperti `DocumentProcessingService`), `LCOM1` menghasilkan nilai `> 0`. Varian berbasis graf konektivitas panggilan (`LCOM4`) menilai metode yang saling memanggil tersebut berada dalam komponen kohesif yang sama.
8. **Perbedaan Penghitungan Kompleksitas Antar-Alat (Radon vs Lizard vs ESLint):**
   - **Radon** menghitung percabangan Python termasuk `if`, `elif`, `for`, `while`, `except`, operator logika `and`/`or`, ekspresi kondisional *ternary*, serta klausa `for` dan `if` pada *comprehension*.
   - **Lizard** menghitung `CCN` lintas bahasa dari token kontrol alur; pada TypeScript, beberapa konstruksi seperti *optional chaining* (`?.`), *nullish coalescing* (`??`), atau *callback* bersarang dapat menghasilkan skor berbeda dari ESLint.
   - **ESLint (`complexity`)** menghitung setiap jalur percabangan AST TypeScript/JavaScript secara rinci termasuk `?.`, `??`, `&&`, `||`, `?:`, `case`, `catch`, dan *default parameter*, sehingga skor ESLint pada fungsi frontend sering kali lebih tinggi dibandingkan Lizard (contohnya `addTask` bernilai `51` di ESLint vs `39` di Lizard; `sendMessage` bernilai `52` di ESLint vs `47` di Lizard).

---

## 3. Hasil Pengukuran Metrik OO / Suite CK per Kelas pada PahaMIn

### 3.1 Ringkasan 3 Kelas dengan WMC Tertinggi (Tugas Eksplorasi Week 14)

Dari seluruh **`36` kelas Python** pada `api/` dan **`1` kelas TypeScript** (`AiApiError`) pada `web/`, tidak terdapat nilai seri pada peringkat tiga besar `WMC` (`31 > 30 > 27 > 15`). Berikut ringkasan tiga kelas dengan nilai `WMC` tertinggi beserta nilai `CBO` dan `LCOM1`-nya:

| Peringkat | Kelas | Berkas Sumber | `NMC` | `WMC` *(Radon CC)* | `CBO` *(Kelas Proyek)* | `LCOM1` *(`max(0, P - Q)`)* | `RFC` | `DIT` *(Slide 17 / +`object`)* | `NOC` |
|---:|---|---|---:|---:|---:|---:|---:|---|---:|
| **1** | **`DocumentProcessingService`** | [`api/services/pdf_service.py`](../../api/services/pdf_service.py#L105-L282) | 7 | **31** | **5** (`AiClient`, `AppError`, `ChunkData`, `PageText`, `SupabaseClient`) | **9** *(`P = 15, Q = 6`)* | 31 | `0` / `1` | 0 |
| **2** | **`SupabaseClient`** | [`api/clients/supabase_client.py`](../../api/clients/supabase_client.py#L82-L219) | 11 | **30** | **1** (`AppError`) | **0** *(`P = 0, Q = 55`)* | 26 | `0` / `1` | 0 |
| **3** | **`RagChatService`** | [`api/services/rag_service.py`](../../api/services/rag_service.py#L229-L391) | 5 | **27** | **4** (`AiClient`, `ChatResponse`, `SourceItem`, `SupabaseClient`) | **0** *(`P = 0, Q = 10`)* | 34 | `0` / `1` | 0 |

*Tabel 3. Tiga kelas dengan nilai `WMC` tertinggi pada PahaMIn (commit `1176b18`).*

**Tafsir dan Rekomendasi Refactoring (1 Paragraf):**

Berdasarkan Tabel 3, kelas yang paling prioritas untuk di-*refactor* adalah **`DocumentProcessingService`** (`api/services/pdf_service.py`) karena mencatat nilai `WMC` tertinggi (**`31`**), ketergantungan proyek di batas ambang heuristik (`CBO = 5`), serta nilai `LCOM1 = 9` yang menonjol dibandingkan kelas layanan lainnya. Meskipun skor `LCOM1 = 9` sebagian dipicu oleh tiga metode pembungkus/delegator (`process_in_background`, `process_sync`, `run_processing`) yang memanggil metode saudara pada `self` tanpa mengakses atribut `self.supabase` atau `self.ollama` secara langsung, beban kompleksitas sesungguhnya terkonsentrasi pada satu metode monolitik, yakni **`prepare_processing`** (`93` baris, `CC = 20` — menyumbang `64,5%` dari total `WMC` kelas) yang mencampur validasi status/arsip dokumen, kalkulasi *version bump*, klaim kunci proses, pengunduhan PDF, ekstraksi halaman, dan pembaruan status galat sekaligus. Memecah `prepare_processing` menjadi *helper* terfokus (validasi kelayakan proses, penyusunan *payload* klaim versi, dan pengambilan serta validasi PDF) akan menurunkan kompleksitas per metode secara substansial dan menyederhanakan pengujian jalur independen (*basis path testing*) tanpa mengubah kontrak API.

### 3.2 Rincian Perhitungan `WMC` Kelas Paling Kompleks (`DocumentProcessingService`)

Sebagai pemutakhiran *Class Exercise* Slide 41 (yang pada baseline `v0.3.0` dipegang oleh `SupabaseClient` dengan `WMC = 26`), kelas paling kompleks pada commit `1176b18` adalah **`DocumentProcessingService`** (`api/services/pdf_service.py`, baris `105–282`, `178` baris):

| No | Metode (Baris) | `LOC` | Rincian Percabangan / Kondisi | `CC` (Slide 14/41) | `CC` Radon | Atribut `self.*` Diakses Langsung |
|---:|---|---:|---|---:|---:|---|
| 1 | `__init__` (`L106–L108`) | 3 | Tidak ada percabangan | 1 | A (1) | `ollama`, `supabase` |
| 2 | `prepare_processing` (`L110–L202`) | 93 | `if diarsipkan` (1); `or` status/error (2); `if PROCESSING` (1); `if READY and not reprocess` (2); `if FAILED and ... and not bump_version` (3); *ternary* `allowed_statuses` + `and` (3); `if bump_version` (1); `or` versi (1); `if not claimed` (1); `or` `lokasi_file` (1); `except AppError` unduh (1); `except AppError` ekstrak (1); `if exc.status_code == 413` (1) → `19` kondisi | **20** | **C (20)** | `supabase` |
| 3 | `process_in_background` (`L204–L211`) | 8 | Delegasi `asyncio.to_thread(self.run_processing, ...)` tanpa cabang | 1 | A (1) | *(tidak ada; panggil `self.run_processing`)* |
| 4 | `process_sync` (`L213–L219`) | 7 | Delegasi `self.run_processing(...)` tanpa cabang | 1 | A (1) | *(tidak ada; panggil `self.run_processing`)* |
| 5 | `run_processing` (`L221–L244`) | 24 | `except AppError` (1); `except Exception` (1) → `2` kondisi | 3 | A (3) | *(tidak ada; panggil `_embed_and_save`, `_mark_failed_safe`)* |
| 6 | `_embed_and_save` (`L246–L272`) | 27 | `2` *list comprehension* (`for chunk in chunks`, `for chunk, embedding in zip(...)`) → `2` perulangan | 3 | A (3) | `ollama`, `supabase` |
| 7 | `_mark_failed_safe` (`L274–L282`) | 9 | `except AppError` (1) → `1` kondisi | 2 | A (2) | `supabase` |
| **Total** | **`7` Metode** | **171** | **`24` kondisi/cabang** | **`WMC = 31`** | **`31` (`Avg A (5)`)** | `2` atribut (`supabase`, `ollama`) |

*Tabel 4. Rincian perhitungan Cyclomatic Complexity dan WMC untuk `DocumentProcessingService`.*

**Catatan perbandingan dengan `SupabaseClient` (#2):** `SupabaseClient` bertambah satu metode sejak `v0.3.0`, yakni `claim_document_processing` (`L112–L127`, `CC = 2`), sehingga kini memiliki `NMC = 11` dan `WMC = 30` menurut Radon (`1 + 5 + 1 + 2 + 4 + 2 + 2 + 4 + 4 + 4 + 1 = 30`; atau `28` bila klausa `for` pada dua *list comprehension* di `list_document_chunks` dan `search_similar_chunks` tidak dihitung seperti tabel manual `v0.3.0`).

### 3.3 Ringkasan Lengkap CK Metrics Seluruh Kelas (`api/` dan `web/`)

Pada commit `1176b18`, seluruh kelas produksi terdiri atas **`36` kelas Python** pada `api/` (`11` kelas bermetode dan `25` kelas DTO/skema/`@dataclass` tanpa metode) serta **`1` kelas TypeScript** (`AiApiError`) pada `web/`:

| Kelas | Berkas Sumber | `NMC` | `WMC` *(Radon)* | Rata-rata CC Radon | `DIT` *(MRO Slide 17 / +`obj`)* | `NOC` | `RFC` | `CBO` *(Proyek)* | `LCOM1` | `LOC` Kelas |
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
| **`AiApiError`** *(TypeScript)* | `web/lib/ai/client.ts` | 1 | 1 | *(TS: CC `1`)* | `1` *(induk `Error`)* | 0 | 2 | 0 | 0 | 10 |

*\*Nilai dalam tanda kurung pada kolom `CBO` menunjukkan hasil jika kelas induk pewarisan proyek (`StrictModel`) ikut dihitung. Nilai `DIT` pada `AppError` (`AppError -> Exception -> BaseException -> object`) dan `AiClient` (`AiClient -> Protocol -> Generic -> object`) telah dikoreksi sesuai Python MRO (`VER-01`).*

*Tabel 5. Hasil lengkap metrik CK untuk seluruh 36 kelas Python (`api/`) dan 1 kelas TypeScript (`web/`).*

**Catatan tambahan mengenai `OllamaClient`, `GeminiClient`, dan `AiClient`:** Ketiganya mencatat `LCOM1 = 6` (`4` metode → `6` pasangan, $Q = 0$) semata-mata karena dirancang *stateless* (tanpa atribut instans `self.*`) atau berupa antarmuka `Protocol` (`AiClient`), bukan karena mencampur tanggung jawab yang tidak berkaitan.

---

## 4. Hasil Pengukuran Kompleksitas Fungsi Lintas Bahasa

### 4.1 Backend Python — Radon CC dan Radon MI (`api/`)

Eksekusi `radon cc api -i .venv,tests -a -s` memindai **`19` berkas** dan **`147` blok** (kelas, fungsi, dan metode) dengan rata-rata kompleksitas **`A (3.29)`** (`3.292517006802721`). Dibandingkan baseline pasca-Sprint 3 (`74` blok, `0` blok Grade `C+`), kini terdapat **`5` blok Grade `C`** (`CC` `11–20`), seluruhnya akibat penambahan fitur `P1`/`P2` (pengolahan versi PDF, rekomendasi tugas AI, penguraian tugas AI, dan pengambilan konteks RAG):

| Blok / Fungsi / Metode | Berkas Sumber | Jenis | Skor `CC` Radon | Grade |
|---|---|---|---:|---|
| `DocumentProcessingService.prepare_processing` | `api/services/pdf_service.py:110` | Metode Kelas | **20** | **C** |
| `recommend_tasks_with_ai` | `api/services/recommend_service.py:98` | Fungsi Modul | **20** | **C** |
| `_local_fallback_recommendations` | `api/services/recommend_service.py:38` | Fungsi Modul | **13** | **C** |
| `parse_tasks_with_ai` | `api/routers/tasks.py:53` | Fungsi Modul | **11** | **C** |
| `RagChatService.answer_question` | `api/services/rag_service.py:291` | Metode Kelas | **11** | **C** |

*Tabel 6. Daftar lengkap blok Grade `C` pada backend Python berdasarkan Radon CC.*

Sementara itu, eksekusi `radon mi api -i .venv,tests -s` menunjukkan seluruh **`19` berkas sumber Python** tetap berada pada **Grade `A`** (skor tertinggi `100.00` pada `api/routers/health.py` dan `api/routers/__init__.py`; skor terendah tetap Grade `A` pada `api/services/rag_service.py` = `22.05`, `api/services/pdf_service.py` = `25.01`, dan `api/clients/supabase_client.py` = `29.36`).

### 4.2 Gabungan Multi-Bahasa — Lizard (`api/` dan `web/`)

Ringkasan eksekusi Lizard `1.26.2` terhadap **`243` berkas** (`19` berkas `api/` + `224` berkas `web/`, ambang peringatan bawaan: `CCN > 15` atau `NLOC > 1000` atau `parameter > 100`):

| Cakupan | Total `NLOC` | Rata-rata `NLOC` | Rata-rata `CCN` | Rata-rata Token | Jumlah Fungsi | Peringatan (`CCN > 15`) | `Fun Rt` | `nloc Rt` | Duplikasi (`-Eduplicate`) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **Backend (`api/` saja)** | `2.192` | `13.8` | `3.7` | `93.9` | `117` | `2` | `0.02` | `0.10` | *(diukur pada gabungan)* |
| **Frontend (`web/` saja)** | `21.929` | `12.0` | `2.9` | `60.5` | `1.493` | `33` | `0.02` | `0.18` | *(diukur pada gabungan)* |
| **Gabungan (`api/` + `web/`)** | **`24.121`** | **`12.1`** | **`2.9`** | **`62.9`** | **`1.610`** | **`35`** | **`0.02`** | **`0.17`** | **`1,89%`** (`98,43%` unik) |

*Tabel 7. Ringkasan pengukuran Lizard secara terpisah dan gabungan pada commit `1176b18`.*

**Lima titik panas tertinggi pada Lizard (`CCN` tertinggi):**
1. `sendMessage` (`web/lib/stores/ruang-paham-store.ts:1132`) — `NLOC = 239`, `CCN = 47`
2. `SidebarNav` (`web/components/layout/sidebar-nav.tsx:26`) — `NLOC = 128`, `CCN = 42`
3. `updateTaskDetails` (`web/lib/stores/matrix-store.ts:950`) — `NLOC = 204`, `CCN = 42`
4. `addTask` (`web/lib/stores/matrix-store.ts:512`) — `NLOC = 144`, `CCN = 39`
5. `setTaskStatus` (`web/lib/stores/matrix-store.ts:691`) — `NLOC = 137`, `CCN = 37`

Pada backend `api/`, dua peringatan Lizard adalah `prepare_processing` (`NLOC = 88`, `CCN = 20`) dan `recommend_tasks_with_ai` (`NLOC = 78`, `CCN = 20`). Tingkat duplikasi gabungan tetap rendah (`1,89%`), sebagian besar berasal dari *boilerplate* impor halaman Next.js, ikon SVG (`ExcelIcon`, `PdfIcon`, `PowerPointIcon`, `WordIcon`), serta pola *guard* berulang pada *store* Zustand.

### 4.3 Frontend TypeScript — ESLint `complexity` Rule (`web/`)

Eksekusi `npx eslint . --rule "complexity: [warn, 10]"` di dalam `web/` (yang turut memindai `38` berkas pengujian dan `3` berkas konfigurasi sesuai `web/eslint.config.mjs`) menghasilkan **`79` peringatan (`0` galat)**, dengan **`0` peringatan berasal dari berkas pengujian**:
- **`76` peringatan aturan `complexity`** (fungsi/komponen dengan skor `> 10`), seluruhnya berada pada kode produksi `web/app/`, `web/components/`, `web/lib/`, dan `web/proxy.ts`.
- **`3` peringatan bawaan `@next/next/no-img-element`** pada `web/components/auth/social-auth-buttons.tsx` (baris `21`, `33`, `45`).

**Sepuluh fungsi/komponen frontend dengan skor ESLint `complexity` tertinggi:**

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

*Tabel 8. Sepuluh titik panas kompleksitas tertinggi pada frontend TypeScript menurut ESLint dan pembanding Lizard.*

---

## 5. Evaluasi Heuristik *Warning Signs* dan *Mark Lorenz Experience* pada PahaMIn

> [!NOTE]
> **Tafsir Heuristik:** Mengacu pada Bagian 8.4 (Slide 24–25 dan 34–39), seluruh ambang *warning signs* dan heuristik Mark Lorenz adalah **alarm awal** untuk investigasi, bukan standar kualitas universal. Pengambilan keputusan refactoring wajib mempertimbangkan konteks arsitektur dan menghindari efek **Hukum Goodhart**.

### 5.1 Evaluasi *Warning Signs* per Kelas (`api/` — `36` Kelas)

| Heuristik *Warning Sign* (Slide 24 dan 39) | Nilai Aktual Tertinggi di `api/` | Status Indikatif | Analisis Kontekstual |
|---|---|---|---|
| `WMC > 100` | Maksimum **`31`** (`DocumentProcessingService`) | Di bawah ambang | Jauh di bawah batas alarm `100`, tetapi distribusi `CC` di dalam `DocumentProcessingService` timpang (`prepare_processing = 20`). |
| `RFC > 100` | Maksimum **`34`** (`RagChatService`) | Di bawah ambang | Masih jauh di bawah ambang `100`. |
| `RFC > 5 × NMC` | `RagChatService` (`34 > 25`), `TaskExtractionService` (`22 > 15`), `SummaryService` (`29 > 20`) | **Melewati alarm heuristik** | Ketiga kelas adalah *orchestrator service* dengan sedikit metode (`3–5`) yang memanggil beberapa *helper* tingkat modul dan model Pydantic; wajar untuk arsitektur Python modular, namun tetap memerlukan cakupan uji integrasi/unit yang ketat. |
| `CBO > 5` | **`TaskExtractionService` (`CBO = 6`)**; `DocumentProcessingService` (`5`); `SummaryService` (`5`) | **Melewati alarm heuristik (`1` kelas)** | `TaskExtractionService` merujuk `6` kelas proyek (`AiClient`, `AppError`, `ExtractTasksResponse`, `ExtractedTaskDraft`, `SupabaseClient`, `_RawExtractionPayload`). Sebagian *coupling* berasal dari DTO respons/validasi internal; tetap perlu dijaga agar tidak bertambah dependensi layanan baru. |
| `NMC > 40` | Maksimum **`11`** (`SupabaseClient`) | Di bawah ambang | Jumlah metode tiap kelas tergolong ringkas. |

*Tabel 9. Evaluasi heuristik warning signs pada kelas backend Python (`api/`).*

### 5.2 Evaluasi Heuristik Mark Lorenz (Slide 24, 34–35) pada `api/`

| Kriteria Heuristik Mark Lorenz | Acuan Heuristik | Hasil Aktual `api/` (`1176b18`) | Keterangan (`VER-03`) |
|---|---|---|---|
| Rata-rata ukuran metode | `< 24 LOC` (C++) | **`16,36` *physical* LOC** (`736 / 45`) / **`15,96` NLOC** non-kosong (`718 / 45`) | Berada di bawah batas acuan, meski terdapat *outlier* `prepare_processing` (`93` LOC) dan `answer_question` (`66` LOC). *Physical* LOC dihitung dari rentang baris AST (`end_lineno - lineno + 1`). |
| Rata-rata metode per kelas | `< 20` | **`4,09`** (`11` kelas bermetode) / **`1,25`** (seluruh `36` kelas) | Berada di bawah batas acuan. |
| Rata-rata variabel instans per kelas | `< 6` | **`1,27`** (`14 / 11` kelas bermetode; maksimum **`4`** pada `AppError`; `0,39` pada seluruh `36` kelas) | Menghitung atribut `self.*` pada `11` kelas bermetode (tidak menghitung deklarasi *field* model Pydantic/dataclass pada `25` DTO). |
| Kedalaman hierarki pewarisan | `< 6` | Maksimum **`2`** (MRO tanpa `object`) / **`3`** (MRO menghitung `object`) | Hierarki sangat dangkal karena layanan memakai *dependency injection* dan komposisi. |
| Rata-rata baris komentar per metode | `> 1` | **`0`** komentar deskriptif *(terdapat **`2`** pragma teknis `# type: ignore[return-value]`)* | Aturan proyek [`.cursorrules`](../panduan/.cursorrules) melarang komentar deskriptif demi kode *self-documenting* dan dokumentasi terpisah di `docs/`. Dua pragma teknis pada `api/routers/tasks.py:49` dan `api/services/recommend_service.py:34` termasuk pengecualian resmi `.cursorrules`. |

*Tabel 10. Evaluasi heuristik Mark Lorenz pada backend Python (`api/`).*

---

## 6. Keterbatasan Pengukuran, Bukti, dan Referensi Verifikasi

1. **Verifikasi Independen:** Seluruh angka, cakupan berkas, rumus CK, dan perilaku *exit code* Lizard pada laporan ini telah diverifikasi dalam [OO-METRIC-VERIFICATION-2026-12-31.md](OO-METRIC-VERIFICATION-2026-12-31.md) (`QA-OOM-VER-20261231`), dan keempat temuan (`VER-01` s.d. `VER-04`) telah dikoreksi langsung pada versi `2.1.0` ini.
2. **Tangkapan Layar Baru:** Pengukuran terkini pada commit `1176b18` dijalankan langsung melalui CLI (PowerShell non-GUI) menggunakan `radon 6.0.1`, `lizard 1.26.2`, `eslint 9.39.5`, dan `python 3.10.4`. Karena sesi ini tidak menangkap jendela terminal GUI, **tidak ada berkas tangkapan layar baru yang dibuat atau diklaim**. Bukti tangkapan layar historis (`v0.3.0`) tetap tersimpan di `docs/qa/assets/oo-metric/01..09`, sedangkan pengukuran terkini dapat diverifikasi langsung dengan menjalankan ulang perintah pada Tabel 2.
3. **Perbedaan Paradigma Backend vs Frontend:** Frontend `web/` menggunakan arsitektur komponen fungsional React dan *store* Zustand (`1` kelas `AiApiError` saja), sehingga metrik Suite CK tidak menggambarkan kompleksitas utama frontend. Kompleksitas frontend dinilai melalui Lizard dan ESLint `complexity`, yang menunjukkan konsentrasi logika terbesar kini berada pada *store* Zustand (`ruang-paham-store.ts`, `matrix-store.ts`, `task-draft-store.ts`) dan komponen navigasi/status (`SidebarNav`, `DocumentStatusBanner`, `ChatWorkspace`).
4. **Keterbatasan `CBO` dan `RFC` Berbasis AST Statis Python:** Karena Python bertipe dinamis, perhitungan `CBO` mengandalkan referensi nama kelas proyek yang terdeteksi secara statis di AST (anotasi tipe, instansiasi, eksepsi), dan `RFC` menghitung pemanggilan unik tingkat pertama secara statis tanpa resolusi polimorfisme *runtime*.
5. **Keterbatasan `LCOM1`:** Nilai `LCOM1` pada `DocumentProcessingService` (`9`) serta kelas *stateless* (`OllamaClient`, `GeminiClient`, `AiClient` = `6`) mencerminkan karakteristik definisi `LCOM1` (hanya menghitung akses langsung `self.<atribut>`), bukan serta-merta indikasi *God Class*.

---

## 7. Ringkasan Prioritas Tindak Lanjut Teknis dan Referensi

### 7.1 Prioritas Tindak Lanjut Teknis (Non-Mengubah Kode Saat Ini)

Dokumen ini merupakan laporan pengukuran dan **tidak** mengubah arsitektur maupun kode produksi aplikasi. Apabila tim melakukan refactoring pada iterasi berikutnya (mengikuti langkah 5–7 program metrik Kitchenham pada Bagian 8.4), prioritas berbasis data adalah:
1. **Backend OO (`api/`):** Memecah `DocumentProcessingService.prepare_processing` (`CC = 20`, `93` LOC) serta memantau `TaskExtractionService` (`CBO = 6`) dan `RagChatService.answer_question` (`CC = 11`).
2. **Backend Fungsional (`api/`):** Memecah fungsi modul Grade `C`: `recommend_tasks_with_ai` (`CC = 20`), `_local_fallback_recommendations` (`CC = 13`), dan `parse_tasks_with_ai` (`CC = 11`).
3. **Frontend (`web/`):** Memecah aksi *store* Zustand dengan kompleksitas tertinggi (`sendMessage` ESLint `52`, `addTask` `51`, `setTaskStatus` `44`, `updateTaskDetails` `43`) dan komponen `SidebarNav` (`42`) menjadi *helper* murni yang mudah diuji unit.

### 7.2 Referensi Pustaka

- Basili, V. R., Caldiera, G., & Rombach, H. D. (1994). *The Goal Question Metric approach*. Encyclopedia of Software Engineering. Wiley.
- Chidamber, S. R., & Kemerer, C. F. (1994). A metrics suite for object oriented design. *IEEE Transactions on Software Engineering*, 20(6), 476–493.
- Fenton, N., & Bieman, J. (2014). *Software Metrics: A Rigorous and Practical Approach* (3rd ed.). CRC Press.
- Lorenz, M., & Kidd, J. (1994). *Object-Oriented Software Metrics*. Prentice Hall.
- McCabe, T. J. (1976). A complexity measure. *IEEE Transactions on Software Engineering*, SE-2(4), 308–320.
- Verbruggen, R. *Object-Oriented Metrics*. School of Computing, Dublin City University (materi asal *W14 IMPAL — OO Metric* dan *# CAK3BAK3 #14 — OO Metric*, Teaching Team KK SEAL, Telkom University).

---

## 8. Landasan Teori Pengukuran dan Metrik Berorientasi Objek

> [!NOTE]
> **Lampiran Teoritis (Pemisahan dari Hasil Pengukuran Aktual):** Seluruh definisi, rumus, dan ilustrasi contoh pada Bagian 8 ini bersumber dari materi perkuliahan *W14 IMPAL — OO Metric* dan *# CAK3BAK3 #14 — OO Metric* sebagai landasan teoritis penutup laporan. Contoh kelas teoritis (seperti `Transaksi.java`, `Pembayaran`, `Kasir`, dan `StrukLaporan.java`) **bukan** bagian dari kode sumber maupun hasil eksperimen PahaMIn; hasil pengukuran aktual PahaMIn disajikan terpisah pada Bagian 2 hingga Bagian 5.

### 8.1 Konsep Pengukuran, Tujuan, dan Validasi Metrik Perangkat Lunak

Pengukuran perangkat lunak diperlukan karena kualitas desain tidak dapat dikendalikan hanya berdasarkan intuisi (*“You cannot control what you cannot measure”* — Tom DeMarco; *“To measure is to know”* — Clerk Maxwell) dan menjadi mekanisme pembelajaran untuk memahami praktik yang berhasil maupun gagal (Victor Basili). Dalam konteks rekayasa perangkat lunak modern (termasuk penulisan kode cepat dibantu asisten AI), metrik berperan sebagai bahasa bersama bagi pengembang, penguji, dan manajer proyek serta menjadi dasar *quality gate* pada *pipeline* integrasi berkelanjutan (*Continuous Integration* / CI).

Mengacu pada **Norman Fenton**, pengukuran adalah proses pemberian angka atau simbol pada atribut entitas dunia nyata berdasarkan aturan yang jelas agar atribut tersebut dapat dideskripsikan secara objektif (seperti skala Celsius atau Fahrenheit, bukan perasaan subjektif seperti “demam”). Agar suatu tujuan proyek bersifat terukur (*measurable*), definisi metrik wajib memenuhi lima syarat: **jelas**, **tidak ambigu**, **dipahami sama oleh semua pihak**, **dapat diulang (*replicability*)**, dan **akurat (*accuracy*)**.

Apabila suatu tim merancang metrik baru, materi kuliah menetapkan tiga tahapan formal beserta validasi:
1. **Definisi formal:** Menetapkan atribut yang diukur beserta sifat esensialnya, domain objek yang diukur, dan rumus formalnya.
2. **Validasi teoritis:** Membuktikan sifat atribut terpenuhi, dimensi metrik masuk akal, tipe skala terdefinisi, serta memenuhi ***representation condition*** (Norman Fenton) — yakni memastikan angka yang dihasilkan benar-benar merepresentasikan atribut yang diklaim.
3. **Validasi praktis:** Merancang cara pengukuran yang dapat diotomasi, minim gangguan bagi pengembang, serta diuji pada beberapa proyek nyata.

**Keterbatasan *Lines of Code* (`LOC`):** Meskipun `LOC` memenuhi sifat positif dan aditif pada domain baris berakhiran `\n` (*absolute scale type*), `LOC` terlalu simplistik untuk menilai kualitas desain karena dipengaruhi gaya penulisan, pilihan bahasa pemrograman, serta kode *boilerplate*, sekaligus sering disalahgunakan untuk menangkap terlalu banyak aspek kualitas sekaligus. Oleh karena itu, validasi empiris terhadap metrik yang sudah mapan jauh lebih penting daripada mengusulkan metrik baru.

### 8.2 Perbedaan Proyek Berorientasi Objek (*Object-Oriented*)

Proyek berorientasi objek membutuhkan metrik yang membaca struktur kelas dan relasi antarkelas karena tiga perbedaan mendasar dibanding pengembangan prosedural:
1. **Struktur kode:** Berpusat pada **enkapsulasi**, **abstraksi data melalui kelas**, **pewarisan (*inheritance*)**, dan **polimorfisme**, sehingga ukuran baris kode tidak cukup menangkap kompleksitas desain.
2. **Prioritas pakai ulang (*reuse*):** Penggunaan ulang terjadi melalui pustaka/kerangka kerja (*framework*), pewarisan, serta pola desain dan objek bisnis. Hal ini mengubah proses ekonomi pengembangan: membangun komponen *reusable* merupakan investasi (*Cost → Investment*), sedangkan menemukan dan memakai ulang komponen menghasilkan pengembalian (*Saving → Return on Investment*).
3. **Proses pengembangan iteratif:** Perangkat lunak tumbuh per iterasi dengan perubahan yang direncanakan secara eksplisit dan dukungan manajemen risiko, sehingga metrik perlu dikumpulkan sejak awal dan diperbarui pada setiap iterasi.

### 8.3 Kategori, Rumus, Interpretasi, dan Hubungan Enam Metrik Suite CK

Suite metrik **Chidamber dan Kemerer (1994)** mengelompokkan enam metrik utama ke dalam empat kategori desain kelas: **Kompleksitas** (`WMC`, `RFC`), **Pewarisan** (`DIT`, `NOC`), **Ketergantungan** (`CBO`), dan **Kohesi** (`LCOM`).

#### A. Dasar *McCabe's Cyclomatic Complexity* (`CC`)
Kompleksitas siklomatik (McCabe, 1976) dihitung dari graf alir kendali (*control flow graph*) suatu metode untuk menentukan jumlah jalur independen linear sekaligus batas minimum jumlah kasus uji untuk *basis path testing*:
- **Rumus standar (*# CAK3BAK3 #14*, Slide 14):** $V(G) = E - N + 2P$, dengan $E$ = jumlah *edge*, $N$ = jumlah *node*, dan $P$ = jumlah komponen terhubung (*module*; untuk satu metode tunggal, $P = 1$ sehingga $V(G) = E - N + 2$). *(Catatan perbedaan notasi antar-slide: pada W14 IMPAL Slide 26 tertulis `no. of edges - no of nodes + modules`, yakni bentuk yang mengabaikan koefisien 2; dalam perhitungan standar dan implementasi alat ukur, digunakan bentuk baku $E - N + 2P$.)*
- **Cara cepat untuk satu metode (Slide 14 dan 41):** $\text{CC} = \text{jumlah kondisi sederhana} + 1$, dengan menghitung percabangan seperti `if`, `for`, `while`, `case`, `catch`/`except`, `&&`/`and`, `||`/`or`, dan operator *ternary* `?:`.
- **Contoh teoritis slide (*bukan kode PahaMIn*):** Pada ilustrasi `Transaksi.java`, metode `hitungTotal()` memiliki `1` `for`, `1` `if` dengan `&&` (`+2`), dan `1` `if` tambahan (`+1`) sehingga $\text{CC} = 4 + 1 = 5$.

#### B. Ringkasan Enam Metrik CK, Ilustrasi Teoritis, dan Dampak Pengujian

| Kategori | Metrik | Rumus / Definisi | Ilustrasi Teoritis Slide *(Bukan Kode PahaMIn)* | Makna Nilai Tinggi dan Dampak ke Pengujian | Keterbatasan / Catatan Varian |
|---|---|---|---|---|---|
| **Kompleksitas** | **`WMC`** (*Weighted Methods per Class*) | $\text{WMC} = \sum_{i=1}^{n} c_i$ (jumlah `CC` seluruh metode dalam kelas) | `Transaksi.java` (`6` metode: `2+3+5+5+2+1`) → `WMC = 18` | Kelas kompleks, lama dibuat/dirawat, subkelas ikut menanggung beban, sulit dipakai ulang; **memerlukan banyak jalur uji dan kasus uji**. | Bergantung pada aturan bobot `CC` tiap alat ukur (lihat Bagian 2.3). |
| **Pewarisan** | **`DIT`** (*Depth of Inheritance Tree*) | Panjang jalur maksimum dari kelas hingga akar pohon pewarisan | `Pembayaran` (`DIT = 0`) → `NonTunai` (`DIT = 1`) → `QRIS` (`DIT = 2`) | Lebih banyak metode diwarisi sehingga perilaku sulit ditebak, namun potensi *reuse* naik; **metode warisan perlu diuji ulang**. | Konvensi kelas akar `DIT = 0` berbeda `+1` bila bahasa/alat menghitung `java.lang.Object` atau `object` Python. |
| **Pewarisan** | **`NOC`** (*Number of Children*) | Jumlah subkelas langsung (*immediate subclasses*) | `Pembayaran` (`NOC = 2`), `NonTunai` (`NOC = 3`), daun (`NOC = 0`) | *Reuse* tinggi, tetapi dapat menandakan abstraksi induk keliru (*misuse of sub-classing*); **metode kelas induk harus diuji lebih teliti**. | Hanya menghitung keturunan langsung (tidak menghitung cucu/subkelas bertingkat). |
| **Ketergantungan** | **`CBO`** (*Coupling Between Objects*) | Jumlah kelas lain yang terhubung/dirujuk oleh kelas | `Kasir` terhubung ke `7` kelas (`Transaksi`, `Pajak`, `Produk`, `Member`, `Printer`, `DbKoneksi`, `Diskon`) → `CBO = 7` | Perubahan mudah menjalar dan menghambat *reuse*; **memerlukan banyak *mock*/*stub* serta uji integrasi ketat**. | Varian alat berbeda dalam mengikutsertakan kelas induk pewarisan atau tipe pustaka standar. |
| **Kompleksitas** | **`RFC`** (*Response For a Class*) | $\text{RFC} = \|M\| + \|R\|$ (metode milik kelas + metode eksternal yang dapat terpanggil) | `Kasir`: `6` metode sendiri + `14` metode kelas lain → `RFC = 20` | Respons kelas luas dan rumit (*worst-case response*); **membutuhkan alokasi waktu pengujian dan *debugging* lebih besar**. | Resolusi pemanggilan polimorfik sulit sempurna pada analisis statis bahasa dinamis. |
| **Kohesi** | **`LCOM`** (*Lack of Cohesion in Methods*) | Varian `LCOM1` (Slide 19): $\max(0, P - Q)$, dengan $P$ = pasangan metode tidak berbagi *field*, $Q$ = pasangan berbagi *field* | `StrukLaporan.java` (`4` metode, `6` pasangan, $Q = 2$, $P = 4$) → `LCOM = 4 - 2 = 2` | Kelas mengerjakan beberapa tanggung jawab sekaligus dan kurang kohesif; **kandidat dipecah menjadi beberapa kelas sebelum diuji**. | Terdapat varian **`LCOM1` hingga `LCOM5`**; kelas *stateless* atau metode delegator memberi nilai `LCOM1 > 0` meski alurnya kohesif. |

*Tabel 11. Ringkasan teoritis enam metrik CK (Chidamber dan Kemerer, 1994) berdasarkan kedua materi kuliah Week 14.*

#### C. Hubungan Antar-Metrik
Keenam metrik CK tidak dibaca secara terpisah karena saling berkaitan erat:
- **`WMC` dan `LCOM`:** Kelas dengan `WMC` tinggi sekaligus `LCOM > 0` menandakan akumulasi banyak percabangan dari beberapa tanggung jawab berbeda (*God Class*), sedangkan `WMC` tinggi dengan `LCOM = 0` menandakan logika kompleks yang terkonsentrasi pada satu domain/atribut (misalnya satu metode monolitik).
- **`CBO` dan `RFC`:** Kenaikan `CBO` umumnya mendorong kenaikan `RFC` karena semakin banyak kolaborator kelas yang dipanggil, semakin luas himpunan respons dan biaya pengujian (*mocking* dan *debugging*).
- **`DIT`, `NOC`, dan `WMC`:** Kelas induk dengan `WMC` tinggi dan `NOC` besar memperbesar risiko dampak perubahan pada seluruh subkelas, sedangkan `DIT` yang terlalu dalam mempersulit prediksi perilaku metode warisan meskipun potensi *reuse* meningkat.
- **Metrik vs Kelulusan *Unit Test* (Slide 21):** Kelulusan seluruh *unit test* tidak otomatis menjamin desain sehat; kelas dengan `WMC`, `CBO`, dan `LCOM` tinggi tetap menaikkan biaya pemeliharaan dan pengujian jangka panjang.

### 8.4 Program Metrik, Heuristik Pengalaman Industri, dan Budaya Kualitas

1. **Tujuh Langkah Program Metrik Barbara Kitchenham (Slide 23 / 33):** (1) Tetapkan tujuan, (2) pilih ukuran yang mendukung tujuan, (3) rencanakan program metrik, (4) siapkan pengumpulan data *(penerapan 2026: dijalankan otomatis di CI setiap `push` dan ditampilkan pada pull request)*, (5) analisis data untuk pengambilan keputusan, (6) tinjau tujuan berdasarkan hasilnya, dan (7) perbarui cara pengumpulan data.
2. **Pengalaman Empiris Mark Lorenz dan Industri (*Experience I–V*, W14 IMPAL Slide 34–39 dan CAK3BAK3 Slide 24):**
   - ***Experience I* (11 Heuristik Desain OO):** (1) rata-rata ukuran metode `< 8 LOC` (Smalltalk) / `< 24 LOC` (C++); (2) rata-rata metode per kelas `< 20`; (3) rata-rata variabel instans per kelas `< 6`; (4) kedalaman hierarki kelas `< 6`; (5) relasi antar-subsistem lebih sedikit daripada rata-rata relasi antarkelas dalam subsistem; (6) relasi antarkelas dalam subsistem relatif tinggi; (7) pola pemakaian variabel instans oleh metode dipakai mendeteksi cacat desain; (8) rata-rata baris komentar `> 1`; (9) jumlah laporan masalah per kelas rendah; (10) frekuensi *reuse* kelas lintas aplikasi dapat mengindikasikan kebutuhan desain ulang; (11) pembuangan kelas/metode terjadi pada laju stabil sepanjang proyek.
   - ***Experience II* (Observasi Ukuran dan Evolusi Kelas):** Kelas prototipe umumnya memiliki `10–15` metode (`5–10` LOC, `±1` *person-week*), sedangkan kelas produksi `20–30` metode (`10–20` LOC, `±8` *person-weeks*); kode C++ `2–3×` lebih panjang dari Smalltalk; volume kode cenderung membesar pada paruh pertama proyek lalu menyusut pada paruh kedua setelah peninjauan dan pembersihan; hierarki dalam meningkatkan kompleksitas, *coupling* rendah meningkatkan *reusability*, dan kohesi tinggi terjadi bila metode memakai himpunan variabel instans yang serupa.
   - ***Experience III* (Estimasi Manajemen Proyek):** Jumlah rata-rata *support classes* per *key class*, *man-days* per kelas aplikasi, kelas per pengembang, jumlah iterasi utama, serta keselarasan jumlah subsistem dengan domain bisnis.
   - ***Experience IV* dan Hukum Goodhart (Budaya Kualitas — Slide 25 / 38):** Organisasi berkinerja tinggi (sering mencapai kematangan proses setara SEI Level 4–5) **tidak mengkriminalisasi kesalahan**, terbuka membahas cacat untuk perbaikan, tidak memakai data metrik untuk menghukum individu, dan menjadikan pengukuran kebiasaan kerja. Sesuai **Hukum Goodhart**, ketika angka metrik dijadikan target kaku (misalnya memaksa `CC < 10` dengan memecah metode secara asal), tim cenderung mengejar angka dan bukan perbaikan kualitas desain.
   - ***Experience V* (5 *Warning Signs* per Kelas):** `WMC > 100`, `RFC > 100`, `RFC > 5 × NMC`, `CBO > 5`, dan `NMC > 40`. Materi kuliah menegaskan bahwa seluruh angka ini adalah **pengalaman industri era 1990-an yang dipakai sebagai alarm awal**, lalu dikalibrasi dengan data tim sendiri.
