"use client";

import { useRef, useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { loginAdmin } from "@/app/admin/actions";
import { AuthSubmitButton } from "@/components/auth/auth-field";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { adminLoginSchema } from "@/lib/schemas/admin";
import { cn } from "@/lib/utils";

export function AdminLoginForm() {
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { password: "" },
  });

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={handleSubmit(async (values) => {
        const formData = new FormData();
        formData.set("password", values.password);
        const message = await loginAdmin(formData);
        if (message) toast.error(message);
      })}
    >
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <PasswordInput
            {...field}
            id="admin-password"
            label="Password admin"
            error={fieldState.error?.message}
            disabled={formState.isSubmitting}
          />
        )}
      />
      <AuthSubmitButton
        disabled={formState.isSubmitting}
        isSubmitting={formState.isSubmitting}
        idleLabel="Masuk"
        loadingLabel="Memeriksa..."
      />
    </form>
  );
}

export function AdminLogo({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const [open, setOpen] = useState(false);
  const clicks = useRef({ count: 0, time: 0 });

  function handleClick() {
    const time = performance.now();
    const count =
      time - clicks.current.time > 1200 ? 1 : clicks.current.count + 1;
    clicks.current = { time, count: count % 5 };
    if (count === 5) setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        className={cn(
          className,
          "transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none"
        )}
        onClick={handleClick}
        aria-label="Logo PahaMIn"
      >
        {children}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="auth-light-surface rounded-[28px] bg-white px-6 py-8 sm:max-w-[460px] sm:px-9">
          <DialogTitle className="text-center text-2xl font-bold text-[#111827]">
            Masuk sebagai admin
          </DialogTitle>
          {open && <AdminLoginForm />}
        </DialogContent>
      </Dialog>
    </>
  );
}
