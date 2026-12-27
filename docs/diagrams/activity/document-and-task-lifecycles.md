# Diagram Siklus Hidup dan Aktivitas (*Task*, *Document*, dan *AI Recommendation*)

**ID Diagram:** DIA-ACT-001  
**Acuan:** [business-rules.md](../../requirements/business-rules.md) (`STT-01..03`) | [process-design.md](../../design/process-design.md)  
**Terakhir Diperbarui:** 2026-12-27

## 1. Siklus Status Tugas (`STT-01`)

```mermaid
stateDiagram-v2
    [*] --> TODO: "Tambah tugas / Konfirmasi draf"
    TODO --> IN_PROGRESS: "Mulai kerjakan"
    IN_PROGRESS --> TODO: "Kembalikan ke Todo"
    TODO --> DONE: "Selesai (trigger isi selesai_pada)"
    IN_PROGRESS --> DONE: "Selesai (cek override prasyarat)"
    DONE --> TODO: "Buka kembali (trigger kosongkan selesai_pada)"
    DONE --> ARCHIVED: "Arsipkan tugas"
    TODO --> ARCHIVED: "Arsipkan setelah konfirmasi"
    IN_PROGRESS --> ARCHIVED: "Arsipkan setelah konfirmasi"
    ARCHIVED --> TODO: "Pulihkan ke papan aktif"
    TODO --> [*]: "Hapus permanen (lepas prasyarat anak)"
    DONE --> [*]: "Hapus permanen"
    ARCHIVED --> [*]: "Hapus permanen"
```

## 2. Siklus Status Dokumen PDF (`STT-02`)

```mermaid
stateDiagram-v2
    [*] --> PENDING: "Insert metadata + Upload Storage"
    PENDING --> PROCESSING: "claim_document_processing sukses"
    PROCESSING --> READY: "Chunk & embedding 768d tersimpan"
    PROCESSING --> FAILED_PERMANENT: "Bukan PDF / Encrypted / Kosong / <100 char (hapus file)"
    PROCESSING --> FAILED_RETRYABLE: "AI error / Cron TIMEOUT > 10 menit (file tetap)"
    FAILED_RETRYABLE --> PROCESSING: "Pengguna klik Coba lagi"
    FAILED_PERMANENT --> PROCESSING: "Unggah ulang PDF valid (reupload)"
    READY --> PROCESSING: "Reprocess / bump_version PDF baru"
    READY --> READY: "Arsip / Pulihkan (diarsipkan toggle + cek kuota)"
    READY --> [*]: "Hapus Storage lalu DB cascade"
    FAILED_PERMANENT --> [*]: "Hapus metadata DB"
```
