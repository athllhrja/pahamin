# Panduan Persiapan Tim Proyek PahaMIn

**INTERCORP** — *Pembagian peran, perangkat kerja, dan rencana sprint*

> [!NOTE]
> **Catatan Penyelarasan (`main` Sprint 3 → Standar Terkini):** Dokumen ini merupakan arsip konversi berkas persiapan awal tim (`Panduan_Persiapan_Tim_Proyek_PahaMIn.docx`) agar terbaca langsung di repositori. Penamaan tabel awal (`profil_pengguna`, `tugas`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `umpan_balik`), penetapan model AI aktual (`qwen2.5:3b` menggantikan usulan awal `qwen 3.6`), keputusan akses Supabase tanpa `SUPABASE_SERVICE_ROLE_KEY` di aplikasi (`DD-02`), dan lingkup rilis awal mengacu pada baseline historis [SKPL v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md) dan [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) (`v1.2.0`). Untuk spesifikasi kebutuhan, desain 13 entitas, dan arsitektur aktif saat ini, lihat [`docs/requirements/SKPL.md`](../requirements/SKPL.md) dan [`docs/design/DPPL.md`](../design/DPPL.md).

---

## Tujuan Panduan

Panduan ini menjelaskan apa yang perlu disiapkan oleh setiap anggota, perangkat yang digunakan, tanggung jawab tiap peran, serta hasil kerja pada setiap milestone. Jadwal proyek yang tersedia menggunakan target **Minggu IV, VII, X, dan XIII**; tanggal kalender harian belum ditetapkan dalam dokumen awal ini.

PahaMIn membantu mahasiswa mengatur prioritas dengan **Matriks Eisenhower** dan memahami materi akademik melalui **Ruang Paham** berbasis RAG (*Retrieval-Augmented Generation*). Fitur kuis AI sudah dikeluarkan dari ruang lingkup produk. Pemrosesan AI memakai Ollama lokal, sedangkan Supabase menangani autentikasi, basis data, penyimpanan, dan isolasi data. Desain antarmuka pengguna (UI/UX) sudah dibuat di Figma; ekspor layar tersedia di [docs/design-reference/figma-exports/](../design-reference/figma-exports/README.md). Tugas tim adalah mengimplementasikan desain tersebut, bukan memulai rancangan UI dari awal.

---

## Ringkasan Tim dan Tanggung Jawab

| Anggota | Fokus Utama | Hasil yang Menjadi Tanggung Jawab |
|---|---|---|
| **Calvin** | Backend aplikasi, Supabase, autentikasi, integrasi data, deployment | Skema dan RLS; login dan sesi; CRUD task/profil; integrasi UI ke Supabase; deployment dan konfigurasi lingkungan. |
| **Krisna** | Frontend, UI/UX, Matriks, aksesibilitas | Implementasi layar sesuai Figma; Matriks Eisenhower; state UI dengan Zustand; responsivitas dan aksesibilitas dengan perubahan visual seminimal mungkin. |
| **Andi** | Backend AI dan pipeline RAG | API FastAPI untuk PDF dan chat; PyMuPDF; chunking dan embedding; retrieval `pgvector`; integrasi Ollama. |
| **Alda** | QA, koordinasi sprint, prompt testing, sampling data, dokumentasi, dukungan UI | Acceptance criteria; test case dan hasil uji fungsional serta visual terhadap Figma; pemeriksaan prompt; catatan sprint; dokumentasi dan panduan pengguna. |

---

## Persiapan Bersama Sebelum Mulai

- Sepakati skema awal tabel data *(dikenal di rancangan awal sebagai `users_profile`, `tasks`, `documents`, `document_chunks`, dan `chat_messages`; diselaraskan di migrasi SQL aktual menjadi `profil_pengguna`, `tugas`, `dokumen`, `potongan_dokumen`, `pesan_chat`, dan `umpan_balik`)*; tetapkan pemilik keputusan dan cara meminta review.
- **Calvin** menyiapkan proyek Supabase, PostgreSQL, ekstensi `vector`/`pgvector`, Storage, kredensial, dan rancangan kebijakan RLS berbasis `auth.uid()`.
- **Andi** memasang Ollama serta memastikan model chat *(awal `qwen 3.6`, final `qwen2.5:3b`)* dan `nomic-embed-text` tersedia; siapkan Python 3.10 dan dependensi FastAPI/PyMuPDF.
- **Krisna** meninjau 31 ekspor layar Figma dan mencatat halaman, komponen, serta interaksi yang akan dibangun; Krisna dan Calvin menyepakati kontrak data dan alur integrasi tanpa mengubah arah visual desain.
- **Alda** membuat papan kerja dan acceptance criteria per sprint, termasuk checklist perbandingan visual terhadap ekspor Figma; gunakan PRD dan konteks proyek sebagai acuan scope.
- Simpan rahasia hanya pada berkas env lokal yang tidak dibagikan. Frontend memakai `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`; backend AI pada rancangan final (`DD-02`) mengakses Supabase memakai `SUPABASE_ANON_KEY` dan meneruskan JWT pengguna agar RLS selalu berlaku.

---

## Panduan per Orang

### Calvin — Backend, Basis Data, Autentikasi, Integrasi UI–Basis Data, dan Penerapan Sistem (*Deployment*)

**Tools dan akses yang disiapkan:**
- Supabase project dan dashboard; PostgreSQL SQL Editor; Supabase Auth dan Storage.
- Git/GitHub untuk branch, commit, dan review; pengelolaan env lokal.
- Kontrak tabel/RLS yang disepakati; akses ke frontend dan API untuk integrasi.

**Pekerjaan utama:**
- Rancang tabel dan relasi, aktifkan `pgvector`, siapkan kebijakan RLS sehingga pengguna hanya membaca/mengubah datanya sendiri.
- Bangun autentikasi dan proteksi route; integrasikan CRUD Matriks dan profil langsung dari Next.js ke Supabase sesuai arsitektur.
- Bantu integrasi alur upload/metadata dengan API AI, pastikan rahasia server tidak bocor ke frontend, lalu siapkan konfigurasi lingkungan.

> **Perhatian:** Skema dan RLS harus disepakati sebelum UI yang bergantung padanya dikerjakan. `SUPABASE_SERVICE_ROLE_KEY` tidak boleh masuk ke `web/.env.local` maupun browser (bahkan pada arsitektur final `DD-02` juga tidak digunakan di aplikasi).

### Krisna — Frontend, Layout Matriks, UI/UX, Aksesibilitas

**Tools dan akses yang disiapkan:**
- VS Code; Node.js dan npm; Next.js, TypeScript, Tailwind CSS v4, shadcn/ui.
- Figma serta ekspor layar di [docs/design-reference/figma-exports/](../design-reference/figma-exports/README.md) sebagai acuan visual; Git/GitHub.
- Zustand untuk state lintas komponen; Zod dan `react-hook-form` untuk validasi form; Sonner untuk notifikasi.

**Pekerjaan utama:**
- Petakan layar dan komponen yang sudah dirancang; implementasikan halaman login/register dan komponen bersama mengikuti tampilan Figma, bukan membuat konsep UI baru.
- Implementasikan Matriks empat kuadran sesuai komposisi, warna, tipografi, ikon, kartu, dan jarak pada ekspor Figma. Tambahkan pembuatan/pemindahan/penyelesaian tugas, drag-and-drop dan *optimistic UI*; hubungkan CRUD setelah skema siap.
- Implementasikan Ruang Paham untuk unggah PDF dan percakapan setelah kontrak API Andi tersedia, dengan mengikuti layar referensi yang relevan. Lanjutkan layar profil, pengaturan, dan bantuan dari ekspor Figma. Pastikan akses keyboard dan responsivitas sambil menjaga tampilan desain.

> **Perhatian:** Jangan mengasumsikan endpoint sebelum kontrak disepakati. Cocokkan hasil dengan ekspor Figma. Bila layout layar kecil atau keadaan tertentu belum tersedia di desain, usulkan penyesuaian fungsional paling kecil tanpa mengubah arah visual.

### Andi — AI Backend, Python Engine, Integrasi UI-AI

**Tools dan akses yang disiapkan:**
- Python 3.10, FastAPI, Pydantic, PyMuPDF, Git/GitHub.
- Ollama lokal dengan model generasi (*final `qwen2.5:3b`*) dan `nomic-embed-text`; cek konektivitas `OLLAMA_URL` / `OLLAMA_HOST`.
- Kontrak API dan konfigurasi backend Supabase yang disimpan secara lokal/rahasia.

**Pekerjaan utama:**
- Tetapkan kontrak JSON request/response dan error untuk unggah/olah dokumen serta chat; sinkronkan dengan Krisna dan Calvin.
- Buat pipeline upload PDF: validasi ekstensi `.pdf`/isi server dan batas `5 MB`, ekstraksi maksimal `20` halaman, chunk sekitar `500` token dengan overlap `50`, embedding, dan simpan chunk/vektor.
- Buat alur pertanyaan: embedding pertanyaan, retrieval maksimal lima chunk, prompt grounded ke materi, keluaran terstruktur tervalidasi Pydantic, simpan pesan, lalu integrasikan ke UI. Ukur target respons di bawah `10` detik.

> **Perhatian:** Tolak file tak valid, PDF terenkripsi atau tanpa teks dengan error yang jelas. Penanganan kegagalan Ollama dan retrieval kosong perlu disepakati; jangan mengirim kunci rahasia ke frontend.

### Alda — QA Lead, Scrum Master, Prompt Tester, Sampling, Dokumentasi, Support UI

**Tools dan akses yang disiapkan:**
- Papan sprint dan repositori; PRD/konteks proyek; ekspor layar Figma; browser dev tools dan Supabase dashboard.
- Kumpulan PDF uji: valid, di atas `5 MB`, lebih dari `20` halaman, terenkripsi, hasil scan/tanpa teks; pertanyaan relevan dan tidak relevan.
- Template test case, catatan bug, acceptance criteria, dan struktur dokumentasi.

**Pekerjaan utama:**
- Sebelum sprint, pecah target menjadi tugas kecil, dependensi, PIC, dan kriteria selesai; catat hambatan dan keputusan. Tambahkan kriteria visual yang dapat dibandingkan langsung dengan layar Figma.
- Uji jalur normal (*happy path*), galat, batas input, respons AI, sinkronisasi *optimistic UI*, dan akses data lintas akun. Bandingkan setiap halaman dengan ekspor Figma untuk memeriksa tata letak, warna, tipografi, ikon, dan jarak. Periksa juga respons jaringan/API serta basis data/RLS.
- Uji prompt agar jawaban bersumber dari dokumen; catat kualitas dan waktu respons. Dokumentasikan hanya perilaku yang benar-benar sudah berjalan; susun user manual dan rangkum hasil QA.

> **Perhatian:** Jadwalkan uji RLS dengan akun pengguna terpisah. Tandai asumsi sebagai pertanyaan keputusan, bukan spesifikasi yang dianggap final.

---

## Timeline dan Keluaran Tiap Milestone

| Waktu | Fokus dan Pekerjaan Tim | Keluaran / Kriteria Siap Lanjut |
|---|---|---|
| **Persiapan Awal** | Finalisasi skema tabel, RLS, dan prasyarat; buat Supabase dan aktifkan `vector`; siapkan Ollama/model; sepakati kontrak API dan kriteria selesai. Krisna meninjau ekspor Figma; Alda menyiapkan checklist visual QA. Calvin memimpin DB; Andi menyiapkan AI. | Skema dan kebijakan RLS direview; lingkungan terhubung; kontrak data/API tersedia; layar Figma, urutan implementasi, dan kriteria penerimaan tercatat. |
| **Sprint 0 — Minggu IV** | Pemeriksaan spesifikasi SRS/SKPL dan SDD/rancangan basis data Supabase; tinjau prototipe UI Figma yang tersedia. | Dokumen spesifikasi dan rancangan basis data ditinjau; desain Figma serta cakupan layar dikonfirmasi tim; isu dan keputusan terbuka tercatat. |
| **Sprint 1 — Minggu VII** | **Fokus Autentikasi dan Login.** Calvin menyiapkan basis data, Auth, RLS, dan rute terlindungi; Krisna mengimplementasikan halaman masuk/daftar; Alda menguji validasi, sesi, dan kesesuaian visual; Andi memastikan kebutuhan AI tidak menghambat autentikasi. | Pengguna dapat daftar/masuk/keluar; rute terlindungi; data terisolasi oleh RLS; alur gagal memberi umpan balik jelas. |
| **Sprint 2 — Minggu X** | **Fitur inti: Matriks Eisenhower dan Ruang Paham.** Krisna membangun layar Matriks dan Ruang Paham; Calvin menghubungkan data tugas/dokumen; Andi membangun pipeline PDF-RAG; Alda menguji alur, batasan berkas, *retrieval*, keamanan, dan kesesuaian visual. | Empat kuadran berfungsi; tugas dapat dikelola; PDF sesuai batas dapat diproses dan ditanya; chat berbasis materi; waktu respons diperiksa. |
| **Sprint 3 — Minggu XIII** | **Dasbor profil, pengaturan, aksesibilitas, QA akhir, dan Panduan Pengguna.** Calvin melengkapi profil/migrasi; Krisna merampungkan pengaturan dan aksesibilitas; Andi memoles pipeline; Alda menjalankan regresi, DUPL/RTM, dan menyusun Panduan Pengguna. | Dasbor, pengaturan, dan aksesibilitas selesai; temuan QA ditangani; panduan pengguna dan dokumentasi QA/RTM sesuai implementasi; rilis siap. |

---

## Aturan Koordinasi dan Serah Terima

- Selesaikan dependensi kontrak terlebih dahulu: skema/RLS dan kontrak API harus tersedia sebelum frontend menghubungkan data atau AI.
- Setiap tugas memiliki PIC, hasil yang dapat diperiksa, dan kriteria selesai. Tinjau perubahan visual dengan membandingkannya terhadap ekspor Figma sebelum dianggap selesai. Bagikan perubahan melalui Git agar anggota lain dapat meninjau.
- Saat menyerahkan pekerjaan, sertakan cara menjalankan, env yang diperlukan tanpa membagikan secret, contoh request/response, serta batasan atau bug yang diketahui.
- Alda mencatat keputusan dan hasil pengujian. Dokumentasi fitur dibuat setelah perilaku implementasinya dapat diperiksa.
- Target sprint mengacu pada minggu perkuliahan yang tercantum di rencana.

---

## Batas Produk yang Perlu Diingat

| Area | Ketentuan Proyek *(Catatan Status Final)* |
|---|---|
| **Ruang Paham** | PDF saja; ukuran maksimal `5 MB`; ekstraksi maksimal `20` halaman; chunk sekitar `500` token dengan overlap `50`; retrieval maksimal `5` chunk. |
| **AI** | Ollama lokal: `qwen2.5:3b` *(final menggantikan usulan awal `qwen 3.6`)* untuk chat dan `nomic-embed-text` untuk embedding; target median respons AI `<= 10` detik. |
| **Keamanan** | RLS memakai `auth.uid()`; pengguna hanya boleh mengakses data sendiri; sesuai `DD-02`, `SUPABASE_SERVICE_ROLE_KEY` tidak disimpan di frontend maupun backend aplikasi. |
| **Scope** | Kuis AI tidak termasuk pengembangan; mode offline tidak didukung; fitur di luar kesepakatan dicatat pada [SKPL Bagian 2.5](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md#25-di-luar-lingkup-out-of-scope). |
