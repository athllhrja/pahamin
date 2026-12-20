# Panduan Menggunakan Prompt AI PahaMIn

Folder `docs/panduan/` menyimpan panduan persiapan tim, acuan UI/UX, dan panduan prompt AI. Aturan coding lengkap (`.cursorrules`) serta template prompt teknis (`docs/prompts/`) disimpan bersama kode aplikasi pada branch [`main`](https://github.com/athllhrja/pahamin/tree/main). INTERCORP menyediakan fasilitas langganan **ChatGPT Pro gratis** bagi seluruh enam anggota tim proyek (PM, System Analyst, Backend & AI/API, Frontend/UI, QA, dan DevOps). Agar pemanfaatan fasilitas tersebut efektif, konsisten, dan aman, seluruh tim mengikuti pelatihan wajib penggunaan AI pada **W03** serta menerapkan langkah-langkah berikut.

Prompt peran dan ChatGPT Pro merupakan alat bantu kerja, bukan pengganti keputusan tim, spesifikasi SKPL/DPPL, aturan coding, maupun verifikasi manual (*human-in-the-loop* dan *peer review*).

## Langkah Sebelum Mengirim Prompt

### 1. Tentukan hasil yang Anda butuhkan

Nyatakan apakah Anda meminta rencana kerja/sprint, rancangan teknis (SKPL/DPPL/API/skema), implementasi kode, test case, review kode, perbaikan bug, rancangan prompt untuk pipeline RAG (Amazon Bedrock / LLM), atau dokumentasi. Jangan meminta semua jenis pekerjaan sekaligus dalam satu prompt bila keluaran dan PIC-nya berbeda.

### 2. Baca konteks proyek yang relevan

Sebelum meminta AI membantu pekerjaan proyek, rujuk berkas berikut:

- `docs/manajemen-proyek/PMP/PMP_PahaMIn_INTERCORP_v2.docx` untuk baseline jadwal 40 minggu, WBS, RACI, dan standar mutu.
- `.cursorrules` (pada branch `main`) untuk aturan wajib coding dan arsitektur.
- `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.3.md` dan `docs/spesifikasi/DPPL_PahaMIn_INTERCORP_v1.3.md` untuk kebutuhan, paket Free/Plus, Midtrans, arsitektur RAG, dan kontrak API.
- `docs/spesifikasi/project-requirements.md` untuk kebutuhan produk.
- `docs/panduan/UI_DESIGN_REFERENCE.md` dan ekspor di `docs/design-reference/figma-exports/` jika tugas menyentuh UI.
- Prompt peran yang paling sesuai dari tabel berikut.

Jika AI yang digunakan bisa membaca repository, berikan path berkas dan minta AI membacanya. Jika memakai ChatGPT Pro di luar IDE, salin isi prompt peran dan cuplikan konteks yang relevan tanpa menyertakan data rahasia.

### 3. Pilih prompt peran yang sesuai

| Berkas | Gunakan untuk | Batas peran |
|---|---|---|
| `docs/prompts/task-breakdown.md` | Memecah target sprint/WBS menjadi micro-task berurutan, PIC (6 peran INTERCORP), file target, dan Definition of Done. | Perencanaan saja; tidak menulis kode. |
| `docs/prompts/api-designer.md` | Merancang tabel PostgreSQL/pgvector, isolasi akun, kontrak API RAG, subscription Free/Plus, dan webhook Midtrans. | Blueprint saja; bukan implementasi kode. |
| `docs/prompts/ai-optimizer.md` | Merancang system prompt/user prompt bagi layanan RAG (Amazon Bedrock pada target AWS; Ollama pada prototipe lokal) untuk ringkasan dan tanya jawab bersitasi halaman. | Menghasilkan instruksi untuk model aplikasi; bukan prompt kerja umum. |
| `docs/prompts/qa-tester.md` | Menyusun skenario uji fungsional, integrasi, keamanan, akurasi & sitasi RAG, performa (25 pengguna bersamaan), dan payment Midtrans. | Merancang test case; jangan menyatakan fitur lulus sebelum pengujian dijalankan. |
| `docs/prompts/quality-checker.md` | Mereview perubahan kode terhadap standar PahaMIn (`docs/panduan/.cursorrules`) dan menemukan pelanggaran. | Review saja; gunakan prompt implementasi atau fixer jika perlu perbaikan. |
| `docs/prompts/the-fixer.md` | Mendiagnosis dan memperbaiki bug tertentu menggunakan log/error yang tersedia. | Perbaikan terisolasi; sertakan stack trace atau langkah reproduksi yang spesifik. |
| `docs/prompts/the-documenter.md` | Mendokumentasikan fitur, komponen, endpoint, atau konfigurasi yang sudah benar-benar diimplementasikan. | Dokumentasi faktual; jangan mengklaim spesifikasi yang belum berjalan. |
| `docs/prompts/handoff-scaffolding.md` | Memberi konteks proyek saat memulai sesi/agent baru. | Handoff konteks; bukan prompt untuk satu fitur tertentu. |

### 4. Siapkan brief tugas

Sertakan rincian berikut agar AI tidak perlu menebak:

1. **PIC dan peran AI:** siapa pemilik tugas dari 6 peran tim (Calvin/PM, Nadia/SA, Andi/Backend-AI, Krisna/Frontend-UI, Bagas/QA, Dimas/DevOps) dan peran AI yang diminta.
2. **Tujuan:** hasil spesifik yang ingin dicapai beserta rujukan ID WBS/SKPL.
3. **Konteks saat ini:** membedakan rancangan target AWS/Midtrans pada PMP dengan kondisi prototipe lokal saat ini.
4. **Batas pekerjaan:** fitur/halaman/file yang termasuk dan yang tidak termasuk dalam tugas.
5. **Acuan:** path kode, spesifikasi, kontrak API, log (tersanitasi), atau ekspor Figma.
6. **Kriteria selesai:** perilaku atau keluaran yang bisa diperiksa (misalnya standar ISO/IEC 25010 pada Tabel 8 PMP).
7. **Batasan:** aturan `docs/panduan/.cursorrules`, keamanan, desain Figma, dan larangan membocorkan data sensitif.

Untuk pekerjaan UI, sebutkan layar Figma yang relevan dan path `docs/design-reference/figma-exports/`. Minta AI meniru desain yang tersedia; jangan memberi instruksi seperti "buat UI yang menarik" tanpa menyebut acuan.

### 5. Kirim prompt dengan urutan yang tepat

1. **Rencana sprint:** gunakan `docs/prompts/task-breakdown.md` untuk memecah fitur dan dependensi antarperan.
2. **Blueprint:** gunakan `docs/prompts/api-designer.md` sebelum implementasi yang membutuhkan skema/API baru (misal subscription, kuota, webhook Midtrans).
3. **Implementasi:** kirim tugas dengan brief yang disepakati, path file relevan, `docs/panduan/.cursorrules`, dan acuan UI bila ada.
4. **Review dan QA:** setelah kode tersedia, gunakan `quality-checker.md` untuk peer review dan `qa-tester.md` untuk skenario uji.
5. **Perbaikan dan dokumentasi:** gunakan `the-fixer.md` berdasarkan log nyata; gunakan `the-documenter.md` untuk dokumentasi faktual (Confluence/repo).

## Template Brief untuk AI

```text
Proyek: PahaMIn (INTERCORP — 40 Minggu)
PIC: [nama & peran: Calvin/PM, Nadia/SA, Andi/Backend-AI, Krisna/Frontend-UI, Bagas/QA, atau Dimas/DevOps]
Peran AI: [perencana / arsitek / coding agent / prompt RAG / QA / reviewer / debugger / dokumenter]
Prompt peran yang harus diikuti: [path file di docs/prompts/]
Tujuan tugas: [hasil spesifik & ID WBS/SKPL terkait]
Konteks/status saat ini: [yang sudah ada dan yang belum ada]
Scope: [yang boleh dikerjakan]
Di luar scope: [yang tidak boleh diubah/dibangun, mis. AI Quiz Generator]
Acuan yang harus dibaca: [path file, kontrak, log tersanitasi, atau gambar Figma]
Kriteria selesai: [cara memeriksa hasil]
Batasan: [aturan proyek, keamanan, desain, format keluaran]
Pertanyaan terbuka: [keputusan yang belum disepakati, atau tulis "tidak ada"]
```

## Contoh Prompt Siap Pakai

### Membuat rencana fitur

```text
Baca `docs/panduan/.cursorrules`, `docs/SKPL_PahaMIn_INTERCORP_v1.3.md`, dan `docs/prompts/task-breakdown.md`.
Target: implementasi halaman login sesuai ekspor Figma yang tersedia (WBS 3.1).
PIC: Krisna (Frontend/UI) untuk antarmuka; Andi (Backend) untuk autentikasi & sesi; Bagas (QA) untuk pengujian; Nadia (SA) untuk validasi kebutuhan.
Gunakan `docs/design-reference/figma-exports/LOGIN.png` dan `SIGN IN.png` sebagai acuan. Jangan merancang UI baru.
Hasilkan urutan micro-task, dependensi, file target, PIC, dan Definition of Done. Jangan menulis kode.
```

### Meminta rancangan API

```text
Baca `docs/panduan/.cursorrules`, `docs/project-requirements.md`, `docs/DPPL_PahaMIn_INTERCORP_v1.3.md`, dan `docs/prompts/api-designer.md`.
Rancang kontrak API untuk upload PDF Ruang Paham serta pemeriksaan kuota paket Free (2 PDF/bulan) dan Plus (20 PDF/bulan).
Berikan request/response JSON, error, validasi Pydantic yang dibutuhkan, alur data, dan kontrol otorisasi per akun.
Jangan menulis implementasi kode. Tandai keputusan yang belum ditetapkan sebagai pertanyaan.
```

### Meminta implementasi UI

```text
Baca `docs/panduan/.cursorrules`, `docs/DPPL_PahaMIn_INTERCORP_v1.3.md`, `docs/panduan/UI_DESIGN_REFERENCE.md`, dan file komponen yang terkait.
Implementasikan [nama layar/komponen] di [path target] mengikuti [nama file PNG Figma] di `docs/design-reference/figma-exports/`.
Pertahankan layout, warna, tipografi, ikon, dan jarak sesuai acuan. Jangan mendesain ulang atau mengubah halaman lain.
Gunakan komponen dan pola teknologi yang sudah tersedia.
Kriteria selesai: [perilaku/tampilan yang harus ada].
```

### Melaporkan bug

```text
Baca `docs/panduan/.cursorrules`, konteks proyek, dan `docs/prompts/the-fixer.md`.
Bug: [perilaku yang salah].
Langkah reproduksi: 1) ... 2) ... 3) ...
Hasil yang diharapkan: [...]. Hasil aktual: [...].
Log/stack trace: [tempel log lengkap, hilangkan token atau rahasia].
Periksa penyebabnya dan usulkan perbaikan terisolasi. Jangan menulis ulang file yang tidak terkait.
```

## Tata Kelola Keamanan ChatGPT Pro & Pemeriksaan Sebelum Mengirim

- Prompt peran yang dipilih sesuai jenis tugas dan peran anggota tim.
- **Dilarang keras** menempelkan isi `.env`, API key, secret AWS/KMS/Secrets Manager, server key Midtrans, `SUPABASE_SERVICE_ROLE_KEY`, token JWT, password, data keuangan internal INTERCORP, maupun data pribadi (PII) atau dokumen pengguna pilot asli ke dalam prompt ChatGPT Pro atau AI agent. Gunakan placeholder atau data dummy sintetis.
- Seluruh keluaran AI wajib melalui **verifikasi manual dan peer review** sebelum digabungkan ke repositori atau dijadikan artefak resmi di Confluence/Jira.
- Pastikan AI membedakan rancangan target PMP (AWS/Bedrock/Midtrans) dari implementasi prototipe lokal saat ini, serta tidak mengklaim pengujian lulus sebelum benar-benar dijalankan.
