"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AdminLogo } from "@/components/admin/AdminLogo";
import { LANDING_CONTENT, type LandingContent } from "@/content/landing";
import { cn } from "@/lib/utils";

interface NavbarProps {
  content?: LandingContent["nav"];
}

export function Navbar({ content = LANDING_CONTENT.nav }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { brand, logoSrc, logoAlt, links, cta } = content;

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <header className="relative z-30 flex w-full items-center justify-between px-6 py-6 md:px-10 lg:px-14">
      <div className="flex items-center gap-3">
        <AdminLogo className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-[#2563eb] shadow-xs">
          <Image
            src={logoSrc}
            alt={logoAlt}
            width={44}
            height={44}
            priority
            className="h-11 w-11 object-cover"
          />
        </AdminLogo>
        <Link
          href="/"
          className="rounded-xl text-[32px] leading-none font-bold tracking-tight text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {brand}
        </Link>
      </div>

      <div className="hidden items-center gap-8 md:flex">
        <nav aria-label="Navigasi utama" className="flex items-center gap-8">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-1 py-0.5 text-base font-medium text-[#374151] transition hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link
          href={cta.href}
          className="inline-flex items-center justify-center rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-5 py-2.5 text-sm font-semibold text-[#2563eb] shadow-xs transition hover:border-[#93c5fd] hover:bg-[#dbeafe] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {cta.label}
        </Link>
      </div>

      <button
        type="button"
        onClick={() => setIsMobileMenuOpen((prev) => !prev)}
        aria-label={isMobileMenuOpen ? "Tutup menu" : "Buka menu"}
        aria-expanded={isMobileMenuOpen}
        aria-controls="mobile-landing-nav"
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#e5e7eb] bg-white text-[#374151] shadow-xs transition hover:bg-[#f3f4f6] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:hidden"
      >
        {isMobileMenuOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <Menu className="h-5 w-5" />
        )}
      </button>

      <div
        id="mobile-landing-nav"
        inert={!isMobileMenuOpen}
        aria-hidden={!isMobileMenuOpen}
        className={cn(
          "absolute top-full right-6 left-6 z-40 origin-top rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-lg transition-[transform,opacity] duration-200 md:hidden",
          isMobileMenuOpen
            ? "pointer-events-auto scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0"
        )}
      >
        <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMobileMenu}
              className="rounded-lg px-3 py-2.5 text-base font-medium text-[#374151] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-3 border-t border-[#f3f4f6] pt-3">
          <Link
            href={cta.href}
            onClick={closeMobileMenu}
            className="flex w-full items-center justify-center rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-5 py-2.5 text-sm font-semibold text-[#2563eb] shadow-xs transition hover:border-[#93c5fd] hover:bg-[#dbeafe] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none"
          >
            {cta.label}
          </Link>
        </div>
      </div>
    </header>
  );
}
