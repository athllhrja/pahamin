# Use Case Diagram PahaMIn (`UC-01` s.d. `UC-22`)

**ID Diagram:** DIA-UC-001  
**Acuan:** [SKPL.md](../../requirements/SKPL.md) | [use-case-specification.md](../../requirements/use-case-specification.md)  
**Terakhir Diperbarui:** 2026-12-27

Aktor aplikasi terdiri atas **Mahasiswa** dan **Administrator Operasional**. Layanan eksternal (*Supabase*, *Ollama*, *Gemini*) tidak dimodelkan sebagai aktor.

```mermaid
flowchart LR
    M(["Mahasiswa"])
    A(["Administrator Operasional"])

    subgraph AUTH["Autentikasi dan Akun"]
        UC01(["UC-01 Daftar Akun"])
        UC02(["UC-02 Masuk dan Pemulihan"])
        UC03(["UC-03 Keluar"])
    end

    subgraph MATRIX["Matriks Tugas dan Perencanaan"]
        UC04(["UC-04 Buat dan Lihat Tugas"])
        UC05(["UC-05 Pindah, Eskalasi, dan Selesaikan Tugas"])
        UC06(["UC-06 Ubah, Arsip, Prasyarat, dan Hapus Tugas"])
    end

    subgraph ACAD["Akademik, Produktivitas, dan Notifikasi"]
        UC16(["UC-16 Kelola Semester dan Mata Kuliah"])
        UC17(["UC-17 Kalender Akademik dan Bentrok Beban"])
        UC19(["UC-19 Rekomendasi AI dan Produktivitas"])
        UC21(["UC-21 Pusat Notifikasi dan Pengingat Aktif"])
    end

    subgraph RAG["Ruang Paham dan Asistensi PDF"]
        UC07(["UC-07 Unggah dan Proses PDF"])
        UC08(["UC-08 Lihat dan Hapus Dokumen"])
        UC09(["UC-09 Baca dan Regenerasi Ringkasan"])
        UC10(["UC-10 Tanya Jawab RAG Bersitasi"])
        UC11(["UC-11 Lihat Riwayat Chat"])
        UC18(["UC-18 Ekstrak Tugas dan Jadwal PDF"])
        UC20(["UC-20 Arsip, Versi PDF, dan Pulihkan Gagal"])
    end

    subgraph PRIVADM["Profil, Pengaturan, Privasi, dan Admin"]
        UC12(["UC-12 Lihat dan Edit Profil"])
        UC13(["UC-13 Preferensi Tema, Bahasa, dan Gaya AI"])
        UC14(["UC-14 Bantuan FAQ dan Umpan Balik"])
        UC22(["UC-22 Riwayat, Ekspor, Persetujuan Cloud, dan Hapus Akun Mandiri"])
        UC15(["UC-15 Kelola Panel Administrasi"])
    end

    M --> UC01 & UC02 & UC03
    M --> UC04 & UC05 & UC06
    M --> UC16 & UC17 & UC19 & UC21
    M --> UC07 & UC08 & UC09 & UC10 & UC11 & UC18 & UC20
    M --> UC12 & UC13 & UC14 & UC22
    A --> UC15
```
