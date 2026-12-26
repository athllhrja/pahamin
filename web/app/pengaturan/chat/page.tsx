import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChatSettingsView } from "@/components/pengaturan/chat-settings-view";
import { parseChatStylePreference } from "@/lib/profile/preference-sync";
import { getAuthenticatedServerUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Pengaturan Chat",
};

export default async function ChatSettingsPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return (
      <ChatSettingsView
        userId="demo-user"
        userEmail="mahasiswa@pahamin.id"
        displayName="Mahasiswa PahaMIn"
        initialStyle="santai"
      />
    );
  }

  const { supabase, user } = await getAuthenticatedServerUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profileRow } = await supabase
    .from("profil_pengguna")
    .select("preferensi")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <ChatSettingsView
      userId={user.id}
      userEmail={user.email}
      displayName={user.displayName}
      initialStyle={parseChatStylePreference(profileRow?.preferensi)}
    />
  );
}
