import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HelpView } from "@/components/settings/help-view";
import { fetchServerAiMode } from "@/lib/ai/server-limits";
import { getAuthenticatedServerUser } from "@/lib/supabase/server";
import type { FeedbackEntry } from "@/types/domain";

export const metadata: Metadata = {
  title: "Pusat Bantuan",
};

export default async function BantuanPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return (
      <HelpView
        userId="demo-user"
        userEmail="mahasiswa@pahamin.id"
        displayName="Mahasiswa PahaMIn"
        initialHistory={[]}
      />
    );
  }

  const { supabase, user } = await getAuthenticatedServerUser();

  if (!user) {
    redirect("/login");
  }

  const [sessionResult, feedbackResult] = await Promise.all([
    supabase.auth.getSession(),
    supabase
      .from("umpan_balik")
      .select("umpan_balik_id, jenis, isi, dibuat_pada")
      .eq("user_id", user.id)
      .order("dibuat_pada", { ascending: false })
      .limit(20),
  ]);

  const aiMode = await fetchServerAiMode(sessionResult.data.session?.access_token);
  const initialHistory: FeedbackEntry[] = (feedbackResult.data ?? []).map((row) => ({
    umpan_balik_id: String(row.umpan_balik_id),
    jenis: row.jenis === "bug" ? "bug" : "feedback",
    isi: String(row.isi),
    dibuat_pada: String(row.dibuat_pada),
  }));

  return (
    <HelpView
      userId={user.id}
      userEmail={user.email}
      displayName={user.displayName}
      initialHistory={initialHistory}
      aiMode={aiMode}
    />
  );
}
