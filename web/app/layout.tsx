import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { AppPreferencesProvider } from "@/components/providers/app-preferences-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const TEXT_SIZE_INIT_SCRIPT =
  '(function(){try{var s=localStorage.getItem("pahamin-text-size");if(s==="small"||s==="normal"||s==="large"){document.documentElement.dataset.textSize=s;}var l=localStorage.getItem("pahamin-language");if(l==="id"||l==="en"){document.documentElement.lang=l;}}catch(e){console.error(e);}})();';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://pahamin-web.vercel.app");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PahaMIn",
    template: "%s | PahaMIn",
  },
  description:
    "Asisten produktivitas terpadu untuk mengelola beban mental mahasiswa melalui Matriks Eisenhower dan Ruang Paham AI.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "PahaMIn",
    title: "PahaMIn — Partner Belajar Mahasiswa Indonesia",
    description:
      "Atur prioritas tugas dengan Matriks Eisenhower dan pahami materi PDF lewat asisten AI anti-halusinasi.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PahaMIn — Partner Belajar Mahasiswa Indonesia",
    description:
      "Atur prioritas tugas dengan Matriks Eisenhower dan pahami materi PDF lewat asisten AI anti-halusinasi.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Script id="pahamin-prefs-init" strategy="beforeInteractive">
          {TEXT_SIZE_INIT_SCRIPT}
        </Script>
        <AppPreferencesProvider>
          {children}
          <Toaster position="top-center" richColors />
        </AppPreferencesProvider>
      </body>
    </html>
  );
}