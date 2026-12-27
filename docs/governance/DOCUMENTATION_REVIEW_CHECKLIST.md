# Checklist Peninjauan Kualitas Dokumentasi (Code Review & PR)

**ID Dokumen:** GOV-CHK-001  
**Versi Dokumen:** 1.0.0  
**Tanggal Ditetapkan:** 2026-12-27  
**Status:** Approved for Operational Use

Gunakan checklist berikut pada setiap Pull Request (PR) atau tinjauan berkala sebelum perubahan digabung ke branch utama:

- [ ] **Requirements Updated:** Perubahan perilaku produk tercermin pada `functional-requirements.md` atau `non-functional-requirements.md` tanpa mengganti ID requirement secara sepihak (atau tersedia tabel pemetaan ID).
- [ ] **Business Rules Updated:** Setiap kondisi, perilaku sistem, pengecualian, atau State Transition baru telah dicatat di `business-rules.md` dan diklasifikasikan (`Existing` / `Documented but Unverified` / `Proposed`).
- [ ] **Design Updated:** Ringkasan pada `DPPL.md` serta sub-dokumen relevan (`architecture.md`, `component-design.md`, `process-design.md`, `ui-design.md`, `error-handling.md`) telah selaras dengan implementasi.
- [ ] **API Contract Updated:** Penambahan/perubahan payload Zod (`web/`), Pydantic (`api/`), status HTTP, kode error, atau header keamanan telah diperbarui pada `api-contract.md`.
- [ ] **Database Design Updated:** Setiap berkas migrasi di `backend/supabase/migrations/` beserta tabel, indeks, constraint, trigger, RLS, dan RPC tergambar di `database-design.md`.
- [ ] **Security Implications Reviewed:** Dampak terhadap RLS ownership, CSRF, batas upload/karakter, sanitasi output LLM, kebocoran PII/log, dan kontrol admin teraudit di `security-design.md`.
- [ ] **Diagrams Updated:** Diagram Mermaid di `docs/diagrams/` konsisten dengan kode dan teks dokumen (tidak menampilkan komponen atau tabel fiktif).
- [ ] **Test Cases Updated:** Kasus uji baru (`test-case.md`) memiliki prasyarat, langkah eksekusi, expected result, dan bukti hasil uji aktual (`DUPL.md`).
- [ ] **RTM Updated:** Seluruh FR/NFR yang tersentuh memiliki jalur traceability valid ke berkas kode dan test file yang benar-benar ada di disk (`traceability-matrix.md`).
- [ ] **Verification Integrity:** Hasil unit test atau mock **tidak** dicatat sebagai `Live Verified`; status `Pending Live Verification` ditulis transparan jika lingkungan runtime belum diuji.
- [ ] **ADR Created / Updated:** Keputusan arsitektur baru atau penggantian keputusan lama dicatat pada `docs/decisions/architecture-decision-records/`.
- [ ] **Links & Naming Verified:** Tidak ada tautan relatif rusak, anchor daftar isi mati, atau path lokal mesin (`file:///c:/...`).
- [ ] **Release Notes Updated:** Perubahan penting dicatat pada bagian `[Unreleased]` di `CHANGELOG.md` tanpa mengubah tag historis yang sudah rilis.
