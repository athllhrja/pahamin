import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HelpView } from "@/components/settings/help-view";
import { createClient } from "@/lib/supabase/server";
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

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const meta = user.user_metadata ?? {};
  const displayName =
    typeof meta.full_name === "string"
      ? meta.full_name
      : typeof meta.username === "string"
        ? meta.username
        : (user.email?.split("@")[0] ?? "Mahasiswa");

  const { data: rows } = await supabase
    .from("umpan_balik")
    .select("umpan_balik_id, jenis, isi, dibuat_pada")
    .eq("user_id", user.id)
    .order("dibuat_pada", { ascending: false })
    .limit(20);

  const initialHistory: FeedbackEntry[] = (rows ?? []).map((row) => ({
    umpan_balik_id: String(row.umpan_balik_id),
    jenis: row.jenis === "bug" ? "bug" : "feedback",
    isi: String(row.isi),
    dibuat_pada: String(row.dibuat_pada),
  }));

  return (
    <HelpView
      userId={user.id}
      userEmail={user.email ?? ""}
      displayName={displayName}
      initialHistory={initialHistory}
    />
  );
}
