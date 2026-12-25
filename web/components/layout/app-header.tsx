"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Menu, Settings, UserRound } from "lucide-react";
import { toast } from "sonner";
import { logoutUser } from "@/lib/authApi";

const HeaderNotifications = dynamic(
  () =>
    import("@/components/layout/header-notifications").then(
      (mod) => mod.HeaderNotifications
    ),
  { ssr: false }
);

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
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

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
      <div className="flex items-center gap-3">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka menu navigasi"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827] md:hidden dark:text-foreground dark:hover:bg-accent"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        <span
          className={
            showBrand
              ? "text-xl font-bold tracking-tight text-[#2563eb]"
              : "text-xl font-bold tracking-tight text-[#2563eb] md:hidden"
          }
        >
          {title}
        </span>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative" ref={notifRef}>
          <HeaderNotifications
            open={showNotifications}
            onToggle={() => {
              setShowNotifications((prev) => !prev);
              setShowDropdown(false);
            }}
          />
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => {
              setShowDropdown((prev) => !prev);
              setShowNotifications(false);
            }}
            aria-label="Menu profil"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#2563eb] text-xs font-bold text-white shadow-xs transition-all duration-200 hover:bg-[#1d4ed8] active:scale-95"
          >
            {initials}
          </button>

          {showDropdown && (
            <div className="ui-pop absolute top-11 right-0 z-50 w-52 rounded-xl border border-[#e5e7eb] bg-white p-1.5 shadow-lg dark:border-border dark:bg-card">
              <div className="border-b border-[#f3f4f6] px-3 py-2 dark:border-border">
                <p className="truncate text-xs font-semibold text-[#111827] dark:text-foreground">
                  {displayName}
                </p>
                <p className="truncate text-[11px] text-[#6b7280] dark:text-muted-foreground">
                  {userEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowDropdown(false);
                  router.push("/profile");
                }}
                className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#374151] transition hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-foreground dark:hover:bg-accent"
              >
                <UserRound className="h-4 w-4" />
                <span>Profil</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDropdown(false);
                  router.push("/settings");
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#374151] transition hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-foreground dark:hover:bg-accent"
              >
                <Settings className="h-4 w-4" />
                <span>Setelan &amp; bantuan</span>
              </button>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => void handleLogout()}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-red-950/40"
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
