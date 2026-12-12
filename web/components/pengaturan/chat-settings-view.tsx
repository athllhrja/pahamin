"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Coffee, Lightbulb, ListOrdered } from "lucide-react";
import { toast } from "sonner";
import { AppHeader } from "@/components/layout/app-header";
import {
  AppSidebar,
  type SidebarDocumentItem,
} from "@/components/layout/app-sidebar";
import { StyleOptionCard } from "@/components/pengaturan/style-option-card";
import {
  useRuangPahamStore,
  type ExplanationMode,
} from "@/lib/stores/ruang-paham-store";

const STYLE_OPTIONS: Array<{
  key: ExplanationMode;
  label: string;
  description: string;
  icon: typeof Coffee;
}> = [
  {
    key: "santai",
    label: "Santai",
    description: "Bahasa kasual dan mudah dicerna.",
    icon: Coffee,
  },
  {
    key: "analogi",
    label: "Analogi",
    description: "Konsep dijelaskan lewat perumpamaan sederhana.",
    icon: Lightbulb,
  },
  {
    key: "step-by-step",
    label: "Step-by-step",
    description: "Materi dibedah bertahap, satu langkah per satu.",
    icon: ListOrdered,
  },
];

interface ChatSettingsViewProps {
  userEmail: string;
  displayName: string;
  initialDocuments: SidebarDocumentItem[];
}

export function ChatSettingsView({
  userEmail,
  displayName,
  initialDocuments,
}: ChatSettingsViewProps) {
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeStyle = useRuangPahamStore((state) => state.activeStyle);
  const setActiveStyle = useRuangPahamStore((state) => state.setActiveStyle);

  const handleSelectStyle = (style: ExplanationMode) => {
    setActiveStyle(style);
    toast.success("Gaya penjelasan disimpan");
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f8fafc]">
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((prev) => !prev)}
        documents={initialDocuments}
        activeDocId={null}
        onSelectDoc={() => router.push("/ruang-paham")}
        onNewSession={() => router.push("/ruang-paham")}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader
          userEmail={userEmail}
          displayName={displayName}
          showBrand={isCollapsed}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="flex flex-1 flex-col items-center overflow-y-auto px-4 py-8 sm:px-6">
          <div className="w-full max-w-2xl rounded-[24px] border border-[#e5e7eb]/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.06)] sm:p-8">
            <h1 className="text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
              Gaya Penjelasan
            </h1>
            <p className="mt-1.5 text-sm text-[#6b7280]">
              Pilih cara PahamIn menjelaskan materi untukmu.
            </p>

            <div
              role="radiogroup"
              aria-label="Gaya Penjelasan"
              className="mt-6 flex flex-col gap-3"
            >
              {STYLE_OPTIONS.map((option) => (
                <StyleOptionCard
                  key={option.key}
                  label={option.label}
                  description={option.description}
                  icon={option.icon}
                  selected={activeStyle === option.key}
                  onSelect={() => handleSelectStyle(option.key)}
                />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
