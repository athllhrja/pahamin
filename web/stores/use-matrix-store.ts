import { toast } from "sonner";
import { create } from "zustand";
import { moveTaskInList, type TaskFormInput } from "@/lib/schemas/matrix";
import type { MatrixTaskItem, QuadrantKey } from "@/types/domain";

interface MatrixStoreState {
  tasks: MatrixTaskItem[];
  setTasks: (tasks: MatrixTaskItem[]) => void;
  addTaskOptimistic: (
    task: MatrixTaskItem,
    persist: () => Promise<void>
  ) => Promise<void>;
  toggleTaskDoneOptimistic: (
    taskId: string,
    persist: (nextDone: boolean) => Promise<void>
  ) => Promise<void>;
  moveTaskOptimistic: (
    taskId: string,
    targetQuadrant: QuadrantKey,
    targetIndex: number | undefined,
    persist: (
      moved: MatrixTaskItem,
      updates: Array<{ tugas_id: string; posisi: number }>
    ) => Promise<void>
  ) => Promise<void>;
  updateTaskOptimistic: (
    taskId: string,
    values: TaskFormInput,
    persist: () => Promise<void>
  ) => Promise<void>;
  deleteTaskOptimistic: (
    taskId: string,
    persist: () => Promise<void>
  ) => Promise<void>;
}

export const useMatrixStore = create<MatrixStoreState>((set, get) => ({
  tasks: [],
  setTasks: (tasks) => set({ tasks }),
  addTaskOptimistic: async (task, persist) => {
    const previous = get().tasks;
    set({ tasks: [task, ...previous] });
    try {
      await persist();
    } catch (error) {
      console.error("gagal menambahkan tugas", error);
      set({ tasks: previous });
      toast.error("Gagal menambahkan tugas.");
    }
  },
  toggleTaskDoneOptimistic: async (taskId, persist) => {
    const previous = get().tasks;
    const target = previous.find((item) => item.id === taskId);
    if (!target) return;
    const nextDone = !target.selesai;
    set({
      tasks: previous.map((item) =>
        item.id === taskId ? { ...item, selesai: nextDone } : item
      ),
    });
    try {
      await persist(nextDone);
    } catch (error) {
      console.error("gagal memperbarui status tugas", error);
      set({ tasks: previous });
      toast.error("Gagal memperbarui status tugas.");
    }
  },
  moveTaskOptimistic: async (taskId, targetQuadrant, targetIndex, persist) => {
    const previous = get().tasks;
    const movedResult = moveTaskInList(
      previous,
      taskId,
      targetQuadrant,
      targetIndex
    );
    if (!movedResult) return;
    set({ tasks: movedResult.nextTasks });
    try {
      await persist(movedResult.movedTask, movedResult.reorderedQuadrantUpdates);
    } catch (error) {
      console.error("gagal memindahkan kuadran tugas", error);
      set({ tasks: previous });
      toast.error("Gagal memindahkan kuadran tugas.");
    }
  },
  updateTaskOptimistic: async (taskId, values, persist) => {
    const previous = get().tasks;
    set({
      tasks: previous.map((item) =>
        item.id === taskId
          ? {
              ...item,
              judul: values.judul,
              mendesak: values.mendesak,
              penting: values.penting,
            }
          : item
      ),
    });
    try {
      await persist();
    } catch (error) {
      console.error("gagal memperbarui detail tugas", error);
      set({ tasks: previous });
      toast.error("Gagal memperbarui detail tugas.");
    }
  },
  deleteTaskOptimistic: async (taskId, persist) => {
    const previous = get().tasks;
    set({ tasks: previous.filter((item) => item.id !== taskId) });
    try {
      await persist();
    } catch (error) {
      console.error("gagal menghapus tugas", error);
      set({ tasks: previous });
      toast.error("Gagal menghapus tugas.");
    }
  },
}));
