# Daftar Periksa Peninjauan Kualitas Dokumentasi (*Code Review* dan Pull Request)

**ID Dokumen:** `GOV-CHK-001`  
**Versi Dokumen:** `1.0.0`  
**Tanggal Ditetapkan:** `2026-12-27`  
**Status:** `Approved` *(Berlaku untuk Penggunaan Operasional)*  
**Kebijakan Terkait:** [EDITORIAL_AND_LANGUAGE_POLICY.md](EDITORIAL_AND_LANGUAGE_POLICY.md)

Gunakan daftar periksa berikut pada setiap Pull Request (PR) atau tinjauan berkala sebelum perubahan digabung ke *branch* utama:

- [ ] **Pembaruan Kebutuhan (*Requirements Updated*):** Perubahan perilaku produk tercermin pada `functional-requirements.md` atau `non-functional-requirements.md` tanpa mengganti ID kebutuhan secara sepihak (atau tersedia tabel pemetaan ID).
- [ ] **Pembaruan Aturan Bisnis (*Business Rules Updated*):** Setiap kondisi, perilaku sistem, pengecualian, atau Transisi Status (*State Transition*) baru telah dicatat di `business-rules.md` dan diklasifikasikan (`Existing` / `Documented but Unverified` / `Proposed`).
- [ ] **Pembaruan Perancangan (*Design Updated*):** Ringkasan pada `DPPL.md` serta subdokumen relevan (`architecture.md`, `component-design.md`, `process-design.md`, `ui-design.md`, `error-handling.md`) telah selaras dengan implementasi.
- [ ] **Pembaruan Kontrak API (*API Contract Updated*):** Penambahan atau perubahan *payload* Zod (`web/`), Pydantic (`api/`), status HTTP, kode galat, atau *header* keamanan telah diperbarui pada `api-contract.md`.
- [ ] **Pembaruan Perancangan Basis Data (*Database Design Updated*):** Setiap berkas migrasi di `backend/supabase/migrations/` beserta tabel, indeks, *constraint*, *trigger*, RLS, dan RPC tergambar di `database-design.md`.
- [ ] **Tinjauan Dampak Keamanan (*Security Implications Reviewed*):** Dampak terhadap kepemilikan RLS, CSRF, batas unggahan/karakter, sanitasi keluaran LLM, kebocoran PII/log, dan kontrol admin telah diaudit di `security-design.md`.
- [ ] **Pembaruan Diagram (*Diagrams Updated*):** Diagram Mermaid di `docs/diagrams/` konsisten dengan kode dan teks dokumen (tidak menampilkan komponen atau tabel fiktif).
- [ ] **Pembaruan Kasus Uji (*Test Cases Updated*):** Kasus uji baru (`test-case.md`) memiliki prasyarat, langkah eksekusi, hasil yang diharapkan, dan bukti hasil uji aktual (`DUPL.md`).
- [ ] **Pembaruan RTM (*RTM Updated*):** Seluruh `FR` dan `NFR` yang tersentuh memiliki jalur keterlacakan (*traceability*) valid ke berkas kode dan berkas uji yang benar-benar ada di disk (`traceability-matrix.md`).
- [ ] **Integritas Verifikasi (*Verification Integrity*):** Hasil pengujian unit atau *mock* **tidak** dicatat sebagai `Live Verified`; status `Pending Live Verification` ditulis transparan jika lingkungan runtime belum diuji.
- [ ] **Pembuatan atau Pembaruan ADR (*ADR Created / Updated*):** Keputusan arsitektur baru atau penggantian keputusan lama dicatat pada `docs/decisions/architecture-decision-records/`.
- [ ] **Kepatuhan Bahasa dan Standar Editorial (`GOV-EDT-001`):** Judul bagian, header kolom tabel, istilah teknis kemunculan pertama, glosarium baku (`basis data`, `antarmuka pengguna`, `berkas`, dsb.), penggantian ampersand (`&` naratif menjadi `dan`), serta penulisan enum status dan fakta uji mematuhi [`EDITORIAL_AND_LANGUAGE_POLICY.md`](EDITORIAL_AND_LANGUAGE_POLICY.md) tanpa mengubah ID artefak, kontrak API/skema, ataupun teks UI aktual.
- [ ] **Verifikasi Tautan dan Penamaan (*Links and Naming Verified*):** Tidak ada tautan relatif rusak, *anchor* daftar isi mati, atau path lokal mesin (`file:///c:/...`).
- [ ] **Pembaruan Catatan Rilis (*Release Notes Updated*):** Perubahan penting dicatat pada bagian `[Unreleased]` di `CHANGELOG.md` tanpa mengubah tag historis yang sudah dirilis.
