export type AppLanguage = "id" | "en";

export interface TranslationDict {
  nav: {
    menuLabel: string;
    newSession: string;
    ruangPaham: string;
    matrix: string;
    academic: string;
    calendar: string;
    productivity: string;
    history: string;
    configuration: string;
    chat: string;
  };
  header: {
    openMenu: string;
    profile: string;
    settingsHelp: string;
    logout: string;
    loggingOut: string;
  };
  common: {
    all: string;
    active: string;
    completed: string;
    archived: string;
    save: string;
    cancel: string;
    today: string;
  };
  matrix: {
    heading: string;
    searchPlaceholder: string;
    allCourses: string;
    noCourse: string;
    aiRecommend: string;
    doneSuffix: string;
  };
  calendar: {
    title: string;
    subtitle: string;
    addAgenda: string;
    noItemsDay: string;
    warningPrefix: string;
  };
  productivity: {
    title: string;
    subtitle: string;
    onTime: string;
    late: string;
    onTimeRatio: string;
    activeOverdue: string;
    quadrantDist: string;
    weeklyTitle: string;
  };
  history: {
    title: string;
    subtitle: string;
    exportTitle: string;
    exportDesc: string;
    downloadJson: string;
    downloadCsv: string;
    privacyNote: string;
    timelineTitle: string;
    noActivities: string;
  };
  settings: {
    title: string;
    subtitle: string;
    preferencesGroup: string;
    helpGroup: string;
    faqFeedback: string;
    themeTitle: string;
    textSizeTitle: string;
    languageTitle: string;
    notificationsTitle: string;
    chatStyleTitle: string;
    navTheme: string;
    navTextSize: string;
    navLanguage: string;
    navNotifications: string;
    navChatStyle: string;
    savedToast: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationDict> = {
  id: {
    nav: {
      menuLabel: "Menu utama",
      newSession: "Notebook baru",
      ruangPaham: "Ruang Paham",
      matrix: "Matriks Tugas",
      academic: "Mata Kuliah",
      calendar: "Kalender Akademik",
      productivity: "Produktivitas",
      history: "Riwayat & Ekspor",
      configuration: "Konfigurasi",
      chat: "Chat",
    },
    header: {
      openMenu: "Buka menu navigasi",
      profile: "Profil",
      settingsHelp: "Setelan & bantuan",
      logout: "Keluar",
      loggingOut: "Keluar…",
    },
    common: {
      all: "Semua",
      active: "Aktif",
      completed: "Selesai",
      archived: "Arsip",
      save: "Simpan",
      cancel: "Batal",
      today: "Hari Ini",
    },
    matrix: {
      heading: "Matriks Tugas Eisenhower",
      searchPlaceholder: "Cari tugas…",
      allCourses: "Semua Mata Kuliah",
      noCourse: "Tanpa Mata Kuliah",
      aiRecommend: "Saran AI",
      doneSuffix: "selesai",
    },
    calendar: {
      title: "Kalender Akademik",
      subtitle: "Jadwal kuliah, ujian (UTS/UAS), dan tenggat tugas zona WIB",
      addAgenda: "Tambah Agenda",
      noItemsDay: "Tidak ada agenda atau tenggat pada tanggal ini.",
      warningPrefix: "Peringatan beban:",
    },
    productivity: {
      title: "Rekap Produktivitas",
      subtitle: "Ketepatan tenggat (WIB), tugas aktif terlambat, dan distribusi Eisenhower",
      onTime: "Selesai Tepat Waktu",
      late: "Selesai Terlambat",
      onTimeRatio: "Rasio Tepat Waktu",
      activeOverdue: "Aktif Terlambat Saat Ini",
      quadrantDist: "Distribusi Kuadran Eisenhower",
      weeklyTitle: "Analisis Beban Tugas Mingguan (7 Hari)",
    },
    history: {
      title: "Riwayat Aktivitas & Ekspor Data",
      subtitle: "Jejak aktivitas akun dan ekspor portabel dalam format JSON atau CSV",
      exportTitle: "Ekspor Data Portabel",
      exportDesc: "Unduh salinan tugas, agenda akademik, semester, mata kuliah, metadata dokumen, dan log aktivitas Anda.",
      downloadJson: "Unduh JSON",
      downloadCsv: "Unduh CSV",
      privacyNote: "Demi keamanan, vektor embedding, potongan dokumen internal, dan token autentikasi tidak pernah disertakan.",
      timelineTitle: "Riwayat Aktivitas Terbaru",
      noActivities: "Belum ada catatan aktivitas yang tersimpan.",
    },
    settings: {
      title: "Setelan & Bantuan",
      subtitle: "Atur tampilan, gaya penjelasan AI, notifikasi, atau pusat bantuan",
      preferencesGroup: "Preferensi",
      helpGroup: "Bantuan",
      faqFeedback: "FAQ, Bug & Feedback",
      themeTitle: "Pilih Tema",
      textSizeTitle: "Ukuran Teks",
      languageTitle: "Bahasa Antarmuka",
      notificationsTitle: "Preferensi Notifikasi",
      chatStyleTitle: "Gaya Penjelasan AI",
      navTheme: "Tema",
      navTextSize: "Ukuran Teks",
      navLanguage: "Bahasa",
      navNotifications: "Notifikasi",
      navChatStyle: "Gaya Penjelasan AI",
      savedToast: "Preferensi tersimpan.",
    },
  },
  en: {
    nav: {
      menuLabel: "Main navigation",
      newSession: "New notebook",
      ruangPaham: "Ruang Paham",
      matrix: "Task Matrix",
      academic: "Courses",
      calendar: "Academic Calendar",
      productivity: "Productivity",
      history: "History & Export",
      configuration: "Configuration",
      chat: "Chat",
    },
    header: {
      openMenu: "Open navigation menu",
      profile: "Profile",
      settingsHelp: "Settings & help",
      logout: "Sign out",
      loggingOut: "Signing out…",
    },
    common: {
      all: "All",
      active: "Active",
      completed: "Done",
      archived: "Archived",
      save: "Save",
      cancel: "Cancel",
      today: "Today",
    },
    matrix: {
      heading: "Eisenhower Task Matrix",
      searchPlaceholder: "Search tasks…",
      allCourses: "All Courses",
      noCourse: "No Course",
      aiRecommend: "AI Suggest",
      doneSuffix: "done",
    },
    calendar: {
      title: "Academic Calendar",
      subtitle: "Class schedules, exams (Midterm/Final), and task deadlines in WIB",
      addAgenda: "Add Agenda",
      noItemsDay: "No agenda items or deadlines on this date.",
      warningPrefix: "Workload warning:",
    },
    productivity: {
      title: "Productivity Summary",
      subtitle: "Deadline accuracy (WIB), overdue active tasks, and Eisenhower breakdown",
      onTime: "Completed On Time",
      late: "Completed Late",
      onTimeRatio: "On-Time Rate",
      activeOverdue: "Currently Overdue",
      quadrantDist: "Eisenhower Quadrant Distribution",
      weeklyTitle: "Weekly Task Workload Analysis (7 Days)",
    },
    history: {
      title: "Activity Log & Data Export",
      subtitle: "Account activity trail and portable export in JSON or CSV format",
      exportTitle: "Portable Data Export",
      exportDesc: "Download your tasks, academic agendas, semesters, courses, document metadata, and activity log.",
      downloadJson: "Download JSON",
      downloadCsv: "Download CSV",
      privacyNote: "For privacy and security, vector embeddings, internal document chunks, and auth tokens are excluded.",
      timelineTitle: "Recent Activity Timeline",
      noActivities: "No recorded activities yet.",
    },
    settings: {
      title: "Settings & Help",
      subtitle: "Customize appearance, AI explanation style, notifications, or help center",
      preferencesGroup: "Preferences",
      helpGroup: "Help",
      faqFeedback: "FAQ, Bug & Feedback",
      themeTitle: "Choose Theme",
      textSizeTitle: "Text Size",
      languageTitle: "Interface Language",
      notificationsTitle: "Notification Preferences",
      chatStyleTitle: "AI Explanation Style",
      navTheme: "Theme",
      navTextSize: "Text Size",
      navLanguage: "Language",
      navNotifications: "Notifications",
      navChatStyle: "AI Explanation Style",
      savedToast: "Preferences saved.",
    },
  },
};

export function getTranslation(lang: string | null | undefined): TranslationDict {
  return lang === "en" ? TRANSLATIONS.en : TRANSLATIONS.id;
}
