# Status Audit Backend Autentikasi (`api/`)

Audit read-only dilakukan pada folder `api/` (FastAPI). Saat ini `api/` baru menyediakan endpoint pemeriksaan kesehatan `GET /health` (`api/routers/health.py`) dan belum memiliki router atau skema autentikasi.

| Fitur | Endpoint (Method + Path) | Request Body | Response | Status |
|---|---|---|---|---|
| Login | `POST /api/auth/login` | `{ "email": "string", "password": "string" }` | `{ "access_token": "string", "token_type": "bearer", "user": { "id": "string", "name": "string", "email": "string" } }` | BELUM ADA |
| Register / Sign Up | `POST /api/auth/register` | `{ "name": "string", "email": "string", "password": "string" }` | `{ "message": "string", "user": { "id": "string", "name": "string", "email": "string" } }` | BELUM ADA |
| Forgot Password | `POST /api/auth/forgot-password` | `{ "email": "string" }` | `{ "message": "string" }` | BELUM ADA |
| Reset Password | `POST /api/auth/reset-password` | `{ "token": "string", "new_password": "string" }` | `{ "message": "string" }` | BELUM ADA |
| Change Password (Authenticated) | `POST /api/auth/change-password` | `{ "current_password": "string", "new_password": "string" }` | `{ "message": "string" }` | BELUM ADA |
| OAuth Login (Google / GitHub / Apple) | `GET /api/auth/oauth/{provider}` | Query: `redirect_uri` | Redirect ke halaman OAuth provider / callback token | BELUM ADA |
