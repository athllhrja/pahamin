import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthFieldProps {
  id: string;
  name: string;
  type?: string;
  autoComplete?: string;
  label: string;
  placeholder: string;
  value: string;
  disabled: boolean;
  error: string | null;
  icon: ReactNode;
  onChange: (value: string) => void;
  onBlur?: () => void;
  errorChildren?: ReactNode;
}

export function AuthField({
  id,
  name,
  type = "text",
  autoComplete,
  label,
  placeholder,
  value,
  disabled,
  error,
  icon,
  onChange,
  onBlur,
  errorChildren,
}: AuthFieldProps) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div
        className={cn(
          "flex h-[58px] items-center rounded-xl border bg-[#f5f7fa] px-4 shadow-[0_2px_4px_rgba(0,0,0,0.04)] transition focus-within:bg-white",
          error
            ? "border-red-500 focus-within:border-red-500"
            : "border-[#cfd5df] focus-within:border-[#2563eb]"
        )}
      >
        {icon}
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className="w-full bg-transparent text-[14px] text-[#111827] placeholder-[#6b7280] outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-600">
          {error}
          {errorChildren}
        </p>
      )}
    </div>
  );
}

export function AuthErrorAlert({
  message,
  children,
}: {
  message: string | null;
  children?: ReactNode;
}) {
  if (!message) {
    return null;
  }
  return (
    <div
      role="alert"
      aria-live="polite"
      className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-600"
    >
      {message}
      {children}
    </div>
  );
}

interface AuthSubmitButtonProps {
  disabled: boolean;
  isSubmitting: boolean;
  idleLabel: string;
  loadingLabel: string;
  textSizeClass?: string;
}

export function AuthSubmitButton({
  disabled,
  isSubmitting,
  idleLabel,
  loadingLabel,
  textSizeClass = "text-[18px]",
}: AuthSubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled}
      aria-busy={isSubmitting}
      className={cn(
        "flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#2962ff] font-semibold text-white transition hover:bg-[#1f54e8] disabled:cursor-not-allowed disabled:opacity-60",
        textSizeClass
      )}
    >
      {isSubmitting ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>{loadingLabel}</span>
        </>
      ) : (
        idleLabel
      )}
    </button>
  );
}
