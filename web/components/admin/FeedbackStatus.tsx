"use client";

import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { updateFeedbackStatus } from "@/app/admin/actions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminStatusSchema, type AdminFeedback } from "@/lib/schemas/admin";

const LABELS = { baru: "Baru", diproses: "Diproses", selesai: "Selesai" };

export function FeedbackStatus({ report }: { report: AdminFeedback }) {
  const [pending, startTransition] = useTransition();
  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(adminStatusSchema),
    defaultValues: { id: report.id, status: report.status },
  });

  return (
    <Controller
      control={control}
      name="status"
      render={({ field }) => (
        <Select
          value={field.value}
          disabled={pending}
          onValueChange={(value) => {
            field.onChange(value);
            startTransition(async () => {
              await handleSubmit(async (values) => {
                const error = await updateFeedbackStatus(values);
                if (error) {
                  reset();
                  toast.error(error);
                  return;
                }
                toast.success("Status laporan disimpan.");
              })();
            });
          }}
        >
          <SelectTrigger aria-label="Status laporan" className="min-w-32">
            <SelectValue>{LABELS[field.value]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {Object.entries(LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  );
}
