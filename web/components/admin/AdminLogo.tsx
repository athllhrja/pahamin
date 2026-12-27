"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { loginAdmin } from "@/app/admin/actions";
import { AuthSubmitButton } from "@/components/auth/auth-field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { adminLoginSchema } from "@/lib/schemas/admin";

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
