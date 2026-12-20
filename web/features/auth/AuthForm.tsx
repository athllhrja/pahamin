"use client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { login } from "@/lib/api";
import { authSchema } from "@backend/schemas";
import { reportError } from "@backend/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthForm() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(authSchema),
    defaultValues: { email: "", password: "" },
  });
  const submit = handleSubmit(async (value) => {
    try {
      await login(value);
      router.replace("/tugas");
      router.refresh();
    } catch (error) {
      toast.error(reportError(error, "login").message);
    }
  });
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="w-full max-w-md rounded-3xl bg-card p-8 shadow-xl">
        <h1 className="text-center text-3xl font-semibold text-primary">Login</h1>
        <p className="mb-6 mt-2 text-center">Selamat datang kembali!</p>
        <form onSubmit={submit} className="space-y-4" aria-busy={isSubmitting}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" {...register("email")} aria-invalid={!!errors.email} aria-describedby="email-error" />
            <p id="email-error" className="text-sm text-destructive">{errors.email?.message}</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Kata sandi</Label>
            <Input id="password" type="password" autoComplete="current-password" {...register("password")} aria-invalid={!!errors.password} aria-describedby="password-error" />
            <p id="password-error" className="text-sm text-destructive">{errors.password?.message}</p>
          </div>
          <Button className="w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Mohon tunggu…" : "Masuk"}
          </Button>
        </form>
      </section>
    </main>
  );
}
