"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GraduationCap, History, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ProfileStatsCard } from "@/components/profile/profile-stats-card";
import { persistProfileChanges, signOutAccount } from "@/lib/profile/profile-actions";
import { profileSchema, type ProfileFormInput } from "@/lib/schemas/profile";
import type { ProfileData } from "@/types/domain";

export type { ProfileData };

interface ProfileViewProps {
  userId: string;
  initialProfile: ProfileData;
}

export function ProfileView({ userId, initialProfile }: ProfileViewProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(
    initialProfile.fullName || initialProfile.username || "Mahasiswa"
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: initialProfile.fullName,
      username: initialProfile.username,
      phone: initialProfile.phone,
      bio: initialProfile.bio,
      institution: initialProfile.institution,
      major: initialProfile.major,
      semester: initialProfile.semester,
      city: initialProfile.city,
    },
  });

  const onSubmit = async (values: ProfileFormInput) => {
    const result = await persistProfileChanges(userId, values);
    if (!result.ok) {
      toast.error(result.message ?? "Gagal memperbarui profil pengguna.");
      return;
    }
    setDisplayName(values.fullName || values.username || "Mahasiswa");
    toast.success("Profil berhasil disimpan!");
    router.refresh();
  };

  const handleLogout = async () => {
    const result = await signOutAccount();
    if (!result.ok) {
      toast.error("Gagal keluar dari sesi. Silakan coba lagi.");
      return;
    }
    toast.success("Anda telah keluar dari akun.");
    router.replace("/login");
  };

  const inputClass =
    "w-full rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#2563eb] focus:bg-white dark:border-border dark:bg-background dark:text-foreground";

  return (
    <WorkspaceShell userEmail={initialProfile.email} displayName={displayName}>
      <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto max-w-5xl">
          <div className="ui-enter mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#111827] dark:text-foreground">Edit Profil</h1>
              <p className="text-sm text-[#6b7280] dark:text-muted-foreground">Kelola informasi akun dan preferensi belajarmu</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/riwayat-aktivitas" className="flex items-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#111827] shadow-2xs transition hover:bg-[#f3f4f6] dark:border-border dark:bg-card dark:text-foreground">
                <History className="h-4 w-4 text-[#2563eb]" />
                <span>Riwayat &amp; Ekspor Data</span>
              </Link>
              <button type="submit" disabled={isSubmitting} className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:bg-[#1d4ed8] active:scale-[0.98] disabled:opacity-60">
                <Save className="h-4 w-4" />
                <span>{isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}</span>
              </button>
            </div>
          </div>

          <div className="ui-enter ui-enter-delay-1 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="flex flex-col gap-6 lg:col-span-2">
              <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs sm:p-6 dark:border-border dark:bg-card">
                <div className="mb-4 flex items-center gap-2.5 border-b border-[#f3f4f6] pb-3 dark:border-border">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb] dark:bg-accent">
                    <UserRound className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-bold text-[#111827] dark:text-foreground">Identitas</h2>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-full-name" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">Nama Lengkap</label>
                    <input id="profile-full-name" type="text" {...register("fullName")} className={inputClass} />
                    {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="profile-username" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">Username</label>
                    <input id="profile-username" type="text" {...register("username")} className={inputClass} />
                    {errors.username && <p className="mt-1 text-xs text-red-600">{errors.username.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="profile-email" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">Email</label>
                    <input id="profile-email" type="email" value={initialProfile.email} disabled className="w-full cursor-not-allowed rounded-xl border border-[#e5e7eb] bg-[#f3f4f6] px-3.5 py-2 text-sm text-[#6b7280] dark:border-border dark:bg-muted dark:text-muted-foreground" />
                  </div>
                  <div>
                    <label htmlFor="profile-phone" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">Nomor Telepon</label>
                    <input id="profile-phone" type="text" {...register("phone")} className={inputClass} />
                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="profile-bio" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">Bio (Maksimal 120 karakter)</label>
                    <textarea id="profile-bio" rows={3} {...register("bio")} className={inputClass} />
                    {errors.bio && <p className="mt-1 text-xs text-red-600">{errors.bio.message}</p>}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs sm:p-6 dark:border-border dark:bg-card">
                <div className="mb-4 flex items-center justify-between border-b border-[#f3f4f6] pb-3 dark:border-border">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb] dark:bg-accent">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    <h2 className="text-sm font-bold text-[#111827] dark:text-foreground">Info Akademik</h2>
                  </div>
                  <span className="rounded-full border border-[#e5e7eb] px-2.5 py-0.5 text-[11px] text-[#6b7280] dark:border-border dark:text-muted-foreground">Opsional</span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-institution" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">Institusi / Universitas</label>
                    <input id="profile-institution" type="text" {...register("institution")} className={inputClass} />
                    {errors.institution && <p className="mt-1 text-xs text-red-600">{errors.institution.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="profile-major" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">Jurusan / Program Studi</label>
                    <input id="profile-major" type="text" {...register("major")} className={inputClass} />
                    {errors.major && <p className="mt-1 text-xs text-red-600">{errors.major.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="profile-semester" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">Semester / Tingkat</label>
                    <input id="profile-semester" type="text" {...register("semester")} className={inputClass} />
                    {errors.semester && <p className="mt-1 text-xs text-red-600">{errors.semester.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="profile-city" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">Kota / Domisili</label>
                    <input id="profile-city" type="text" {...register("city")} className={inputClass} />
                    {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>}
                  </div>
                </div>
              </div>
            </div>

            <ProfileStatsCard
              filesUploaded={initialProfile.filesUploaded}
              tasksCompleted={initialProfile.tasksCompleted}
              chatQuestionsCount={initialProfile.chatQuestionsCount ?? 0}
              streakCount={initialProfile.streakCount}
              isDemo={userId === "demo-user"}
              onLogout={() => void handleLogout()}
            />
          </div>
        </form>
      </main>
    </WorkspaceShell>
  );
}
