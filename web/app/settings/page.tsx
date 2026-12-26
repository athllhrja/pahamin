import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SettingsView, type SettingsSection } from "@/components/settings/settings-view";
import {
  parseChatStylePreference,
  parseReminderThresholdDays,
} from "@/lib/profile/preference-sync";
import { DEFAULT_PREFERENCES, parseUserPreferences } from "@/lib/schemas/settings";
import { getAuthenticatedServerUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Setelan & Bantuan",
};

function parseSettingsSection(value: string | undefined): SettingsSection {
  if (
    value === "theme" ||
    value === "textSize" ||
    value === "language" ||
    value === "notifications" ||
    value === "chatStyle"
  ) {
    return value;
  }
  return "theme";
}

interface SettingsPageProps {
  searchParams?: Promise<{ section?: string }>;
}

export default async function SettingsPage({
  searchParams,
}: SettingsPageProps) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const initialSection = parseSettingsSection(resolvedParams?.section);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return (
      <SettingsView
        userId="demo-user"
        userEmail="mahasiswa@pahamin.id"
        displayName="Mahasiswa PahaMIn"
        initialPreferences={DEFAULT_PREFERENCES}
        initialSection={initialSection}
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

  const initialPreferences = parseUserPreferences(profileRow?.preferensi);
  const initialChatStyle = parseChatStylePreference(profileRow?.preferensi);
  const initialReminderDays = parseReminderThresholdDays(profileRow?.preferensi);

  return (
    <SettingsView
      userId={user.id}
      userEmail={user.email}
      displayName={user.displayName}
      initialPreferences={initialPreferences}
      initialChatStyle={initialChatStyle}
      initialSection={initialSection}
      initialReminderDays={initialReminderDays}
    />
  );
}
