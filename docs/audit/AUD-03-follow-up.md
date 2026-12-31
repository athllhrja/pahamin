# Register tindak lanjut AUD-03

Status **OPEN / HIGH — DEFERRED TO NEXT DEVELOPMENT PHASE**. Implementasi teknis ditunda atas keputusan pemilik proyek. Register ini menjadi acuan tindak lanjut desain dan dokumentasi.

## Kondisi dan risiko

UI menampilkan dialog dan menyimpan waktu persetujuan pada preferensi profil yang dapat ditulis pemilik akun. FastAPI belum mewajibkan persetujuan sebelum pengiriman ke Gemini. Permintaan langsung dengan token sah berpotensi melewati dialog. Pemeriksaan ini berdasarkan inspeksi kode lokal, tanpa pengujian cloud langsung.

## Keputusan pemilik

Persetujuan dibedakan menjadi `document_processing` dan `user_input_processing`. RAG yang mengirim pertanyaan dan konteks dokumen memerlukan keduanya. Persetujuan berlaku sampai dicabut atau terjadi perubahan kebijakan material. Pengiriman yang sudah diterima penyedia boleh selesai. Pengiriman berikutnya harus berhenti setelah pencabutan terdeteksi. Ollama tetap dapat digunakan bila tersedia dan diizinkan kebijakan deployment.

Retensi selama akun aktif dan maksimal satu tahun setelah akun ditutup masih berupa usulan yang memerlukan peninjauan hukum dan institusi. Riwayat hanya memuat metadata persetujuan.

## Tindak lanjut pengembangan

Seluruh butir berikut tetap terbuka untuk tahap pengembangan berikutnya. Rincian teknis merupakan rekomendasi desain yang memerlukan persetujuan sebelum implementasi.

| ID | Risiko | Temuan | Tindak lanjut dan kriteria penutupan |
|---|---|---|---|
| DES-01 | HIGH | Kontrak enforcement belum mengikat scope pada setiap pengiriman | Tetapkan scope di server dan buktikan semua jalur cloud memeriksanya. |
| DES-02 | HIGH | Satu operasi embedding dapat menghasilkan beberapa POST | Periksa consent sebelum setiap batch dan retry, serta buktikan batch berikutnya berhenti setelah pencabutan terdeteksi. |
| DES-03 | HIGH | Transisi persetujuan dan pencabutan belum ditetapkan secara atomik | Tetapkan transaksi dan uji perubahan bersamaan beserta riwayatnya. |
| DES-04 | HIGH | Otorisasi pekerjaan latar belakang belum lengkap | Bawa identitas terverifikasi dan baca ulang consent sebelum pengiriman. Uji token kedaluwarsa. |
| DES-05 | MEDIUM | Scope RAG perlu ditegaskan | Wajibkan kedua scope untuk pertanyaan dan konteks dokumen. Uji setiap scope yang hilang. |
| DES-06 | MEDIUM | Retensi dapat berbenturan dengan penghapusan akun | Putuskan retensi dan penghapusan atau pseudonimisasi sebelum menetapkan relasi tabel. |
| DES-07 | MEDIUM | Fallback dapat menyembunyikan penolakan consent | Bedakan penolakan, kegagalan layanan consent, dan kegagalan provider dalam hasil operasi. |
| DES-08 | MEDIUM | Pengelolaan versi kebijakan aktif belum ditetapkan | Tentukan pengelola dan validasi versi material di server. Uji penolakan versi lama. |
| DES-09 | MEDIUM | Status aktif dan riwayat peristiwa belum dirinci | Tetapkan model yang menjaga riwayat pemberian dan pencabutan secara konsisten. |
| DES-10 | LOW | Label lokasi Ollama dapat menyesatkan | Sesuaikan label dengan lokasi layanan pada deployment. |
| DES-11 | LOW | Pesan penolakan belum memiliki kontrak | Bedakan alasan penolakan yang aman ditampilkan kepada pengguna. |
| DES-12 | LOW | Metadata audit belum lengkap | Tetapkan identitas peristiwa, waktu server, jenis, provider, scope, dan versi tanpa isi dokumen atau token. |

## Kriteria penutupan AUD-03

Gunakan tabel consent khusus dengan hak tulis terbatas dan RPC yang memverifikasi `auth.uid()`. Timestamp berasal dari database. JSON preferensi dan klaim frontend tidak memberi otorisasi. Pemanggilan RPC langsung mencatat tindakan akun, tanpa membuktikan pengguna membaca dialog.

FastAPI wajib memeriksa consent pada setiap pengiriman cloud untuk embedding dan generasi, termasuk permintaan langsung, RAG, ringkasan, ekstraksi, tugas, batch, dan retry. Kesalahan pembacaan database harus menolak cloud. Pencabutan tidak menarik data yang sudah diterima penyedia. Celah waktu antara pemeriksaan dan POST perlu dicatat dalam batas jaminan.

Penutupan memerlukan bukti unit, integrasi dengan provider tiruan, dan staging dengan data sintetis. Buktikan nol pengiriman ketika consent tidak valid, isolasi antar akun, pencabutan, perubahan versi, kegagalan database, serta jalur Ollama yang diizinkan. Selaraskan dokumentasi dan catat bukti sebelum menutup temuan.
