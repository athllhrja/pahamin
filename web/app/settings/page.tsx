import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SettingsView } from "@/components/settings/settings-view";
import {
  DEFAULT_PREFERENCES,
  parseUserPreferences,
} from "@/lib/schemas/settings";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Setelan & Bantuan",
};

export default async function SettingsPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return (
      <SettingsView
        userId="demo-user"
        userEmail="mahasiswa@pahamin.id"
        displayName="Mahasiswa PahaMIn"
        initialPreferences={DEFAULT_PREFERENCES}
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

  const { data: profileRow } = await supabase
    .from("profil_pengguna")
    .select("preferensi")
    .eq("user_id", user.id)
    .maybeSingle();

  const initialPreferences = parseUserPreferences(profileRow?.preferensi);

  return (
    <SettingsView
      userId={user.id}
      userEmail={user.email ?? ""}
      displayName={displayName}
      initialPreferences={initialPreferences}
    />
  );
}
