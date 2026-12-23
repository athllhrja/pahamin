"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Loader2, LogOut, Menu, Settings, UserRound } from "lucide-react";
import { toast } from "sonner";
import { logoutUser } from "@/lib/authApi";
import { useUiStore } from "@/stores/use-ui-store";

interface NotificationItem {
  id: string;
  icon: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "welcome",
    icon: "👋",
    title: "Selamat datang di PahaMIn!",
    desc: "Mulai unggah materi PDF dan kelola prioritas tugasmu.",
    time: "Baru saja",
    read: false,
  },
  {
    id: "streak",
    icon: "🔥",
    title: "Pertahankan ritme belajarmu",
    desc: "Tanya materi di Ruang Paham hari ini untuk menjaga streak.",
    time: "1 jam lalu",
    read: true,
  },
];

interface AppHeaderProps {
  userEmail: string;
  displayName: string;
  title?: string;
  showBrand?: boolean;
  onOpenMobileMenu?: () => void;
}

export function AppHeader({
  userEmail,
  displayName,
  title = "PahamIn",
  showBrand = true,
  onOpenMobileMenu,
}: AppHeaderProps) {
  const router = useRouter();
  const toggleMobileNav = useUiStore((state) => state.toggleMobileNav);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((item) => !item.read).length;

  const initials = (displayName || userEmail || "U")
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setShowDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    setShowDropdown(false);
    await logoutUser();
    toast.success("Anda telah keluar dari akun.");
    router.replace("/login");
  };

  return (
    <header className="relative z-30 flex h-16 shrink-0 items-center justify-between border-b border-[#e5e7eb]/70 bg-white/85 px-4 backdrop-blur-xs sm:px-6 dark:border-border dark:bg-card/90">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={toggleMobileNav}
          aria-label="Buka menu navigasi"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#4b5563] transition hover:bg-[#f3f4f6] md:hidden dark:text-foreground dark:hover:bg-accent"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="truncate text-xl font-bold tracking-tight text-[#2563eb]">{title}</div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            aria-label="Notifikasi"
            onClick={() => { setShowNotifications((prev) => !prev); setShowDropdown(false); }}
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute top-11 right-0 z-50 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-[#e5e7eb] bg-white p-3 shadow-lg dark:border-border dark:bg-card">
              <div className="mb-2 flex items-center justify-between px-2">
                <span className="text-sm font-semibold text-[#111827] dark:text-foreground">Notifikasi</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
                    className="cursor-pointer text-xs font-medium text-[#2563eb] hover:underline"
                  >
                    Tandai semua dibaca
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                {notifications.map((item) => (
                  <div key={item.id} className={`flex items-start gap-3 rounded-xl p-2.5 text-xs ${item.read ? "bg-white dark:bg-card" : "bg-[#eff6ff]/70 dark:bg-accent/50"}`}>
                    <span className="text-base">{item.icon}</span>
                    <div className="flex flex-1 flex-col">
                      <span className="font-semibold text-[#111827] dark:text-foreground">{item.title}</span>
                      <span className="mt-0.5 text-[#6b7280] dark:text-muted-foreground">{item.desc}</span>
                      <span className="mt-1 text-[11px] text-[#9ca3af]">{item.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => {
              setShowDropdown((prev) => !prev);
              setShowNotifications(false);
            }}
            aria-label="Menu profil"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#2563eb] text-xs font-bold text-white shadow-xs transition hover:bg-[#1d4ed8]"
          >
            {initials}
          </button>

          {showDropdown && (
            <div className="absolute top-11 right-0 z-50 w-52 rounded-xl border border-[#e5e7eb] bg-white p-1.5 shadow-lg dark:border-border dark:bg-card">
              <div className="border-b border-[#f3f4f6] px-3 py-2 dark:border-border">
                <p className="truncate text-xs font-semibold text-[#111827] dark:text-foreground">{displayName}</p>
                <p className="truncate text-[11px] text-[#6b7280] dark:text-muted-foreground">{userEmail}</p>
              </div>
              <button
                type="button"
                onClick={() => { setShowDropdown(false); router.push("/profile"); }}
                className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#374151] transition hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-foreground dark:hover:bg-accent"
              >
                <UserRound className="h-4 w-4" />
                <span>Profil</span>
              </button>
              <button
                type="button"
                onClick={() => { setShowDropdown(false); router.push("/settings"); }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#374151] transition hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-foreground dark:hover:bg-accent"
              >
                <Settings className="h-4 w-4" />
                <span>Setelan &amp; bantuan</span>
              </button>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                {isLoggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                <span>{isLoggingOut ? "Keluar..." : "Keluar"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
