# Entity Relationship Diagram Fisik (`14 Tabel Public`)

**ID Diagram:** DIA-DB-002  
**Acuan:** [database-design.md](../../design/database-design.md) (`backend/supabase/migrations/202611180001..202612270001`)  
**Terakhir Diperbarui:** 2026-12-27

```mermaid
erDiagram
    AUTH_USERS ||--o| PROFIL_PENGGUNA : "user_id CASCADE"
    AUTH_USERS ||--o| ADMIN_PAHAMIN : "user_id CASCADE"
    AUTH_USERS ||--o{ PERIODE_SEMESTER : "user_id CASCADE"
    AUTH_USERS ||--o{ MATA_KULIAH : "user_id CASCADE"
    AUTH_USERS ||--o{ AGENDA_AKADEMIK : "user_id CASCADE"
    AUTH_USERS ||--o{ TUGAS : "user_id CASCADE"
    AUTH_USERS ||--o{ DOKUMEN : "user_id CASCADE"
    AUTH_USERS ||--o{ NOTIFIKASI_PENGGUNA : "user_id CASCADE"
    AUTH_USERS ||--o{ RIWAYAT_AKTIVITAS : "user_id CASCADE"
    AUTH_USERS ||--o{ UMPAN_BALIK : "user_id CASCADE"

    PERIODE_SEMESTER ||--o{ MATA_KULIAH : "semester_id SET NULL"
    MATA_KULIAH ||--o{ AGENDA_AKADEMIK : "matkul_id SET NULL"
    MATA_KULIAH ||--o{ TUGAS : "matkul_id SET NULL"
    MATA_KULIAH ||--o{ DOKUMEN : "matkul_id SET NULL"

    TUGAS ||--o{ TUGAS : "prasyarat_tugas_id SET NULL"
    TUGAS ||--o{ TUGAS_DOKUMEN : "tugas_id CASCADE"
    DOKUMEN ||--o{ TUGAS_DOKUMEN : "dokumen_id CASCADE"
    DOKUMEN ||--o{ POTONGAN_DOKUMEN : "dokumen_id CASCADE"
    DOKUMEN ||--o{ PESAN_CHAT : "dokumen_id + user_id CASCADE"

    PROFIL_PENGGUNA {
        uuid user_id PK
        int streak_belajar
        jsonb preferensi
        timestamptz dibuat_pada
        timestamptz diperbarui_pada
    }
    ADMIN_PAHAMIN {
        uuid user_id PK
    }
    PERIODE_SEMESTER {
        uuid semester_id PK
        uuid user_id FK
        varchar nama
        date tanggal_mulai
        date tanggal_selesai
        boolean aktif
        timestamptz diperbarui_pada
    }
    MATA_KULIAH {
        uuid matkul_id PK
        uuid user_id FK
        uuid semester_id FK
        varchar kode
        varchar nama
        varchar warna
        varchar ikon
    }
    AGENDA_AKADEMIK {
        uuid agenda_id PK
        uuid user_id FK
        uuid matkul_id FK
        varchar judul
        varchar jenis
        timestamptz mulai_pada
        timestamptz selesai_pada
        timestamptz diperbarui_pada
    }
    TUGAS {
        uuid tugas_id PK
        uuid user_id FK
        uuid matkul_id FK
        uuid prasyarat_tugas_id FK
        varchar judul
        boolean mendesak
        boolean penting
        varchar status_tugas
        boolean selesai
        timestamptz selesai_pada
        date tenggat
        int estimasi_menit
        jsonb aturan_ulang
        int posisi
        timestamptz diperbarui_pada
    }
    DOKUMEN {
        uuid dokumen_id PK
        uuid user_id FK
        uuid matkul_id FK
        varchar nama_file
        varchar lokasi_file UK
        varchar kategori
        bigint ukuran_file
        int jumlah_halaman
        varchar status_proses
        varchar kode_error
        boolean diarsipkan
        int versi
        varchar embed_provider
        varchar embed_model
        text ringkasan
        timestamptz diproses_pada
    }
    TUGAS_DOKUMEN {
        uuid tugas_id PK
        uuid dokumen_id PK
        timestamptz dibuat_pada
    }
    POTONGAN_DOKUMEN {
        uuid potongan_id PK
        uuid dokumen_id FK
        int urutan
        int halaman
        text isi
        vector embedding
    }
    PESAN_CHAT {
        uuid pesan_id PK
        uuid dokumen_id FK
        uuid user_id FK
        varchar peran
        text isi
        jsonb sumber
        int versi_dokumen
        int urutan
    }
    NOTIFIKASI_PENGGUNA {
        uuid notifikasi_id PK
        uuid user_id FK
        varchar jenis
        uuid target_id
        date tanggal_pemicu
        varchar judul
        boolean dibaca
    }
    RIWAYAT_AKTIVITAS {
        uuid aktivitas_id PK
        uuid user_id FK
        varchar aksi
        varchar entitas_jenis
        uuid entitas_id
        varchar ringkasan
        timestamptz dibuat_pada
    }
    UMPAN_BALIK {
        uuid umpan_balik_id PK
        uuid user_id FK
        varchar jenis
        text isi
        varchar status
        timestamptz dibuat_pada
    }
    PENGATURAN_SISTEM {
        boolean id PK
        boolean maintenance_aktif
        text pesan_maintenance
        timestamptz diperbarui_pada
    }
```
