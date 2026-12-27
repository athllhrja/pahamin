# Diagram Topologi Deployment (`Profil Lokal` vs `Profil Cloud 24/7`)

**ID Diagram:** DIA-DEP-001  
**Acuan:** [deployment-design.md](../../design/deployment-design.md) (`NFR-PRV-06`)  
**Terakhir Diperbarui:** 2026-12-27

```mermaid
flowchart LR
    subgraph LocalProfile["Profil Lokal (Default Privasi: 0 Data PDF ke LLM Luar)"]
        L_Browser["Browser Host (localhost:3000)"]
        L_Web["Next.js Web App (127.0.0.1:3000)"]
        L_API["FastAPI Backend (127.0.0.1:8000 / Docker api:8000)"]
        L_Ollama["Ollama Runtime Loopback (127.0.0.1:11434)"]
        L_Browser <-->|"HTTP Loopback"| L_Web
        L_Web -->|"Bearer JWT"| L_API
        L_API <-->|"Loopback Prompt / Embed"| L_Ollama
    end

    subgraph CloudProfile["Profil Cloud 24/7 (HTTPS TLS & Persetujuan BR-20)"]
        C_Browser["Browser Mahasiswa (HTTPS)"]
        C_Vercel["Next.js on Vercel (HTTPS + CSP + CSRF)"]
        C_Render["FastAPI on Render / Vercel Python"]
        C_Gemini["Google Gemini API (HTTPS v1beta)"]
        C_Browser <-->|"HTTPS"| C_Vercel
        C_Vercel -->|"Bearer JWT + HTTPS"| C_Render
        C_Render <-->|"HTTPS API Key"| C_Gemini
    end

    SB[("Supabase Cloud Platform: Auth, PostgreSQL+pgvector, pg_cron, Storage, Edge Functions")]

    L_Web <-->|"HTTPS + RLS"| SB
    L_API <-->|"HTTPS + User JWT"| SB
    C_Vercel <-->|"HTTPS + RLS"| SB
    C_Render <-->|"HTTPS + User JWT"| SB
```
