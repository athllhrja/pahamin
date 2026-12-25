import { Check, X } from "lucide-react";
import {
  evaluatePasswordRules,
  getPasswordStrength,
  type PasswordStrengthLevel,
} from "@/lib/validators";
import { cn } from "@/lib/utils";

const STRENGTH_BAR_STYLES: Record<PasswordStrengthLevel, string> = {
  lemah: "w-1/3 bg-red-500",
  sedang: "w-2/3 bg-amber-500",
  kuat: "w-full bg-emerald-500",
};

const STRENGTH_TEXT_STYLES: Record<PasswordStrengthLevel, string> = {
  lemah: "text-red-600",
  sedang: "text-amber-600",
  kuat: "text-emerald-600",
};

interface PasswordStrengthChecklistProps {
  password: string;
}

export function PasswordStrengthChecklist({
  password,
}: PasswordStrengthChecklistProps) {
  if (password.length === 0) {
    return null;
  }

  const rules = evaluatePasswordRules(password);
  const strength = getPasswordStrength(password);

  return (
    <div className="ui-pop mt-2 rounded-xl border border-[#e5e7eb] bg-[#f8fafc] p-3">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-medium text-[#6b7280]">Kekuatan password</span>
        <span
          className={cn(
            "font-semibold",
            STRENGTH_TEXT_STYLES[strength.level]
          )}
        >
          {strength.label}
        </span>
      </div>

      <div className="mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e5e7eb]">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            STRENGTH_BAR_STYLES[strength.level]
          )}
        />
      </div>

      <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              "flex items-center gap-1.5 text-xs",
              rule.passed ? "text-emerald-600" : "text-[#6b7280]"
            )}
          >
            {rule.passed ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : (
              <X className="h-3.5 w-3.5 shrink-0 text-[#9ca3af]" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
