# Status Audit Backend Autentikasi (`api/` vs Supabase Auth)

> [!NOTE]
> **Status Dokumen:** `Historical Baseline / Archived` *(Catatan status transisi historis pasca-Opsi B — dipertahankan utuh tanpa penyuntingan retroaktif sesuai [Kebijakan Bahasa dan Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)). Rujukan kontrak API aktif berada pada [`api-contract.md`](../design/api-contract.md).*

> [!NOTE]
> **Pembaruan Status (`main` Pasca-Opsi B):** Autentikasi PahaMIn pada [web/lib/authApi.ts](../../web/lib/authApi.ts) telah tersambung langsung ke **Supabase Auth** (bukan endpoint `/api/auth/*` FastAPI seperti usulan historis di [BACKEND_REQUIREMENTS.md](../arsip/BACKEND_REQUIREMENTS.md)). Sementara itu, `api/` (FastAPI) menyediakan endpoint RAG penuh (`/health`, `/documents/process`, `/documents/{document_id}/summary`, `/chat`).

| Fitur | Mekanisme Aktif Saat Ini | Berkas Utama | Status |
|---|---|---|---|
| Login & Register | Supabase Auth (`signInWithPassword`, `signUp`) + sinkronisasi `profil_pengguna` | [authApi.ts](../../web/lib/authApi.ts), [login-form.tsx](../../web/components/auth/login-form.tsx), [register-form.tsx](../../web/components/auth/register-form.tsx) | **AKTIF (Supabase Auth)** |
| Forgot & Reset Password | Supabase Auth (`resetPasswordForEmail`, `exchangeCodeForSession`, `verifyOtp`, `updateUser`) | [forgot-password-form.tsx](../../web/components/auth/forgot-password-form.tsx), [reset-password-form.tsx](../../web/components/auth/reset-password-form.tsx) | **AKTIF (Supabase Auth)** |
| OAuth Login (`Google`, `GitHub`, `Discord`) | Supabase Auth PKCE `signInWithOAuth` → callback PKCE SSR | [social-auth-buttons.tsx](../../web/components/auth/social-auth-buttons.tsx), [auth/callback/route.ts](../../web/app/auth/callback/route.ts) | **AKTIF (Supabase Auth)** |
| Natural Task Parse & Confirm | Next.js Gateway `/api/tasks/parse` & `/api/tasks/confirm` (CSRF + `getUser()`) dengan fallback lokal otomatis | [task-gateway.ts](../../web/lib/tasks/task-gateway.ts), [parse-tasks.ts](../../web/lib/tasks/parse-tasks.ts), [confirm-tasks.ts](../../web/lib/tasks/confirm-tasks.ts) | **AKTIF (Fallback Lokal; Endpoint FastAPI Opsional)** |
| RAG PDF Processing, Summary, Chat | Next.js Gateway `/api/ai/*` → FastAPI `api/routers/documents.py` & `api/routers/chat.py` | [gateway.ts](../../web/lib/ai/gateway.ts), [rag_service.py](../../api/services/rag_service.py), [pdf_service.py](../../api/services/pdf_service.py) | **AKTIF (FastAPI + Ollama + Supabase)** |
