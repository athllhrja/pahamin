import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChatSettingsView } from "@/components/pengaturan/chat-settings-view";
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
        userEmail="mahasiswa@pahamin.id"
        displayName="Mahasiswa PahaMIn"
      />
    );
  }

  const { user } = await getAuthenticatedServerUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <ChatSettingsView
      userEmail={user.email}
      displayName={user.displayName}
    />
  );
}
