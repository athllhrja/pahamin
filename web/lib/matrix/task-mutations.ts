import type { TaskFormInput } from "@/lib/schemas/matrix";
import { createClient } from "@/lib/supabase/client";
import type { MatrixTaskItem } from "@/types/domain";

export async function insertRemoteTask(
  userId: string,
  task: MatrixTaskItem
): Promise<void> {
  if (userId === "demo-user") return;
  const supabase = createClient();
  const { error } = await supabase.from("tugas").insert({
    tugas_id: task.id,
    user_id: userId,
    judul: task.judul,
    mendesak: task.mendesak,
    penting: task.penting,
    selesai: false,
    posisi: task.posisi ?? 0,
  });
  if (error) throw error;
}

export async function updateRemoteTaskDone(
  userId: string,
  taskId: string,
  nextDone: boolean
): Promise<void> {
  if (userId === "demo-user") return;
  const supabase = createClient();
  const { error } = await supabase
    .from("tugas")
    .update({ selesai: nextDone })
    .eq("tugas_id", taskId);
  if (error) throw error;
}

export async function updateRemoteTaskPlacement(
  userId: string,
  taskId: string,
  moved: MatrixTaskItem,
  updates: Array<{ tugas_id: string; posisi: number }>
): Promise<void> {
  if (userId === "demo-user") return;
  const supabase = createClient();
  const { error } = await supabase
    .from("tugas")
    .update({
      mendesak: moved.mendesak,
      penting: moved.penting,
      posisi: moved.posisi ?? 0,
    })
    .eq("tugas_id", taskId);
  if (error) throw error;

  await Promise.all(
    updates
      .filter((item) => item.tugas_id !== taskId)
      .map(async (item) => {
        const { error: posError } = await supabase
          .from("tugas")
          .update({ posisi: item.posisi })
          .eq("tugas_id", item.tugas_id);
        if (posError) throw posError;
      })
  );
}

export async function updateRemoteTaskDetails(
  userId: string,
  taskId: string,
  values: TaskFormInput
): Promise<void> {
  if (userId === "demo-user") return;
  const supabase = createClient();
  const { error } = await supabase
    .from("tugas")
    .update({
      judul: values.judul,
      mendesak: values.mendesak,
      penting: values.penting,
    })
    .eq("tugas_id", taskId);
  if (error) throw error;
}

export async function deleteRemoteTask(
  userId: string,
  taskId: string
): Promise<void> {
  if (userId === "demo-user") return;
  const supabase = createClient();
  const { error } = await supabase.from("tugas").delete().eq("tugas_id", taskId);
  if (error) throw error;
}
