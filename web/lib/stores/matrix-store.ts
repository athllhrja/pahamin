import { create } from "zustand";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  getQuadrantFlags,
  getTaskQuadrant,
  validateTaskTitle,
  type MatrixTaskItem,
  type QuadrantKey,
} from "@/lib/schemas/matrix";

export type MatrixStatusFilter = "all" | "active" | "completed";

interface MatrixState {
  tasks: MatrixTaskItem[];
  inputText: string;
  selectedQuadrant: QuadrantKey;
  selectedDeadline: string;
  searchQuery: string;
  statusFilter: MatrixStatusFilter;
  isRecording: boolean;
  hydrate: (initialTasks: MatrixTaskItem[]) => void;
  applyRealtimeUpsert: (task: MatrixTaskItem) => void;
  applyRealtimeDelete: (taskId: string) => void;
  setInputText: (value: string) => void;
  setSelectedQuadrant: (quadrant: QuadrantKey) => void;
  setSelectedDeadline: (deadline: string) => void;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (filter: MatrixStatusFilter) => void;
  setIsRecording: (recording: boolean) => void;
  addTask: (userId: string) => Promise<void>;
  toggleTaskDone: (taskId: string) => Promise<void>;
  editTaskTitle: (taskId: string, nextTitle: string) => Promise<boolean>;
  deleteTask: (taskId: string) => Promise<void>;
  reorderTasks: (
    taskId: string,
    destinationQuadrant: QuadrantKey,
    destinationIndex: number
  ) => Promise<void>;
}

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function isMissingColumnError(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    Boolean(error.message?.includes("tenggat"))
  );
}

function getOrderedQuadrantTasks(
  tasks: MatrixTaskItem[],
  quadrant: QuadrantKey
): MatrixTaskItem[] {
  return tasks
    .filter((task) => getTaskQuadrant(task) === quadrant)
    .sort((a, b) => a.posisi - b.posisi);
}

export const useMatrixStore = create<MatrixState>((set, get) => ({
  tasks: [],
  inputText: "",
  selectedQuadrant: "DO",
  selectedDeadline: "",
  searchQuery: "",
  statusFilter: "all",
  isRecording: false,

  hydrate: (initialTasks) => set({ tasks: initialTasks }),

  applyRealtimeUpsert: (incoming) =>
    set((state) => {
      const exists = state.tasks.some((task) => task.id === incoming.id);
      if (exists) {
        return {
          tasks: state.tasks.map((task) =>
            task.id === incoming.id ? { ...task, ...incoming } : task
          ),
        };
      }
      return { tasks: [...state.tasks, incoming] };
    }),

  applyRealtimeDelete: (taskId) =>
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== taskId),
    })),

  setInputText: (value) => set({ inputText: value }),

  setSelectedQuadrant: (quadrant) => set({ selectedQuadrant: quadrant }),

  setSelectedDeadline: (deadline) => set({ selectedDeadline: deadline }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setStatusFilter: (filter) => set({ statusFilter: filter }),

  setIsRecording: (recording) => set({ isRecording: recording }),

  addTask: async (userId) => {
    const { inputText, selectedQuadrant, selectedDeadline, tasks } = get();
    const validated = validateTaskTitle(inputText);
    if (!validated.ok) {
      toast.error(validated.message);
      return;
    }

    const flags = getQuadrantFlags(selectedQuadrant);
    const quadrantTasks = getOrderedQuadrantTasks(tasks, selectedQuadrant);
    const nextPos =
      quadrantTasks.length > 0
        ? Math.max(...quadrantTasks.map((t) => t.posisi)) + 1
        : 0;
    const deadlineValue = selectedDeadline.trim() || null;

    const newTask: MatrixTaskItem = {
      id: crypto.randomUUID(),
      judul: validated.judul,
      mendesak: flags.mendesak,
      penting: flags.penting,
      selesai: false,
      posisi: nextPos,
      tenggat: deadlineValue,
    };

    const previousTasks = tasks;
    const previousInput = inputText;
    const previousDeadline = selectedDeadline;
    set({ tasks: [...tasks, newTask], inputText: "", selectedDeadline: "" });

    if (!hasSupabaseConfig()) {
      return;
    }

    try {
      const supabase = createClient();
      const baseRow = {
        tugas_id: newTask.id,
        user_id: userId,
        judul: newTask.judul,
        mendesak: newTask.mendesak,
        penting: newTask.penting,
        selesai: newTask.selesai,
        posisi: newTask.posisi,
      };
      const payload = deadlineValue
        ? { ...baseRow, tenggat: deadlineValue }
        : baseRow;

      let { error } = await supabase.from("tugas").insert(payload);

      if (error && deadlineValue && isMissingColumnError(error)) {
        const retry = await supabase.from("tugas").insert(baseRow);
        error = retry.error;
      }

      if (error) {
        console.error("Gagal menambahkan tugas ke Supabase:", error);
        set({
          tasks: previousTasks,
          inputText: previousInput,
          selectedDeadline: previousDeadline,
        });
        toast.error("Gagal menambahkan tugas. Silakan coba lagi.");
      }
    } catch (error: unknown) {
      console.error("Error saat menambahkan tugas:", error);
      set({
        tasks: previousTasks,
        inputText: previousInput,
        selectedDeadline: previousDeadline,
      });
      toast.error("Gagal menambahkan tugas. Silakan coba lagi.");
    }
  },

  toggleTaskDone: async (taskId) => {
    const previousTasks = get().tasks;
    const target = previousTasks.find((task) => task.id === taskId);
    if (!target) {
      return;
    }

    const nextDone = !target.selesai;
    set({
      tasks: previousTasks.map((task) =>
        task.id === taskId ? { ...task, selesai: nextDone } : task
      ),
    });

    if (!hasSupabaseConfig()) {
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("tugas")
        .update({ selesai: nextDone })
        .eq("tugas_id", taskId);

      if (error) {
        console.error("Gagal memperbarui status selesai tugas:", error);
        set({ tasks: previousTasks });
        toast.error("Gagal memperbarui status tugas.");
      }
    } catch (error: unknown) {
      console.error("Error saat memperbarui status tugas:", error);
      set({ tasks: previousTasks });
      toast.error("Gagal memperbarui status tugas.");
    }
  },

  editTaskTitle: async (taskId, nextTitle) => {
    const validated = validateTaskTitle(nextTitle);
    if (!validated.ok) {
      toast.error(validated.message);
      return false;
    }

    const previousTasks = get().tasks;
    const target = previousTasks.find((task) => task.id === taskId);
    if (!target || target.judul === validated.judul) {
      return true;
    }

    set({
      tasks: previousTasks.map((task) =>
        task.id === taskId ? { ...task, judul: validated.judul } : task
      ),
    });

    if (!hasSupabaseConfig()) {
      return true;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("tugas")
        .update({ judul: validated.judul })
        .eq("tugas_id", taskId);

      if (error) {
        console.error("Gagal mengubah judul tugas:", error);
        set({ tasks: previousTasks });
        toast.error("Gagal mengubah judul tugas.");
        return false;
      }
      return true;
    } catch (error: unknown) {
      console.error("Error saat mengubah judul tugas:", error);
      set({ tasks: previousTasks });
      toast.error("Gagal mengubah judul tugas.");
      return false;
    }
  },

  deleteTask: async (taskId) => {
    const previousTasks = get().tasks;
    set({ tasks: previousTasks.filter((task) => task.id !== taskId) });

    if (!hasSupabaseConfig()) {
      toast.success("Tugas dihapus.");
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("tugas")
        .delete()
        .eq("tugas_id", taskId);

      if (error) {
        console.error("Gagal menghapus tugas di Supabase:", error);
        set({ tasks: previousTasks });
        toast.error("Gagal menghapus tugas.");
        return;
      }
      toast.success("Tugas dihapus.");
    } catch (error: unknown) {
      console.error("Error saat menghapus tugas:", error);
      set({ tasks: previousTasks });
      toast.error("Gagal menghapus tugas.");
    }
  },

  reorderTasks: async (taskId, destinationQuadrant, destinationIndex) => {
    const previousTasks = get().tasks;
    const movingTask = previousTasks.find((task) => task.id === taskId);
    if (!movingTask) {
      return;
    }

    const sourceQuadrant = getTaskQuadrant(movingTask);
    const destFlags = getQuadrantFlags(destinationQuadrant);

    const sourceList = getOrderedQuadrantTasks(
      previousTasks,
      sourceQuadrant
    ).filter((task) => task.id !== taskId);

    const updatedMoving: MatrixTaskItem = {
      ...movingTask,
      mendesak: destFlags.mendesak,
      penting: destFlags.penting,
    };

    const destBase =
      sourceQuadrant === destinationQuadrant
        ? sourceList
        : getOrderedQuadrantTasks(previousTasks, destinationQuadrant);

    const clampedIndex = Math.max(0, Math.min(destinationIndex, destBase.length));
    const destList = [...destBase];
    destList.splice(clampedIndex, 0, updatedMoving);

    const reindexedDest = destList.map((task, idx) => ({
      ...task,
      posisi: idx,
    }));
    const reindexedSource =
      sourceQuadrant === destinationQuadrant
        ? []
        : sourceList.map((task, idx) => ({ ...task, posisi: idx }));

    const changedMap = new Map<string, MatrixTaskItem>();
    for (const task of [...reindexedSource, ...reindexedDest]) {
      changedMap.set(task.id, task);
    }

    const nextTasks = previousTasks.map(
      (task) => changedMap.get(task.id) ?? task
    );
    set({ tasks: nextTasks });

    if (!hasSupabaseConfig()) {
      return;
    }

    try {
      const supabase = createClient();
      const updates = Array.from(changedMap.values()).map((task) =>
        supabase
          .from("tugas")
          .update({
            mendesak: task.mendesak,
            penting: task.penting,
            posisi: task.posisi,
          })
          .eq("tugas_id", task.id)
      );

      const results = await Promise.all(updates);
      const failed = results.find((res) => res.error);
      if (failed?.error) {
        console.error("Gagal memindahkan/mengurutkan tugas:", failed.error);
        set({ tasks: previousTasks });
        toast.error("Gagal memindahkan tugas. Posisi dikembalikan.");
      }
    } catch (error: unknown) {
      console.error("Error saat memindahkan tugas:", error);
      set({ tasks: previousTasks });
      toast.error("Gagal memindahkan tugas. Posisi dikembalikan.");
    }
  },
}));
