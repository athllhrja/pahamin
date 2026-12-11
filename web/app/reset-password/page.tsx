import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShellBackdrop } from "@/components/auth/auth-shell-backdrop";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Reset Password",
};

export default function ResetPasswordPage() {
  return (
    <AuthShellBackdrop>
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthShellBackdrop>
  );
}
