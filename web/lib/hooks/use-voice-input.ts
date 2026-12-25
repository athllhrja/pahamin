"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

interface SpeechRecognitionErrorInfo {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult:
    | ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null;
  onerror: ((event: SpeechRecognitionErrorInfo) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") {
    return null;
  }
  const win = window as unknown as Record<string, unknown>;
  const ctor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
  return typeof ctor === "function"
    ? (ctor as SpeechRecognitionConstructor)
    : null;
}

export function useVoiceInput(
  isRecording: boolean,
  onSetRecording: (recording: boolean) => void,
  onTranscript: (transcript: string) => void
) {
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
    };
  }, []);

  const toggleVoice = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
      onSetRecording(false);
      return;
    }

    const SpeechCtor = getSpeechRecognitionConstructor();
    if (!SpeechCtor) {
      toast.info("Browser ini belum mendukung dikte suara.");
      return;
    }

    const recognition = new SpeechCtor();
    recognition.lang = "id-ID";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      if (transcript) {
        onTranscript(transcript);
      }
    };
    recognition.onerror = (event) => {
      console.error("Gagal memproses input suara:", event.error ?? "unknown");
      toast.error("Gagal memproses input suara. Coba lagi.");
      recognitionRef.current = null;
      onSetRecording(false);
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      onSetRecording(false);
    };

    try {
      recognitionRef.current = recognition;
      onSetRecording(true);
      recognition.start();
    } catch (error: unknown) {
      console.error("Gagal memulai dikte suara:", error);
      recognitionRef.current = null;
      onSetRecording(false);
      toast.error("Gagal memulai dikte suara. Periksa izin mikrofon.");
    }
  };

  return { toggleVoice };
}
