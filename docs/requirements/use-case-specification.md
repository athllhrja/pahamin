# Spesifikasi Use Case PahaMIn (`Use Case Specification` — 22 UC)

**ID Dokumen:** REQ-UC-001  
**Versi Dokumen:** 2.1.0  
**Induk Spesifikasi:** [SKPL.md](SKPL.md)  
**Diagram Terkait:** [use-case-diagram.md](../diagrams/use-case/use-case-diagram.md)  
**Terakhir Diperbarui:** 2026-12-27  
**Status:** Draft (Melengkapi Seluruh `UC-01` s.d. `UC-22` dalam Format Terstruktur)

Aktor aplikasi: **Mahasiswa** (pengguna utama) dan **Administrator Operasional** (pengelola `/admin`). Layanan eksternal (*Supabase*, *Ollama*, *Gemini*) dimodelkan sebagai sistem pendukung, bukan aktor. Seluruh use case mengandalkan `FR-UI-01` & `FR-UI-02` untuk tampilan loading/kosong/error yang aman.

---

## 1. Use Case Autentikasi (`UC-01` s.d. `UC-03`)

| Atribut | UC-01 Daftar Akun | UC-02 Masuk & Pemulihan Akun | UC-03 Keluar |
|---|---|---|---|
| **Aktor Utama / Pendukung** | Mahasiswa / Supabase Auth | Mahasiswa / Supabase Auth | Mahasiswa / Supabase Auth |
| **Prasyarat** | Pengguna belum memiliki akun atau belum terautentikasi | Pengguna memiliki akun terdaftar | Pengguna memiliki sesi aktif (`getClaims()` sah) |
| **Pemicu** | Mengakses `/register` lalu menekan tombol daftar (atau OAuth) | Mengakses `/login` atau `/forgot-password` lalu submit form | Menekan tombol Keluar di menu header pengguna |
| **Alur Utama** | 1. Pengguna mengisi nama lengkap, email, kata sandi (`BR-19`), & konfirmasi.<br>2. Form memvalidasi skema `registerSchema`.<br>3. Supabase Auth membuat user, trigger SQL `buat_profil()` membuat baris `profil_pengguna`.<br>4. Sistem mengarahkan ke workspace bersih Notebook baru (`/ruang-paham?new=1` → dibersihkan menjadi `/ruang-paham`). | 1. Pengguna memilih login email/sandi atau OAuth (`Google`/`GitHub`/`Discord`).<br>2. Sistem memverifikasi kredensial atau kode PKCE di `/auth/callback`.<br>3. Sistem memperbarui `profil_pengguna.diperbarui_pada` via `UPDATE`.<br>4. Sesi cookie SSR aktif & mengarahkan melalui `resolvePostAuthDestination` ke `/ruang-paham?new=1` (tampilan Notebook baru bersih dengan daftar PDF sidebar tetap utuh) atau path tujuan khusus yang valid. | 1. Pengguna menekan Keluar.<br>2. Klien memanggil `supabase.auth.signOut()`.<br>3. Sistem menghapus sesi cookie & mengarahkan ke `/login` atau landing page. |
| **Alur Alternatif** | Pengguna memilih login sosial OAuth pertama kali → otomatis tercatat melalui `auth/callback`. | Lupa sandi: pengguna memasukkan email di `/forgot-password` → membuka tautan pemulihan → menetapkan sandi baru memenuhi `BR-19` di `/reset-password`. *Jika pengguna mengklik dokumen pada sidebar atau menu `"Ruang Paham"`, riwayat chat & ringkasan dokumen dibuka (`UC-11`, `resumeSession()`).* | Tidak ada. |
| **Alur Pengecualian** | Sandi lemah → tolak per-baris (`PasswordStrengthChecklist`); email terdaftar → pesan gagal aman. | Kredensial salah → pesan netral; redirect parameter mencurigakan (`//...`) → reset aman ke `/ruang-paham`. | Gagal jaringan → tampilkan pesan error tanpa menjamin sesi selesai palsu. |
| **Postcondition** | Akun & profil tersimpan; sesi aktif atau menunggu konfirmasi email. | Sesi aktif sah untuk rute terlindungi `proxy.ts`. | Sesi dicabut; akses rute terlindungi dialihkan ke `/login`. |
| **FR / BR Terkait** | `FR-AUTH-01, 06` / `BR-19` | `FR-AUTH-02, 03, 05, 07` / `BR-02, 19` | `FR-AUTH-04` / `BR-02` |

---

## 2. Use Case Matriks Tugas (`UC-04` s.d. `UC-06`)

| Atribut | UC-04 Buat & Lihat Tugas | UC-05 Pindah & Selesaikan Tugas | UC-06 Ubah, Arsip & Hapus Tugas |
|---|---|---|---|
| **Aktor Utama / Pendukung** | Mahasiswa / Supabase DB (opsional FastAPI `/tasks/parse`) | Mahasiswa / Supabase DB | Mahasiswa / Supabase DB |
| **Prasyarat** | Sesi aktif | Ada min `1` tugas pada Matriks | Ada min `1` tugas pada Matriks |
| **Pemicu** | Mengisi manual modal, natural composer `"Susun"`, atau membuka `/matrix` | Drag-and-drop, pilih kuadran non-drag, ganti status, atau centang selesai | Mengklik ikon edit, arsip, atau hapus pada kartu tugas |
| **Alur Utama** | 1. Halaman memuat tugas dari DB terurut per kuadran (`BR-01`).<br>2. Untuk input manual/natural, sistem memvalidasi judul (`1..150`) & `tenggat` (`BR-05`).<br>3. Input natural memicu `/api/tasks/parse` → menampilkan review HITL → user konfirmasi.<br>4. Store menyimpan baris `tugas` + relasi opsional, serta menyorot tugas baru. | 1. Pengguna memindah kuadran (drag atau kontrol non-drag), memilih status (`TODO`/`IN_PROGRESS`/`DONE`), atau menekan `"Naikkan ke Do"`.<br>2. Store menjalankan pembaruan optimistik & mengirim update ber-guard `diperbarui_pada` (`BR-21`).<br>3. Bila ditandai `DONE` & memiliki `aturan_ulang`, dibuat 1 instans `TODO` baru. | 1. Edit: ubah judul, kuadran, tenggat, estimasi menit, pengulangan, prasyarat, matkul, & dokumen (`EditTaskPopover`), lalu simpan dengan guard `BR-21`.<br>2. Arsip: sembunyikan dari papan aktif.<br>3. Hapus: konfirmasi → lepas tautan prasyarat anak (`SET NULL`) & hapus baris. |
| **Alur Alternatif** | Pencarian/filter kata kunci, status, dan mata kuliah menyaring papan seketika di memori (`FR-TASK-14`). | Tugas berprasyarat aktif memicu `PrerequisiteOverrideDialog` sebelum `DONE`; tugas `DECIDE` terlambat menawarkan eskalasi ke `DO`. | Pulihkan tugas dari filter `Diarsipkan` kembali ke `TODO`. |
| **Alur Pengecualian** | Tenggat lampau pada tugas baru → tunggu `PastDeadlineConfirmDialog`; AI offline saat parsing → fallback `"Mode lokal"`. | Konflik edit paralel (`BR-21`) → rollback, ambil data server terbaru, & toast konflik; siklus prasyarat (`BR-08`) → tolak. | Gagal simpan DB → rollback ke keadaan sebelum suntingan + toast error. |
| **Postcondition** | Tugas tersimpan valid dengan kepemilikan `auth.uid()`. | Posisi, flag `mendesak/penting`, `status_tugas`, & `selesai_pada` sinkron dengan DB. | Data tugas & relasi diperbarui atau terhapus bersih tanpa menghapus PDF terkait. |
| **FR / BR Terkait** | `FR-TASK-01..04, 12, 13, 14, 17` / `BR-01, 05, 14, 15` | `FR-TASK-05..09, 15, 16, 19, 20` / `BR-01, 06, 07, 08, 21` | `FR-TASK-10, 11, 15, 18, 19, 20` / `BR-05, 06, 08, 09, 21` |

---

## 3. Use Case Dokumen, Ringkasan, & RAG (`UC-07` s.d. `UC-11`)

| Atribut | UC-07 Unggah & Proses PDF | UC-08 Lihat & Hapus Dokumen | UC-09 Baca & Regenerasi Ringkasan | UC-10 Tanya Jawab RAG & UC-11 Riwayat Chat |
|---|---|---|---|---|
| **Aktor** | Mahasiswa / Storage + FastAPI + AiClient | Mahasiswa / Storage + Supabase DB | Mahasiswa / FastAPI + AiClient | Mahasiswa / FastAPI + `cari_potongan()` + AiClient |
| **Prasyarat** | Sesi aktif; kuota aktif `< 10` (`BAT-09`) | Sesi aktif | Dokumen `READY` (atau `Diarsipkan` khusus baca cache) milik pengguna | Dokumen `READY`, tidak diarsipkan, & provider embedding cocok (`BR-16`) |
| **Pemicu** | Memilih/menyeret berkas PDF di Ruang Paham | Membuka daftar sidebar dokumen / klik hapus dokumen | Membuka dokumen `READY` / menekan tombol regenerasi | Memilih dokumen melihat histori (`UC-11`) & mengirim pertanyaan (`UC-10`) |
| **Alur Utama** | 1. Klien validasi Zod (`.pdf`, `<= 5 MB`) & cek persetujuan cloud jika `gemini` (`BR-20`).<br>2. Insert metadata `dokumen` -> upload ke `dokumen-pdf/{uid}/{id}.pdf`.<br>3. Gateway kirim `POST /documents/process`.<br>4. PyMuPDF validasi biner & ekstrak maks `20` halaman -> chunk ±500 token -> embed 768d -> simpan `potongan_dokumen` + set `READY` + catat `embed_provider`. | 1. Sidebar memuat batch 15 dokumen beserta filter kategori & matkul.<br>2. Pengguna memilih dokumen atau klik hapus -> konfirmasi dialog.<br>3. Klien hapus file Storage lebih dahulu.<br>4. Hapus baris `dokumen` (cascade chunk & chat + lepas `tugas_dokumen`). | 1. Klien mengirim `POST /api/ai/summary/{id}` (`regenerate=false`).<br>2. Jika cache ada, langsung tampil `<= 2s` tanpa rate limit.<br>3. Jika belum/regenerasi: lolos limit `5/mnt`, ringkas (langsung atau map-reduce 4 chunk/batch), validasi `SummaryPayload`, simpan ke `dokumen.ringkasan`. | 1. (`UC-11`) Membuka dokumen menampilkan `pesan_chat` berurutan waktu (paginasi `20`).<br>2. (`UC-10`) Pertanyaan (`1..1000` char) + gaya penjelasan (`santai`/`analogi`/`step-by-step`) dikirim ke `/chat`.<br>3. Retrieval (overview / vector `>= 0,65` / keyword) -> generasi jawaban -> sanitasi sitasi `sources[]` -> simpan 2 baris `pesan_chat` + update streak. |
| **Alternatif** | `PROCESS_PDF_SYNC=true` menyelesaikan sinkron; default melakukan polling per `2s`. | Muat dokumen berikutnya (`loadMoreDocuments`). | Buka ulang panel ringkasan secara manual setelah chat berjalan. | Muat pesan lebih lama (`loadOlderMessages`); ulangi jawaban terakhir (`regenerateLastResponse`). |
| **Pengecualian** | Kuota 10 penuh → `QUOTA_EXCEEDED`; biner rusak/encrypted/kosong/`<100` char → hapus file Storage & status `FAILED` permanen; AI down → status `FAILED` sementara. | Hapus Storage gagal → batalkan hapus metadata DB agar tak ada berkas yatim. | Dokumen `!= READY` → `409`; limit `5/mnt` terlampaui → `429`; gagal JSON 2x → cache lama tetap aman. | Mismatch provider → `409 EMBED_PROVIDER_MISMATCH`; konteks kosong → `insufficient_context` tanpa panggil LLM; melebihi `20/mnt` → `429`. |
| **Postcondition** | Dokumen `READY` beserta chunk & vektor siap dicari, atau `FAILED` dengan kode error akurat. | Daftar tersinkron & `0` berkas yatim di Storage. | Ringkasan tampil dan tersimpan persisten. | Jawaban bersitasi valid tampil & tersimpan dengan `versi_dokumen`. |
| **FR / BR** | `FR-DOC-01..08, 12, 16, 17` / `BR-13,16,17,20` | `FR-DOC-09, 10, 13` / `BR-09, 11` | `FR-SUM-01..05` / `BR-03, 04, 14, 17` | `FR-CHAT-01..09` / `BR-02, 03, 04, 15, 16, 17` |

---

## 4. Use Case Profil, Pengaturan, Bantuan & Administrasi (`UC-12` s.d. `UC-15`)

| Atribut | UC-12 Lihat & Edit Profil | UC-13 Atur Preferensi & Gaya AI | UC-14 Bantuan & Umpan Balik | UC-15 Kelola Panel Admin |
|---|---|---|---|---|
| **Aktor** | Mahasiswa / Supabase DB & Auth | Mahasiswa / Supabase DB | Mahasiswa / Supabase DB + FastAPI | Administrator Operasional / Edge Func & RPC |
| **Prasyarat** | Sesi aktif | Sesi aktif | Sesi aktif | Akun tercatat di `admin_pahamin` + `PAHAMIN_ADMIN_EMAIL` (atau mode demo dev lokal) |
| **Pemicu** | Mengakses `/profile` | Mengakses `/settings` atau `/pengaturan/chat` | Mengakses `/bantuan` | Membuka `/admin` atau klik logo 5x dalam 1,2 detik -> login form admin |
| **Alur Utama** | 1. Muat biodata metadata auth & hitung 4 statistik pribadi (`READY`, `DONE`, pertanyaan chat, `streak_belajar`).<br>2. Pengguna sunting kolom biodata/akademik (`profileSchema`) & simpan ke server. | 1. Pengguna mengubah tema (`theme`), ukuran teks (`textSize`), bahasa (`id`/`en`), pengingat (`taskReminder`, `streakNotification`, ambang `1..7`), atau gaya chat.<br>2. Klien simpan preferensi lokal + update `profil_pengguna.preferensi` dengan rollback bila gagal. | 1. Memuat daftar FAQ dinamis sesuai mode AI aktif & riwayat `20` umpan balik terbaru.<br>2. Memilih jenis (`bug`/`feedback`), isi (`5..2000` char), & kirim ke `umpan_balik`. | 1. Login admin dilindungi rate limit (`5/15m`) & diverifikasi paralel via `getUser()` + RPC `akses_admin()`, menghasilkan cookie `pahamin-admin` (`path=/`).<br>2. Tab Ringkasan menampilkan 6 metrik (`ringkasan_admin`), `/llm/limits`, serta monitoring layanan/RAG/PDF (`monitoring_admin`).<br>3. Tab Pengguna (`pengguna_admin`) mendukung cari, buat akun (`admin-pengguna`), & hapus akun non-admin bebas PDF.<br>4. Tab Umpan Balik & Tab Pemeliharaan (`ubah_maintenance_admin`) mengatur moderasi laporan dan mode pemeliharaan `/maintenance`. |
| **Alternatif** | Mode demo membaca profil placeholder & menonaktifkan perubahan sensitif. | Akses langsung `/pengaturan/chat` lewat tautan sidebar konfigurasi chat. | Muat `/bantuan` saat AI mati tetap menampilkan FAQ fallback default. | Keluar admin (`logoutAdmin`) menghapus cookie admin & `signOut({scope:"local"})`; saat maintenance aktif admin tetap dapat membuka aplikasi. |
| **Pengecualian** | Format telepon/nama/bio salah → tolak di form per kolom. | Gagal simpan DB → rollback pilihan UI & toast error. | Teks `< 5` atau `> 2000` char ditolak validasi. | Akun non-admin ditolak, `5×` salah terkunci sementara; admin/user ber-PDF ditolak saat hapus; pengguna non-admin diarahkan ke `/maintenance` saat maintenance aktif. |
| **Postcondition** | Biodata terbarui; statistik terjamin per akun. | Preferensi UI & DB konsisten lintas reload/perangkat. | Laporan tersimpan dengan status awal `baru`. | Tindakan administratif selesai tanpa akses ke isi tugas/PDF/chat mahasiswa. |
| **FR / BR** | `FR-PROF-01..04` / `BR-02` | `FR-SET-01..05`, `FR-CHAT-08` / `BR-02, 12` | `FR-SET-06, 07` / `BR-02, 20` | `FR-ADM-01..04` / `BR-10, 11, 19` |

---

## 5. Use Case Ekspansi P1 & P2 (`UC-16` s.d. `UC-22`)

| Atribut | Preconditions & Trigger | Alur Utama | Alternatif & Pengecualian | Postconditions | FR & BR |
|---|---|---|---|---|---|
| **UC-16 Kelola Semester & Mata Kuliah** | Sesi aktif. Membuka `/mata-kuliah`. | Mahasiswa membuat/mengedit/menghapus periode semester & mata kuliah (kode, warna, ikon), lalu memfilter `/matrix` dan `/ruang-paham`. | Rentang tanggal semester salah -> ditolak (`BR-05`); hapus semester melepaskan `semester_id` ke null; hapus matkul melepas relasi tugas/dokumen; nama duplikat (`23505`) -> rollback + pesan error. | Data akademik tersinkron di `periode_semester` & `mata_kuliah`. | `FR-ACAD-01,02`, `FR-DOC-13`, `FR-TASK-18` / `BR-05,09,18` |
| **UC-17 Kelola Kalender Akademik** | Sesi aktif. Membuka `/kalender`. | Mahasiswa mencatat agenda (`kuliah`, `uts`, `uas`, `kegiatan`) di grid kalender bulanan bersama tenggat tugas & melihat penanda kepadatan (`DT-06`). | `selesaiPada < mulaiPada` ditolak; klik tanggal menampilkan panel agenda & tugas hari tsb. | Agenda tersimpan; hari padat berdekatan ujian tertanda jelas. | `FR-ACAD-03,04` / `BR-05,18` |
| **UC-18 Ekstrak Tugas & Jadwal PDF** | Dokumen `READY`, `!diarsipkan`. Klik `"Ekstrak Tugas & Jadwal"` di `ActiveDocumentBar`. | `POST /api/ai/extract-tasks/{id}` mengambil chunk -> LLM ekstrak `items[]` (judul, kuadran, tenggat, `task`/`exam`, `source_page`) -> `TaskReviewCard` editable -> konfirmasi simpan ke Matriks. | Dokumen `!= READY` -> `409`; limit `5/mnt` -> `429`; daftar kosong -> pesan info jelas; batal/tutup -> `0` tugas disimpan; tenggat lampau -> konfirmasi retrospektif. | Hanya butir yang disetujui user tersimpan ke `tugas`. | `FR-AI-01`, `FR-TASK-13,17` / `BR-03,05,15` |
| **UC-19 Rekomendasi AI & Produktivitas** | Sesi aktif. Membuka `/produktivitas` atau menekan `"Rekomendasi AI"` di `/matrix`. | `/produktivitas` menghitung on-time %, late %, tugas terlambat, distribusi kuadran, & beban 7 hari WIB. Di `/matrix`, `/api/tasks/recommend` mengirim tugas aktif & ujian -> tampilkan urutan & alasan AI -> user centang & terapkan. | Layanan AI gagal -> produktivitas tetap tampil penuh, `/tasks/recommend` jatuh ke `_local_fallback_recommendations` (`source="local"`). *(Catatan: `BR-24` untuk urutan prasyarat AI).* | Rekap termuat WIB; perubahan kuadran hanya terjadi atas persetujuan eksplisit. | `FR-AI-02`, `FR-PROD-01,02` / `BR-06,07,15,18` |
| **UC-20 Arsip, Versi PDF & Pulihkan Gagal** | Pemilik dokumen. Membuka sidebar/banner Ruang Paham. | Arsipkan dokumen `READY` untuk melegakan kuota 10; pulihkan saat slot ada; unggah PDF versi baru (`bump_version=true`) untuk re-index & menandai chat lama; atau ganti PDF gagal permanen. | Kuota = 10 saat pulihkan -> ditolak `dokumen_arsip_guard`; gagal sementara -> `"Coba lagi"`; gagal permanen -> `"Unggah ulang PDF valid"`; mismatch provider -> instruksi indeks ulang. | Status/versi & kuota dokumen selalu konsisten; pesan chat versi lama teridentifikasi. | `FR-DOC-11,14..17` / `BR-09,11,13,16` |
| **UC-21 Pusat Notifikasi & Pengingat** | Sesi aktif. Membuka header workspace atau `/settings`. | `syncNotifications` mengevaluasi tugas hampir tenggat/terlambat & streak aktif sesuai toggle `taskReminder`/`streakNotification` -> upsert idempoten `notifikasi_pengguna` -> user baca & tandai dibaca. | Toggle mati, tugas `DONE`/`ARCHIVED`, atau pengingat hari ini sudah terbit -> `0` notifikasi ganda. | Titik merah & status `dibaca` tersinkron persisten lintas reload. | `FR-SET-05,08`, `FR-TASK-16` / `BR-12` |
| **UC-22 Riwayat, Ekspor & Hapus Akun Mandiri** | Sesi aktif. Membuka `/riwayat-aktivitas` atau `/profile`. | Di `/riwayat-aktivitas`, tinjau log & unduh ekspor portabel JSON/CSV (bebas token & vektor). Di Ruang Paham mode cloud, setujui `CloudAiConsentDialog`. Di `/profile`, ketik `"HAPUS AKUN"` -> panggil Edge Function `hapus-akun-mandiri`. | Konfirmasi selain `"HAPUS AKUN"` ditolak; mode demo menonaktifkan tombol hapus; saat hapus sukses bucket dikosongkan lalu akun & data terhapus + signOut. *(Catatan: logging klien `BR-23`).* | Portabilitas & penghapusan bersih data pribadi terjamin. | `FR-PRIV-01,02,03` / `BR-11,20,23` |
