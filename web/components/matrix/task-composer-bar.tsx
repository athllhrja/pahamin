"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mic } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { getTaskQuadrant, QUADRANT_CONFIG } from "@/lib/matrix/quadrants";
import { taskFormSchema, type TaskFormInput } from "@/lib/schemas/matrix";

interface TaskComposerBarProps {
  onAddTask: (values: TaskFormInput) => Promise<void>;
}

export function TaskComposerBar({ onAddTask }: TaskComposerBarProps) {
  const [urgent, setUrgent] = useState(true);
  const [important, setImportant] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormInput>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: { judul: "", mendesak: true, penting: true },
  });

  const targetQuadrant = QUADRANT_CONFIG.find(
    (q) => q.key === getTaskQuadrant({ mendesak: urgent, penting: important })
  );

  const handleToggleUrgent = () => {
    const next = !urgent;
    setUrgent(next);
    setValue("mendesak", next);
  };

  const handleToggleImportant = () => {
    const next = !important;
    setImportant(next);
    setValue("penting", next);
  };

  const onSubmit = async (values: TaskFormInput) => {
    await onAddTask(values);
    reset({ judul: "", mendesak: urgent, penting: important });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="pointer-events-auto absolute bottom-4 left-1/2 z-20 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 flex-col items-center gap-1.5"
    >
      {errors.judul && (
        <p role="alert" className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600 shadow-xs">
          {errors.judul.message}
        </p>
      )}

      <div className="flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#e5e7eb] bg-white/95 px-3 py-1 text-[11px] shadow-xs sm:rounded-full dark:border-border dark:bg-card/95">
        <button
          type="button"
          onClick={handleToggleUrgent}
          aria-pressed={urgent}
          className={cn(
            "cursor-pointer rounded-full px-2.5 py-0.5 font-medium transition",
            urgent ? "bg-[#eff6ff] text-[#2563eb] dark:bg-accent dark:text-foreground" : "text-[#6b7280] hover:bg-[#f3f4f6] dark:text-muted-foreground dark:hover:bg-accent"
          )}
        >
          Mendesak: {urgent ? "Ya" : "Tidak"}
        </button>
        <button
          type="button"
          onClick={handleToggleImportant}
          aria-pressed={important}
          className={cn(
            "cursor-pointer rounded-full px-2.5 py-0.5 font-medium transition",
            important ? "bg-[#eff6ff] text-[#2563eb] dark:bg-accent dark:text-foreground" : "text-[#6b7280] hover:bg-[#f3f4f6] dark:text-muted-foreground dark:hover:bg-accent"
          )}
        >
          Penting: {important ? "Ya" : "Tidak"}
        </button>
        {targetQuadrant && (
          <span className={cn("rounded-full px-2 py-0.5 font-semibold", targetQuadrant.badgeClass)}>
            → {targetQuadrant.label}
          </span>
        )}
      </div>

      <div className="flex w-full items-center gap-2 rounded-full border border-[#e5e7eb] bg-white py-2 pr-2 pl-4 shadow-md sm:pl-5 dark:border-border dark:bg-card">
        <label htmlFor="new-task-input" className="sr-only">
          Judul tugas baru
        </label>
        <input
          id="new-task-input"
          type="text"
          placeholder="Tambah tugas baru (maks. 150 karakter)..."
          aria-invalid={Boolean(errors.judul)}
          className="min-w-0 flex-1 bg-transparent text-sm text-[#111827] placeholder-[#9ca3af] outline-none dark:text-foreground"
          {...register("judul")}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="shrink-0 cursor-pointer rounded-full bg-[#2563eb] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60 sm:px-4"
        >
          Add +
        </button>
        <button
          type="button"
          onClick={() =>
            toast.info("Input suara akan hadir pada versi berikutnya. Silakan ketik langsung.")
          }
          aria-label="Input suara (segera hadir)"
          title="Input suara (segera hadir)"
          className="shrink-0 cursor-pointer p-1.5 text-[#6b7280] hover:text-[#2563eb]"
        >
          <Mic className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
