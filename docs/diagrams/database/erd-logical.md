# Model Domain Logis PahaMIn (`Logical Domain Model`)

**ID Diagram:** DIA-DB-001  
**Acuan:** [SKPL.md](../../requirements/SKPL.md) | [database-design.md](../../design/database-design.md)  
**Terakhir Diperbarui:** 2026-12-27

```mermaid
classDiagram
    class Pengguna {
        email
        streakBelajar
        preferensi
    }
    class PeriodeSemester {
        nama
        tanggalMulai
        tanggalSelesai
        aktif
    }
    class MataKuliah {
        kode
        nama
        warna
        ikon
    }
    class AgendaAkademik {
        judul
        jenis
        mulaiPada
        selesaiPada
    }
    class Tugas {
        judul
        mendesak
        penting
        statusTugas
        tenggat
        estimasiMenit
        aturanUlang
        posisi
    }
    class Dokumen {
        namaFile
        kategori
        ukuranFile
        jumlahHalaman
        statusProses
        diarsipkan
        versi
        embedProvider
        embedModel
    }
    class PotonganDokumen {
        urutan
        halaman
        isi
        embedding
    }
    class PesanChat {
        peran
        isi
        sumber
        versiDokumen
        urutan
    }
    class NotifikasiPengguna {
        jenis
        targetId
        tanggalPemicu
        dibaca
    }
    class RiwayatAktivitas {
        aksi
        entitasJenis
        ringkasan
        dibuatPada
    }
    class UmpanBalik {
        jenis
        isi
        status
    }
    class AdminPahaMIn {
        userId
    }
    class PengaturanSistem {
        boolean maintenanceAktif
        text pesanMaintenance
    }

    Pengguna "1" --> "0..*" PeriodeSemester : "mengelola"
    PeriodeSemester "0..1" --> "0..*" MataKuliah : "mengelompokkan"
    Pengguna "1" --> "0..*" MataKuliah : "memiliki"
    MataKuliah "0..1" --> "0..*" AgendaAkademik : "menjadwalkan"
    MataKuliah "0..1" --> "0..*" Tugas : "menautkan"
    MataKuliah "0..1" --> "0..*" Dokumen : "mengklasifikasikan"
    Pengguna "1" --> "0..*" Tugas : "memiliki"
    Tugas "0..1" --> "0..*" Tugas : "prasyarat asiklik"
    Tugas "0..*" -- "0..*" Dokumen : "tertaut melalui tugas_dokumen"
    Pengguna "1" --> "0..*" Dokumen : "mengunggah"
    Dokumen "1" *-- "0..*" PotonganDokumen : "dipecah menjadi"
    Dokumen "1" --> "0..*" PesanChat : "memiliki riwayat"
    Pengguna "1" --> "0..*" NotifikasiPengguna : "menerima"
    Pengguna "1" --> "0..*" RiwayatAktivitas : "mencatat"
    Pengguna "1" --> "0..*" UmpanBalik : "mengirim"
    AdminPahaMIn "1" --> "0..*" UmpanBalik : "menindaklanjuti"
    AdminPahaMIn "1" --> "0..1" PengaturanSistem : "mengatur maintenance"
```
