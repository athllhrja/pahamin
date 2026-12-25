# Class Diagram Aplikasi PahaMIn

Model kelas domain dan layanan, evaluasi kelengkapan dan kenormalan, serta kerangka kode implementasi (berdasarkan baseline `SKPL`/`DPPL v1.4` hingga Sprint 3).

# 1. Tujuan dan ruang lingkup

Laporan ini menyajikan class diagram PahaMIn berdasarkan model data dan rancangan layanan pada SKPL/DPPL v1.4 (diselaraskan dari baseline v1.3 hingga Sprint 3). Tujuannya adalah memperlihatkan kelas yang dikelola aplikasi, relasi antarkelas, multiplicity, atribut beserta tipe dan visibility, serta operasi yang disediakan kelas.

PahaMIn membantu mahasiswa mengelola prioritas tugas dengan Matriks Eisenhower dan memahami materi PDF melalui Ruang Paham berbasis RAG. Model mengikuti enam entitas aplikasi yang telah dirancang. Identitas akun dimiliki Supabase Auth; kelas layanan autentikasi ditampilkan sebagai integrasi eksternal.

Dokumen ini juga menilai kelengkapan diagram dan normalisasi model relasional, menyediakan kerangka deklarasi kode tanpa isi logika method, serta mendokumentasikan implementasi alur login (`IMK – kode – database`) pada aplikasi web.

## 1.1 Ruang lingkup dan notasi

Model mencakup identitas pengguna dari Supabase Auth, enam entitas data aplikasi, layanan autentikasi, tugas, dokumen, ringkasan, chat, profil, feedback, serta layanan backend RAG yang sudah dijelaskan DPPL. Kelas antarmuka seperti halaman login dan komponen UI tidak dimasukkan sebagai kelas domain karena merupakan komponen presentasi.

Notasi visibilitas UML:

- `+` publik: dapat dipanggil oleh lapisan lain melalui kontrak kelas.
- `-` privat: detail internal kelas, termasuk atribut domain.
- `#` terlindungi: untuk pewarisan bila diperlukan.
- `~` package: hanya untuk kelas dalam paket yang sama.

Tipe `UUID`, `DateTime`, `JsonObject`, dan `Vector768` adalah alias konseptual. Pada PostgreSQL, representasinya masing-masing `uuid`, `timestamptz`, `jsonb`, dan `vector(768)`.

## 1.2 Batas model

Diagram memisahkan kelas data domain dari kelas layanan dan tidak memasukkan halaman login atau komponen UI sebagai kelas domain. `auth.users` tetap diperlakukan sebagai layanan identitas eksternal, bukan tabel aplikasi.

# 2. Entitas dan tanggung jawab kelas

Enam kelas aplikasi bersesuaian dengan enam tabel pada ERD DPPL. Operasi kelas menjelaskan perilaku domain atau layanan; operasi tersebut tidak berarti setiap method harus menjadi kolom atau fungsi database.

| Kelas | Tanggung jawab | Persistensi |
|---|---|---|
| `SupabaseAuthUser` | Identitas dan email akun yang dikelola layanan autentikasi. | `auth.users` milik Supabase |
| `UserProfile` | Preferensi dan cache streak belajar per pengguna. | `profil_pengguna` |
| `Task` | Kartu tugas, klasifikasi Eisenhower, posisi, dan status selesai. | `tugas` |
| `Document` | Metadata PDF, status pemrosesan, dan ringkasan. | `dokumen` |
| `DocumentChunk` | Potongan teks, halaman sumber, dan embedding. | `potongan_dokumen` |
| `ChatMessage` | Pertanyaan/jawaban per dokumen, urutan, dan rujukan sumber. | `pesan_chat` |
| `Feedback` | Laporan bug atau masukan pengguna. | `umpan_balik` |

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

    class Task {
        -UUID taskId
        -UUID userId
        -String judul
        -boolean mendesak
        -boolean penting
        -Date tenggat
        -boolean selesai
        -int posisi
        -DateTime dibuatPada
        -DateTime diperbaruiPada
        +UUID getTaskId()
        +String getJudul()
        +boolean isMendesak()
        +boolean isPenting()
        +Date getTenggat()
        +boolean isSelesai()
        +int getPosisi()
        +void updateJudul(String judul)
        +void updateTenggat(Date tenggat)
        +void pindahKeKuadran(boolean mendesak, boolean penting, int posisi)
        +void tandaiSelesai(boolean selesai)
    }

    class Document {
        -UUID documentId
        -UUID userId
        -String namaFile
        -String lokasiFile
        -long ukuranFile
        -int jumlahHalaman
        -DocumentStatus statusProses
        -String kodeError
        -String ringkasan
        -DateTime ringkasanDibuatPada
        -DateTime diprosesPada
        -DateTime dibuatPada
        +UUID getDocumentId()
        +String getNamaFile()
        +DocumentStatus getStatusProses()
        +String getRingkasan()
        +void mulaiPemrosesan(DateTime waktu)
        +void tandaiSiap(int jumlahHalaman, DateTime waktu)
        +void tandaiGagal(String kodeError)
        +void simpanRingkasan(String ringkasan, DateTime waktu)
    }

    class DocumentChunk {
        -UUID chunkId
        -UUID documentId
        -int urutan
        -int halaman
        -String isi
        -Vector768 embedding
        +UUID getChunkId()
        +int getHalaman()
        +String getIsi()
        +Vector768 getEmbedding()
    }

    class ChatMessage {
        -UUID messageId
        -UUID documentId
        -UUID userId
        -ChatRole peran
        -String isi
        -SourceReference[] sumber
        -int urutan
        -DateTime dibuatPada
        +UUID getMessageId()
        +ChatRole getPeran()
        +String getIsi()
        +SourceReference[] getSumber()
        +int getUrutan()
    }

    class Feedback {
        -UUID feedbackId
        -UUID userId
        -FeedbackType jenis
        -String isi
        -DateTime dibuatPada
        +UUID getFeedbackId()
        +FeedbackType getJenis()
        +String getIsi()
    }

    class DocumentStatus {
        <<enumeration>>
        PENDING
        PROCESSING
        READY
        FAILED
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
    SupabaseAuthUser "1" *-- "0..*" Task : memiliki
    SupabaseAuthUser "1" *-- "0..*" Document : memiliki
    SupabaseAuthUser "1" *-- "0..*" Feedback : mengirim
    Document "1" *-- "0..*" DocumentChunk : terdiri dari
    Document "1" *-- "0..*" ChatMessage : menyimpan riwayat
    ChatMessage "0..*" --> "0..*" SourceReference : merujuk
    Document --> DocumentStatus : status
    ChatMessage --> ChatRole : peran
    Feedback --> FeedbackType : jenis
```

`SupabaseAuthUser` adalah kelas eksternal yang dikelola Supabase Auth, bukan tabel buatan aplikasi. Relasi profil ditulis `0..1` untuk mengakomodasi masa pembuatan/backfill profil; DPPL menetapkan trigger untuk membuat profil saat akun baru terdaftar. Tugas, dokumen, dan feedback mengikuti kepemilikan pengguna. Potongan dan pesan mengikuti siklus hidup dokumen, sesuai kebijakan cascade pada DPPL.

`SourceReference` adalah objek nilai yang disimpan dalam `pesan_chat.sumber` sebagai JSONB. Rujukan potongan tidak dimodelkan sebagai FK relasional langsung; validasi konsistensinya berada pada aturan database/layanan yang didokumentasikan DPPL.

# 4. Class diagram layanan

Diagram ini memperluas diagram layanan backend yang telah ada di DPPL dengan layanan web untuk alur tugas, profil, feedback, dan login. Ini adalah pembagian tanggung jawab logis, bukan klaim bahwa semua kelas layanan sudah tersedia dalam kode.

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
        +Task createTask(CreateTaskInput input)
        +Task[] listTasks(UUID userId)
        +Task moveTask(UUID taskId, boolean mendesak, boolean penting, int posisi)
        +Task completeTask(UUID taskId, boolean selesai)
        +Task updateTask(UUID taskId, UpdateTaskInput input)
        +void deleteTask(UUID taskId)
    }

    class DocumentProcessingService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -OllamaClient ollamaClient
        -int maxUploadBytes
        -int maxPages
        +void process(UUID userId, UUID documentId)
        -PageText[] extractPages(byte[] pdfBytes)
        -DocumentChunk[] splitIntoChunks(PageText[] pages)
        -void embedAndStore(UUID documentId, DocumentChunk[] chunks)
    }

    class SummaryService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -OllamaClient ollamaClient
        +SummaryResult getSummary(UUID userId, UUID documentId, boolean regenerate)
    }

    class RagChatService {
        -DocumentRepository documentRepository
        -ChunkRepository chunkRepository
        -ChatRepository chatRepository
        -OllamaClient ollamaClient
        -int topK
        -float similarityThreshold
        +ChatAnswer answer(UUID userId, UUID documentId, String question)
        -DocumentChunk[] retrieve(UUID documentId, Vector768 queryEmbedding)
        -String buildPrompt(DocumentChunk[] chunks, String question)
        -void saveConversation(ChatMessage userMessage, ChatMessage assistantMessage)
    }

    class ProfileService {
        -SupabaseClient dbClient
        +UserProfile getProfile(UUID userId)
        +UserProfile updatePreferences(UUID userId, JsonObject preferences)
        +LearningStatistics getLearningStatistics(UUID userId)
    }

    class FeedbackService {
        -SupabaseClient dbClient
        +Feedback submit(UUID userId, FeedbackType type, String content)
    }

    class OllamaClient {
        -String baseUrl
        -String embedModel
        -String chatModel
        +Vector768[] embed(String[] texts, boolean isQuery)
        +String generate(String prompt, GenerationOptions options)
        +JsonObject generateJson(String prompt, JsonObject schema)
    }

    class DocumentRepository {
        -SupabaseClient dbClient
        +Document getOwned(UUID userId, UUID documentId)
        +void updateStatus(UUID documentId, DocumentStatus status, String errorCode)
    }

    class TaskRepository {
        -SupabaseClient dbClient
        +Task insert(Task task)
        +Task[] listOwned(UUID userId)
        +Task update(Task task)
        +void deleteOwned(UUID userId, UUID taskId)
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

    AuthService ..> SupabaseAuthUser
    TaskService ..> TaskRepository
    TaskService ..> Task
    DocumentProcessingService ..> OllamaClient
    DocumentProcessingService ..> DocumentRepository
    DocumentProcessingService ..> ChunkRepository
    SummaryService ..> OllamaClient
    SummaryService ..> DocumentRepository
    SummaryService ..> ChunkRepository
    RagChatService ..> OllamaClient
    RagChatService ..> DocumentRepository
    RagChatService ..> ChunkRepository
    RagChatService ..> ChatRepository
    ProfileService ..> UserProfile
    FeedbackService ..> Feedback
```

Operasi CRUD dokumen, profil, dan feedback dapat dipanggil dari Next.js ke Supabase sesuai DPPL. Pemrosesan PDF, embedding, ringkasan, dan RAG tetap melalui FastAPI. Validasi otorisasi pemilik harus dilakukan pada setiap layanan yang menangani data pengguna.

# 5. Evaluasi kelengkapan class diagram

| Aspek | Hasil evaluasi | Tindak lanjut |
|---|---|---|
| Cakupan objek domain | Lengkap untuk enam entitas persistensi PahaMIn (`v1.4`) serta identitas Supabase Auth eksternal. | Pertahankan batas ini; jangan membuat kelas kuadran terpisah karena kuadran dihitung dari `mendesak` dan `penting`. |
| Atribut dan tipe | Atribut utama telah dipetakan dari kamus data DPPL; tipe UML diberi representasi yang sesuai dengan tipe SQL. | Pastikan perubahan schema tercermin di diagram dan kode. |
| Access modifier atribut | Atribut domain menggunakan `-` (private) agar perubahan dilakukan melalui operasi kelas. | Jangan membuka atribut langsung; validasi input pada service/API dan database. |
| Operasi dan access modifier | Operasi domain/service yang terlihat oleh pemanggil menggunakan `+`; operasi internal layanan menggunakan `-`. | Tambahkan operasi hanya ketika use case atau kebutuhan arsitektur membutuhkannya. |
| Relasi dan multiplicity | Relasi pemilik, dokumen-potongan, serta dokumen-pesan ditampilkan dengan jumlah objek. | Tinjau multiplicity profil bila semua akun lama sudah dijamin memiliki profil. |
| Relasi siklus hidup | Komposisi dipakai pada data turunan yang dihapus bersama pemilik/induk sesuai cascade dan keputusan retensi. | File Storage tetap memerlukan aksi penghapusan di service; komposisi database saja tidak menghapus objek Storage. |
| Enum dan nilai terbatas | Status dokumen, peran pesan, dan jenis feedback dimodelkan sebagai enumeration. | Samakan nilai enum aplikasi dengan constraint SQL dan payload API. |
| Batas lapisan | Kelas domain dipisahkan dari layanan dan repository; autentikasi eksternal diberi label. | Jangan mencampur komponen UI, ORM, dan entitas domain dalam satu kelas besar. |
| Fitur autentikasi | Alur login/register/logout tercakup melalui `AuthService` dan telah dihubungkan pada jalur IMK (`web/app/login`, `web/app/register`), kode proteksi sesi (`web/proxy.ts`), serta database Supabase (`auth.users` & `profil_pengguna`). | Verifikasi end-to-end dengan kredensial proyek Supabase aktif pada `web/.env.local`. |

# 6. Evaluasi kenormalan model data

Evaluasi normalisasi pada bagian ini diterapkan terhadap skema relasional basis data yang dirancang dalam DPPL dan direalisasikan melalui SQL. Evaluasi tersebut meninjau struktur atribut dan relasi antartabel, sedangkan class diagram UML digunakan untuk menggambarkan struktur kelas, atribut, operasi, serta hubungan antarkelas.

## 6.1 Bentuk Normal Pertama (1NF)

Kolom biasa menyimpan nilai bertipe tunggal. Ada dua pengecualian semi-terstruktur yang disengaja: `profil_pengguna.preferensi` menyimpan sekumpulan preferensi dalam JSONB dan `pesan_chat.sumber` menyimpan daftar rujukan sumber dalam JSONB. Jika setiap preferensi atau rujukan perlu dicari, dihubungkan dengan FK, atau dikelola sebagai baris mandiri, pisahkan menjadi tabel anak. Untuk kebutuhan saat ini, JSONB mengurangi perubahan schema dan integritas rujukan sumber ditangani oleh validasi tambahan.

## 6.2 Bentuk Normal Kedua (2NF)

Setiap tabel menggunakan primary key satu kolom. Atribut non-key bergantung pada seluruh primary key, sehingga tidak tampak ketergantungan parsial. Constraint unik seperti `(dokumen_id, urutan)` mengatur identitas urutan tanpa mengubah PK utama.

## 6.3 Bentuk Normal Ketiga (3NF)

Data tugas, dokumen, potongan, chat, dan feedback dipisah menurut entitas sehingga tidak terlihat ketergantungan transitif umum di antara atribut non-key. `pesan_chat.user_id` mengulang pemilik yang dapat diturunkan dari `dokumen_id`; pasangan FK `(dokumen_id, user_id)` sengaja menjaga agar pesan hanya terkait dengan dokumen milik pengguna yang sama dan mempermudah kebijakan akses.

`profil_pengguna.streak_belajar` adalah cache yang dihitung dari aktivitas chat, dan `dokumen.ringkasan` adalah hasil turunan yang disimpan agar mudah ditampilkan kembali. Keduanya merupakan denormalisasi yang disengaja demi performa/kemudahan; pembaruannya harus tetap sinkron dengan sumber data. Kuadran tugas tidak disimpan sebagai kolom terpisah karena dapat dihitung dari `mendesak` dan `penting`, sehingga tidak ada duplikasi nilai kuadran.

## 6.4 Kesimpulan normalisasi

Model relasional inti secara umum memenuhi 2NF dan 3NF dengan beberapa pilihan semi-terstruktur atau cache yang disengaja. Untuk mendekati 1NF secara ketat dan menguatkan integritas referensial, opsi lanjutan adalah membuat tabel `preferensi_pengguna` dan `sumber_pesan`; perubahan tersebut tidak wajib selama JSONB tetap tervalidasi dan kebutuhan query tidak memerlukan relasi per item.

## 7. Kerangka kode implementasi

Kerangka ini menggambarkan model domain frontend. Method sengaja hanya berupa deklarasi abstrak agar kontrak dan visibility terlihat tanpa mengisi logika method. Alias waktu harus disamakan dengan bentuk serialisasi yang dipilih aplikasi.

```typescript
export type UUID = string;
export type DateTime = string;
export type JsonObject = Record<string, unknown>;
export type Vector768 = readonly number[];

export type DocumentStatus = "PENDING" | "PROCESSING" | "READY" | "FAILED";
export type ChatRole = "user" | "assistant";
export type FeedbackType = "bug" | "feedback";

export interface SourceReference {
  chunkId: UUID;
  halaman: number;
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
    private judul: string,
    private mendesak: boolean,
    private penting: boolean,
    private selesai: boolean,
    private posisi: number,
    private readonly dibuatPada: DateTime,
    private diperbaruiPada: DateTime,
  ) {}

  public abstract getTaskId(): UUID;
  public abstract getJudul(): string;
  public abstract isMendesak(): boolean;
  public abstract isPenting(): boolean;
  public abstract isSelesai(): boolean;
  public abstract getPosisi(): number;
  public abstract updateJudul(judul: string): void;
  public abstract pindahKeKuadran(mendesak: boolean, penting: boolean, posisi: number): void;
  public abstract tandaiSelesai(selesai: boolean): void;
}

export abstract class Document {
  constructor(
    private readonly documentId: UUID,
    private readonly userId: UUID,
    private readonly namaFile: string,
    private readonly lokasiFile: string,
    private readonly ukuranFile: number,
    private jumlahHalaman: number | null,
    private statusProses: DocumentStatus,
    private kodeError: string | null,
    private ringkasan: string | null,
    private ringkasanDibuatPada: DateTime | null,
    private diprosesPada: DateTime | null,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getDocumentId(): UUID;
  public abstract getNamaFile(): string;
  public abstract getStatusProses(): DocumentStatus;
  public abstract getRingkasan(): string | null;
  public abstract mulaiPemrosesan(waktu: DateTime): void;
  public abstract tandaiSiap(jumlahHalaman: number, waktu: DateTime): void;
  public abstract tandaiGagal(kodeError: string): void;
  public abstract simpanRingkasan(ringkasan: string, waktu: DateTime): void;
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
    private readonly isi: string,
    private readonly dibuatPada: DateTime,
  ) {}

  public abstract getFeedbackId(): UUID;
  public abstract getJenis(): FeedbackType;
  public abstract getIsi(): string;
}

export interface CreateTaskInput {
  judul: string;
  mendesak: boolean;
  penting: boolean;
  tenggat?: string | null;
}

export interface UpdateTaskInput {
  judul?: string;
  mendesak?: boolean;
  penting?: boolean;
  tenggat?: string | null;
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

export abstract class OllamaClient {
  constructor(
    private readonly baseUrl: string,
    private readonly embedModel: string,
    private readonly chatModel: string,
  ) {}

  public abstract embed(texts: readonly string[], isQuery: boolean): Promise<readonly Vector768[]>;
  public abstract generate(prompt: string, options: GenerationOptions): Promise<string>;
  public abstract generateJson(prompt: string, schema: JsonObject): Promise<JsonObject>;
}

export abstract class DocumentRepository {
  constructor(private readonly dbClient: unknown) {}

  public abstract getOwned(userId: UUID, documentId: UUID): Promise<Document>;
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
  public abstract update(task: Task): Promise<Task>;
  public abstract deleteOwned(userId: UUID, taskId: UUID): Promise<void>;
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
  constructor(private readonly taskRepository: TaskRepository) {}

  public abstract createTask(input: CreateTaskInput): Promise<Task>;
  public abstract listTasks(userId: UUID): Promise<readonly Task[]>;
  public abstract moveTask(
    taskId: UUID,
    mendesak: boolean,
    penting: boolean,
    posisi: number,
  ): Promise<Task>;
  public abstract completeTask(taskId: UUID, selesai: boolean): Promise<Task>;
  public abstract updateTask(taskId: UUID, input: UpdateTaskInput): Promise<Task>;
  public abstract deleteTask(taskId: UUID): Promise<void>;
}

export abstract class DocumentProcessingService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly chunkRepository: ChunkRepository,
    private readonly ollamaClient: OllamaClient,
    private readonly maxUploadBytes: number,
    private readonly maxPages: number,
  ) {}

  public abstract process(userId: UUID, documentId: UUID): Promise<void>;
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
    private readonly ollamaClient: OllamaClient,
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
    private readonly ollamaClient: OllamaClient,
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

export abstract class ProfileService {
  constructor(private readonly dbClient: unknown) {}

  public abstract getProfile(userId: UUID): Promise<UserProfile>;
  public abstract updatePreferences(userId: UUID, preferences: JsonObject): Promise<UserProfile>;
  public abstract getLearningStatistics(userId: UUID): Promise<LearningStatistics>;
}

export abstract class FeedbackService {
  constructor(private readonly dbClient: unknown) {}

  public abstract submit(userId: UUID, type: FeedbackType, content: string): Promise<Feedback>;
}
```

Kelas domain dan signature di atas belum mengimplementasikan validasi, persistence, atau aturan bisnis. Implementasi kelak harus menggunakan pola validasi frontend proyek dan kontrak Supabase/FastAPI; tipe data dan aturan tabel tetap diverifikasi pada batas backend/database.

# 8. Implementasi dan integrasi alur login (IMK – kode – database)

Alur autentikasi PahaMIn telah diimplementasikan secara menyeluruh menghubungkan lapisan antarmuka pengguna (IMK), kode aplikasi Next.js App Router, dan database Supabase (`auth.users` serta 7 tabel domain `public` termasuk `admin_pahamin`):

1. **Lapisan IMK / Antarmuka (`web/app/login/page.tsx`, `web/app/register/page.tsx`, `web/components/auth/`):**
   - Mengikuti acuan visual ekspor Figma (`LOGIN.png`, `SIGN IN.png`) dan komponen modal autentikasi berbahasa Indonesia (`"Masuk"`, `"Selamat datang kembali!"`, `"Daftar"`, `"Ingat saya"`, `"Lupa password?"`, `"atau lanjutkan dengan"`) di atas latar belakang *shell* Ruang Paham yang diburamkan (`AuthShellBackdrop`).
   - Memakai validasi `react-hook-form` + `zodResolver` (`web/lib/schemas/auth.ts`) dan `validators.ts` dengan pesan gagal masuk yang netral (`"Email atau password salah"`) sesuai `NFR-SEC-05` agar tidak membocorkan keberadaan email pengguna, serta indikator kekuatan kata sandi (`PasswordStrengthChecklist`) yang tampil saat mengetik sandi pada `/register`.
2. **Lapisan Kode & Proteksi Sesi (`web/proxy.ts`, `web/lib/supabase/client.ts`, `web/lib/supabase/server.ts`):**
   - Form `LoginForm` memanggil `supabase.auth.signInWithPassword({ email, password })` dan `RegisterForm` memanggil `supabase.auth.signUp({ email, password, options: { data: { full_name, username } } })`.
   - `web/proxy.ts` (Next.js 16 Proxy) memverifikasi identitas pengguna pada sisi server melalui `supabase.auth.getUser()`, menyegarkan cookie sesi HTTP-only, mengalihkan pengguna tanpa sesi dari rute terlindungi (`/ruang-paham`, `/matrix`, `/profile`, `/settings`, `/pengaturan/chat`, `/bantuan`) ke `/login`, serta mengalihkan pengguna yang sudah masuk dari `/login` dan `/register` ke `/ruang-paham`.
   - Aksi keluar pada `AppHeader` dan `ProfileView` memanggil `supabase.auth.signOut()`, membersihkan sesi, dan mengarahkan pengguna kembali ke `/login`.
3. **Lapisan Database (`auth.users` & `public.profil_pengguna`, `dokumen`, `tugas`, `pesan_chat`, `umpan_balik`, `admin_pahamin`):**
   - Identitas `auth.users.id` menjadi kunci relasi `user_id` pada seluruh tabel domain dengan kebijakan *Row Level Security* (`auth.uid() = user_id`), sedangkan panel `/admin` diverifikasi lewat fungsi `akses_admin()` terhadap tabel `admin_pahamin`.
   - Saat pengguna masuk atau mendaftar, baris `profil_pengguna` disinkronkan (`upsert` pada `user_id`), dan halaman `/ruang-paham`, `/matrix`, serta `/profile` memuat data milik pengguna yang sedang aktif langsung dari Supabase PostgreSQL.

## 8.1 Sequence diagram alur login dan proteksi sesi (IMK – kode – database)

```mermaid
sequenceDiagram
    autonumber
    actor M as Mahasiswa
    participant UI as IMK / UI Layer<br/>(LoginForm & RegisterForm)
    participant ZOD as Kode Validasi & Client<br/>(Zod + Supabase Browser Client)
    participant PRX as Kode Server & Proxy<br/>(web/proxy.ts + Server Page)
    participant AUTH as Layanan Autentikasi<br/>(Supabase Auth / auth.users)
    participant DB as Database Aplikasi<br/>(PostgreSQL: profil_pengguna, dokumen, tugas)

    Note over M,DB: A. Alur Login (IMK -> Kode -> Database)
    M->>UI: Input email & password, klik tombol "Masuk"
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
            AUTH-->>ZOD: Kembalikan session (JWT access_token + refresh_token) & user
            ZOD->>DB: UPSERT public.profil_pengguna (user_id = auth.uid())
            DB-->>ZOD: Baris profil_pengguna tersinkronisasi (RLS: auth.uid() = user_id)
            ZOD-->>UI: Login sukses, simpan cookie sesi SSR
            UI->>PRX: Navigasi ke /ruang-paham + router.refresh()
        end
    end

    Note over M,DB: B. Verifikasi Sesi Server & Muat Data Terlindungi
    PRX->>AUTH: supabase.auth.getUser() (verifikasi JWT dari cookie)
    alt Sesi tidak ada / kedaluwarsa
        AUTH-->>PRX: user = null
        PRX-->>M: Redirect 307 ke /login?next=/ruang-paham
    else Sesi valid
        AUTH-->>PRX: user terverifikasi (id, email, user_metadata)
        PRX->>DB: SELECT dokumen_id, nama_file, status_proses FROM dokumen WHERE user_id = user.id
        DB-->>PRX: Daftar dokumen milik pengguna (difilter RLS)
        PRX-->>M: Render halaman Ruang Paham (/ruang-paham)
    end

    Note over M,DB: C. Alur Logout (Keluar)
    M->>UI: Klik "Keluar" pada menu profil (AppHeader / ProfileView)
    UI->>AUTH: supabase.auth.signOut()
    AUTH-->>UI: Hapus sesi & bersihkan cookie
    UI-->>M: Redirect ke /login
```

## 8.2 Pemetaan artefak per lapisan (IMK – kode – database)

| Lapisan | Berkas / Komponen | Method / Operasi Utama | Peran dalam Alur Login |
|---|---|---|---|
| **IMK (Antarmuka)** | `web/app/login/page.tsx`, `web/app/register/page.tsx`, `web/app/forgot-password/page.tsx`, `web/app/reset-password/page.tsx`, `web/components/auth/*` | `LoginPage()`, `RegisterPage()`, `ForgotPasswordPage()`, `ResetPasswordPage()`, `SocialAuthButtons()`, `AuthField()` | Menyajikan kartu modal autentikasi, pemulihan password, kekuatan kata sandi, serta tombol sosial (`Google`, `GitHub`, `Discord`) di atas *shell* Ruang Paham |
| **IMK (Form & Interaksi)** | `web/components/auth/login-form.tsx`, `register-form.tsx`, `forgot-password-form.tsx`, `reset-password-form.tsx` | `loginWithEmail()`, `registerUser()`, `requestForgotPassword()`, `resetPasswordWithToken()`, `handleOAuth()` | Menangani login/daftar email/password, lupa & atur ulang password (`?code=` / `token_hash`), pemanggilan OAuth PKCE (`google`, `github`, `discord`), dan feedback error netral |
| **Kode (Validasi & Klien)** | `web/lib/authApi.ts`, `web/lib/validators.ts`, `web/lib/schemas/auth.ts`, `web/lib/supabase/client.ts` | `touchUserProfile()`, `loginSchema`, `registerSchema`, `buildOAuthCallbackUrl()`, `createBrowserClient()` | Memvalidasi input klien, membangun callback `/auth/callback` berparameter `next` aman, menyinkronkan `profil_pengguna.diperbarui_pada` via `UPDATE`, dan berkomunikasi ke Supabase Auth |
| **Kode (Server & Proteksi)** | `web/proxy.ts`, `web/app/auth/callback/route.ts`, `web/lib/supabase/server.ts`, `web/app/ruang-paham/page.tsx` | `proxy(request)`, `GET()` callback, `supabase.auth.exchangeCodeForSession()`, `supabase.auth.getUser()` | Menukar kode PKCE OAuth menjadi cookie sesi, memvalidasi sesi JWT pada server, melindungi rute privat, dan menyegarkan cookie sesi |
| **Database (Auth & Tabel)** | `auth.users`, `public.profil_pengguna`, `public.dokumen`, `public.tugas` | `signInWithPassword()`, `signUp()`, `resetPasswordForEmail()`, `UPDATE(diperbarui_pada)`, kebijakan RLS `auth.uid() = user_id` | Memverifikasi kredensial, menyimpan/memperbarui profil pengguna tanpa melanggar column-level `GRANT`, dan mengisolasi data antar-akun |

## 8.3 Pemetaan implementasi alur RAG (`Gambar 6.1b` & `Gambar 6.2b` DPPL)

Selain alur autentikasi di atas, alur inti Ruang Paham pada DPPL Bab 6.1b (Unggah & Proses PDF) dan 6.2b (Tanya Materi Berbasis RAG) telah diintegrasikan lintas lapisan dan disatukan ke Zustand (`useRuangPahamStore`):

| Lapisan | Berkas / Komponen Aktual | Method / Operasi Utama | Kesesuaian Sequence Diagram |
|---|---|---|---|
| **IMK (Ruang Paham)** | `web/app/ruang-paham/page.tsx`, `web/components/ruang-paham/ruang-paham-view.tsx`, `chat-workspace.tsx`, `chat-composer.tsx`, `chat-message-list.tsx`, `active-document-bar.tsx`, `document-status-banner.tsx` | `RuangPahamView()`, `ActiveDocumentBar()`, `DocumentStatusBanner()`, `ChatWorkspace()` | Menampilkan status `PENDING`/`PROCESSING`/`READY`/`FAILED`, panel Ringkas Materi, quick prompt, mode `Chat \| Tugas`, sitasi tooltip `Halaman X`, dan label `Di luar cakupan materi` |
| **Kode Klien & State** | `web/lib/stores/ruang-paham-store.ts`, `web/lib/ai/ruang-paham-actions.ts`, `web/lib/ai/client.ts`, `web/lib/schemas/ruang-paham.ts` | `useRuangPahamStore`, `sendMessage()`, `refreshProcessingDocuments()`, `summarizeDocument()`, `fetchDocumentSnapshots()`, `waitUntilDocumentSettled()`, `sendChatQuestion()`, `deleteDocument()` | Menjalankan urutan `DD-03` (`INSERT` tanpa `status_proses` → Storage `dokumen-pdf` → `/api/ai/process`), polling 2 detik (`DD-05`), persistensi `activeStyle`, paginasi dokumen/chat, validasi Zod, dan penghapusan Storage sebelum DB (`DPPL 4.7`) |
| **Kode Gateway (`DD-01`)** | `web/lib/ai/csrf.ts`, `web/lib/ai/gateway.ts`, `web/app/api/ai/process/route.ts`, `summary/[document_id]/route.ts`, `chat/route.ts` | `validateCsrfRequestHeaders()`, `forwardAiRequest()` | Cek CSRF (`Origin` + `application/json`), autentikasi sesi SSR, meneruskan Bearer JWT, `X-Request-ID`, timeout 65 detik, dan `Cache-Control: no-store` |
| **Backend AI (FastAPI)** | `api/routers/documents.py`, `api/routers/chat.py`, `api/services/pdf_service.py`, `api/services/rag_service.py`, `api/clients/ai_client.py`, `api/clients/ollama_client.py`, `api/clients/gemini_client.py`, `api/clients/supabase_client.py`, `api/core/security.py` | `DocumentProcessingService`, `SummaryService`, `RagChatService`, `AiClient`, `OllamaClient`, `GeminiClient`, `SupabaseClient`, `LlmLimits` | Validasi isi PDF (`%PDF-`, `<= 5MB`, `<= 20` halaman), embedding `768d` (`nomic-embed-text` default / `gemini-embedding-001` opsional), pencarian top-5 `cari_potongan` (`threshold 0.65`), generasi `qwen2.5:3b` (atau `gemini-2.5-flash` cloud), `insufficient_context`, mode `PROCESS_PDF_SYNC`, `GET /llm/limits`, dan isolasi `404` (`DD-04`) |
| **Database (`pgvector` + RLS)** | `backend/supabase/migrations/202611180001` s.d. `202612250001_admin.sql` + Edge Function `admin-pengguna` | `dokumen`, `potongan_dokumen`, `pesan_chat`, `admin_pahamin`, `cari_potongan()`, `periksa_kuota_dokumen()`, `perbarui_streak_belajar()`, `akses_admin()`, `ringkasan_admin()` | Menegakkan kuota 10 dokumen, RLS via JWT pengguna (`DD-02`), indeks HNSW cosine, persistensi riwayat `pesan_chat`, update `streak_belajar` otomatis, serta fungsi RPC & Edge Function terisolasi untuk `/admin` |

## 8.4 Pemetaan modul tambahan (`v1.0.0` – integrasi `/admin`)

Pada Sprint 3 (beserta penyatuan Opsi B pasca-merge `5c5ae4a`, rilis cloud `v1.1.0`, polish aksesibilitas `8490972`, dan cabang integrasi `feat/admin-integration`), kesenjangan antara diagram layanan dengan implementasi frontend/backend ditutup melalui store Zustand terpusat, skema Zod, input tugas bahasa natural, panel admin `/admin`, dan migrasi `tenggat` + `admin`:

| Lapisan / Area | Berkas Implementasi Aktual | Kelas / Simbol Utama | Kesesuaian dengan Diagram |
|---|---|---|---|
| **Tipe & Shell Bersama** | `web/types/domain.ts`, `web/components/layout/workspace-shell.tsx`, `app-sidebar.tsx`, `sidebar-brand.tsx`, `sidebar-nav.tsx`, `sidebar-documents.tsx`, `app-header.tsx`, `header-notifications.tsx`, `Navbar.tsx`, `web/lib/stores/notification-store.ts`, `safe-storage.ts`, `web/lib/hooks/use-workspace-sidebar-actions.ts` | `WorkspaceShell`, `AppSidebar`, `SidebarBrand`, `SidebarNav`, `HeaderNotifications`, `useNotificationStore`, `safeLocalStorage`, `AdminLogo`, `MatrixTaskItem`, `UserPreferences`, `FeedbackEntry` | Kontrak domain bersama, navigasi `"Notebook baru"` langsung membuka sesi kosong, notifikasi lonceng persisten lintas rute, dan akses `/admin` dari logo |
| **Panel Administrasi (`/admin`)** | `web/app/admin/page.tsx`, `actions.ts`, `user-actions.ts`, `web/components/admin/*`, `web/lib/supabase/admin.ts`, `web/lib/admin/demo.ts`, `web/lib/schemas/admin.ts`, `backend/supabase/migrations/202612250001_admin.sql`, `backend/supabase/functions/admin-pengguna/index.ts` | `AdminContent`, `AdminFilters`, `SummaryPanel`, `UsersPanel`, `FeedbackPanel`, `FeedbackStatus`, `LlmLimits`, `UserActions`, `loginAdmin()`, `logoutAdmin()`, `updateFeedbackStatus()` | Verifikasi admin lewat `akses_admin()`, pembersihan sesi `signOut({ scope: "local" })`, pembacaan batas model aktif via `GET /llm/limits`, moderasi `umpan_balik.status`, dan provisioning akun lewat Edge Function `admin-pengguna` |
| **Matriks Tugas & Parsing Tugas (`TaskService`)** | `web/lib/stores/matrix-store.ts`, `task-draft-store.ts`, `web/lib/supabase/fetch-tasks.ts`, `web/lib/tasks/*`, `web/app/api/tasks/*`, `web/lib/schemas/matrix.ts`, `web/components/matrix/*`, `web/components/tasks/*`, `web/lib/hooks/use-matrix-realtime.ts` | `useMatrixStore`, `useTaskDraftStore`, `forwardTaskRequest()`, `moveTaskInList()`, `QuadrantCard`, `TaskCard`, `MatrixComposer`, `ManualTaskForm`, `EditTaskPopover`, `DeleteTaskDialog` | Mengelola state global Zustand, internal scroll 2×2, `@hello-pangea/dnd`, parse/konfirmasi tugas bahasa natural + fallback lokal, dukungan `tenggat` (`202612240001`), Supabase Realtime, serta rollback optimistik |
| **Profil (`ProfileService`)** | `web/lib/schemas/profile.ts`, `web/lib/profile/profile-actions.ts`, `web/components/profile/profile-view.tsx`, `profile-stats-card.tsx` | `profileSchema`, `persistProfileChanges()`, `signOutAccount()` | Memisahkan validasi Zod (`react-hook-form`) dan mutasi Supabase dari tampilan |
| **Pengaturan, Gaya Chat & Bantuan (`FeedbackService`)** | `web/lib/schemas/settings.ts`, `web/components/providers/app-preferences-provider.tsx`, `web/app/pengaturan/chat/page.tsx`, `web/app/settings/page.tsx`, `web/app/bantuan/page.tsx`, `web/components/pengaturan/*`, `web/components/settings/*` | `preferencesSchema`, `parseUserPreferences()`, `feedbackSchema`, `ChatSettingsView`, `SettingsView`, `HelpView` | Mengelola gaya penjelasan `activeStyle` (`localStorage` sinkron ke Ruang Paham), `profil_pengguna.preferensi` (tema `next-themes`, ukuran teks, bahasa, notifikasi), FAQ statis, dan `umpan_balik` (`bug`/`feedback`) |
| **Keamanan & Pemodelan** | `web/next.config.ts`, `web/lib/schemas/auth.ts`, `api/core/security.py`, `docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`, `backend/supabase/queries/verifikasi_crud_dan_rls.sql`, `docs/qa/AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md` | `resolveSafeRedirectPath()`, `_prune_empty_buckets()`, `forwardTaskRequest()` | Menutup celah `nextPath`, CSRF `/api/tasks/*` + `getUser()`, security headers (`microphone=(self)`), membersihkan bucket rate limit, serta melengkapi DFD/PSPEC/Navigation Map & hasil audit Opsi B |

# 9. Sumber acuan

- `docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md`: diagram layanan, ERD, kamus data, aturan autentikasi, RLS, sequence diagram `6.1b` & `6.2b`, serta pembagian tanggung jawab frontend/backend.
- `docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`: DFD Level 0/1, PSPEC, Decision Table `BR-01`, dan Webpage Navigation Map aktual.
- `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md`: aktor, use case, kebutuhan fitur, dan aturan domain.
- `backend/supabase/queries/verifikasi_crud_dan_rls.sql`: skrip verifikasi `INSERT`, `SELECT`, constraint, dan isolasi RLS seluruh 6 tabel.
- `docs/qa/DUPL_PahaMIn_INTERCORP.md`: bukti pengujian dan conformance sequence diagram.
- `docs/panduan/.cursorrules`: standar arsitektur PahaMIn yang menjadi batas implementasi.
