"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ThemeProvider } from "next-themes";
import type { LanguagePreference, TextSizePreference } from "@/types/domain";

const TEXT_SIZE_STORAGE_KEY = "pahamin-text-size";
const LANGUAGE_STORAGE_KEY = "pahamin-language";
const LANGUAGE_CHANGE_EVENT = "pahamin-language-change";

interface LanguageContextValue {
  language: LanguagePreference;
  setLanguage: (lang: LanguagePreference) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "id",
  setLanguage: () => {},
});

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

function readLocalLanguage(): LanguagePreference {
  if (typeof window === "undefined") return "id";
  try {
    return window.localStorage.getItem(LANGUAGE_STORAGE_KEY) === "en" ? "en" : "id";
  } catch {
    return "id";
  }
}

function subscribeLanguage(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
  };
}

export function applyTextSizePreference(size: TextSizePreference): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.textSize = size;
  try {
    window.localStorage.setItem(TEXT_SIZE_STORAGE_KEY, size);
  } catch (error) {
    console.error("gagal menyimpan ukuran teks lokal", error);
  }
}

export function applyLanguagePreference(language: LanguagePreference): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  } catch (error) {
    console.error("gagal menyimpan preferensi bahasa lokal", error);
  }
}

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(
    subscribeLanguage,
    readLocalLanguage,
    () => "id" as LanguagePreference
  );

  useEffect(() => {
    try {
      const savedSize = window.localStorage.getItem(TEXT_SIZE_STORAGE_KEY);
      if (savedSize === "small" || savedSize === "normal" || savedSize === "large") {
        document.documentElement.dataset.textSize = savedSize;
      }
      document.documentElement.lang = language;
    } catch (error) {
      console.error("gagal membaca preferensi lokal", error);
    }
  }, [language]);

  const setLanguage = useCallback((lang: LanguagePreference) => {
    applyLanguagePreference(lang);
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <LanguageContext.Provider value={{ language, setLanguage }}>
        {children}
      </LanguageContext.Provider>
    </ThemeProvider>
  );
}
