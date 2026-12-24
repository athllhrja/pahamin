# Kebutuhan Backend Autentikasi — PahaMIn (`api/`)

> [!NOTE]
> **Status Terkini (`main`):** Dokumen ini merupakan spesifikasi historis saat pengembangan frontend paralel sebelum penyambungan ke Supabase Auth. Autentikasi aktif (`Login`, `Register`, `Forgot/Reset Password`, `Logout`, dan `OAuth Google/GitHub/Discord`) kini dijalankan melalui **Supabase Auth** di [web/lib/authApi.ts](../../web/lib/authApi.ts) dan [web/app/auth/callback/route.ts](../../web/app/auth/callback/route.ts), sementara `api/` (FastAPI) difokuskan pada layanan RAG AI (`/health`, `/documents/process`, `/documents/{document_id}/summary`, `/chat`). Untuk ringkasan status terkini, lihat [AUTH_BACKEND_STATUS.md](../qa/AUTH_BACKEND_STATUS.md).

---

## 1. Login

- **Endpoint Usulan:** `POST /api/auth/login`
- **Request Body:**
  ```json
  {
    "email": "mahasiswa@kampus.ac.id",
    "password": "Password123",
    "remember_me": true
  }
  ```
  *(Catatan: field `remember_me` bersifat opsional untuk memperpanjang masa berlaku refresh/access token.)*
- **Response Sukses (`200 OK`):**
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "user": {
      "id": "uuid",
      "name": "Budi Santoso",
      "email": "mahasiswa@kampus.ac.id"
    }
  }
  ```
- **Response Error:**
  - `401 Unauthorized` (kredensial salah; jangan bedakan email atau password yang salah):
    ```json
    { "detail": "Email atau password salah" }
    ```
  - `422 Unprocessable Entity`:
    ```json
    {
      "detail": [
        { "loc": ["body", "email"], "msg": "Format email tidak valid", "type": "value_error" }
      ]
    }
    ```
  - `429 Too Many Requests`:
    ```json
    { "detail": "Terlalu banyak percobaan, coba lagi nanti" }
    ```
- **Aturan Validasi:**
  - `email`: wajib, format email valid, dinormalisasi lowercase/trim.
  - `password`: wajib, tidak kosong.
  - `remember_me`: boolean opsional (default `false`).

---

## 2. Register / Sign Up

- **Endpoint Usulan:** `POST /api/auth/register`
- **Request Body:**
  ```json
  {
    "name": "Budi Santoso",
    "email": "mahasiswa@kampus.ac.id",
    "password": "Password123"
  }
  ```
  *(Frontend tidak mengirim `confirm_password`.)*
- **Response Sukses (`201 Created`):**
  ```json
  {
    "message": "Akun berhasil dibuat, silakan masuk",
    "user": {
      "id": "uuid",
      "name": "Budi Santoso",
      "email": "mahasiswa@kampus.ac.id"
    }
  }
  ```
  *(Jika auto-login didukung, backend dapat menyertakan `access_token` dan `token_type`.)*
- **Response Error:**
  - `409 Conflict`:
    ```json
    { "detail": "Email sudah terdaftar" }
    ```
  - `422 Unprocessable Entity`:
    ```json
    {
      "detail": [
        { "loc": ["body", "password"], "msg": "Password minimal 8 karakter", "type": "value_error" }
      ]
    }
    ```
- **Aturan Validasi:**
  - `name`: wajib, 2–100 karakter.
  - `email`: wajib, format email valid, unik.
  - `password`: wajib, minimal 8 karakter, mengandung minimal 1 huruf besar, 1 huruf kecil, dan 1 angka.

---

## 3. Forgot Password

- **Endpoint Usulan:** `POST /api/auth/forgot-password`
- **Request Body:**
  ```json
  {
    "email": "mahasiswa@kampus.ac.id"
  }
  ```
- **Response Sukses (`200 OK`):**
  ```json
  {
    "message": "Jika email terdaftar, tautan reset telah dikirim."
  }
  ```
  *(Backend wajib selalu mengembalikan `200 OK` dengan pesan netral yang sama baik email ditemukan maupun tidak, untuk mencegah enumerasi akun.)*
- **Response Error:**
  - `422 Unprocessable Entity`:
    ```json
    {
      "detail": [
        { "loc": ["body", "email"], "msg": "Format email tidak valid", "type": "value_error" }
      ]
    }
    ```
  - `429 Too Many Requests`:
    ```json
    { "detail": "Terlalu banyak permintaan reset, coba lagi nanti" }
    ```
- **Aturan Validasi:**
  - `email`: wajib, format email valid.
  - Token reset berlaku terbatas (misal 15–30 menit), sekali pakai, dan disimpan dalam bentuk hash di database.

---

## 4. Reset Password

- **Endpoint Usulan:** `POST /api/auth/reset-password`
- **Request Body:**
  ```json
  {
    "token": "reset-token-dari-email",
    "new_password": "PasswordBaru123"
  }
  ```
- **Response Sukses (`200 OK`):**
  ```json
  {
    "message": "Password berhasil diubah"
  }
  ```
- **Response Error:**
  - `400 Bad Request` / `401 Unauthorized` (token tidak valid, sudah dipakai, atau kedaluwarsa):
    ```json
    { "detail": "Tautan sudah kedaluwarsa, minta tautan baru" }
    ```
  - `422 Unprocessable Entity`:
    ```json
    {
      "detail": [
        { "loc": ["body", "new_password"], "msg": "Password tidak memenuhi syarat", "type": "value_error" }
      ]
    }
    ```
- **Aturan Validasi:**
  - `token`: wajib, tidak kosong, cocok dengan token aktif yang belum kedaluwarsa.
  - `new_password`: wajib, minimal 8 karakter, mengandung minimal 1 huruf besar, 1 huruf kecil, dan 1 angka.
  - Mengubah password akun yang sudah ada lalu mencabut seluruh token reset terkait.

---

## 5. OAuth Social Login (Google, GitHub, Apple)

- **Endpoint Usulan:** `GET /api/auth/oauth/{provider}` (`provider` ∈ `google`, `github`, `apple`)
- **Request Body:** Tidak ada (query parameter `redirect_uri` opsional).
- **Response Sukses (`302 Found` / `200 OK`):** Mengarahkan pengguna ke halaman otorisasi provider, lalu callback mengembalikan session/token aplikasi.
- **Response Error:**
  - `400 Bad Request` / `501 Not Implemented`:
    ```json
    { "detail": "Provider OAuth belum tersedia" }
    ```
- **Aturan Validasi:**
  - `provider` harus termasuk dalam daftar provider yang diaktifkan.
