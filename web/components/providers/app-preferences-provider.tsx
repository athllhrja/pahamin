"use client";

import { useEffect, type ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import type { TextSizePreference } from "@/types/domain";

const TEXT_SIZE_STORAGE_KEY = "pahamin-text-size";

export function applyTextSizePreference(size: TextSizePreference): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.textSize = size;
  try {
    window.localStorage.setItem(TEXT_SIZE_STORAGE_KEY, size);
  } catch (error) {
    console.error("gagal menyimpan ukuran teks lokal", error);
  }
}

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    try {
      const savedSize = window.localStorage.getItem(TEXT_SIZE_STORAGE_KEY);
      if (savedSize === "small" || savedSize === "normal" || savedSize === "large") {
        document.documentElement.dataset.textSize = savedSize;
      }
    } catch (error) {
      console.error("gagal membaca ukuran teks lokal", error);
    }
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}
