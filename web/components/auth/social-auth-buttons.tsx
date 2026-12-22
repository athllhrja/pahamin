"use client";

import type { OAuthProvider } from "@/lib/schemas/auth";

interface SocialAuthButtonsProps {
  onSelectProvider: (provider: OAuthProvider) => void;
}

const SOCIAL_BTN_CLASS =
  "flex h-12 w-12 cursor-pointer items-center justify-center rounded-[6px] border-[1.5px] border-[#7da2ff] bg-white transition hover:bg-[#f5f8ff]";

export function SocialAuthButtons({ onSelectProvider }: SocialAuthButtonsProps) {
  return (
    <div className="flex justify-center gap-3.5">
      <button
        type="button"
        onClick={() => onSelectProvider("google")}
        aria-label="Login dengan Google"
        className={SOCIAL_BTN_CLASS}
      >
        <img
          src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg"
          alt="Google"
          className="h-6 w-6"
        />
      </button>
      <button
        type="button"
        onClick={() => onSelectProvider("github")}
        aria-label="Login dengan GitHub"
        className={SOCIAL_BTN_CLASS}
      >
        <img
          src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg"
          alt="GitHub"
          className="h-6 w-6"
        />
      </button>
      <button
        type="button"
        onClick={() => onSelectProvider("azure")}
        aria-label="Login dengan Microsoft"
        className={SOCIAL_BTN_CLASS}
      >
        <svg viewBox="0 0 21 21" aria-hidden="true" className="h-6 w-6">
          <rect x="1" y="1" width="9" height="9" fill="#f25022" />
          <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
          <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
          <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
        </svg>
      </button>
    </div>
  );
}
