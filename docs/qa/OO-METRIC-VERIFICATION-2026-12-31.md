# Laporan Verifikasi Terbatas (*Targeted Verification*) — OO Metric PahaMIn

**ID Dokumen:** `QA-OOM-VER-20261231`  
**Tanggal Verifikasi:** `2026-12-31`  
**Target Dokumen Diverifikasi:** [`docs/qa/LAPORAN_OO_METRIC_TERKINI.md`](LAPORAN_OO_METRIC_TERKINI.md)  
**Baseline Historis (Tidak Diubah):** [`docs/qa/LAPORAN_OO_METRIC.md`](LAPORAN_OO_METRIC.md)  
**Branch dan Commit Diverifikasi:** `main` (`1176b1867f0f2b047e9f3060e99e479076cefb53`, singkat `1176b18`)  
**Mode Verifikasi:** *Read-only* terhadap kode sumber, konfigurasi, baseline historis, dan laporan utama  
**Verdict Akhir:** **`PASS WITH FINDINGS`**

---

## 1. Ringkasan Eksekutif

Verifikasi terbatas dilakukan terhadap 8 butir pemeriksaan wajib atas [`LAPORAN_OO_METRIC_TERKINI.md`](LAPORAN_OO_METRIC_TERKINI.md). Seluruh angka utama dari **Radon (`6.0.1`)**, **Lizard (`1.26.2`)**, **ESLint (`9.39.5`)**, perhitungan **3 kelas dengan `WMC` tertinggi** (`DocumentProcessingService`, `SupabaseClient`, `RagChatService`), rumus `NMC`/`WMC`/`CBO`/`LCOM1`, serta agregasi Mark Lorenz **terbukti akurat dan dapat direproduksi**.

Ditemukan **4 temuan** (1 ketidaksesuaian teknis minor pada nilai `DIT` Python MRO untuk `AppError` dan `AiClient` yang bukan bagian dari 3 besar `WMC`, serta 3 temuan presisi dokumentasi terkait `exit code 1` Lizard, cakupan berkas konfigurasi/uji pada Lizard dan ESLint, serta 2 komentar pragma `# type: ignore`). Tidak ada temuan yang membatalkan angka inti maupun rekomendasi refactoring pada laporan utama.

---

## 2. Matriks Hasil 8 Pemeriksaan Wajib

| No | Butir Pemeriksaan Wajib | Status | Ringkasan Bukti Verifikasi |
|---:|---|---|---|
| 1 | Penyebab `exit code 1` dari Lizard dan kelengkapan output | **`PASS`** *(catatan minor `VER-04`)* | `lizard.main` (baris 44) keluar dengan kode `1` saat `0 <= options.number < warning_count` (`35` peringatan `CCN > 15`). Uji ulang dengan `-C 999 -L 9999 -a 999` menghasilkan `Warning cnt = 0`, **`exit code 0`**, dan agregat identik (`24.121` NLOC, `1.610` fungsi). |
| 2 | Cakupan berkas `api/` dan `web/`, pengecualian uji dan *generated files* | **`PASS WITH FINDINGS`** (`VER-02`) | Radon memindai tepat `19` berkas `.py` produksi. Lizard memindai `243` berkas (`19` `api/`, `224` `web/`, `0` berkas uji), namun mencakup `3` berkas konfigurasi root `web/`. ESLint mengikuti `web/eslint.config.mjs` yang juga memindai `38` berkas uji dan `3` berkas konfigurasi (seluruh `79` peringatan tetap berasal dari kode produksi). |
| 3 | Verifikasi rumus CK Metrics (`NMC`, `WMC`, `CBO`, `LCOM1`, plus `DIT`/`NOC`/`RFC`) | **`PASS WITH FINDINGS`** (`VER-01`) | `NMC`, `WMC`, `CBO`, `LCOM1`, `NOC`, dan `RFC` akurat. Namun pada `DIT`, resolusi Python runtime `__mro__` menunjukkan `AppError` dan `AiClient` bernilai `2 / 3` (`Exception -> BaseException -> object` dan `Protocol -> Generic -> object`), bukan `1 / 2`. |
| 4 | Sampel perhitungan manual 3 kelas `WMC` tertinggi | **`PASS`** | Perhitungan manual dari kode sumber mengonfirmasi 100% angka `DocumentProcessingService` (`WMC = 31`, `CBO = 5`, `LCOM1 = 9`), `SupabaseClient` (`WMC = 30`, `CBO = 1`, `LCOM1 = 0`), dan `RagChatService` (`WMC = 27`, `CBO = 4`, `LCOM1 = 0`). |
| 5 | Verifikasi perhitungan Mark Lorenz dan agregasi kelas | **`PASS WITH FINDINGS`** (`VER-03`) | `36` kelas (`0` *nested class*), `11` kelas bermetode, `45` metode, `Avg NMC = 4.09` (`1.25` semua kelas), `Avg LOC = 16.36` (*physical* `736/45`; NLOC `15.96`), `Avg inst_vars = 1.27` (`14/11`, maks `4`). Ditemukan `0` komentar deskriptif dan `2` pragma `# type: ignore[return-value]` yang perlu dicatat eksplisit. |
| 6 | Kesesuaian angka Radon, Lizard, dan ESLint dengan output mentah | **`PASS`** | Seluruh angka Radon (`147` blok, `A (3.29)`, `19` MI Grade `A`, `5` blok Grade `C`), Lizard (`24.121` NLOC, `1.610` fungsi, `AvgCCN = 2.9`, `35` peringatan, duplikasi `1,89%`), dan ESLint (`79` peringatan = `76` `complexity` + `3` `no-img-element`, `0` galat) cocok 100% dengan output mentah. |
| 7 | Konsistensi definisi metrik dan ambang peringatan | **`PASS`** | Definisi `NMC`, `WMC`, `DIT`, `NOC`, `CBO`, `RFC`, `LCOM1`, perbedaan antar-tool, serta ambang Slide 24/39 dan Mark Lorenz (Slide 34–35) konsisten lintas bagian laporan. |
| 8 | Pemisahan pengukuran aktual, heuristik, dan interpretasi | **`PASS`** | Baseline historis, hasil aktual `1176b18`, metrik CK per kelas vs kompleksitas fungsi lintas bahasa, heuristik era 1990-an (beserta Hukum Goodhart), dan interpretasi refactoring dipisahkan secara tegas. |

*Tabel 1. Ringkasan hasil 8 pemeriksaan wajib.*

---

## 3. Bukti Verifikasi Kunci

### 3.1 Verifikasi Penyebab `exit code 1` pada Lizard
Inspeksi fungsi `lizard.main` (Lizard `1.26.2`) mengonfirmasi kondisi keluar:
```text
if 0 <= options.number < warning_count:  # default options.number = 0 -> sys.exit(1)
```
Verifikasi empiris dengan menaikkan ambang (`api\.venv\Scripts\lizard.exe -C 999 -L 9999 -a 999 api web -x ...`):
- `Total nloc = 24121`, `Avg.NLOC = 12.1`, `AvgCCN = 2.9`, `Avg.token = 62.9`, `Fun Cnt = 1610`, `Warning cnt = 0`, **`EXIT_NO_WARN=0`**.
- Kesimpulan: `exit code 1` pada perintah standar murni menandakan adanya `35` fungsi yang melampaui ambang bawaan `CCN > 15`, bukan kegagalan pemindaian atau output terpotong.

### 3.2 Sampel Perhitungan Manual 3 Kelas `WMC` Tertinggi
1. **`DocumentProcessingService`** ([`api/services/pdf_service.py`](../../api/services/pdf_service.py#L105-L282)):
   - `NMC = 7` metode: `__init__` (`CC = 1`), `prepare_processing` (`19` kondisi + `1` = `20`), `process_in_background` (`1`), `process_sync` (`1`), `run_processing` (`2` `except` + `1` = `3`), `_embed_and_save` (`2` *comprehension* `for` + `1` = `3`), `_mark_failed_safe` (`1` `except` + `1` = `2`).
   - `WMC = 1 + 20 + 1 + 1 + 3 + 3 + 2 = 31` (identik pada Slide 14/41, Radon, dan Lizard).
   - `CBO` (kelas proyek) = `5`: `AiClient`, `AppError`, `ChunkData`, `PageText`, `SupabaseClient`.
   - `LCOM1`: total pasangan = $7 \times 6 / 2 = 21$. Empat metode mengakses `self.supabase` (`__init__`, `prepare_processing`, `_embed_and_save`, `_mark_failed_safe`) → $Q = 4 \times 3 / 2 = 6$. Tiga metode delegator (`process_in_background`, `process_sync`, `run_processing`) tidak mengakses atribut `self.*` langsung → $P = 21 - 6 = 15$. Hasil: `LCOM1 = max(0, 15 - 6) = 9`.
2. **`SupabaseClient`** ([`api/clients/supabase_client.py`](../../api/clients/supabase_client.py#L82-L219)):
   - `NMC = 11` metode (`__init__` `1`, `get_owned_document` `5`, `update_document` `1`, `claim_document_processing` `2`, `download_pdf_bytes` `4`, `delete_storage_file` `2`, `replace_document_chunks` `2`, `list_document_chunks` `4`, `search_similar_chunks` `4`, `next_chat_sequence` `4`, `insert_chat_messages` `1`) → `WMC (Radon) = 30`.
   - `CBO` (kelas proyek) = `1`: `AppError`.
   - `LCOM1`: seluruh `11` metode mengakses `self.access_token` → $Q = 11 \times 10 / 2 = 55$, $P = 0$, `LCOM1 = 0`.
3. **`RagChatService`** ([`api/services/rag_service.py`](../../api/services/rag_service.py#L229-L391)):
   - `NMC = 5` metode (`__init__` `1`, `_list_valid_chunks` `4`, `_select_relevant_chunks` `8`, `answer_question` `11`, `_save_conversation` `3`) → `WMC (Radon) = 27`.
   - `CBO` (kelas proyek) = `4`: `AiClient`, `ChatResponse`, `SourceItem`, `SupabaseClient`.
   - `LCOM1`: seluruh `5` metode mengakses `self.supabase` → $Q = 5 \times 4 / 2 = 10$, $P = 0$, `LCOM1 = 0`.

---

## 4. Daftar Temuan Ketidaksesuaian dan Rekomendasi Koreksi

| ID | Tingkat | Lokasi di `LAPORAN_OO_METRIC_TERKINI.md` | Angka / Pernyataan Sebelumnya | Hasil Verifikasi Aktual | Penyebab | Rekomendasi Koreksi |
|---|---|---|---|---|---|---|
| **`VER-01`** | Sedang (Teknis) | Bagian 3.3, Tabel 5 (baris `AiClient` dan `AppError`) | `AiClient`: `DIT = 1 / 2`; `AppError`: `DIT = 1 / 2` | Berdasarkan Python runtime `cls.__mro__`: `AppError -> Exception -> BaseException -> object` (`DIT = 2 / 3`); `AiClient -> Protocol -> Generic -> object` (`DIT = 2 / 3`). *(Nilai `Max DIT = 2 / 3` di Tabel 10 tetap benar.)* | Skrip AST statis hanya menghitung 1 tingkat di atas nama *base class* pustaka standar (`Exception`, `Protocol`) tanpa menelusuri rantai pewarisan internal Python (`BaseException`, `Generic`). | Koreksi kolom `DIT` pada Tabel 5 untuk `AppError` dan `AiClient` menjadi `2 / 3` (mengikuti MRO Python aktual), atau nyatakan eksplisit pada Bagian 2.3 bahwa kelas pustaka standar diperlakukan sebagai kelas akar `0` tanpa resolusi MRO internal. |
| **`VER-02`** | Minor (Cakupan) | Bagian 2.2, Tabel 2 (baris Lizard dan ESLint) | Lizard: *"Seluruh berkas produksi Python (`api/`) dan TypeScript/JS (`web/`)"*; ESLint: *"Mengikuti `globalIgnores` pada `web/eslint.config.mjs`"* | Lizard memindai `243` berkas (`19` `api/`, `224` `web/`), termasuk `3` berkas konfigurasi root (`web/eslint.config.mjs`, `web/next.config.ts`, `web/postcss.config.mjs`), dan `0` berkas uji. ESLint turut memindai `38` berkas uji (`__tests__/*.test.*`, `tests/ruang-paham.test.mjs`) dan `3` berkas konfigurasi, meski `0` peringatan berasal dari berkas uji. | Pengecualian Lizard tidak memfilter berkas konfigurasi root `web/`, sedangkan `web/eslint.config.mjs` memang sengaja melintasi berkas uji proyek. | Tambahkan catatan eksplisit di Tabel 2: jumlah berkas Lizard (`243`, termasuk `3` berkas konfigurasi root `web/`) serta catatan bahwa ESLint ikut memindai berkas uji dan konfigurasi (`0` peringatan dari berkas uji). |
| **`VER-03`** | Minor (Presisi) | Bagian 5.2, Tabel 10 (baris ukuran metode, variabel instans, dan komentar) | `16,36 LOC`; `1,27` variabel instans; `0 komentar deskriptif` | `16,36` adalah *physical LOC* (`736 / 45`; NLOC non-kosong = `15,96`). `1,27` (`14 / 11`) menghitung atribut `self.*` pada `11` kelas bermetode (`0,39` untuk seluruh `36` kelas). Token `#` berjumlah `0` komentar deskriptif + **`2` pragma teknis** `# type: ignore[return-value]` (`api/routers/tasks.py:49`, `api/services/recommend_service.py:34`). | Tabel 10 belum mencantumkan detail *physical LOC* vs NLOC dan keberadaan `2` pragma `# type: ignore` yang diizinkan `.cursorrules`. | Tambahkan catatan singkat di Tabel 10 mengenai metode hitung *physical LOC* (`end_lineno - lineno + 1`) dan keterangan `0` komentar deskriptif (`2` pragma teknis `# type: ignore[return-value]` sesuai pengecualian `.cursorrules`). |
| **`VER-04`** | Minor (Reproduksibilitas) | Bagian 2.2, Tabel 2 dan Bagian 4.2 (Lizard) | Tidak menyebut status *exit code* saat perintah Lizard dijalankan | Perintah Lizard standar keluar dengan `exit code 1` karena terdapat `35` fungsi melebihi ambang `CCN > 15` (terbukti keluar `0` bila ambang dinaikkan). | Pembaca atau skrip CI yang menjalankan ulang perintah Tabel 2 dapat mengira `exit code 1` adalah galat eksekusi. | Tambahkan catatan singkat di bawah Tabel 2 bahwa `exit code 1` pada Lizard adalah perilaku normal ketika jumlah peringatan `> 0`. |

*Tabel 2. Rincian temuan verifikasi terbatas dan rekomendasi koreksi.*

---

## 5. Verdict Akhir, Status Tindak Lanjut, dan Batas Cakupan

- **Verdict:** **`PASS WITH FINDINGS`**
- **Status Tindak Lanjut (`VER-01` s.d. `VER-04`):** Seluruh empat temuan (`VER-01`, `VER-02`, `VER-03`, dan `VER-04`) telah diterapkan pada [`docs/qa/LAPORAN_OO_METRIC_TERKINI.md`](LAPORAN_OO_METRIC_TERKINI.md) sejak versi `2.1.0` dan tetap dipertahankan setelah penataan ulang struktur pada versi `2.2.0` (nomor bagian/tabel pada Tabel 2 di atas merujuk pada struktur dokumen saat diverifikasi pada `1176b18`).
- **Batas Cakupan Verifikasi:** Verifikasi terbatas ini memeriksa baseline `main` commit **`1176b18`** (`2026-12-31`) dan **bukan** merupakan pengukuran ulang atau verifikasi independen terhadap commit **`4f21d95`** (`perf: optimize calendar workload detection`). Pada `LAPORAN_OO_METRIC_TERKINI.md` `v2.2.0`, pengukuran ulang terhadap `4f21d95` dijalankan terpisah dan hanya mengubah agregat Lizard sebesar `-1` NLOC (`24.120`) dan `-1` fungsi (`1.609`).
