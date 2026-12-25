import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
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
  '(function(){try{var s=localStorage.getItem("pahamin-text-size");if(s==="small"||s==="normal"||s==="large"){document.documentElement.dataset.textSize=s;}}catch(e){console.error(e);}})();';

export const metadata: Metadata = {
  title: {
    default: "PahaMIn",
    template: "%s | PahaMIn",
  },
  description:
    "Asisten produktivitas terpadu untuk mengelola beban mental mahasiswa melalui Matriks Eisenhower dan Ruang Paham AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEXT_SIZE_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <AppPreferencesProvider>
          {children}
          <Toaster position="top-center" richColors />
        </AppPreferencesProvider>
      </body>
    </html>
  );
}