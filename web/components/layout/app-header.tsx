"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Menu, Settings, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/providers/app-preferences-provider";
import { logoutUser } from "@/lib/authApi";
import { getTranslation } from "@/lib/i18n/translations";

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
  const { language } = useLanguage();
  const dict = getTranslation(language);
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
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowDropdown(false);
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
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
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label={dict.header.openMenu}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:hidden dark:text-foreground dark:hover:bg-accent"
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
            aria-expanded={showDropdown}
            aria-haspopup="menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#2563eb] text-xs font-bold text-white shadow-xs transition-[background-color,transform] duration-200 hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none active:scale-95"
          >
            {initials}
          </button>

          {showDropdown && (
            <div
              role="menu"
              aria-label="Menu akun"
              className="ui-pop absolute top-11 right-0 z-50 w-52 rounded-xl border border-[#e5e7eb] bg-white p-1.5 shadow-lg dark:border-border dark:bg-card"
            >
              <div className="border-b border-[#f3f4f6] px-3 py-2 dark:border-border">
                <p className="truncate text-xs font-semibold text-[#111827] dark:text-foreground">
                  {displayName}
                </p>
                <p className="truncate text-[11px] text-[#6b7280] dark:text-muted-foreground">
                  {userEmail}
                </p>
              </div>
              <Link
                href="/profile"
                role="menuitem"
                onClick={() => setShowDropdown(false)}
                className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#374151] transition hover:bg-[#f3f4f6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:text-foreground dark:hover:bg-accent"
              >
                <UserRound className="h-4 w-4" />
                <span>{dict.header.profile}</span>
              </Link>
              <Link
                href="/settings"
                role="menuitem"
                onClick={() => setShowDropdown(false)}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#374151] transition hover:bg-[#f3f4f6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:text-foreground dark:hover:bg-accent"
              >
                <Settings className="h-4 w-4" />
                <span>{dict.header.settingsHelp}</span>
              </Link>
              <button
                type="button"
                role="menuitem"
                disabled={isLoggingOut}
                onClick={() => void handleLogout()}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 transition hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-red-950/40"
              >
                {isLoggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                <span>{isLoggingOut ? dict.header.loggingOut : dict.header.logout}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
