# Tinjauan Terarah atas Temuan Audit Bahasa

Tinjauan ini menindaklanjuti tiga butir `NEEDS TECHNICAL CONFIRMATION` pada [laporan audit bahasa](LANGUAGE-AUDIT-2026-12-31.md). Pemeriksaan mencakup berkas lokal dan satu pengujian unit terarah. Tidak dilakukan pemeriksaan basis data atau lingkungan hosting secara langsung.

## 1. Kolom pada `umpan_balik`

**Redaksi sebelumnya.** `business-rules.md` pada `BR-22` dan analisis 15 menyatakan bahwa `ubah_status_admin` memperbarui `catatan_admin` dan `diperbarui_pada`. SKPL menyatakan kedua kolom tersebut tidak tersedia pada tabel itu.

**Bukti.** `backend/supabase/migrations/202612040002_profil_tugas_umpan_balik.sql:43–50` mendefinisikan tabel tanpa kedua kolom tersebut. `202612250001_admin.sql:9–11` menambahkan `status`, dan fungsi pada baris 74–84 hanya menjalankan `update ... set status = p_status` berdasarkan ID. `web/app/admin/actions.ts:168–190` mengirim ID dan status ke RPC. Pencarian pada migrasi lokal tidak menemukan definisi `catatan_admin`.

**Penilaian.** Ada kontradiksi pada deskripsi perilaku aktual. Bukti migrasi lokal mendukung redaksi SKPL. Kondisi skema yang telah diterapkan pada basis data langsung tidak diperiksa.

**Rekomendasi dan tindakan.** Redaksi pada dua lokasi `business-rules.md` diselaraskan menjadi pembaruan `status` pada baris yang sesuai. Usulan `BR-22`, status `Missing` dan `Proposed`, serta kebutuhan jejak audit tetap dipertahankan.

**Keputusan pemilik.** Koreksi deskripsi tidak memerlukan keputusan baru. Penerapan jejak audit tetap memerlukan keputusan sesuai proses proyek.

## 2. Versi SKPL

**Redaksi sebelumnya.** Metadata mencantumkan `2.5.1`, sedangkan bagian ringkasan menyebut `2.5.0` tanpa membedakan cakupannya.

**Bukti.** `SKPL.md:5,7,35–36` mencatat versi dokumen, baseline audit `2.5.0`, dan revisi remediasi dokumentasi `2.5.1` untuk `AUD-01`. Riwayat versi juga mencatat konsolidasi sebelumnya. Kebijakan `DOCUMENTATION_VERSIONING_POLICY.md` bagian 1–2 memisahkan versi dokumen dari versi aplikasi dan membedakan koreksi editorial dari perubahan substantif. Riwayat lokal pada HEAD masih mencantumkan `2.4.1`. Tidak ditemukan bukti versi terpisah dalam pemeriksaan ini yang membuktikan seluruh isi historis `2.5.0` secara independen.

**Penilaian.** Ada ambiguitas rujukan versi. Riwayat dalam dokumen mendukung pembacaan `2.5.0` sebagai baseline audit dan `2.5.1` sebagai revisi dokumentasi.

**Rekomendasi dan tindakan.** Ringkasan kini menyebut kedua cakupan tersebut secara eksplisit. Metadata dan riwayat revisi dipertahankan.

**Keputusan pemilik.** Tidak diperlukan untuk klarifikasi redaksi. Pengesahan atau penetapan versi rilis baru tetap berada pada pemilik dokumen.

## 3. Validasi jalur pengalihan

**Redaksi sebelumnya.** `FR-AUTH-05` pada SKPL dan dokumen kebutuhan fungsional menggunakan frasa `tervalidasi aman`.

**Bukti.** `web/proxy.ts` mengisi `next` dari `pathname` saat mengalihkan pengguna tanpa sesi, jika konfigurasi Supabase tersedia. Contohnya, `web/app/kalender/page.tsx` mengalihkan pengguna tanpa sesi ke `/login`. `web/lib/schemas/auth.ts:50–68` memangkas spasi, memeriksa awalan `/`, menolak awalan `//` dan karakter garis miring terbalik, lalu mengembalikan `/ruang-paham` jika pemeriksaan gagal. Tujuan yang hilang atau kosong juga memakai tujuan cadangan tersebut. Formulir masuk dan callback OAuth menggunakan fungsi resolusi tujuan. Pengujian `auth schema enforces 8-char password and safe redirect path` pada `web/tests/ruang-paham.test.mjs` lulus saat dijalankan secara terarah dengan Node.js.

**Penilaian.** Frasa awal terlalu luas dan mengaburkan tahap pemeriksaan. Bukti mendukung pemeriksaan bentuk jalur dan tujuan cadangan yang disebutkan. Bukti tersebut belum menetapkan jaminan menyeluruh untuk semua bentuk pengalihan atau kondisi hosting.

**Rekomendasi dan tindakan.** Kedua dokumen kini menjelaskan pengalihan proxy dan halaman SSR, pemeriksaan bentuk jalur, serta tujuan cadangan. Status implementasi dan ID `FR-AUTH-05` tetap dipertahankan.

**Keputusan pemilik.** Tidak diperlukan untuk redaksi terbatas pada perilaku yang diperiksa. Jika diperlukan jaminan keamanan yang lebih luas, cakupan dan bukti tambahannya tetap `NEEDS TECHNICAL CONFIRMATION`.

## Validasi akhir

Perubahan terbatas pada tiga dokumen kebutuhan dan laporan ini. Riwayat versi, ID, status keamanan, serta hasil pengujian terdokumentasi dipertahankan. Pemeriksaan pengujian terarah menghasilkan `1/1` lulus. Node.js menampilkan peringatan jenis modul. `git diff --check` dijalankan. Tidak dilakukan perubahan kode, SQL, konfigurasi, DOCX, commit, atau push.
