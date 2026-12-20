"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Bug, ChevronDown, HelpCircle, MessageSquarePlus, Send } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { FeedbackHistoryPanel } from "@/components/settings/feedback-history-panel";
import { STATIC_FAQS } from "@/components/settings/settings-data";
import { feedbackSchema, type FeedbackFormInput } from "@/lib/schemas/settings";
import { createClient } from "@/lib/supabase/client";
import type { FeedbackEntry, FeedbackType } from "@/types/domain";

type HelpTab = "faq" | FeedbackType;

interface HelpViewProps {
  userId: string;
  userEmail: string;
  displayName: string;
  initialHistory: FeedbackEntry[];
}

export function HelpView({
  userId,
  userEmail,
  displayName,
  initialHistory,
}: HelpViewProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<HelpTab>("faq");
  const [openFaqId, setOpenFaqId] = useState<string | null>(STATIC_FAQS[0]?.id ?? null);
  const [history, setHistory] = useState<FeedbackEntry[]>(initialHistory);
  const [charCount, setCharCount] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormInput>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { jenis: "bug", isi: "" },
  });

  const handleSelectTab = (tab: HelpTab) => {
    setActiveTab(tab);
    if (tab === "bug" || tab === "feedback") {
      setValue("jenis", tab);
    }
  };

  const onSubmit = async (values: FeedbackFormInput) => {
    if (userId === "demo-user") {
      const demoEntry: FeedbackEntry = {
        umpan_balik_id: crypto.randomUUID(),
        jenis: values.jenis,
        isi: values.isi,
        dibuat_pada: new Date().toISOString(),
      };
      setHistory((prev) => [demoEntry, ...prev]);
      reset({ jenis: values.jenis, isi: "" });
      setCharCount(0);
      toast.success("Laporan tercatat (mode demo).");
      return;
    }

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("umpan_balik")
        .insert({ jenis: values.jenis, isi: values.isi })
        .select("umpan_balik_id, jenis, isi, dibuat_pada")
        .single();
      if (error || !data) {
        throw error ?? new Error("empty_feedback_response");
      }
      setHistory((prev) => [
        {
          umpan_balik_id: String(data.umpan_balik_id),
          jenis: data.jenis === "bug" ? "bug" : "feedback",
          isi: String(data.isi),
          dibuat_pada: String(data.dibuat_pada),
        },
        ...prev,
      ]);
      reset({ jenis: values.jenis, isi: "" });
      setCharCount(0);
      toast.success(
        values.jenis === "bug"
          ? "Laporan bug berhasil dikirim!"
          : "Feedback Anda berhasil dikirim!"
      );
    } catch (error) {
      console.error("gagal mengirim umpan balik", error);
      toast.error("Gagal mengirim laporan. Silakan coba lagi.");
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f8fafc] dark:bg-background">
      <AppSidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed((prev) => !prev)} documents={[]} activeDocId={null} onSelectDoc={() => {}} onNewSession={() => {}} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader userEmail={userEmail} displayName={displayName} />
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 md:px-8">
          <div className="mx-auto max-w-4xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[#111827] dark:text-foreground">Pusat Bantuan</h1>
                <p className="text-sm text-[#6b7280] dark:text-muted-foreground">FAQ penggunaan aplikasi, pelaporan bug, dan pengiriman feedback</p>
              </div>
              <Link href="/settings" className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5e7eb] bg-white px-3.5 py-2 text-xs font-medium text-[#374151] hover:bg-[#f3f4f6] dark:border-border dark:bg-card dark:text-foreground">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kembali ke Setelan</span>
              </Link>
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
              <button type="button" onClick={() => handleSelectTab("faq")} className={cn("inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition", activeTab === "faq" ? "bg-[#2563eb] text-white" : "border border-[#e5e7eb] bg-white text-[#4b5563] hover:bg-[#f3f4f6] dark:border-border dark:bg-card dark:text-foreground")}>
                <HelpCircle className="h-4 w-4" />
                <span>FAQ</span>
              </button>
              <button type="button" onClick={() => handleSelectTab("bug")} className={cn("inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition", activeTab === "bug" ? "bg-[#2563eb] text-white" : "border border-[#e5e7eb] bg-white text-[#4b5563] hover:bg-[#f3f4f6] dark:border-border dark:bg-card dark:text-foreground")}>
                <Bug className="h-4 w-4" />
                <span>Laporkan Bug</span>
              </button>
              <button type="button" onClick={() => handleSelectTab("feedback")} className={cn("inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition", activeTab === "feedback" ? "bg-[#2563eb] text-white" : "border border-[#e5e7eb] bg-white text-[#4b5563] hover:bg-[#f3f4f6] dark:border-border dark:bg-card dark:text-foreground")}>
                <MessageSquarePlus className="h-4 w-4" />
                <span>Kirim Feedback</span>
              </button>
            </div>

            {activeTab === "faq" ? (
              <div className="flex flex-col gap-3">
                {STATIC_FAQS.map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id} className="rounded-2xl border border-[#e5e7eb] bg-white shadow-xs dark:border-border dark:bg-card">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 p-5 text-left"
                      >
                        <span className="text-sm font-bold text-[#111827] dark:text-foreground">{item.question}</span>
                        <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#6b7280] transition-transform", isOpen && "rotate-180")} />
                      </button>
                      {isOpen && (
                        <p className="px-5 pb-5 text-sm leading-relaxed text-[#4b5563] dark:text-muted-foreground">{item.answer}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-xs lg:col-span-3 dark:border-border dark:bg-card">
                  <h2 className="mb-1 text-base font-bold text-[#111827] dark:text-foreground">
                    {activeTab === "bug" ? "Laporkan Bug Aplikasi" : "Kirim Saran & Feedback"}
                  </h2>
                  <p className="mb-4 text-xs text-[#6b7280] dark:text-muted-foreground">
                    {activeTab === "bug"
                      ? "Jelaskan langkah kejadian serta pesan kesalahan yang muncul."
                      : "Bagikan masukan fitur atau pengalaman belajar Anda di PahaMIn."}
                  </p>
                  <textarea
                    rows={6}
                    aria-label="Isi pesan umpan balik"
                    placeholder="Tuliskan rincian di sini (5–2000 karakter)..."
                    className="w-full rounded-xl border border-[#d1d5db] bg-[#f8fafc] p-3.5 text-sm text-[#111827] outline-none focus:border-[#2563eb] focus:bg-white dark:border-border dark:bg-background dark:text-foreground"
                    {...register("isi", {
                      onChange: (event) => setCharCount(event.target.value.length),
                    })}
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-[#6b7280]">{charCount} / 2000 karakter</span>
                    {errors.isi && <span className="text-xs text-red-600">{errors.isi.message}</span>}
                  </div>
                  <button type="submit" disabled={isSubmitting} className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60">
                    <Send className="h-3.5 w-3.5" />
                    <span>{isSubmitting ? "Mengirim..." : "Kirim Sekarang"}</span>
                  </button>
                </form>

                <FeedbackHistoryPanel history={history} />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
