"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { taskSchema, type TaskInput } from "@backend/schemas";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function TaskForm({ onSave }: { onSave: (value: TaskInput) => Promise<boolean> }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<TaskInput>({
    resolver: zodResolver(taskSchema),
    defaultValues: { judul: "", mendesak: true, penting: true },
  });
  return (
    <form className="space-y-4" onSubmit={handleSubmit(async (value) => {
      if (await onSave(value)) reset();
    })}>
      <div className="space-y-2">
        <Label htmlFor="task-title">Judul tugas</Label>
        <Input id="task-title" {...register("judul")} maxLength={150} aria-invalid={!!errors.judul} aria-describedby="title-error" />
        <p id="title-error" className="text-sm text-destructive">{errors.judul?.message}</p>
      </div>
      <div className="flex gap-4">
        <label className="flex gap-2"><input type="checkbox" {...register("mendesak")} />Mendesak</label>
        <label className="flex gap-2"><input type="checkbox" {...register("penting")} />Penting</label>
      </div>
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Menyimpan…" : "Tambah tugas"}</Button>
    </form>
  );
}
