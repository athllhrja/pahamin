import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppPreferencesProvider } from "@/components/providers/app-preferences-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppPreferencesProvider>
          {children}
          <Toaster position="top-center" richColors />
        </AppPreferencesProvider>
      </body>
    </html>
  );
}