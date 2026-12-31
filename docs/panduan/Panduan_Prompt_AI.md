# Panduan Menggunakan Prompt AI PahaMIn

Folder `docs/panduan/` menyimpan panduan persiapan tim, acuan UI/UX, aturan coding lengkap, dan README ini untuk penggunaan prompt AI. Prompt peran berada di `docs/prompts/`. Sebelum meminta bantuan AI, pilih prompt yang sesuai, berikan konteks tugas, dan sebutkan hasil yang diharapkan. Prompt peran tidak menggantikan keputusan tim, aturan coding, spesifikasi, atau pemeriksaan hasil.

## Langkah Sebelum Mengirim Prompt

### 1. Tentukan hasil yang Anda butuhkan

Nyatakan apakah Anda meminta rencana kerja, rancangan teknis, implementasi kode, test case, review kode, perbaikan bug, rancangan prompt untuk LLM, atau dokumentasi. Jangan meminta semua jenis pekerjaan sekaligus dalam satu prompt bila keluaran dan PIC-nya berbeda.

### 2. Baca konteks proyek yang relevan

Sebelum meminta AI mengubah proyek, baca:

- `docs/panduan/.cursorrules` untuk aturan wajib coding dan arsitektur.
- `docs/requirements/SKPL.md` dan `docs/design/DPPL.md` untuk kebutuhan, aturan bisnis, arsitektur, dan keputusan terakhir (`v1.4` hanya untuk arsip baseline historis `v1.2.0`).
- `docs/spesifikasi/project-requirements.md` untuk kebutuhan produk.
- `docs/governance/EDITORIAL_AND_LANGUAGE_POLICY.md` (`GOV-EDT-001`) dan `docs/governance/DOCUMENTATION_REVIEW_CHECKLIST.md` (`GOV-CHK-001`) untuk setiap pembuatan, revisi, audit, dan pemeliharaan dokumentasi aktif.
- `docs/panduan/UI_DESIGN_REFERENCE.md` dan ekspor di `docs/design-reference/figma-exports/` jika tugas menyentuh UI.
- Prompt peran yang paling sesuai dari tabel berikut.

Jika AI yang digunakan dapat membaca repository, berikan path berkas dan minta AI membacanya. Jika AI tidak dapat membuka repository, salin isi prompt peran dan cuplikan konteks yang relevan ke percakapan. Jangan hanya menyebut nama file yang tidak dapat diakses AI.

### 3. Pilih prompt peran yang sesuai

| Berkas | Gunakan untuk | Batas peran |
|---|---|---|
| `docs/prompts/task-breakdown.md` | Memecah target sprint/fitur menjadi micro-task berurutan, PIC, file target, dan Definition of Done. | Perencanaan saja; prompt ini tidak meminta AI menulis kode. |
| `docs/prompts/api-designer.md` | Merancang tabel, relasi, kebijakan RLS, kontrak API, dan alur data sebelum implementasi backend. | Blueprint saja; bukan implementasi kode. |
| `docs/prompts/ai-optimizer.md` | Merancang system prompt/user prompt bagi Ollama untuk ringkasan atau jawaban RAG. | Menghasilkan instruksi untuk model aplikasi; bukan prompt kerja umum bagi coding agent. |
| `docs/prompts/qa-tester.md` | Menyusun skenario uji positif, negatif, batas, dan keamanan bagi fitur yang sudah dibuat. | Merancang test case; jangan menyatakan fitur lulus sebelum pengujian benar-benar dijalankan. |
| `docs/prompts/quality-checker.md` | Mereview perubahan kode terhadap standar PahaMIn dan menemukan pelanggaran. | Review saja; gunakan prompt implementasi terpisah jika ingin AI memperbaiki kode. |
| `docs/prompts/the-fixer.md` | Mendiagnosis dan memperbaiki bug tertentu menggunakan log/error yang tersedia. | Perbaikan terisolasi; sertakan stack trace atau langkah reproduksi yang spesifik. |
| `docs/prompts/the-documenter.md` | **Master Prompt Dokumentasi:** membuat, merevisi, mengaudit, dan memelihara dokumentasi fitur, komponen, *endpoint*, spesifikasi, atau tata kelola sesuai `GOV-EDT-001` dan `GOV-CHK-001`. | Dokumentasi faktual dan taat `GOV-EDT-001`; jangan menyunting isi historis/arsip atau mengubah ID, kontrak API, skema, maupun teks UI aktual. |
| `docs/prompts/handoff-scaffolding.md` | Memberi konteks proyek saat memulai sesi/agent baru. | Handoff konteks; bukan prompt untuk satu fitur tertentu. |

### 4. Siapkan brief tugas

Sertakan rincian berikut agar AI tidak perlu menebak:

1. **PIC dan peran AI:** siapa pemilik tugas dan apakah AI diminta merencanakan, merancang, membuat, menguji, mereview, memperbaiki, atau mendokumentasikan.
2. **Tujuan:** hasil spesifik yang ingin dicapai.
3. **Konteks saat ini:** apa yang sudah ada, apa yang belum ada, keputusan yang sudah disetujui, dan dependensi yang telah tersedia.
4. **Batas pekerjaan:** fitur/halaman/file yang termasuk dan yang tidak termasuk dalam tugas.
5. **Acuan:** path kode, spesifikasi, kontrak API, screenshot, atau ekspor Figma yang perlu dibaca.
6. **Kriteria selesai:** perilaku atau keluaran yang dapat diperiksa untuk menyatakan tugas selesai.
7. **Batasan:** aturan `docs/panduan/.cursorrules`, batas input, keamanan, tampilan Figma, atau format hasil yang wajib dipatuhi.

Untuk pekerjaan UI, sebutkan layar Figma yang relevan dan path `docs/design-reference/figma-exports/`. Minta AI meniru desain yang tersedia; jangan memberi instruksi seperti "buat UI yang menarik" tanpa menyebut acuan.

### 5. Kirim prompt dengan urutan yang tepat

Gunakan urutan kerja berikut ketika tugas melewati beberapa peran:

1. **Rencana sprint:** gunakan `docs/prompts/task-breakdown.md` untuk memecah fitur dan dependensi.
2. **Blueprint:** gunakan `docs/prompts/api-designer.md` sebelum implementasi yang membutuhkan skema/API baru. Minta tim meninjau dan menyetujui kontraknya.
3. **Implementasi:** kirim tugas kepada AI coding dengan brief yang disepakati, path file yang relevan, `docs/panduan/.cursorrules`, dan acuan UI bila ada. Prompt coder harus menyatakan dengan jelas file/fitur yang boleh diubah dan apa yang tidak boleh dikerjakan.
4. **Review dan QA:** setelah kode tersedia, gunakan `quality-checker.md` untuk review kode dan `qa-tester.md` untuk merancang langkah pengujian. Jangan menyamakan pembuatan test case dengan pelaksanaan pengujian.
5. **Perbaikan dan dokumentasi:** gunakan `the-fixer.md` berdasarkan temuan nyata; untuk pembuatan, revisi, audit, atau pemeliharaan dokumentasi, gunakan `the-documenter.md` dengan kepatuhan penuh pada `docs/governance/EDITORIAL_AND_LANGUAGE_POLICY.md` (`GOV-EDT-001`) dan `docs/governance/DOCUMENTATION_REVIEW_CHECKLIST.md` (`GOV-CHK-001`).

Tidak semua tugas membutuhkan semua prompt. Pilih hanya prompt yang relevan. Untuk bug, mulai dari `docs/prompts/the-fixer.md`; untuk pembuatan, revisi, audit, atau pemeliharaan dokumentasi, mulai dari `docs/prompts/the-documenter.md` serta rujuk `GOV-EDT-001`.

## Template Brief untuk AI

Isi template ini sebelum mengirim permintaan. Hapus bagian yang tidak relevan dan jangan biarkan placeholder kosong.

```text
Proyek: PahaMIn
PIC: [nama dan tanggung jawab]
Peran AI: [perencana / arsitek / coding agent / QA / reviewer / debugger / dokumenter]
Prompt peran yang harus diikuti: [path file di docs/prompts/]
Tujuan tugas: [hasil spesifik]
Konteks/status saat ini: [yang sudah ada dan yang belum ada]
Scope: [yang boleh dikerjakan]
Di luar scope: [yang tidak boleh diubah/dibangun]
Acuan yang harus dibaca: [path file, kontrak, log, atau gambar Figma]
Kriteria selesai: [cara memeriksa hasil]
Batasan: [aturan proyek, keamanan, desain, format keluaran]
Pertanyaan terbuka: [keputusan yang belum disepakati, atau tulis "tidak ada"]
```

## Contoh Prompt Siap Pakai

### Membuat rencana fitur

```text
Baca `docs/panduan/.cursorrules`, `docs/requirements/SKPL.md`, dan `docs/prompts/task-breakdown.md`.
Target: implementasi halaman login sesuai ekspor Figma yang tersedia.
PIC: Krisna untuk UI; Calvin untuk Auth dan Supabase; Alda untuk QA.
Gunakan `docs/design-reference/figma-exports/LOGIN.png` dan `SIGN IN.png` sebagai acuan. Jangan merancang UI baru.
Hasilkan urutan micro-task, dependensi, file target, PIC, dan Definition of Done. Jangan menulis kode.
```

### Meminta rancangan API

```text
Baca `docs/panduan/.cursorrules`, `docs/spesifikasi/project-requirements.md`, `docs/design/DPPL.md`, dan `docs/prompts/api-designer.md`.
Rancang kontrak API untuk upload PDF Ruang Paham. Ikuti batas PDF 5 MB dan ekstraksi maksimal 20 halaman.
Berikan permintaan/respons (*request/response*) JSON, galat, validasi Pydantic yang dibutuhkan, alur data, dan kebutuhan akses basis data/RLS.
Jangan menulis implementasi kode. Tandai keputusan yang belum ditetapkan sebagai pertanyaan.
```

### Meminta implementasi UI

```text
Baca `docs/panduan/.cursorrules`, `docs/design/DPPL.md`, `docs/panduan/UI_DESIGN_REFERENCE.md`, dan file komponen yang terkait.
Implementasikan [nama layar/komponen] di [path target] mengikuti [nama file PNG Figma] di `docs/design-reference/figma-exports/`.
Pertahankan layout, warna, tipografi, ikon, dan jarak sesuai acuan. Jangan mendesain ulang atau mengubah halaman lain.
Gunakan komponen dan pola teknologi yang sudah tersedia. Jika desain tidak menjelaskan suatu keputusan visual, tanyakan sebelum membuat perubahan substantif.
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

### Menulis, merevisi, mengaudit, atau memelihara dokumentasi

```text
Baca `docs/governance/EDITORIAL_AND_LANGUAGE_POLICY.md` (`GOV-EDT-001`), `docs/governance/DOCUMENTATION_REVIEW_CHECKLIST.md` (`GOV-CHK-001`), dan `docs/prompts/the-documenter.md`.
Tugas: [pembuatan / revisi / audit / pemeliharaan] dokumentasi pada [path berkas target di docs/].
Gunakan bahasa Indonesia formal, ganti `&` naratif menjadi `dan`, pakai istilah glosarium resmi serta enum status baku, dan verifikasi seluruh tautan serta anchor.
Dilarang mengubah ID persyaratan, kontrak API, skema basis data, ambang kuantitatif, status uji aktual, teks UI aktual, maupun isi berkas historis/arsip (`docs/arsip/`, `*_v1.4.md`, `docs/qa/sprint-*`).
```

## Pemeriksaan Sebelum Mengirim

- Prompt peran yang dipilih sesuai jenis tugas.
- AI menerima konteks status terbaru dan acuan berkas yang benar (termasuk `GOV-EDT-001` dan `GOV-CHK-001` untuk tugas dokumentasi).
- Ruang lingkup dan berkas yang boleh diubah disebutkan secara spesifik.
- Tugas UI menyebut referensi Figma dan larangan *redesign*.
- Kriteria selesai dapat diperiksa; permintaan tidak hanya berbunyi "perbaiki" atau "buat lebih bagus".
- Kredensial, `.env`, *service role key*, kata sandi, dan data rahasia tidak ditempel ke prompt. Gunakan nama env atau *placeholder*.
- Setelah mendapat jawaban, periksa apakah AI membedakan asumsi dari fakta, mematuhi ruang lingkup, menjaga kepatuhan `GOV-EDT-001` pada perubahan dokumen, dan tidak mengklaim verifikasi yang belum dijalankan.

Jika hasil AI melenceng, balas dengan bagian yang salah, acuan yang harus dipatuhi, dan perubahan yang Anda inginkan. Jangan mengulang semua konteks kecuali konteks sebelumnya tidak lagi tersedia.
