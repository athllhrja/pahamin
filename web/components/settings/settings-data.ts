import type {
  LanguagePreference,
  TextSizePreference,
  ThemePreference,
} from "@/types/domain";

export interface SelectOptionItem<T extends string> {
  value: T;
  label: string;
  description: string;
}

export const THEME_OPTIONS: Array<SelectOptionItem<ThemePreference>> = [
  {
    value: "light",
    label: "Terang (Light)",
    description: "Tampilan cerah standar sesuai desain utama PahaMIn.",
  },
  {
    value: "dark",
    label: "Gelap (Dark)",
    description: "Mengurangi silau layar saat belajar di malam hari.",
  },
  {
    value: "system",
    label: "Ikuti Sistem",
    description: "Otomatis mengikuti pengaturan tema perangkat Anda.",
  },
];

export const TEXT_SIZE_OPTIONS: Array<SelectOptionItem<TextSizePreference>> = [
  {
    value: "small",
    label: "Kecil",
    description: "Menampilkan lebih banyak baris teks dalam satu layar.",
  },
  {
    value: "normal",
    label: "Normal",
    description: "Ukuran baku yang seimbang untuk membaca dan mencatat.",
  },
  {
    value: "large",
    label: "Besar",
    description: "Meningkatkan keterbacaan teks pada paragraf dan tombol.",
  },
];

export const LANGUAGE_OPTIONS: Array<SelectOptionItem<LanguagePreference>> = [
  {
    value: "id",
    label: "Bahasa Indonesia",
    description: "Bahasa antarmuka utama dan respons standar Ruang Paham.",
  },
  {
    value: "en",
    label: "English (Preview)",
    description: "Menyimpan preferensi bahasa Inggris untuk pembaruan antarmuka berikutnya.",
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function buildFaqs(provider: "ollama" | "gemini" = "ollama"): FaqItem[] {
  const privacyAnswer =
    provider === "gemini"
      ? "Tidak. Seluruh tabel dan penyimpanan dokumen dilindungi Row Level Security (RLS) berbasis akun terautentikasi. Saat ini backend AI dikonfigurasi memakai Google Gemini Cloud (cuplikan materi hanya dikirim ke pihak ketiga setelah Anda menyetujui dialog AI Cloud)."
      : "Tidak. Seluruh tabel dan penyimpanan dokumen dilindungi Row Level Security (RLS) berbasis akun terautentikasi serta diproses menggunakan Ollama lokal melalui server gateway tanpa mengirim isi dokumen ke pihak ketiga.";

  return [
    {
      id: "pdf-limit",
      question: "Apa syarat berkas PDF yang bisa diproses di Ruang Paham?",
      answer:
        "Berkas harus berformat PDF valid dengan teks yang dapat diseleksi (minimal 100 karakter), ukuran maksimal 5 MB, dan sistem memproses hingga 20 halaman pertama. Setiap akun memiliki kuota maksimal 10 dokumen aktif.",
    },
    {
      id: "citations",
      question: "Mengapa asisten menjawab 'Informasi tersebut tidak ditemukan dalam materi.'?",
      answer:
        "Ruang Paham menjaga akurasi akademik (grounding). Bila pertanyaan Anda berada di luar isi dokumen atau tingkat kecocokan semantik berada di bawah ambang 0,65, asisten menolak mengarang jawaban.",
    },
    {
      id: "eisenhower",
      question: "Bagaimana cara kerja pengelompokan Matriks Eisenhower?",
      answer:
        "Tugas dikelompokkan dari atribut Mendesak dan Penting: Ya+Ya masuk Do, Tidak+Ya masuk Decide, Ya+Tidak masuk Delegate, dan Tidak+Tidak masuk Delete. Anda dapat menyeret kartu maupun memilih kuadran lewat dropdown untuk akses non-drag.",
    },
    {
      id: "privacy",
      question: "Apakah dokumen dan percakapan saya bisa dilihat pengguna lain?",
      answer: privacyAnswer,
    },
  ];
}

export const STATIC_FAQS: FaqItem[] = buildFaqs("ollama");
