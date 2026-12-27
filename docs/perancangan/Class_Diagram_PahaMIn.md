# Class Diagram Aplikasi PahaMIn

Model kelas domain dan layanan, evaluasi kelengkapan dan kenormalan, serta kerangka kode implementasi (diselaraskan dengan **[`SKPL.md`](../requirements/SKPL.md)** dan **[`DPPL.md`](../design/DPPL.md)** pada `v1.3.0` + Working Tree `P2`).

# 1. Tujuan dan ruang lingkup

Laporan ini menyajikan class diagram PahaMIn berdasarkan model data dan rancangan layanan pada **[SKPL PahaMIn](../requirements/SKPL.md)** dan **[DPPL PahaMIn](../design/DPPL.md)** (`13` entitas tabel + perluasan `P0/P1/P2`). Tujuannya adalah memperlihatkan kelas yang dikelola aplikasi, relasi antarkelas, multiplicity, atribut beserta tipe dan visibility, serta operasi yang disediakan kelas.

PahaMIn membantu mahasiswa mengelola prioritas tugas dengan Matriks Eisenhower, menyusun perencanaan akademik (semester, mata kuliah, kalender ujian), memantau produktivitas dan pengingat, serta memahami materi PDF melalui Ruang Paham berbasis RAG. Model mengikuti **13 entitas tabel aplikasi** pada DPPL `v2.0` (dari sebelumnya 7 entitas pada rilis `v1.2.0`). Identitas akun dimiliki Supabase Auth; kelas layanan autentikasi ditampilkan sebagai integrasi eksternal.

Dokumen ini juga menilai kelengkapan diagram dan normalisasi model relasional, menyediakan kerangka deklarasi kode tanpa isi logika method, serta mendokumentasikan implementasi alur login (`IMK – kode – database`) pada aplikasi web.

## 1.1 Ruang lingkup dan notasi

Model mencakup identitas pengguna dari Supabase Auth, tiga belas entitas data aplikasi (`DPPL v2.0`), layanan autentikasi, tugas, perencanaan akademik, dokumen, ringkasan, chat, ekstraksi jadwal AI, produktivitas, notifikasi, profil, privasi, umpan balik, serta panel administrasi. Kelas antarmuka seperti halaman login dan komponen UI tidak dimasukkan sebagai kelas domain karena merupakan komponen presentasi.

Notasi visibilitas UML:

- `+` publik: dapat dipanggil oleh lapisan lain melalui kontrak kelas.
- `-` privat: detail internal kelas, termasuk atribut domain.
- `#` terlindungi: untuk pewarisan bila diperlukan.
- `~` package: hanya untuk kelas dalam paket yang sama.

Tipe `UUID`, `DateTime`, `Date`/`DateOnly`, `JsonObject`, dan `Vector768` adalah alias konseptual. Pada PostgreSQL, representasinya masing-masing `uuid`, `timestamptz`, `date`, `jsonb`, dan `vector(768)`.

## 1.2 Batas model

Diagram memisahkan kelas data domain dari kelas layanan dan tidak memasukkan halaman login atau komponen UI sebagai kelas domain. `auth.users` tetap diperlakukan sebagai layanan identitas eksternal, bukan tabel aplikasi.

# 2. Entitas dan tanggung jawab kelas

Tiga belas kelas entitas persistensi bersesuaian dengan 13 tabel pada ERD DPPL `v2.0` (mencakup perbaikan kelengkapan `v1.2.0` berupa `AdminPahaMIn` dan `Feedback.status` yang sempat terlewat pada versi sebelumnya). Operasi kelas menjelaskan perilaku domain atau layanan; operasi tersebut tidak berarti setiap method harus menjadi kolom atau fungsi basis data.

| Kelas | Tanggung jawab | Persistensi |
|---|---|---|
| `SupabaseAuthUser` | Identitas dan email akun yang dikelola layanan autentikasi. | `auth.users` milik Supabase |
| `AdminPahaMIn` | Daftar identitas Administrator Operasional yang sah mengakses `/admin`. | `admin_pahamin` (`v1.2.0`) |
| `UserProfile` | Preferensi (termasuk gaya chat, ambang pengingat, persetujuan cloud AI) dan cache streak belajar. | `profil_pengguna` |
| `AcademicTerm` | Periode semester akademik (`tanggalMulai`, `tanggalSelesai`, `aktif`). | `periode_semester` (`v2.0`) |
| `Course` | Mata kuliah pengelompok tugas, dokumen, dan agenda akademik. | `mata_kuliah` (`v2.0`) |
| `AcademicEvent` | Jadwal kuliah, ujian (UTS/UAS), dan kegiatan akademik pada kalender. | `agenda_akademik` (`v2.0`) |
| `Task` | Kartu tugas Eisenhower, status progres, tenggat, durasi, prasyarat asiklik, pengulangan, dan stempel waktu konkurensi (*concurrency timestamp*). | `tugas` |
| `Document` | Metadata PDF, kategori akademik, versi, status arsip, status proses, penyedia (*provider*) embedding, dan ringkasan. | `dokumen` |
| `TaskDocumentLink` | Relasi asosiasi banyak-ke-banyak antara `Task` dan `Document` tanpa ketergantungan hapus induk (`BR-09`). | `tugas_dokumen` (`v2.0`) |
| `DocumentChunk` | Potongan teks, halaman sumber, dan embedding 768 dimensi. | `potongan_dokumen` |
| `ChatMessage` | Pertanyaan/jawaban per dokumen, versi dokumen sumber, urutan, dan rujukan halaman. | `pesan_chat` |
| `Feedback` | Laporan bug atau masukan pengguna beserta status tindak lanjut admin (`baru`, `diproses`, `selesai`). | `umpan_balik` |
| `UserNotification` | Notifikasi pengingat tenggat, keterlambatan, dan streak harian terdedup (`BR-12`). | `notifikasi_pengguna` (`v2.0`) |
| `ActivityLog` | Garis waktu riwayat aktivitas perubahan penting akun milik mahasiswa (`FR-PRIV-01`). | `riwayat_aktivitas` (`v2.0`) |

# 3. Class diagram domain

```mermaid
classDiagram
    direction LR

    class SupabaseAuthUser {
        <<external>>
        -UUID id
        -String email
        -DateTime createdAt
    }

    class AdminPahaMIn {
        -UUID userId
        +boolean isAuthorizedAdmin()
    }

    class UserProfile {
        -UUID userId
        -int streakBelajar
        -JsonObject preferensi
        -DateTime dibuatPada
        -DateTime diperbaruiPada
        +UUID getUserId()
        +int getStreakBelajar()
        +JsonObject getPreferensi()
        +void updatePreferensi(JsonObject preferensi)
        +void updateStreak(int streak)
    }

    class AcademicTerm {
        -UUID semesterId
        -UUID userId
        -String nama
        -Date tanggalMulai
        -Date tanggalSelesai
        -boolean aktif
        +boolean isRentangValid()
        +void setAktif(boolean aktif)
    }

    class Course {
        -UUID matkulId
        -UUID userId
        -UUID semesterId
        -String kode
        -String nama
        -String warna
        -String ikon
        +void updateDetail(String kode, String nama, String warna)
    }

    class AcademicEvent {
        -UUID agendaId
        -UUID userId
        -UUID matkulId
        -String judul
        -EventType jenis
        -DateTime mulaiPada
        -DateTime selesaiPada
        +boolean isRentangWaktuValid()
    }

    class Task {
        -UUID taskId
        -UUID userId
        -UUID matkulId
        -UUID prasyaratTugasId
        -String judul
        -boolean mendesak
        -boolean penting
        -TaskProgressStatus statusTugas
        -boolean selesai
        -DateTime selesaiPada
        -Date tenggat
        -int estimasiMenit
        -JsonObject aturanUlang
        -int posisi
        -DateTime dibuatPada
        -DateTime diperbaruiPada
        +void updateDetail(UpdateTaskInput input, DateTime expectedUpdatedAt)
        +void ubahStatus(TaskProgressStatus nextStatus, boolean overridePrasyarat)
        +void pindahKeKuadran(boolean mendesak, boolean penting, int posisi, DateTime expectedUpdatedAt)
        +boolean isTerlambat(Date hariIni)
    }

    class Document {
        -UUID documentId
        -UUID userId
        -UUID matkulId
        -String namaFile
        -String lokasiFile
        -DocumentCategory kategori
        -long ukuranFile
        -int jumlahHalaman
        -DocumentStatus statusProses
        -String kodeError
        -boolean diarsipkan
        -int versi
        -String embedProvider
        -String embedModel
        -String ringkasan
        -DateTime ringkasanDibuatPada
        -DateTime diprosesPada
        -DateTime dibuatPada
        +void mulaiPemrosesan(DateTime waktu)
        +void tandaiSiap(int jumlahHalaman, String provider, String model)
        +void tandaiGagal(String kodeError)
        +void setDiarsipkan(boolean diarsipkan)
        +void tingkatkanVersi()
        +void simpanRingkasan(String ringkasan, DateTime waktu)
    }

    class TaskDocumentLink {
        -UUID taskId
        -UUID documentId
        -DateTime dibuatPada
    }

    class DocumentChunk {
        -UUID chunkId
        -UUID documentId
        -int urutan
        -int halaman
        -String isi
        -Vector768 embedding
    }

    class ChatMessage {
        -UUID messageId
        -UUID documentId
        -UUID userId
        -ChatRole peran
        -String isi
        -SourceReference[] sumber
        -int versiDokumen
        -int urutan
        -DateTime dibuatPada
    }

    class Feedback {
        -UUID feedbackId
        -UUID userId
        -FeedbackType jenis
        -FeedbackStatus status
        -String isi
        -DateTime dibuatPada
        +void ubahStatus(FeedbackStatus status)
    }

    class UserNotification {
        -UUID notifikasiId
        -UUID userId
        -NotificationType jenis
        -UUID targetId
        -Date tanggalPemicu
        -String judul
        -String pesan
        -boolean dibaca
        +void tandaiDibaca()
    }

    class ActivityLog {
        -UUID aktivitasId
        -UUID userId
        -String aksi
        -String entitasJenis
        -UUID entitasId
        -String ringkasan
        -DateTime dibuatPada
    }

    class DocumentStatus {
        <<enumeration>>
        PENDING
        PROCESSING
        READY
        FAILED
    }

    class TaskProgressStatus {
        <<enumeration>>
        TODO
        IN_PROGRESS
        DONE
        ARCHIVED
    }

    class DocumentCategory {
        <<enumeration>>
        SILABUS
        MATERI
        REFERENSI
        TUGAS
    }

    class EventType {
        <<enumeration>>
        KULIAH
        UTS
        UAS
        KEGIATAN
    }

    class FeedbackStatus {
        <<enumeration>>
        BARU
        DIPROSES
        SELESAI
    }

    class NotificationType {
        <<enumeration>>
        TASK_DUE
        TASK_OVERDUE
        STREAK
        SYSTEM
    }

    class ChatRole {
        <<enumeration>>
        USER
        ASSISTANT
    }

    class FeedbackType {
        <<enumeration>>
        BUG
        FEEDBACK
    }

    class SourceReference {
        <<value object>>
        -UUID chunkId
        -int halaman
    }

    SupabaseAuthUser "1" --> "0..1" UserProfile : profil
    SupabaseAuthUser "1" --> "0..1" AdminPahaMIn : admin
    SupabaseAuthUser "1" *-- "0..*" AcademicTerm : semester
    SupabaseAuthUser "1" *-- "0..*" Course : mata kuliah
    SupabaseAuthUser "1" *-- "0..*" AcademicEvent : agenda
    SupabaseAuthUser "1" *-- "0..*" Task : memiliki
    SupabaseAuthUser "1" *-- "0..*" Document : memiliki
    SupabaseAuthUser "1" *-- "0..*" Feedback : mengirim
    SupabaseAuthUser "1" *-- "0..*" UserNotification : menerima
    SupabaseAuthUser "1" *-- "0..*" ActivityLog : mencatat
    AcademicTerm "0..1" --> "0..*" Course : mengelompokkan
    Course "0..1" --> "0..*" AcademicEvent : agenda
    Course "0..1" --> "0..*" Task : mengelompokkan
    Course "0..1" --> "0..*" Document : mengklasifikasi
    Task "0..1" --> "0..*" Task : prasyarat
    Task "1" *-- "0..*" TaskDocumentLink : menautkan
    Document "1" *-- "0..*" TaskDocumentLink : ditautkan
    Document "1" *-- "0..*" DocumentChunk : terdiri dari
    Document "1" *-- "0..*" ChatMessage : menyimpan riwayat
    ChatMessage "0..*" --> "0..*" SourceReference : merujuk
    Document --> DocumentStatus : status
    Document --> DocumentCategory : kategori
    Task --> TaskProgressStatus : statusTugas
    AcademicEvent --> EventType : jenis
    Feedback --> FeedbackType : jenis
    Feedback --> FeedbackStatus : status
    UserNotification --> NotificationType : jenis
    ChatMessage --> ChatRole : peran
```

`SupabaseAuthUser` adalah kelas eksternal yang dikelola Supabase Auth, bukan tabel buatan aplikasi. Relasi profil ditulis `0..1` untuk mengakomodasi masa pembuatan/backfill profil; DPPL menetapkan trigger untuk membuat profil saat akun baru terdaftar. Tugas, dokumen, dan feedback mengikuti kepemilikan pengguna. Potongan dan pesan mengikuti siklus hidup dokumen, sesuai kebijakan cascade pada DPPL.

`SourceReference` adalah objek nilai yang disimpan dalam `pesan_chat.sumber` sebagai JSONB. Rujukan potongan tidak dimodelkan sebagai FK relasional langsung; validasi konsistensinya berada pada aturan basis data/layanan yang didokumentasikan DPPL.

# 4. Class diagram layanan

Diagram ini memperluas diagram layanan backend dari baseline `v1.4`/`v1.2.0` menuju arsitektur target **`v2.0`** untuk mencakup tata kelola tugas lanjutan (`BR-05`–`BR-09`, `BR-21`), perencanaan akademik (`BR-18`), ekstraksi jadwal AI dan penyedia cadangan (*fallback provider*) (`BR-14`–`BR-15`, `BR-20`), produktivitas (`BR-06`–`BR-07`, `BR-18`), notifikasi tenggat (`BR-12`), privasi akun (`BR-11`), dan panel administrasi `/admin` (`BR-10`). Pembagian kelas bersifat konseptual; fitur bertanda `Planned v2.0` belum seluruhnya tersedia pada kode `v1.2.0`.

```mermaid
classDiagram
    direction LR

    class AuthService {
        -SupabaseAuthClient authClient
        +AuthResult register(String email, String password)
        +AuthResult login(String email, String password)
        +void logout()
        +SupabaseAuthUser getCurrentUser()
    }

    class TaskService {
        -TaskRepository taskRepository
        -ActivityLogService activityLogService
        +Task createTask(CreateTaskInput input)
        +Task[] listTasks(UUID userId, TaskFilter filter)
        +Task moveTask(UUID taskId, boolean mendesak, boolean penting, int posisi, DateTime expectedUpdatedAt)
        +Task completeTask(UUID taskId, TaskProgressStatus statusTugas, boolean overridePrasyarat, DateTime expectedUpdatedAt)
        +Task updateTask(UUID taskId, UpdateTaskInput input, DateTime expectedUpdatedAt)
        +Task rescheduleTask(UUID taskId, Date newDeadline, DateTime expectedUpdatedAt)
        +void deleteTask(UUID taskId)
    }

    class AcademicPlanningService {
        -SupabaseClient dbClient
        +AcademicTerm[] listTerms(UUID userId)
        +AcademicTerm upsertTerm(UUID userId, TermInput input)
        +Course[] listCourses(UUID userId, UUID semesterId)
        +Course upsertCourse(UUID userId, CourseInput input)
        +AcademicEvent[] listEvents(UUID userId, DateRange range)
        +AcademicEvent createEvent(UUID userId, EventInput input)
    }

    class DocumentProcessingService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -AiClient aiClient
        -int maxUploadBytes
        -int maxPages
        -int maxActiveDocsPerUser
        +void process(UUID userId, UUID documentId)
        +void setArchived(UUID userId, UUID documentId, boolean diarsipkan)
        +void retryFailedDocument(UUID userId, UUID documentId)
        -PageText[] extractPages(byte[] pdfBytes)
        -DocumentChunk[] splitIntoChunks(PageText[] pages)
        -void embedAndStore(UUID documentId, DocumentChunk[] chunks)
    }

    class SummaryService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -AiClient aiClient
        +SummaryResult getSummary(UUID userId, UUID documentId, boolean regenerate)
    }

    class RagChatService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -ChatRepository chatRepository
        -AiClient aiClient
        -int topK
        -float similarityThreshold
        +ChatAnswer answer(UUID userId, UUID documentId, String question)
        -DocumentChunk[] retrieve(UUID documentId, Vector768 queryEmbedding)
        -String buildPrompt(DocumentChunk[] chunks, String question)
        -void saveConversation(ChatMessage userMessage, ChatMessage assistantMessage)
    }

    class ScheduleExtractionService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -AiClient aiClient
        -TaskRepository taskRepository
        +ScheduleTaskSuggestion[] extractSuggestions(UUID userId, UUID documentId)
        +Task[] confirmAndSaveTasks(UUID userId, UUID documentId, ConfirmedTaskInput[] items)
    }

    class ProductivityService {
        -TaskRepository taskRepository
        -ActivityLogService activityLogService
        +ProductivitySummary getSummary(UUID userId, DateRange range)
        +OverdueMetrics getOverdueMetrics(UUID userId)
        +CourseLoadMetric[] getCourseWorkload(UUID userId)
    }

    class NotificationService {
        -SupabaseClient dbClient
        +UserNotification[] listUnread(UUID userId)
        +int evaluateDeadlineReminders(UUID userId)
        +void markAsRead(UUID userId, UUID notifikasiId)
    }

    class ProfileService {
        -SupabaseClient dbClient
        +UserProfile getProfile(UUID userId)
        +UserProfile updatePreferences(UUID userId, JsonObject preferences)
        +LearningStatistics getLearningStatistics(UUID userId)
        +void requestSelfDeletion(UUID userId, String confirmationText)
    }

    class FeedbackService {
        -SupabaseClient dbClient
        +Feedback submit(UUID userId, FeedbackType type, String content)
    }

    class AdminService {
        -SupabaseClient adminDbClient
        -AiClient aiClient
        +AdminSummary getSummary()
        +UserAccountSummary[] listUsers()
        +void createUser(AdminCreateUserInput input)
        +void updateFeedbackStatus(UUID feedbackId, FeedbackStatus status)
        +LlmLimits getActiveLimits()
    }

    class ActivityLogService {
        -SupabaseClient dbClient
        +void record(UUID userId, String aksi, String entitasJenis, UUID entitasId, String ringkasan)
        +ActivityLog[] listRecent(UUID userId, int limit)
    }

    class AiClient {
        <<interface>>
        -AiMode activeMode
        -String embedModel
        -String chatModel
        +Vector768[] embed(String[] texts, boolean isQuery)
        +String generate(String prompt, GenerationOptions options)
        +JsonObject generateJson(String prompt, JsonObject schema)
        +LlmLimits getLimits()
    }

    class OllamaProvider {
        -String baseUrl
    }

    class GeminiProvider {
        -String apiKeyRef
        -boolean userOptInCloud
    }

    class DocumentRepository {
        -SupabaseClient dbClient
        +Document getOwned(UUID userId, UUID documentId)
        +int countActiveOwned(UUID userId)
        +void updateStatus(UUID documentId, DocumentStatus status, String errorCode)
    }

    class TaskRepository {
        -SupabaseClient dbClient
        +Task insert(Task task)
        +Task[] listOwned(UUID userId)
        +Task updateWithOptimisticLock(Task task, DateTime expectedUpdatedAt)
        +void deleteOwned(UUID userId, UUID taskId)
        +boolean hasCircularDependency(UUID taskId, UUID prasyaratTugasId)
    }

    class ChunkRepository {
        -SupabaseClient dbClient
        +void insertMany(UUID documentId, DocumentChunk[] chunks)
        +DocumentChunk[] search(UUID documentId, Vector768 embedding, int limit)
    }

    class ChatRepository {
        -SupabaseClient dbClient
        +void insert(ChatMessage message)
        +ChatMessage[] list(UUID documentId)
    }

    AiClient <|.. OllamaProvider
    AiClient <|.. GeminiProvider
    AuthService ..> SupabaseAuthUser
    TaskService ..> TaskRepository
    TaskService ..> Task
    TaskService ..> ActivityLogService
    AcademicPlanningService ..> AcademicTerm
    AcademicPlanningService ..> Course
    AcademicPlanningService ..> AcademicEvent
    DocumentProcessingService ..> AiClient
    DocumentProcessingService ..> DocumentRepository
    DocumentProcessingService ..> ChunkRepository
    SummaryService ..> AiClient
    SummaryService ..> DocumentRepository
    SummaryService ..> ChunkRepository
    RagChatService ..> AiClient
    RagChatService ..> DocumentRepository
    RagChatService ..> ChunkRepository
    RagChatService ..> ChatRepository
    ScheduleExtractionService ..> AiClient
    ScheduleExtractionService ..> DocumentRepository
    ScheduleExtractionService ..> ChunkRepository
    ScheduleExtractionService ..> TaskRepository
    ProductivityService ..> TaskRepository
    ProductivityService ..> ActivityLogService
    NotificationService ..> UserNotification
    ProfileService ..> UserProfile
    ProfileService ..> ActivityLogService
    FeedbackService ..> Feedback
    AdminService ..> AdminPahaMIn
    AdminService ..> Feedback
    AdminService ..> AiClient
```

Operasi CRUD tugas, perencanaan akademik, tautan dokumen, notifikasi, riwayat aktivitas, profil, dan umpan balik tetap dilakukan dari Next.js menuju Supabase PostgreSQL sesuai batasan arsitektur utama (`DD-01`–`DD-02`). Pemrosesan PDF, embedding, ringkasan, RAG, dan ekstraksi kandidat tugas dari dokumen (`FR-AI-01`) dijalankan melalui backend FastAPI dan `AiClient`. Validasi otorisasi pemilik (`auth.uid()`) dan Optimistic Locking (`diperbarui_pada`, `BR-21`) diterapkan pada batas service dan basis data.

# 5. Evaluasi kelengkapan class diagram

| Aspek | Hasil evaluasi | Tindak lanjut |
|---|---|---|
| Cakupan objek domain | Lengkap untuk **13 entitas persistensi PahaMIn (`v2.0`)** (6 tabel inti `v1.4` + `admin_pahamin` `v1.2.0` + 6 tabel perluasan `v2.0`: `periode_semester`, `mata_kuliah`, `agenda_akademik`, `tugas_dokumen`, `notifikasi_pengguna`, `riwayat_aktivitas`) serta identitas `SupabaseAuthUser` eksternal. | Pertahankan pemisahan kelas `v1.2.0` (implementasi aktif) vs `Planned v2.0`; jangan membuat kelas kuadran terpisah karena kuadran selalu diturunkan dari `mendesak` dan `penting`. |
| Atribut, enum, dan nilai terbatas | Seluruh atribut utama dari kamus data `DPPL v2.0` termodelkan termasuk `Task.statusTugas`, `Task.estimasiMenit`, `Task.tenggat`, `Task.prasyaratTugasId`, `Document.kategori`, `Document.diarsipkan`, `Document.embedProvider`, `Feedback.status` (`baru`, `diproses`, `selesai`), dan `NotificationType`. | Pastikan seluruh migration SQL `v2.0` menyamakan tipe enum dan constraint CHECK (`BR-05`–`BR-09`, `BR-16`, `BR-21`). |
| Pengubah akses (*access modifier*) atribut dan operasi | Atribut domain menggunakan `-` (private) agar mutasi melalui metode terkontrol; operasi publik service menggunakan `+`, sedangkan helper internal memakai `-`. | Jangan membuka mutasi langsung tanpa validasi prasyarat (`BR-07`/`BR-08`) maupun pengecekan versi (`BR-21`). |
| Relasi dan multiplicity | Relasi M:N tugas–dokumen diselesaikan via `TaskDocumentLink`; relasi prasyarat dimodelkan via self-association `Task (0..1) <-- Task (0..*)`; relasi kepemilikan `SupabaseAuthUser` tetap konsisten `0..1` / `0..*`. | Terapkan trigger anti-siklus (`BR-08`) pada basis data dan validasi `ON DELETE CASCADE` untuk tabel anak. |
| Relasi siklus hidup | Komposisi digunakan pada objek yang terhapus otomatis saat induk/akun dihapus (`BR-11`), sedangkan `tugas_dokumen` menjaga `dokumen` tetap utuh saat tugas dihapus (`BR-09`). | Pembersihan berkas pada Supabase Storage dan eksekusi `hapus-akun-mandiri` harus dijalankan di Edge Function/service karena cascade PostgreSQL tidak menghapus objek Storage. |
| Batas lapisan dan penyedia (*provider*) AI | `OllamaClient` diperluas menjadi abstraksi `AiClient` (`OllamaProvider` lokal dan `GeminiProvider` cloud opt-in `BR-20`), sementara `TaskService` tetap berkomunikasi langsung ke Supabase tanpa melewati FastAPI. | Jaga aturan isolasi dimensi vektor (`BR-16`): dokumen dengan `embed_provider` berbeda tidak dicampur dalam pencarian vektor yang sama. |
| Fitur autentikasi | Alur login/register/logout melalui `AuthService` terhubung pada jalur IMK (`web/app/login`, `web/app/register`), proteksi sesi (`web/proxy.ts`), serta PostgreSQL (`auth.users`, `profil_pengguna`, `admin_pahamin`). | Teruskan sinkronisasi kebijakan kompleksitas sandi pada registrasi (`BR-19`, `NFR-SEC-17`) serta eksekusi `hapus-akun-mandiri` (`BR-11`, `FR-PRIV-02`). |

# 6. Evaluasi kenormalan model data

Evaluasi normalisasi pada bagian ini diterapkan terhadap **13 tabel relasional basis data** yang dirancang dalam `DPPL v2.0` ([`DPPL_PahaMIn_INTERCORP_v2.0.md`](DPPL_PahaMIn_INTERCORP_v2.0.md)).

## 6.1 Bentuk Normal Pertama (1NF)

Seluruh kolom biasa menyimpan nilai atomik bertipe tunggal (termasuk relasi banyak-ke-banyak `tugas` dan `dokumen` yang dipisahkan ke tabel penghubung `tugas_dokumen` sehingga tidak ada array ID dalam satu kolom). Terdapat tiga pengecualian semi-terstruktur JSONB yang disengaja: `profil_pengguna.preferensi`, `pesan_chat.sumber`, dan `tugas.aturan_ulang` (konfigurasi pengulangan ringkas tugas berkala), sedangkan `riwayat_aktivitas` menyimpan kolom atomik terstruktur (`aksi`, `entitas_jenis`, `entitas_id`, `ringkasan`). Pilihan JSONB pada tiga kolom tersebut mengurangi migrasi berulang untuk variasi konfigurasi ringan dan integritas strukturnya dijaga dengan validasi skema Zod pada batas aplikasi.

## 6.2 Bentuk Normal Kedua (2NF)

Dua belas tabel domain menggunakan primary key tunggal UUID, sedangkan tabel penghubung `tugas_dokumen` menggunakan composite PK `(tugas_id, dokumen_id)` dengan atribut `dibuat_pada` yang bergantung penuh pada kedua kunci tersebut. Constraint unik komposit seperti `(dokumen_id, urutan)` pada `potongan_dokumen` maupun `pesan_chat`, `(user_id, semester_id, lower(nama))` pada `mata_kuliah`, dan `(user_id, jenis, target_id, tanggal_pemicu)` pada `notifikasi_pengguna` mengatur keunikan bisnis tanpa menimbulkan ketergantungan parsial.

## 6.3 Bentuk Normal Ketiga (3NF)

Entitas `periode_semester`, `mata_kuliah`, `agenda_akademik`, `tugas`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `umpan_balik`, `notifikasi_pengguna`, `riwayat_aktivitas`, dan `admin_pahamin` dipisahkan berdasarkan ketergantungan fungsional pada kuncinya masing-masing. Beberapa denormalisasi terkontrol dipertahankan demi keamanan RLS dan performa query:
1. `pesan_chat.user_id` menyimpan pemilik bersama `dokumen_id` (via FK komposit `(dokumen_id, user_id)`) agar evaluasi kebijakan RLS (`auth.uid() = user_id`) berlangsung tanpa join bertingkat dan pesan tidak pernah tertaut ke dokumen milik pengguna lain.
2. `tugas_dokumen` memverifikasi kepemilikan dua sisi via kebijakan RLS atas kedua FK (`tugas_id` dan `dokumen_id`) agar tidak menyimpan `user_id` duplikat berlebih.
3. `profil_pengguna.streak_belajar` dan `dokumen.ringkasan` adalah cache/hasil turunan yang disinkronkan oleh layanan aplikasi.
4. Kuadran tugas (`DO_FIRST`, `SCHEDULE`, `DELEGATE`, `ELIMINATE`) tetap **tidak** disimpan sebagai kolom terpisah karena dapat diturunkan langsung secara deterministik dari `(mendesak, penting)`.

## 6.4 Kesimpulan normalisasi

Model relasional 13 tabel `PahaMIn v2.0` memenuhi kriteria **2NF dan 3NF** dengan pemisahan tabel referensi akademik (`periode_semester`, `mata_kuliah`), tabel penghubung (`tugas_dokumen`), serta pengecualian JSONB terkontrol (`preferensi`, `sumber`, `aturan_ulang`) dan kolom cache terkelola (`streak_belajar`, `ringkasan`).

## 7. Kerangka kode implementasi

Kerangka ini menggambarkan model domain frontend. Method sengaja hanya berupa deklarasi abstrak agar kontrak dan visibility terlihat tanpa mengisi logika method. Alias waktu harus disamakan dengan bentuk serialisasi yang dipilih aplikasi.

```typescript
export type UUID = string;
export type DateTime = string;
export type DateOnly = string;
export type JsonObject = Record<string, unknown>;
export type Vector768 = readonly number[];

export type DocumentStatus = "PENDING" | "PROCESSING" | "READY" | "FAILED";
export type DocumentCategory = "silabus" | "materi" | "referensi" | "tugas";
export type AiMode = "local" | "cloud";
export type TaskProgressStatus = "TODO" | "IN_PROGRESS" | "DONE" | "ARCHIVED";
export type EventType = "kuliah" | "uts" | "uas" | "kegiatan";
export type NotificationType = "task_due" | "task_overdue" | "streak" | "system";
export type ChatRole = "user" | "assistant";
export type FeedbackType = "bug" | "feedback";
export type FeedbackStatus = "baru" | "diproses" | "selesai";

export interface SourceReference {
  chunkId: UUID;
  halaman: number;
}

export interface DateRange {
  start: DateTime;
  end: DateTime;
}

export abstract class AdminPahaMIn {
  constructor(
    private readonly userId: UUID,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getUserId(): UUID;
  public abstract isAuthorizedAdmin(): Promise<boolean>;
}

export abstract class AcademicTerm {
  constructor(
    private readonly semesterId: UUID,
    private readonly userId: UUID,
    private nama: string,
    private tanggalMulai: DateOnly,
    private tanggalSelesai: DateOnly,
    private aktif: boolean,
  ) {}

  public abstract getSemesterId(): UUID;
  public abstract isRentangValid(): boolean;
  public abstract setAktif(aktif: boolean): void;
}

export abstract class Course {
  constructor(
    private readonly matkulId: UUID,
    private readonly userId: UUID,
    private readonly semesterId: UUID | null,
    private kode: string | null,
    private nama: string,
    private warna: string | null,
    private ikon: string | null,
  ) {}

  public abstract getMatkulId(): UUID;
  public abstract getNama(): string;
  public abstract updateDetail(kode: string | null, nama: string, warna: string | null): void;
}

export abstract class AcademicEvent {
  constructor(
    private readonly agendaId: UUID,
    private readonly userId: UUID,
    private matkulId: UUID | null,
    private judul: string,
    private jenis: EventType,
    private mulaiPada: DateTime,
    private selesaiPada: DateTime,
  ) {}

  public abstract getAgendaId(): UUID;
  public abstract getJenis(): EventType;
  public abstract isRentangWaktuValid(): boolean;
}

export abstract class UserProfile {
  constructor(
    private readonly userId: UUID,
    private streakBelajar: number,
    private preferensi: JsonObject,
    private readonly dibuatPada: DateTime,
    private diperbaruiPada: DateTime,
  ) {}

  public abstract getUserId(): UUID;
  public abstract getStreakBelajar(): number;
  public abstract getPreferensi(): JsonObject;
  public abstract updatePreferensi(preferensi: JsonObject): void;
  public abstract updateStreak(streak: number): void;
}

export abstract class Task {
  constructor(
    private readonly taskId: UUID,
    private readonly userId: UUID,
    private matkulId: UUID | null,
    private prasyaratTugasId: UUID | null,
    private judul: string,
    private mendesak: boolean,
    private penting: boolean,
    private statusTugas: TaskProgressStatus,
    private selesai: boolean,
    private selesaiPada: DateTime | null,
    private tenggat: DateOnly | null,
    private estimasiMenit: number | null,
    private aturanUlang: JsonObject | null,
    private posisi: number,
    private readonly dibuatPada: DateTime,
    private diperbaruiPada: DateTime,
  ) {}

  public abstract getTaskId(): UUID;
  public abstract getJudul(): string;
  public abstract getStatusTugas(): TaskProgressStatus;
  public abstract isMendesak(): boolean;
  public abstract isPenting(): boolean;
  public abstract isSelesai(): boolean;
  public abstract isTerlambat(hariIni: DateOnly): boolean;
  public abstract getPosisi(): number;
  public abstract getTenggat(): DateOnly | null;
  public abstract getDiperbaruiPada(): DateTime;
  public abstract updateDetail(input: UpdateTaskInput, expectedUpdatedAt: DateTime): void;
  public abstract pindahKeKuadran(
    mendesak: boolean,
    penting: boolean,
    posisi: number,
    expectedUpdatedAt: DateTime,
  ): void;
  public abstract ubahStatus(nextStatus: TaskProgressStatus, overridePrasyarat: boolean): void;
}

export abstract class Document {
  constructor(
    private readonly documentId: UUID,
    private readonly userId: UUID,
    private matkulId: UUID | null,
    private readonly namaFile: string,
    private readonly lokasiFile: string,
    private kategori: DocumentCategory,
    private readonly ukuranFile: number,
    private jumlahHalaman: number | null,
    private statusProses: DocumentStatus,
    private kodeError: string | null,
    private diarsipkan: boolean,
    private versi: number,
    private embedProvider: AiMode | null,
    private embedModel: string | null,
    private ringkasan: string | null,
    private ringkasanDibuatPada: DateTime | null,
    private diprosesPada: DateTime | null,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getDocumentId(): UUID;
  public abstract getNamaFile(): string;
  public abstract getStatusProses(): DocumentStatus;
  public abstract isDiarsipkan(): boolean;
  public abstract getRingkasan(): string | null;
  public abstract mulaiPemrosesan(waktu: DateTime): void;
  public abstract tandaiSiap(jumlahHalaman: number, provider: AiMode, model: string): void;
  public abstract tandaiGagal(kodeError: string): void;
  public abstract setDiarsipkan(diarsipkan: boolean): void;
  public abstract tingkatkanVersi(): void;
  public abstract simpanRingkasan(ringkasan: string, waktu: DateTime): void;
}

export abstract class TaskDocumentLink {
  constructor(
    private readonly taskId: UUID,
    private readonly documentId: UUID,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getTaskId(): UUID;
  public abstract getDocumentId(): UUID;
}

export abstract class DocumentChunk {
  constructor(
    private readonly chunkId: UUID,
    private readonly documentId: UUID,
    private readonly urutan: number,
    private readonly halaman: number,
    private readonly isi: string,
    private readonly embedding: Vector768,
  ) {}

  public abstract getChunkId(): UUID;
  public abstract getHalaman(): number;
  public abstract getIsi(): string;
  public abstract getEmbedding(): Vector768;
}

export abstract class ChatMessage {
  constructor(
    private readonly messageId: UUID,
    private readonly documentId: UUID,
    private readonly userId: UUID,
    private readonly peran: ChatRole,
    private readonly isi: string,
    private readonly sumber: readonly SourceReference[] | null,
    private readonly versiDokumen: number,
    private readonly urutan: number,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getMessageId(): UUID;
  public abstract getPeran(): ChatRole;
  public abstract getIsi(): string;
  public abstract getSumber(): readonly SourceReference[] | null;
  public abstract getUrutan(): number;
}

export abstract class Feedback {
  constructor(
    private readonly feedbackId: UUID,
    private readonly userId: UUID,
    private readonly jenis: FeedbackType,
    private status: FeedbackStatus,
    private readonly isi: string,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getFeedbackId(): UUID;
  public abstract getJenis(): FeedbackType;
  public abstract getStatus(): FeedbackStatus;
  public abstract getIsi(): string;
  public abstract ubahStatus(status: FeedbackStatus): void;
}

export abstract class UserNotification {
  constructor(
    private readonly notifikasiId: UUID,
    private readonly userId: UUID,
    private readonly jenis: NotificationType,
    private readonly targetId: UUID | null,
    private readonly tanggalPemicu: DateOnly,
    private readonly judul: string,
    private readonly pesan: string,
    private dibaca: boolean,
  ) {}

  public abstract getNotifikasiId(): UUID;
  public abstract tandaiDibaca(): void;
}

export abstract class ActivityLog {
  constructor(
    private readonly aktivitasId: UUID,
    private readonly userId: UUID,
    private readonly aksi: string,
    private readonly entitasJenis: string,
    private readonly entitasId: UUID | null,
    private readonly ringkasan: string,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getAktivitasId(): UUID;
  public abstract getAksi(): string;
}

export interface CreateTaskInput {
  judul: string;
  mendesak: boolean;
  penting: boolean;
  tenggat?: DateOnly | null;
  estimasiMenit?: number | null;
  matkulId?: UUID | null;
  prasyaratTugasId?: UUID | null;
  aturanUlang?: JsonObject | null;
}

export interface UpdateTaskInput {
  judul?: string;
  mendesak?: boolean;
  penting?: boolean;
  statusTugas?: TaskProgressStatus;
  tenggat?: DateOnly | null;
  estimasiMenit?: number | null;
  matkulId?: UUID | null;
  prasyaratTugasId?: UUID | null;
  aturanUlang?: JsonObject | null;
}

export interface TaskFilter {
  statusTugas?: TaskProgressStatus;
  matkulId?: UUID;
  overdueOnly?: boolean;
}

export interface TermInput {
  nama: string;
  tanggalMulai: DateOnly;
  tanggalSelesai: DateOnly;
  aktif: boolean;
}

export interface CourseInput {
  semesterId?: UUID | null;
  kode?: string | null;
  nama: string;
  warna?: string | null;
  ikon?: string | null;
}

export interface EventInput {
  matkulId?: UUID | null;
  judul: string;
  jenis: EventType;
  mulaiPada: DateTime;
  selesaiPada: DateTime;
}

export interface ScheduleTaskSuggestion {
  judul: string;
  tenggatUsulan: DateOnly | null;
  mendesakUsulan: boolean;
  pentingUsulan: boolean;
  halamanSumber: number;
  confidence: number;
}

export interface ConfirmedTaskInput extends CreateTaskInput {
  dokumenId: UUID;
}

export interface ProductivitySummary {
  completedInRange: number;
  totalActive: number;
  completionRatePct: number;
  totalEstimatedMinutes: number;
}

export interface OverdueMetrics {
  overdueCount: number;
  dueNext24hCount: number;
}

export interface CourseLoadMetric {
  matkulId: UUID;
  nama: string;
  activeTasks: number;
  totalEstimatedMinutes: number;
}

export interface LlmLimits {
  mode: AiMode;
  chatModel: string;
  embedModel: string;
  maxContextTokens: number;
  maxQuestionLength: number;
}

export interface PageText {
  halaman: number;
  isi: string;
}

export interface SummaryResult {
  summary: string;
  keyPoints: readonly string[];
  generatedAt: DateTime;
  cached: boolean;
}

export interface ChatAnswer {
  status: "success" | "insufficient_context";
  answer: string;
  sources: readonly SourceReference[];
}

export interface LearningStatistics {
  readyDocumentCount: number;
  chatQuestionCount: number;
  streakBelajar: number;
}

export interface GenerationOptions {
  temperature: number;
  numCtx: number;
}

export interface AdminSummary {
  totalUsers: number;
  totalTasks: number;
  totalDocuments: number;
  openFeedbackCount: number;
}

export interface UserAccountSummary {
  userId: UUID;
  email: string;
  dibuatPada: DateTime;
}

export interface AdminCreateUserInput {
  email: string;
  password: string;
}

export interface AiClient {
  embed(texts: readonly string[], isQuery: boolean): Promise<readonly Vector768[]>;
  generate(prompt: string, options: GenerationOptions): Promise<string>;
  generateJson(prompt: string, schema: JsonObject): Promise<JsonObject>;
  getLimits(): Promise<LlmLimits>;
}

export abstract class OllamaProvider implements AiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly embedModel: string,
    private readonly chatModel: string,
  ) {}

  public abstract embed(texts: readonly string[], isQuery: boolean): Promise<readonly Vector768[]>;
  public abstract generate(prompt: string, options: GenerationOptions): Promise<string>;
  public abstract generateJson(prompt: string, schema: JsonObject): Promise<JsonObject>;
  public abstract getLimits(): Promise<LlmLimits>;
}

export abstract class GeminiProvider implements AiClient {
  constructor(
    private readonly apiKeyRef: string,
    private readonly userOptInCloud: boolean,
    private readonly embedModel: string,
    private readonly chatModel: string,
  ) {}

  public abstract embed(texts: readonly string[], isQuery: boolean): Promise<readonly Vector768[]>;
  public abstract generate(prompt: string, options: GenerationOptions): Promise<string>;
  public abstract generateJson(prompt: string, schema: JsonObject): Promise<JsonObject>;
  public abstract getLimits(): Promise<LlmLimits>;
}

export abstract class DocumentRepository {
  constructor(private readonly dbClient: unknown) {}

  public abstract getOwned(userId: UUID, documentId: UUID): Promise<Document>;
  public abstract countActiveOwned(userId: UUID): Promise<number>;
  public abstract updateStatus(
    documentId: UUID,
    status: DocumentStatus,
    errorCode: string | null,
  ): Promise<void>;
}

export abstract class TaskRepository {
  constructor(private readonly dbClient: unknown) {}

  public abstract insert(task: Task): Promise<Task>;
  public abstract listOwned(userId: UUID): Promise<readonly Task[]>;
  public abstract updateWithOptimisticLock(task: Task, expectedUpdatedAt: DateTime): Promise<Task>;
  public abstract deleteOwned(userId: UUID, taskId: UUID): Promise<void>;
  public abstract hasCircularDependency(taskId: UUID, prasyaratTugasId: UUID): Promise<boolean>;
}

export abstract class ChunkRepository {
  constructor(private readonly dbClient: unknown) {}

  public abstract insertMany(documentId: UUID, chunks: readonly DocumentChunk[]): Promise<void>;
  public abstract search(
    documentId: UUID,
    embedding: Vector768,
    limit: number,
  ): Promise<readonly DocumentChunk[]>;
}

export abstract class ChatRepository {
  constructor(private readonly dbClient: unknown) {}

  public abstract insert(message: ChatMessage): Promise<void>;
  public abstract list(documentId: UUID): Promise<readonly ChatMessage[]>;
}

export abstract class AuthService {
  constructor(private readonly authClient: unknown) {}

  public abstract register(email: string, password: string): Promise<UUID>;
  public abstract login(email: string, password: string): Promise<UUID>;
  public abstract logout(): Promise<void>;
  public abstract getCurrentUser(): Promise<UUID | null>;
}

export abstract class TaskService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly activityLogService: ActivityLogService,
  ) {}

  public abstract createTask(input: CreateTaskInput): Promise<Task>;
  public abstract listTasks(userId: UUID, filter?: TaskFilter): Promise<readonly Task[]>;
  public abstract moveTask(
    taskId: UUID,
    mendesak: boolean,
    penting: boolean,
    posisi: number,
    expectedUpdatedAt: DateTime,
  ): Promise<Task>;
  public abstract completeTask(
    taskId: UUID,
    statusTugas: TaskProgressStatus,
    overridePrasyarat: boolean,
    expectedUpdatedAt: DateTime,
  ): Promise<Task>;
  public abstract updateTask(
    taskId: UUID,
    input: UpdateTaskInput,
    expectedUpdatedAt: DateTime,
  ): Promise<Task>;
  public abstract rescheduleTask(
    taskId: UUID,
    newDeadline: DateOnly | null,
    expectedUpdatedAt: DateTime,
  ): Promise<Task>;
  public abstract deleteTask(taskId: UUID): Promise<void>;
}

export abstract class AcademicPlanningService {
  constructor(private readonly dbClient: unknown) {}

  public abstract listTerms(userId: UUID): Promise<readonly AcademicTerm[]>;
  public abstract upsertTerm(userId: UUID, input: TermInput): Promise<AcademicTerm>;
  public abstract listCourses(userId: UUID, semesterId: UUID): Promise<readonly Course[]>;
  public abstract upsertCourse(userId: UUID, input: CourseInput): Promise<Course>;
  public abstract listEvents(userId: UUID, range: DateRange): Promise<readonly AcademicEvent[]>;
  public abstract createEvent(userId: UUID, input: EventInput): Promise<AcademicEvent>;
}

export abstract class DocumentProcessingService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly chunkRepository: ChunkRepository,
    private readonly aiClient: AiClient,
    private readonly maxUploadBytes: number,
    private readonly maxPages: number,
    private readonly maxActiveDocsPerUser: number,
  ) {}

  public abstract process(userId: UUID, documentId: UUID): Promise<void>;
  public abstract setArchived(userId: UUID, documentId: UUID, diarsipkan: boolean): Promise<void>;
  public abstract retryFailedDocument(userId: UUID, documentId: UUID): Promise<void>;
  protected abstract extractPages(pdfBytes: Uint8Array): readonly PageText[];
  protected abstract splitIntoChunks(pages: readonly PageText[]): readonly DocumentChunk[];
  protected abstract embedAndStore(
    documentId: UUID,
    chunks: readonly DocumentChunk[],
  ): Promise<void>;
}

export abstract class SummaryService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly chunkRepository: ChunkRepository,
    private readonly aiClient: AiClient,
  ) {}

  public abstract getSummary(
    userId: UUID,
    documentId: UUID,
    regenerate: boolean,
  ): Promise<SummaryResult>;
}

export abstract class RagChatService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly chunkRepository: ChunkRepository,
    private readonly chatRepository: ChatRepository,
    private readonly aiClient: AiClient,
    private readonly topK: number,
    private readonly similarityThreshold: number,
  ) {}

  public abstract answer(userId: UUID, documentId: UUID, question: string): Promise<ChatAnswer>;
  protected abstract retrieve(
    documentId: UUID,
    queryEmbedding: Vector768,
  ): Promise<readonly DocumentChunk[]>;
  protected abstract buildPrompt(chunks: readonly DocumentChunk[], question: string): string;
  protected abstract saveConversation(
    userMessage: ChatMessage,
    assistantMessage: ChatMessage,
  ): Promise<void>;
}

export abstract class ScheduleExtractionService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly chunkRepository: ChunkRepository,
    private readonly aiClient: AiClient,
    private readonly taskRepository: TaskRepository,
  ) {}

  public abstract extractSuggestions(
    userId: UUID,
    documentId: UUID,
  ): Promise<readonly ScheduleTaskSuggestion[]>;
  public abstract confirmAndSaveTasks(
    userId: UUID,
    documentId: UUID,
    items: readonly ConfirmedTaskInput[],
  ): Promise<readonly Task[]>;
}

export abstract class ProductivityService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly activityLogService: ActivityLogService,
  ) {}

  public abstract getSummary(userId: UUID, range: DateRange): Promise<ProductivitySummary>;
  public abstract getOverdueMetrics(userId: UUID): Promise<OverdueMetrics>;
  public abstract getCourseWorkload(userId: UUID): Promise<readonly CourseLoadMetric[]>;
}

export abstract class NotificationService {
  constructor(private readonly dbClient: unknown) {}

  public abstract listUnread(userId: UUID): Promise<readonly UserNotification[]>;
  public abstract evaluateDeadlineReminders(userId: UUID): Promise<number>;
  public abstract markAsRead(userId: UUID, notifikasiId: UUID): Promise<void>;
}

export abstract class ProfileService {
  constructor(private readonly dbClient: unknown) {}

  public abstract getProfile(userId: UUID): Promise<UserProfile>;
  public abstract updatePreferences(userId: UUID, preferences: JsonObject): Promise<UserProfile>;
  public abstract getLearningStatistics(userId: UUID): Promise<LearningStatistics>;
  public abstract requestSelfDeletion(userId: UUID, confirmationText: string): Promise<void>;
}

export abstract class FeedbackService {
  constructor(private readonly dbClient: unknown) {}

  public abstract submit(userId: UUID, type: FeedbackType, content: string): Promise<Feedback>;
}

export abstract class AdminService {
  constructor(
    private readonly adminDbClient: unknown,
    private readonly aiClient: AiClient,
  ) {}

  public abstract getSummary(): Promise<AdminSummary>;
  public abstract listUsers(): Promise<readonly UserAccountSummary[]>;
  public abstract createUser(input: AdminCreateUserInput): Promise<void>;
  public abstract updateFeedbackStatus(feedbackId: UUID, status: FeedbackStatus): Promise<void>;
  public abstract getActiveLimits(): Promise<LlmLimits>;
}

export abstract class ActivityLogService {
  constructor(private readonly dbClient: unknown) {}

  public abstract record(
    userId: UUID,
    aksi: string,
    entitasJenis: string,
    entitasId: UUID | null,
    ringkasan: string,
  ): Promise<void>;
  public abstract listRecent(userId: UUID, limit: number): Promise<readonly ActivityLog[]>;
}
```

Kelas domain dan signature di atas belum mengimplementasikan validasi, persistence, atau aturan bisnis. Implementasi kelak harus menggunakan pola validasi frontend proyek dan kontrak Supabase/FastAPI; tipe data dan aturan tabel tetap diverifikasi pada batas backend/basis data.

# 8. Implementasi dan integrasi alur autentikasi dan RAG (IMK – kode – basis data)

Alur autentikasi dan inti aplikasi PahaMIn menghubungkan lapisan antarmuka pengguna (IMK), kode Next.js App Router + FastAPI, dan basis data Supabase (`auth.users` serta **13 tabel** domain `public` pada baseline terkini, diperluas dari `7` tabel pada `v1.2.0`):

1. **Lapisan IMK / Antarmuka (`web/app/login/page.tsx`, `web/app/register/page.tsx`, `web/components/auth/`):**
   - Mengikuti acuan visual ekspor Figma (`LOGIN.png`, `SIGN IN.png`) dan komponen modal autentikasi berbahasa Indonesia di atas `AuthShellBackdrop`.
   - Memakai validasi `react-hook-form` + `zodResolver` (`web/lib/schemas/auth.ts`) dan `validators.ts` (`BR-19`) dengan pesan gagal netral serta `PasswordStrengthChecklist` pada `/register`.
2. **Lapisan Kode dan Proteksi Sesi (`web/proxy.ts`, `web/lib/supabase/client.ts`, `web/lib/supabase/server.ts`):**
   - Form `LoginForm` memanggil `supabase.auth.signInWithPassword` dan `RegisterForm` memanggil `supabase.auth.signUp`.
   - `web/proxy.ts` memverifikasi klaim sesi lewat `supabase.auth.getClaims()` (dan SSR pages memakai `getAuthenticatedServerUser()` / `getUser()`) pada seluruh rute terlindungi (`/ruang-paham`, `/matrix`, `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, `/profile`, `/settings`, `/pengaturan`, `/bantuan`), sementara `/admin` diverifikasi lewat `PAHAMIN_ADMIN_EMAIL` + `akses_admin()`.
3. **Lapisan Basis Data (`auth.users` dan `13 tabel public`):**
   - Identitas `auth.users.id` menjadi kunci `user_id` dengan *Row Level Security* (`auth.uid() = user_id AND sesi_aktif()`).
   - Saat login atau callback OAuth, `touchUserProfile()` (`web/lib/authApi.ts`) dan `/auth/callback` menyinkronkan `profil_pengguna` melalui **`UPDATE` kolom `diperbarui_pada`** (sesuai column-level `GRANT`, bukan `UPSERT`).

## 8.1 Sequence diagram alur login dan proteksi sesi (IMK – kode – basis data)

```mermaid
sequenceDiagram
    autonumber
    actor M as Mahasiswa
    participant UI as Lapisan IMK / UI<br/>(LoginForm dan RegisterForm)
    participant ZOD as Kode Validasi dan Klien<br/>(Zod + Supabase Browser Client)
    participant PRX as Kode Server dan Proxy<br/>(web/proxy.ts + Server Page)
    participant AUTH as Layanan Autentikasi<br/>(Supabase Auth / auth.users)
    participant DB as Basis Data Aplikasi<br/>(PostgreSQL: profil_pengguna, dokumen, tugas)

    Note over M,DB: A. Alur Login (IMK -> Kode -> Basis Data)
    M->>UI: Input email dan kata sandi, klik tombol "Masuk"
    UI->>ZOD: Validasi loginSchema (react-hook-form + zodResolver)
    alt Input tidak valid (format email salah / password < 8 karakter)
        ZOD-->>UI: Kembalikan error field
        UI-->>M: Tampilkan pesan validasi di bawah input
    else Input valid
        ZOD->>AUTH: signInWithPassword({ email, password })
        alt Kredensial salah / akun tidak ditemukan
            AUTH-->>ZOD: Error 400 Invalid login credentials
            ZOD-->>UI: Tangkap error
            UI-->>M: Tampilkan pesan netral "Email atau password salah" (NFR-SEC-05)
        else Kredensial valid
            AUTH-->>ZOD: Kembalikan session dan user
            ZOD->>DB: UPDATE public.profil_pengguna SET diperbarui_pada = now() WHERE user_id = auth.uid()
            DB-->>ZOD: Profil tersinkronisasi (RLS + GRANT update(diperbarui_pada))
            ZOD-->>UI: Login sukses, simpan cookie sesi SSR
            UI->>PRX: Navigasi ke /ruang-paham + router.refresh()
        end
    end

    Note over M,DB: B. Verifikasi Sesi Server dan Muat Data Terlindungi
    PRX->>AUTH: supabase.auth.getClaims() / SSR getUser()
    alt Sesi tidak ada / kedaluwarsa
        AUTH-->>PRX: tidak terautentikasi
        PRX-->>M: Redirect 307 ke /login?next=/ruang-paham
    else Sesi valid
        AUTH-->>PRX: user terverifikasi
        PRX->>DB: SELECT dokumen_id, nama_file, status_proses FROM dokumen WHERE user_id = user.id
        DB-->>PRX: Daftar dokumen milik pengguna (difilter RLS)
        PRX-->>M: Render halaman Ruang Paham (/ruang-paham)
    end

    Note over M,DB: C. Alur Logout (Keluar)
    M->>UI: Klik "Keluar" pada menu profil (AppHeader / ProfileView)
    UI->>AUTH: supabase.auth.signOut()
    AUTH-->>UI: Hapus sesi dan bersihkan cookie
    UI-->>M: Redirect ke /login
```

## 8.2 Pemetaan artefak per lapisan (IMK – kode – basis data)

| Lapisan | Berkas / Komponen | Method / Operasi Utama | Peran dalam Alur Login |
|---|---|---|---|
| **IMK (Antarmuka)** | `web/app/login/page.tsx`, `web/app/register/page.tsx`, `web/app/forgot-password/page.tsx`, `web/app/reset-password/page.tsx`, `web/components/auth/*` | `LoginPage()`, `RegisterPage()`, `ForgotPasswordPage()`, `ResetPasswordPage()`, `SocialAuthButtons()`, `AuthField()` | Menyajikan kartu modal autentikasi, pemulihan password, kekuatan kata sandi, serta tombol sosial (`Google`, `GitHub`, `Discord`) di atas *shell* Ruang Paham |
| **IMK (Formulir dan Interaksi)** | `web/components/auth/login-form.tsx`, `register-form.tsx`, `forgot-password-form.tsx`, `reset-password-form.tsx` | `loginWithEmail()`, `registerUser()`, `requestForgotPassword()`, `resetPasswordWithToken()`, `handleOAuth()` | Menangani login/daftar email/kata sandi, lupa dan atur ulang kata sandi (`?code=` / `token_hash`), pemanggilan OAuth PKCE (`google`, `github`, `discord`), dan umpan balik galat netral |
| **Kode (Validasi dan Klien)** | `web/lib/authApi.ts`, `web/lib/validators.ts`, `web/lib/schemas/auth.ts`, `web/lib/supabase/client.ts` | `touchUserProfile()`, `loginSchema`, `registerSchema`, `buildOAuthCallbackUrl()`, `createBrowserClient()` | Memvalidasi input klien, membangun callback `/auth/callback` berparameter `next` aman, menyinkronkan `profil_pengguna.diperbarui_pada` via `UPDATE`, dan berkomunikasi ke Supabase Auth |
| **Kode (Server dan Proteksi)** | `web/proxy.ts`, `web/app/auth/callback/route.ts`, `web/lib/supabase/server.ts`, `web/app/ruang-paham/page.tsx` | `proxy(request)`, `GET()` callback, `supabase.auth.exchangeCodeForSession()`, `supabase.auth.getUser()` | Menukar kode PKCE OAuth menjadi cookie sesi, memvalidasi sesi JWT pada server, melindungi rute privat, dan menyegarkan cookie sesi |
| **Basis Data (Auth dan Tabel)** | `auth.users`, `public.profil_pengguna`, `public.dokumen`, `public.tugas` | `signInWithPassword()`, `signUp()`, `resetPasswordForEmail()`, `UPDATE(diperbarui_pada)`, kebijakan RLS `auth.uid() = user_id` | Memverifikasi kredensial, menyimpan/memperbarui profil pengguna tanpa melanggar column-level `GRANT`, dan mengisolasi data antar-akun |

## 8.3 Pemetaan implementasi alur RAG (`Gambar 6.1b` dan `Gambar 6.2b` DPPL)

Selain alur autentikasi di atas, alur inti Ruang Paham pada DPPL Bab 6.1b (Unggah dan Proses PDF) dan 6.2b (Tanya Materi Berbasis RAG) telah diintegrasikan lintas lapisan dan disatukan ke Zustand (`useRuangPahamStore`):

| Lapisan | Berkas / Komponen Aktual | Method / Operasi Utama | Kesesuaian Sequence Diagram |
|---|---|---|---|
| **IMK (Ruang Paham)** | `web/app/ruang-paham/page.tsx`, `web/components/ruang-paham/ruang-paham-view.tsx`, `chat-workspace.tsx`, `chat-composer.tsx`, `chat-message-list.tsx`, `active-document-bar.tsx`, `document-status-banner.tsx` | `RuangPahamView()`, `ActiveDocumentBar()`, `DocumentStatusBanner()`, `ChatWorkspace()` | Menampilkan status `PENDING`/`PROCESSING`/`READY`/`FAILED`, panel Ringkas Materi, quick prompt, mode `Chat \| Tugas`, sitasi tooltip `Halaman X`, dan label `Di luar cakupan materi` |
| **Kode Klien dan State** | `web/lib/stores/ruang-paham-store.ts`, `web/lib/ai/ruang-paham-actions.ts`, `web/lib/ai/client.ts`, `web/lib/schemas/ruang-paham.ts` | `useRuangPahamStore`, `sendMessage()`, `refreshProcessingDocuments()`, `summarizeDocument()`, `fetchDocumentSnapshots()`, `waitUntilDocumentSettled()`, `sendChatQuestion()`, `deleteDocument()` | Menjalankan urutan `DD-03` (`INSERT` tanpa `status_proses` → Storage `dokumen-pdf` → `/api/ai/process`), polling 2 detik (`DD-05`), persistensi `activeStyle`, paginasi dokumen/chat, validasi Zod, dan penghapusan Storage sebelum basis data (`DPPL 4.7`) |
| **Kode Gateway (`DD-01`)** | `web/lib/ai/csrf.ts`, `web/lib/ai/gateway.ts`, `web/app/api/ai/process/route.ts`, `summary/[document_id]/route.ts`, `chat/route.ts` | `validateCsrfRequestHeaders()`, `forwardAiRequest()` | Cek CSRF (`Origin` + `application/json`), autentikasi sesi SSR, meneruskan Bearer JWT, `X-Request-ID`, timeout 65 detik, dan `Cache-Control: no-store` |
| **Backend AI (FastAPI)** | `api/routers/documents.py`, `api/routers/chat.py`, `api/services/pdf_service.py`, `api/services/rag_service.py`, `api/clients/ai_client.py`, `api/clients/ollama_client.py`, `api/clients/gemini_client.py`, `api/clients/supabase_client.py`, `api/core/security.py` | `DocumentProcessingService`, `SummaryService`, `RagChatService`, `AiClient`, `OllamaClient`, `GeminiClient`, `SupabaseClient`, `LlmLimits` | Validasi isi PDF (`%PDF-`, `<= 5MB`, `<= 20` halaman), embedding `768d` (`nomic-embed-text` default / `gemini-embedding-001` opsional), pencarian top-5 `cari_potongan` (`threshold 0.65`), generasi `qwen2.5:3b` (atau `gemini-2.5-flash` cloud), `insufficient_context`, mode `PROCESS_PDF_SYNC`, `GET /llm/limits`, dan isolasi `404` (`DD-04`) |
| **Basis Data (`pgvector` + RLS)** | `backend/supabase/migrations/202611180001` s.d. `202612250001_admin.sql` + Edge Function `admin-pengguna` | `dokumen`, `potongan_dokumen`, `pesan_chat`, `admin_pahamin`, `cari_potongan()`, `periksa_kuota_dokumen()`, `perbarui_streak_belajar()`, `akses_admin()`, `ringkasan_admin()` | Menegakkan kuota 10 dokumen, RLS via JWT pengguna (`DD-02`), indeks HNSW cosine, persistensi riwayat `pesan_chat`, pembaruan `streak_belajar` otomatis, serta fungsi RPC dan Edge Function terisolasi untuk `/admin` |

## 8.4 Pemetaan modul tambahan (`v1.0.0` – integrasi `/admin`)

Pada Sprint 3 (beserta penyatuan Opsi B pasca-merge `5c5ae4a`, rilis cloud `v1.1.0`, polish aksesibilitas `8490972`, integrasi `/admin`, dan rilis **`v1.2.0`**), kesenjangan antara diagram layanan dengan implementasi frontend/backend ditutup melalui store Zustand terpusat, skema Zod, input tugas bahasa natural, panel admin `/admin`, dan migrasi `tenggat` + `admin`:

| Lapisan / Area | Berkas Implementasi Aktual | Kelas / Simbol Utama | Kesesuaian dengan Diagram |
|---|---|---|---|
| **Tipe dan Shell Bersama** | `web/types/domain.ts`, `web/components/layout/workspace-shell.tsx`, `app-sidebar.tsx`, `sidebar-brand.tsx`, `sidebar-nav.tsx`, `sidebar-documents.tsx`, `app-header.tsx`, `header-notifications.tsx`, `Navbar.tsx`, `web/lib/stores/notification-store.ts`, `safe-storage.ts`, `web/lib/hooks/use-workspace-sidebar-actions.ts` | `WorkspaceShell`, `AppSidebar`, `SidebarBrand`, `SidebarNav`, `HeaderNotifications`, `useNotificationStore`, `safeLocalStorage`, `AdminLoginForm` (rute `/admin`), `MatrixTaskItem`, `UserPreferences`, `FeedbackEntry` | Kontrak domain bersama, navigasi `"Notebook baru"` langsung membuka sesi kosong, notifikasi lonceng persisten lintas rute, dan `h-dvh`/`min-h-0` viewport shell (tanpa dialog klik logo `5×`) |
| **Panel Administrasi (`/admin`)** | `web/app/admin/page.tsx`, `actions.ts`, `user-actions.ts`, `web/components/admin/*`, `web/lib/supabase/admin.ts`, `web/lib/admin/demo.ts`, `web/lib/schemas/admin.ts`, `backend/supabase/migrations/202612250001_admin.sql`, `backend/supabase/functions/admin-pengguna/index.ts` | `AdminContent`, `AdminFilters`, `SummaryPanel`, `UsersPanel`, `FeedbackPanel`, `FeedbackStatus`, `LlmLimits`, `UserActions`, `loginAdmin()`, `logoutAdmin()`, `updateFeedbackStatus()` | Verifikasi admin lewat `akses_admin()`, pembersihan sesi `signOut({ scope: "local" })`, pembacaan batas model aktif via `GET /llm/limits`, moderasi `umpan_balik.status`, dan provisioning akun lewat Edge Function `admin-pengguna` |
| **Matriks Tugas dan Penguraian (*Parsing*) Tugas (`TaskService`)** | `web/lib/stores/matrix-store.ts`, `task-draft-store.ts`, `web/lib/supabase/fetch-tasks.ts`, `web/lib/tasks/*`, `web/app/api/tasks/*`, `web/lib/schemas/matrix.ts`, `web/components/matrix/*`, `web/components/tasks/*`, `web/lib/hooks/use-matrix-realtime.ts` | `useMatrixStore`, `useTaskDraftStore`, `forwardTaskRequest()`, `moveTaskInList()`, `QuadrantCard`, `TaskCard`, `MatrixComposer`, `ManualTaskForm`, `EditTaskPopover`, `DeleteTaskDialog` | Mengelola state global Zustand, internal scroll 2×2, `@hello-pangea/dnd`, penguraian (*parsing*)/konfirmasi tugas bahasa natural + fallback lokal, dukungan `tenggat` (`202612240001`), Supabase Realtime, serta rollback optimistik |
| **Profil (`ProfileService`)** | `web/lib/schemas/profile.ts`, `web/lib/profile/profile-actions.ts`, `web/components/profile/profile-view.tsx`, `profile-stats-card.tsx` | `profileSchema`, `persistProfileChanges()`, `signOutAccount()` | Memisahkan validasi Zod (`react-hook-form`) dan mutasi Supabase dari tampilan |
| **Pengaturan, Gaya Chat, dan Bantuan (`FeedbackService`)** | `web/lib/schemas/settings.ts`, `web/components/providers/app-preferences-provider.tsx`, `web/app/pengaturan/chat/page.tsx`, `web/app/settings/page.tsx`, `web/app/bantuan/page.tsx`, `web/components/settings/*` | `preferencesSchema`, `parseUserPreferences()`, `feedbackSchema`, `ChatSettingsView`, `SettingsView`, `HelpView` | Mengelola gaya penjelasan `activeStyle` (`localStorage` sinkron ke Ruang Paham), `profil_pengguna.preferensi` (tema `next-themes`, ukuran teks, bahasa, notifikasi), FAQ statis, dan `umpan_balik` (`bug`/`feedback`) |
| **Keamanan dan Pemodelan** | `web/next.config.ts`, `web/lib/schemas/auth.ts`, `api/core/security.py`, `docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`, `backend/supabase/queries/verifikasi_crud_dan_rls.sql`, `docs/qa/AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md` | `resolveSafeRedirectPath()`, `_prune_empty_buckets()`, `forwardTaskRequest()` | Menutup celah `nextPath`, CSRF `/api/tasks/*` + `getUser()`, security headers (`microphone=(self)`), membersihkan bucket pembatasan laju (*rate limit*), serta melengkapi DFD/PSPEC/Peta Navigasi dan hasil audit Opsi B |

## 8.5 Pemetaan modul ekspansi `v2.0` (Paket `P0`, `P1`, dan `P2`)

| Lapisan / Area | Berkas Implementasi Aktual | Kelas / Simbol Utama | Kesesuaian dengan Diagram |
|---|---|---|---|
| **Migrasi SQL `v2.0` (`P0`, `P1`, `P2`)** | `backend/supabase/migrations/202612260001_p0_alignment.sql`, `202612260002_p1_features.sql`, `202612260003_p2_features.sql` | `periode_semester`, `mata_kuliah`, `tugas_dokumen`, `notifikasi_pengguna`, `agenda_akademik`, `riwayat_aktivitas`, `cegah_siklus_tugas()` | Mewujudkan seluruh 13 entitas DPPL `v2.0` + kebijakan RLS pemilik dan pencegah siklus prasyarat |
| **Akademik, Kalender, dan Beban Mingguan** | `web/app/mata-kuliah/`, `web/app/kalender/`, `web/app/produktivitas/`, `web/lib/stores/academic-store.ts`, `calendar-store.ts`, `web/lib/schemas/calendar.ts`, `web/components/calendar/*`, `web/components/productivity/weekly-workload-card.tsx` | `AcademicView`, `CalendarView`, `CalendarDayPanel`, `CalendarAgendaDialog`, `ProductivityView`, `WeeklyWorkloadCard`, `useAcademicStore`, `useCalendarStore`, `detectCalendarWorkloadWarnings()`, `computeWeeklyWorkload()` | Memetakan `AcademicTerm`, `Course`, dan `AcademicEvent` beserta deteksi kepadatan/ujian non-warna (`DT-06`) dan analisis beban 7 hari (`Asia/Jakarta`) |
| **Matriks Tugas, Prasyarat, Pengulangan, dan Saran AI** | `web/lib/schemas/matrix.ts`, `web/lib/stores/matrix-store.ts`, `web/app/api/tasks/recommend/route.ts`, `web/components/matrix/ai-recommend-dialog.tsx`, `prerequisite-override-dialog.tsx`, `api/services/recommend_service.py` | `wouldCreateDependencyCycle()`, `hasUnmetPrerequisite()`, `computeNextRecurrenceDeadline()`, `RecommendTasksService`, `AiRecommendDialog`, `PrerequisiteOverrideDialog` | Memetakan dependensi asiklik `Task`, override konfirmasi eksplisit, pengulangan periodik, dan rekomendasi AI berprinsip HITL (`5/mnt`) |
| **Versi PDF, Riwayat Aktivitas, Ekspor, dan i18n** | `api/services/pdf_service.py`, `rag_service.py`, `web/lib/activity/log-activity.ts`, `export-user-data.ts`, `web/lib/supabase/fetch-export-data.ts`, `web/app/riwayat-aktivitas/`, `web/lib/i18n/translations.ts`, `web/components/providers/app-preferences-provider.tsx` | `bump_version`, `versi_dokumen`, `logUserActivity()`, `buildPortableJsonExport()`, `buildPortableCsvExport()`, `ActivityExportView`, `getTranslation()`, `useLanguage()` | Menandai riwayat chat versi lama (`Document` dan `ChatMessage`), menyimpan `ActivityLog`, mengekspor data portabel bebas vektor/rahasia, dan melayani terjemahan `id`/`en` |

# 9. Sumber acuan

- [`docs/design/DPPL.md`](../design/DPPL.md): diagram layanan, ERD 13 tabel, kamus data, aturan autentikasi, RLS, Optimistic Locking, serta pembagian tanggung jawab frontend/backend (`SKPL/DPPL v1.4` dipertahankan sebagai arsip historis `v1.2.0`).
- [`docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`](Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md): DFD Level 0/1, PSPEC, Decision Table `DT-01`–`DT-06`, dan Webpage Navigation Map `v2.0`.
- [`docs/requirements/SKPL.md`](../requirements/SKPL.md): aktor, 22 use case, 87 `FR-*`, 54 `NFR-*`, `BR-01`–`BR-21` (dan usulan `BR-22`–`BR-25`), serta aturan domain.
- `backend/supabase/queries/verifikasi_crud_dan_rls.sql`: skrip verifikasi `INSERT`, `SELECT`, constraint, dan isolasi RLS basis data (`v1.2.0`, mencakup 6 tabel awal).
- [`docs/testing/DUPL.md`](../testing/DUPL.md) dan [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md): bukti pengujian lokal aktual (`209` uji unit) dan status verifikasi live yang masih `Pending Live Verification`.
- [`docs/panduan/.cursorrules`](../panduan/.cursorrules): standar arsitektur PahaMIn yang menjadi batas implementasi.
