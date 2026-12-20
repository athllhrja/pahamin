import type { ProfileFormInput } from "@/lib/schemas/profile";
import { createClient } from "@/lib/supabase/client";

export async function persistProfileChanges(
  userId: string,
  values: ProfileFormInput
): Promise<{ ok: boolean; message?: string }> {
  try {
    const supabase = createClient();
    const { error: authUpdateError } = await supabase.auth.updateUser({
      data: {
        full_name: values.fullName,
        username: values.username,
        phone: values.phone,
        bio: values.bio,
        institution: values.institution,
        major: values.major,
        semester: values.semester,
        city: values.city,
      },
    });
    if (authUpdateError) {
      console.error("gagal memperbarui metadata profil", authUpdateError);
      return { ok: false, message: "Gagal memperbarui profil pengguna." };
    }
    const { error: profileError } = await supabase
      .from("profil_pengguna")
      .update({ diperbarui_pada: new Date().toISOString() })
      .eq("user_id", userId);
    if (profileError) {
      console.error("gagal menyinkronkan tabel profil_pengguna", profileError);
      return { ok: false, message: "Gagal menyinkronkan data profil ke database." };
    }
    return { ok: true };
  } catch (err) {
    console.error("terjadi kendala saat menyimpan profil", err);
    return { ok: false, message: "Terjadi kendala saat menyimpan profil." };
  }
}

export async function signOutAccount(): Promise<{ ok: boolean }> {
  try {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("gagal keluar dari sesi", error);
      return { ok: false };
    }
    return { ok: true };
  } catch (err) {
    console.error("kendala logout akun", err);
    return { ok: false };
  }
}
