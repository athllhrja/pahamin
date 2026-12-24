"use client";

import { useState, type ChangeEvent, type FocusEvent } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface PasswordInputProps {
  id: string;
  name: string;
  label: string;
  placeholder?: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  error?: string | null;
  autoComplete?: "current-password" | "new-password";
  disabled?: boolean;
}

export function PasswordInput({
  id,
  name,
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  autoComplete = "current-password",
  disabled = false,
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);
  const errorId = `${id}-error`;

  return (
    <div className="w-full">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div
        className={cn(
          "flex h-[58px] items-center rounded-xl border bg-[#f5f7fa] pr-3 pl-4 shadow-[0_2px_4px_rgba(0,0,0,0.04)] transition focus-within:bg-white",
          error
            ? "border-red-500 focus-within:border-red-500"
            : "border-[#cfd5df] focus-within:border-[#2563eb]"
        )}
      >
        <Lock className="mr-3 h-[18px] w-[18px] shrink-0 text-[#6b7280]" />
        <input
          id={id}
          name={name}
          type={isVisible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder ?? label}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="min-w-0 flex-1 bg-transparent pr-2 text-[14px] text-[#111827] placeholder-[#6b7280] outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-label={isVisible ? "Sembunyikan password" : "Tampilkan password"}
          aria-pressed={isVisible}
          disabled={disabled}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#6b7280] transition hover:bg-[#e5e7eb]/60 hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isVisible ? (
            <EyeOff className="h-[18px] w-[18px]" />
          ) : (
            <Eye className="h-[18px] w-[18px]" />
          )}
        </button>
      </div>
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
