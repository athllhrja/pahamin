# Diagram Arsitektur dan Batas Kepercayaan Sistem PahaMIn

**ID Diagram:** DIA-ARC-001  
**Acuan:** [architecture.md](../../design/architecture.md) | [component-design.md](../../design/component-design.md)  
**Terakhir Diperbarui:** 2026-12-27

```mermaid
flowchart TB
    Browser["Browser Pengguna (Next.js App Router + 6 Zustand Stores + Zod)"]

    subgraph NextServer["Next.js Server Layer (Node.js / Vercel)"]
        Proxy["web/proxy.ts (Auth Claims Guard)"]
        SSR["App Router Server Components & Server Actions"]
        AiGW["/api/ai/* Gateway (CSRF, JWT, X-Request-ID, Timeout 65s)"]
        TaskGW["/api/tasks/* Gateway (CSRF, JWT, Parse 20s / Recommend 45s)"]
    end

    subgraph FastAPILayer["FastAPI AI Backend (Python 3)"]
        Routers["Routers (/health, /llm/limits, /documents/*, /chat, /tasks/*)"]
        Services["Services (PDF, RAG, Extraction, Parser, Recommend)"]
        Guards["Security & Errors (verify_supabase_token, Rate Limit, AppError)"]
        AiProto["AiClient Protocol & SupabaseClient REST/RPC"]
    end

    subgraph SupabaseLayer["Supabase Platform"]
        Auth["Supabase Auth (Email/Sandi + OAuth PKCE)"]
        DB["PostgreSQL + pgvector + pg_cron + 14 Tabel Ber-RLS"]
        Storage["Private Bucket dokumen-pdf"]
        Edge["Edge Functions (admin-pengguna, hapus-akun-mandiri)"]
    end

    subgraph Providers["Penyedia AI Eksternal"]
        Ollama["Ollama Loopback (qwen2.5:3b + nomic-embed-text 768d)"]
        Gemini["Google Gemini HTTPS (gemini-2.5-flash + gemini-embedding-001 768d)"]
    end

    Browser <-->|"Cookies SSR / Pages"| Proxy --> SSR
    Browser <-->|"CRUD Tugas, Akademik, Profil, Notif, Riwayat + Storage Upload"| DB
    Browser <-->|"Upload/Delete PDF Privat"| Storage
    Browser -->|"POST JSON + Same-Origin"| AiGW
    Browser -->|"POST JSON + Same-Origin"| TaskGW
    SSR -->|"Auth Login/Callback/Admin RPC"| Auth
    SSR -->|"RPC SECURITY DEFINER"| DB
    SSR -->|"Invoke Admin / Self-Delete"| Edge
    AiGW -->|"Bearer JWT + X-Request-ID"| Routers
    TaskGW -->|"Bearer JWT"| Routers
    Routers --> Guards --> Services --> AiProto
    AiProto <-->|"JWT User + RLS + RPC cari_potongan"| DB
    AiProto -->|"Download PDF Terautentikasi"| Storage
    AiProto <-->|"AI_PROVIDER=ollama"| Ollama
    AiProto <-->|"AI_PROVIDER=gemini"| Gemini
    Edge <-->|"Service Role Key Terisolasi"| Auth
    Edge -->|"Kosongkan Bucket"| Storage
```
