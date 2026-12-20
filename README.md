# PahaMIn

PahaMIn membantu mahasiswa mengelola prioritas tugas dengan Matriks Eisenhower dan menyimpan materi akademik di Ruang Paham.

## Cakupan saat ini

Tiga form sudah dihubungkan ke layanan Supabase: login, tambah tugas, dan upload materi PDF. Logika backend, validasi, migrasi database, serta pengujian dipusatkan di [backend/](backend/). Fitur AI belum diaktifkan.

## Struktur repository

- `backend/`: layanan untuk tiga form, migrasi SQL, dan pengujian.
- `web/`: frontend Next.js dan adaptor sesi/routing Next.js.
- `api/`: kerangka FastAPI lama untuk pengembangan AI berikutnya; tidak diperlukan saat ini.
- `docs/`: SKPL, DPPL, panduan tim, dan acuan desain Figma.

## Menjalankan aplikasi

Ikuti [panduan setup backend](docs/BACKEND_SETUP.md) untuk memasang dependency kedua folder, menerapkan migrasi Supabase, membuat akun uji, dan mengisi `web/.env.local`.

Setelah setup, dari folder `web` jalankan:

```powershell
npm.cmd run dev
```

Buka `http://127.0.0.1:3000/masuk`. Setelah login, akses `/tugas` dan `/ruang-paham`. Python, Ollama, dan server FastAPI belum diperlukan untuk tiga form ini.

## Panduan Proyek

- `docs/project-requirements.md`: kebutuhan produk (PRD), scope, alur pengguna, dan keputusan produk.
- `docs/SKPL_PahaMIn_INTERCORP_v1.3.md`: Spesifikasi Kebutuhan Perangkat Lunak (SRS) v1.3.
- `docs/DPPL_PahaMIn_INTERCORP_v1.3.md`: Deskripsi Perancangan Perangkat Lunak (SDD) v1.3.
- `docs/Class_Diagram_PahaMIn.md`: class diagram domain dan layanan beserta evaluasi normalisasi 1NF–3NF.
- `docs/PPT Progress Pahamin.pptx`: presentasi progress perancangan selaras SKPL & DPPL v1.3.
- `docs/PC/` dan `docs/PMP/`: dokumen serta aset visual Project Charter dan Project Management Plan.
- `docs/CONTEKST_PROYEK3.md`: konteks dan status teknis yang tercatat untuk handoff.
- `docs/design-brief.md`: keputusan dan spesifikasi desain sebelum implementasi UI.
- `docs/panduan/UI_DESIGN_REFERENCE.md`: aturan implementasi desain Figma.
- `docs/design-reference/figma-exports/`: ekspor 31 layar UI/UX Figma.
- `docs/panduan/README.md`: indeks isi folder panduan.
- `docs/panduan/Panduan_Prompt_AI.md`: cara memilih dan menggunakan prompt peran AI.
- `docs/panduan/.cursorrules`: satu-satunya sumber lengkap aturan coding dan arsitektur.
- `AGENTS.md` dan `.cursorrules` di root: penunjuk agar coding agent/tool membaca aturan lengkap tersebut.
- `docs/panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.docx`: panduan persiapan anggota tim.

Sebelum mengerjakan tugas, periksa status Git agar perubahan lokal anggota tim tetap aman. Jangan mengirim kredensial, password, API key, atau isi berkas `.env` ke Git atau prompt AI.
