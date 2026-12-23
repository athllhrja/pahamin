export interface LandingNavLink {
  label: string;
  href: string;
}

export interface LandingNavCta {
  label: string;
  href: string;
}

export interface LandingHeroContent {
  headingLineOne: string;
  headingLineTwo: string;
  headingLineThreePrefix: string;
  headingLineThreeAccent: string;
  subtext: string;
  cta: LandingNavCta;
}

export type HeroPillIconVariant = "user" | "check" | "none";

export interface HeroPillItem {
  id: string;
  label: string;
  icon: HeroPillIconVariant;
}

export interface HeroFloatingIconItem {
  id: string;
  src: string;
  alt: string;
}

export interface LandingHeroVisualContent {
  laptopSrc: string;
  laptopAlt: string;
  pills: HeroPillItem[];
  floatingIcons: HeroFloatingIconItem[];
}

export type FeatureCardShadowVariant = "warm" | "cool";

export interface LandingFeatureCardItem {
  id: string;
  title: string;
  description: string;
  shadowVariant: FeatureCardShadowVariant;
}

export type ShowcaseTabIconKey =
  | "graduationCap"
  | "clipboardList"
  | "barChart3"
  | "folderInput";

export interface ShowcaseTabItem {
  id: string;
  label: string;
  icon: ShowcaseTabIconKey;
}

export type TabletSidebarIconKey =
  | "squarePlus"
  | "layoutGrid"
  | "listChecks"
  | "messageSquare";

export interface TabletSidebarItem {
  id: string;
  label: string;
  icon: TabletSidebarIconKey;
  isActive?: boolean;
}

export interface TabletScreenContent {
  brand: string;
  navItems: TabletSidebarItem[];
  configLabel: string;
  configItem: TabletSidebarItem;
  conversationsLabel: string;
  conversations: string[];
  heroTitle: string;
  heroSubtitle: string;
  inputPlaceholder: string;
  addButtonLabel: string;
}

export interface LandingShowcaseContent {
  title: string;
  description: string;
  defaultTabId: string;
  tabs: ShowcaseTabItem[];
  tabletScreen: TabletScreenContent;
}

export interface LandingCtaContent {
  headingPrefix: string;
  headingGradient: string;
  headingSuffix: string;
  subtext: string;
}

export interface LandingContent {
  nav: {
    brand: string;
    logoSrc: string;
    logoAlt: string;
    links: LandingNavLink[];
    cta: LandingNavCta;
  };
  hero: LandingHeroContent;
  heroVisual: LandingHeroVisualContent;
  featureCards: LandingFeatureCardItem[];
  showcase: LandingShowcaseContent;
  cta: LandingCtaContent;
}

export const LANDING_CONTENT: LandingContent = {
  nav: {
    brand: "PahamIn",
    logoSrc: "/images/pahamin_header.svg",
    logoAlt: "Logo PahamIn",
    links: [
      { label: "Halaman", href: "#halaman" },
      { label: "Ringkasan", href: "#ringkasan" },
      { label: "FAQ", href: "#faq" },
    ],
    cta: {
      label: "Dapatkan gratis",
      href: "/register",
    },
  },
  hero: {
    headingLineOne: "Maksimalkan",
    headingLineTwo: "Produktivitas Belajarmu",
    headingLineThreePrefix: "bersama ",
    headingLineThreeAccent: "PahamIn",
    subtext:
      "Asisten cerdas untuk belajar dan produktivitas. Ringkas materi  dalam hitungan detik dan kelola prioritas tugasmu tanpa beban pikiran.",
    cta: {
      label: "Coba PahamIn",
      href: "/register",
    },
  },
  heroVisual: {
    laptopSrc: "/images/hero-laptop.png",
    laptopAlt: "Pratinjau antarmuka PahamIn di layar laptop",
    pills: [
      { id: "style", label: "Belajar Sesuai Gayamu", icon: "user" },
      { id: "matrix", label: "Matriks Waktu", icon: "none" },
      { id: "summary", label: "Materi Berhasil Diringkas", icon: "check" },
    ],
    floatingIcons: [
      { id: "excel", src: "/images/icon-excel.png", alt: "Ikon Excel" },
      { id: "app", src: "/images/icon-app.png", alt: "Ikon PahamIn" },
      { id: "word", src: "/images/icon-word.png", alt: "Ikon Word" },
      { id: "pdf", src: "/images/icon-pdf.png", alt: "Ikon PDF" },
      {
        id: "powerpoint",
        src: "/images/icon-powerpoint.png",
        alt: "Ikon PowerPoint",
      },
    ],
  },
  featureCards: [
    {
      id: "deadline",
      title: "Selamat Tinggal Deadline Mendadak",
      description:
        "Bingung mulai ngerjain tugas dari mana? Sistem PahamIn otomatis memilah tugasmu ke dalam matriks prioritas. Cukup kerjakan sesuai arahan, dan rasakan kelegaan saat to-do list mu bersih.",
      shadowVariant: "warm",
    },
    {
      id: "habit",
      title: "Bangun Habit Belajar yang Bikin Candu",
      description:
        "Jangan biarkan motivasimu turun. Lacak durasi belajarmu, pamerkan learning streak harianmu, dan lihat seberapa jauh kamu berkembang setiap harinya.",
      shadowVariant: "cool",
    },
  ],
  showcase: {
    title: "Pahami Materi Sulit dengan Gayamu Sendiri di Ruang Paham",
    description:
      "Pusing baca materi kuliah yang kaku? Tutor virtual PahamIn siap menyulapnya jadi penjelasan yang gampang dicerna. Pilih gaya penjelasannya pakai analogi sederhana, bahasa kasual, atau bedah bertahap.",
    defaultTabId: "manajemen-tugas",
    tabs: [
      {
        id: "tutor-virtual",
        label: "Tutor Virtual Adaptif",
        icon: "graduationCap",
      },
      {
        id: "manajemen-tugas",
        label: "Manajemen Tugas Otomatis",
        icon: "clipboardList",
      },
      {
        id: "statistik-akademik",
        label: "Statistik Akademik Personal",
        icon: "barChart3",
      },
      {
        id: "input-dokumen",
        label: "Kemudahan Input Dokumen",
        icon: "folderInput",
      },
    ],
    tabletScreen: {
      brand: "PahamIn",
      navItems: [
        { id: "notebook-baru", label: "Notebook baru", icon: "squarePlus" },
        {
          id: "ruang-paham",
          label: "Ruang Paham",
          icon: "layoutGrid",
          isActive: true,
        },
        { id: "matriks-tugas", label: "Matriks Tugas", icon: "listChecks" },
      ],
      configLabel: "Konfigurasi",
      configItem: { id: "chat", label: "Chat", icon: "messageSquare" },
      conversationsLabel: "Percakapan",
      conversations: [
        "Asisten Data Science Subm...",
        "Merapikan Teks dengan Au...",
        "Penjelasan Kode Python de...",
        "Saran Desain UI/UX Kampu...",
      ],
      heroTitle: "Sederhanakan Materimu",
      heroSubtitle: "Semua materi jadi lebih mudah dipahami di sini",
      inputPlaceholder: "Materi apa hari ini...",
      addButtonLabel: "Add +",
    },
  },
  cta: {
    headingPrefix: "Kendalikan ",
    headingGradient: "Waktumu",
    headingSuffix: " Sekarang.",
    subtext:
      "Tinggalkan stres akademik dan mulai nikmati produktivitas yang terus meningkat bersama PahamIn.",
  },
};
