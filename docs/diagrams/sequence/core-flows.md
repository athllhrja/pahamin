# Sequence Diagrams Alur Inti PahaMIn

**ID Diagram:** DIA-SEQ-001  
**Acuan:** [process-design.md](../../design/process-design.md) | [api-contract.md](../../design/api-contract.md)  
**Terakhir Diperbarui:** 2026-12-27

---

## 1. Unggah, Validasi Biner, dan Indeksasi PDF

```mermaid
sequenceDiagram
    actor M as "Mahasiswa"
    participant UI as "Ruang Paham (Zustand + Zod)"
    participant SB as "Supabase DB & Storage"
    participant GW as "Next.js /api/ai/process"
    participant API as "FastAPI DocumentProcessingService"
    participant AI as "AiClient (Ollama / Gemini)"

    M->>UI: "Pilih PDF <= 5 MB"
    UI->>SB: "INSERT dokumen (cek kuota <= 10 aktif via trigger)"
    UI->>SB: "Upload file ke bucket dokumen-pdf/{uid}/{docId}.pdf"
    UI->>GW: "POST /api/ai/process (CSRF + Session Cookie)"
    GW->>API: "POST /documents/process (Bearer JWT + X-Request-ID)"
    API->>SB: "claim_document_processing (status IN PENDING/FAILED)"
    API->>SB: "Download PDF bytes dari Storage memakai JWT user"
    API->>API: "validate_and_extract_pages (PyMuPDF, <= 20 hlm, >= 100 char)"
    alt "PDF tidak valid (%PDF-, encrypted, empty, <100 char)"
        API->>SB: "delete_storage_file & set FAILED (kode_error permanen)"
        API-->>UI: "400 INVALID_PDF -> tombol Unggah ulang PDF valid"
    else "PDF valid"
        API-->>UI: "202 Accepted (atau lanjut sinkron bila PROCESS_PDF_SYNC=true)"
        API->>AI: "embed(chunks, is_query=False)"
        API->>SB: "replace_document_chunks & set READY + embed_provider/model"
        UI->>SB: "Polling status tiap 2 detik sampai READY"
    end
```

---

## 2. Tanya Jawab RAG dan Penjaga Ketidakcocokan Penyedia (*Provider Mismatch*)

```mermaid
sequenceDiagram
    actor M as "Mahasiswa"
    participant UI as "ChatWorkspace"
    participant GW as "Next.js /api/ai/chat"
    participant API as "FastAPI RagChatService"
    participant SB as "Supabase (dokumen, cari_potongan, pesan_chat)"
    participant AI as "AiClient"

    M->>UI: "Kirim pertanyaan (1..1000 char) + gaya penjelasan"
    UI->>GW: "POST /api/ai/chat (CSRF + Cookie)"
    GW->>API: "POST /chat (Bearer JWT + X-Request-ID)"
    API->>API: "enforce rate limit 20/mnt + get_owned_document"
    API->>SB: "Cek READY, !diarsipkan, & embed_provider == active"
    alt "Provider embedding berbeda"
        API-->>UI: "409 EMBED_PROVIDER_MISMATCH"
    else "Provider cocok"
        API->>AI: "embed([question], is_query=True) jika bukan overview"
        API->>SB: "RPC cari_potongan(doc_id, vec, 5)"
        alt "Threshold < 0,65 & keyword kosong"
            API->>SB: "Simpan pesan + insufficient_context"
            API-->>UI: "200 insufficient_context (tanpa panggil LLM)"
        else "Konteks tersedia"
            API->>AI: "generate(CHAT_SYSTEM_PROMPT + style, <konteks>)"
            API->>API: "_sanitize_answer_citations & output text"
            API->>SB: "insert_chat_messages + trigger streak_belajar"
            API-->>UI: "200 OK (answer + sources[])"
        end
    end
```

---

## 3. Optimistic Locking Konflik Edit Tugas Paralel (`BR-21`)

```mermaid
sequenceDiagram
    actor U as "Mahasiswa (Tab A & Tab B)"
    participant A as "Tab A Browser"
    participant B as "Tab B Browser"
    participant DB as "Supabase PostgreSQL (tugas)"

    Note over A,DB: "Keduanya memuat Tugas T1 dengan diperbarui_pada = t0"
    U->>A: "Pindah T1 ke kuadran Do"
    A->>DB: "UPDATE tugas WHERE tugas_id=T1 AND diperbarui_pada=t0"
    DB-->>A: "1 baris terupdate (trigger set diperbarui_pada = t1)"
    U->>B: "Ubah judul T1 sebelum Realtime sync tiba"
    B->>DB: "UPDATE tugas WHERE tugas_id=T1 AND diperbarui_pada=t0"
    DB-->>B: "0 baris terupdate"
    B->>DB: "SELECT * FROM tugas WHERE tugas_id=T1"
    DB-->>B: "Ada di server (diperbarui_pada = t1)"
    B->>B: "Rollback UI, sinkronkan state ke data server t1"
    B-->>U: "Toast konflik: Data terbaru telah dimuat"
```

---

## 4. Hapus Akun Mandiri (`hapus-akun-mandiri`) dan Ekstraksi AI (`FR-AI-01`)

```mermaid
sequenceDiagram
    actor M as "Mahasiswa"
    participant UI as "ProfileView / ActiveDocumentBar"
    participant EF as "Edge Function hapus-akun-mandiri"
    participant SB as "Supabase Auth, Storage, & 14 Tabel"

    M->>UI: "Ketik HAPUS AKUN lalu konfirmasi"
    UI->>EF: "POST /functions/v1/hapus-akun-mandiri (Bearer JWT)"
    EF->>SB: "Verifikasi getUser(), sesi_aktif(), & bukan admin_pahamin"
    EF->>SB: "Loop list + remove dokumen-pdf/{user_id}/*"
    EF->>SB: "auth.admin.deleteUser(user_id) -> ON DELETE CASCADE"
    EF-->>UI: "200 {ok: true} -> signOut()"
```
