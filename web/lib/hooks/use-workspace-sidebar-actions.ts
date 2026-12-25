"use client";

import { useRouter } from "next/navigation";
import type { DocumentItem } from "@/lib/stores/ruang-paham-store";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";

export function useWorkspaceSidebarActions(documents?: DocumentItem[]) {
  const router = useRouter();
  const storeDocuments = useRuangPahamStore((state) => state.documents);
  const selectDocument = useRuangPahamStore((state) => state.selectDocument);
  const startNewSession = useRuangPahamStore((state) => state.startNewSession);
  const resumeSession = useRuangPahamStore((state) => state.resumeSession);

  const sidebarDocuments =
    documents && documents.length > 0 ? documents : storeDocuments;

  const openDocument = (docId: string) => {
    void selectDocument(docId);
    router.push("/ruang-paham");
  };

  const openNewSession = () => {
    startNewSession();
    router.push("/ruang-paham");
  };

  return {
    sidebarDocuments,
    openDocument,
    openNewSession,
    openRuangPaham: resumeSession,
  };
}
