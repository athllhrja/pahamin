"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { TaskRow } from "@backend/types/database";
import { listTasks, createTask } from "@/lib/api";
import { reportError } from "@backend/errors";
import { TaskForm } from "./TaskForm";
import { Button } from "@/components/ui/button";

const QUADRANTS = [
  { label: "Do", description: "Mendesak & penting", mendesak: true, penting: true },
  { label: "Decide", description: "Penting, tidak mendesak", mendesak: false, penting: true },
  { label: "Delegate", description: "Mendesak, tidak penting", mendesak: true, penting: false },
  { label: "Delete", description: "Tidak mendesak & tidak penting", mendesak: false, penting: false },
];

export function TaskBoard() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  async function refresh() {
    try {
      setTasks(await listTasks());
      setLoaded(true);
      setFailed(false);
    } catch (error) {
      setFailed(true);
      toast.error(reportError(error, "tasks-load").message);
    }
  }
  useEffect(() => {
    let active = true;
    void listTasks().then((data) => {
      if (active) { setTasks(data); setLoaded(true); }
    }).catch((error: unknown) => {
      if (active) { setFailed(true); toast.error(reportError(error, "tasks-load").message); }
    });
    return () => { active = false; };
  }, []);

  return <div className="space-y-6">
    <h1 className="text-2xl font-semibold text-primary">Matriks Tugas</h1>
    <section className="rounded-2xl bg-card p-6 shadow-sm">
      <TaskForm onSave={async (value) => {
        try {
          const task = await createTask(value);
          setTasks((previous) => [...previous, task]);
          toast.success("Tugas tersimpan.");
          return true;
        } catch (error) {
          toast.error(reportError(error, "task-create").message);
          return false;
        }
      }} />
    </section>
    {failed && <Button onClick={refresh}>Coba muat ulang</Button>}
    {!loaded && !failed && <p role="status">Memuat tugas…</p>}
    <div className="grid gap-6 md:grid-cols-2">
      {QUADRANTS.map((quadrant) => {
        const items = tasks.filter((task) => task.mendesak === quadrant.mendesak && task.penting === quadrant.penting);
        return <section key={quadrant.label} className="min-h-40 space-y-4 rounded-2xl bg-card p-5 shadow-sm">
          <h2 className="text-xl font-semibold">{quadrant.label}</h2>
          <p className="text-sm">{quadrant.description}</p>
          {items.map((task) => <p key={task.tugas_id} className="break-words rounded-xl bg-background p-4">{task.judul}</p>)}
          {loaded && items.length === 0 && <p className="text-sm">Belum ada tugas.</p>}
        </section>;
      })}
    </div>
  </div>;
}
