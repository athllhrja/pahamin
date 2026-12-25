"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { createUser, deleteUser } from "@/app/admin/user-actions";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { adminUserSchema, type AdminUser } from "@/lib/schemas/admin";

export function AddUser() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(adminUserSchema),
    defaultValues: { fullName: "", email: "", password: "" },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isSubmitting) return;
        if (!next) reset();
        setOpen(next);
      }}
    >
      <DialogTrigger
        render={
          <Button className="h-10 cursor-pointer bg-[#2563eb] text-white" />
        }
      >
        <UserPlus className="h-4 w-4" />
        Tambah pengguna
      </DialogTrigger>
      <DialogContent className="auth-light-surface rounded-[28px] bg-white p-6 text-[#111827] sm:max-w-[460px]">
        <DialogTitle className="text-xl font-bold">Tambah pengguna</DialogTitle>
        <form
          className="grid gap-4"
          noValidate
          onSubmit={handleSubmit(async (values) => {
            const data = new FormData();
            data.set("fullName", values.fullName);
            data.set("email", values.email);
            data.set("password", values.password);
            const message = await createUser(data);
            if (message) {
              toast.error(message);
              return;
            }
            setOpen(false);
            reset();
            router.replace("/admin?menu=pengguna");
            toast.success("Pengguna berhasil ditambahkan.");
          })}
        >
          <Label htmlFor="user-name">Nama lengkap</Label>
          <Input
            id="user-name"
            className="h-11"
            aria-invalid={Boolean(errors.fullName)}
            {...register("fullName")}
            disabled={isSubmitting}
          />
          {errors.fullName && (
            <p role="alert" className="text-sm text-red-600">
              {errors.fullName.message}
            </p>
          )}
          <Label htmlFor="user-email">Email</Label>
          <Input
            id="user-email"
            type="email"
            className="h-11"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
            disabled={isSubmitting}
          />
          {errors.email && (
            <p role="alert" className="text-sm text-red-600">
              {errors.email.message}
            </p>
          )}
          <Controller
            name="password"
            control={control}
            render={({ field, fieldState }) => (
              <PasswordInput
                {...field}
                id="user-password"
                label="Password pengguna"
                autoComplete="new-password"
                disabled={isSubmitting}
                error={fieldState.error?.message}
              />
            )}
          />
          <p className="text-sm text-[#6b7280]">
            Minimal 8 karakter dengan huruf besar, huruf kecil, dan angka.
          </p>
          <Button
            disabled={isSubmitting}
            type="submit"
            className="h-11 cursor-pointer bg-[#2563eb] text-white"
          >
            {isSubmitting ? "Menyimpan..." : "Tambah pengguna"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteUser({ user }: { user: AdminUser }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const name = user.email || user.nama || user.id;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) setOpen(next);
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="cursor-pointer text-red-600"
          />
        }
        aria-label={`Hapus ${name}`}
      >
        <Trash2 className="h-4 w-4" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Hapus pengguna?</AlertDialogTitle>
        <AlertDialogDescription className="break-words">
          Akun {name}, tugas, dan umpan baliknya akan dihapus permanen.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const message = await deleteUser(user.id);
                if (message) {
                  toast.error(message);
                  return;
                }
                setOpen(false);
                toast.success("Pengguna berhasil dihapus.");
              })
            }
          >
            {pending ? "Menghapus..." : "Hapus pengguna"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
