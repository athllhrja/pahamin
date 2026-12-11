import type { Metadata } from "next";
import { AuthShellBackdrop } from "@/components/auth/auth-shell-backdrop";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShellBackdrop>
      <ForgotPasswordForm />
    </AuthShellBackdrop>
  );
}
