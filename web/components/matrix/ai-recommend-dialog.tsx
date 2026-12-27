"use client";

import { useState } from "react";
import { Check, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { requestTaskRecommendations, type TaskRecommendDraft } from "@/lib/ai/client";
import {
  getNormalizedTaskStatus,
  getTaskQuadrant,
  type MatrixTaskItem,
} from "@/lib/schemas/matrix";
import type { UpdateTaskDetailsPayload } from "@/lib/stores/matrix-store";
import { getJakartaTodayIso } from "@/lib/tasks/classify-task";

interface AiRecommendDialogProps {
  open: boolean;
  tasks: MatrixTaskItem[];
  exams?: Array<{ title: string; date: string; courseName?: string | null }>;
  onOpenChange: (open: boolean) => void;
  onApplyUpdate: (taskId: string, payload: UpdateTaskDetailsPayload) => Promise<boolean>;
}

export function AiRecommendDialog({
  open,
  tasks,
  exams = [],
  onOpenChange,
  onApplyUpdate,
}: AiRecommendDialogProps) {
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [source, setSource] = useState<"ai" | "local">("ai");
  const [note, setNote] = useState<string | null>(null);
  const [items, setItems] = useState<TaskRecommendDraft[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const activeTasks = tasks.filter((t) => {
    const st = getNormalizedTaskStatus(t);
    return st === "TODO" || st === "IN_PROGRESS";
  });
  const taskMap = new Map(activeTasks.map((t) => [t.id, t]));

  const handleAnalyze = async () => {
    if (activeTasks.length === 0) {
      toast.info("Tidak ada tugas aktif untuk dianalisis.");
      return;
    }
    setLoading(true);
    try {
      const prereqLookup = new Map(tasks.map((t) => [t.id, t]));
      const res = await requestTaskRecommendations({
        today: getJakartaTodayIso(),
        tasks: activeTasks.slice(0, 50).map((t) => {
          const prereq = t.prasyaratTugasId ? prereqLookup.get(t.prasyaratTugasId) : undefined;
          const prereqStatus = prereq ? getNormalizedTaskStatus(prereq) : "DONE";
          return {
            task_id: t.id,
            title: t.judul,
            current_quadrant: getTaskQuadrant(t),
            deadline: t.tenggat ?? null,
            estimasi_menit: t.estimasiMenit ?? null,
            prerequisite_title: prereq?.judul ?? null,
            prerequisite_done: prereqStatus !== "TODO" && prereqStatus !== "IN_PROGRESS",
            status: getNormalizedTaskStatus(t) === "IN_PROGRESS" ? "IN_PROGRESS" : "TODO",
          };
        }),
        exams: exams.slice(0, 30).map((e) => ({
          title: e.title,
          date: e.date,
          course_name: e.courseName ?? null,
        })),
      });
      setSource(res.source);
      setNote(res.note ?? null);
      setItems(res.recommendations);
      setSelectedIds(res.recommendations.map((r) => r.task_id));
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Gagal menganalisis prioritas tugas.");
    } finally {
      setLoading(false);
    }
  };

  const handleApplySelected = async () => {
    const toApply = items.filter((r) => selectedIds.includes(r.task_id));
    if (toApply.length === 0) return;
    setApplying(true);
    try {
      let appliedCount = 0;
      for (const rec of toApply) {
        const task = taskMap.get(rec.task_id);
        if (!task || getTaskQuadrant(task) === rec.recommended_quadrant) continue;
        const ok = await onApplyUpdate(task.id, { judul: task.judul, quadrant: rec.recommended_quadrant, tenggat: task.tenggat ?? null });
        if (ok) appliedCount += 1;
      }
      toast.success(appliedCount > 0 ? `${appliedCount} perubahan kuadran diterapkan.` : "Urutan & kuadran saat ini sudah selaras dengan rekomendasi.");
      onOpenChange(false);
    } finally {
      setApplying(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !applying && onOpenChange(next)}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#2563eb]" />
            <span>Rekomendasi Prioritas &amp; Urutan Pengerjaan</span>
          </DialogTitle>
          <DialogDescription>Saran bersifat draf. Perubahan kuadran hanya diterapkan setelah Anda menyetujuinya.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#6b7280] dark:text-muted-foreground">{activeTasks.length} tugas aktif siap dianalisis</span>
            <button
              type="button" disabled={loading || applying} onClick={() => void handleAnalyze()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              <span>{items.length > 0 ? "Analisis Ulang" : "Analisis Prioritas"}</span>
            </button>
          </div>
          {note && (
            <p className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] px-3 py-2 text-xs text-[#1e40af] dark:border-border dark:bg-accent dark:text-foreground">
              {source === "local" ? `Mode lokal: ${note}` : note}
            </p>
          )}
          {items.length > 0 && (
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {items.map((rec) => {
                const task = taskMap.get(rec.task_id);
                if (!task) return null;
                const currentQuad = getTaskQuadrant(task);
                return (
                  <label key={rec.task_id} className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#e5e7eb] bg-[#f8fafc] p-2.5 text-xs dark:border-border dark:bg-background">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(rec.task_id)}
                      onChange={() => setSelectedIds((prev) => prev.includes(rec.task_id) ? prev.filter((id) => id !== rec.task_id) : [...prev, rec.task_id])}
                      className="mt-0.5 h-3.5 w-3.5 rounded border-[#d1d5db] text-[#2563eb]"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-semibold text-[#111827] dark:text-foreground">#{rec.suggested_order} · {task.judul}</span>
                        <span className="rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-semibold text-[#2563eb] dark:bg-accent">
                          {currentQuad === rec.recommended_quadrant ? rec.recommended_quadrant : `${currentQuad} → ${rec.recommended_quadrant}`}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6b7280] dark:text-muted-foreground">{rec.reason}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <DialogFooter>
          <button type="button" disabled={applying} onClick={() => onOpenChange(false)} className="cursor-pointer rounded-xl border border-[#e5e7eb] bg-white px-4 py-2 text-xs font-semibold text-[#4b5563] dark:border-border dark:bg-card dark:text-foreground">
            Tutup
          </button>
          {items.length > 0 && (
            <button
              type="button" disabled={applying || selectedIds.length === 0} onClick={() => void handleApplySelected()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
            >
              {applying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              <span>Terapkan Saran Terpilih</span>
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
