import { create } from "zustand";
import { toast } from "sonner";
import { logUserActivity } from "@/lib/activity/log-activity";
import { agendaSchema, type AgendaInput, type AgendaItem } from "@/lib/schemas/calendar";
import { createClient } from "@/lib/supabase/client";

interface CalendarState {
  agendas: AgendaItem[];
  hydrate: (agendas: AgendaItem[]) => void;
  addAgenda: (userId: string, input: AgendaInput) => Promise<boolean>;
  updateAgenda: (id: string, input: AgendaInput) => Promise<boolean>;
  deleteAgenda: (id: string) => Promise<boolean>;
}

function canUseSupabase(userId?: string): boolean {
  return Boolean(
    (!userId || userId !== "demo-user") &&
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  agendas: [],

  hydrate: (agendas) => set({ agendas }),

  addAgenda: async (userId, input) => {
    const parsed = agendaSchema.safeParse(input);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Data agenda tidak valid.");
      return false;
    }
    const nextItem: AgendaItem = {
      id: crypto.randomUUID(),
      matkulId: parsed.data.matkulId ?? null,
      judul: parsed.data.judul,
      jenis: parsed.data.jenis,
      mulaiPada: parsed.data.mulaiPada,
      selesaiPada: parsed.data.selesaiPada,
    };
    const previous = get().agendas;
    set({
      agendas: [...previous, nextItem].sort((a, b) => a.mulaiPada.localeCompare(b.mulaiPada)),
    });

    if (!canUseSupabase(userId)) {
      toast.success("Agenda ditambahkan.");
      return true;
    }

    const supabase = createClient();
    const { error } = await supabase.from("agenda_akademik").insert({
      agenda_id: nextItem.id,
      user_id: userId,
      matkul_id: nextItem.matkulId,
      judul: nextItem.judul,
      jenis: nextItem.jenis,
      mulai_pada: nextItem.mulaiPada,
      selesai_pada: nextItem.selesaiPada,
    });
    if (error) {
      console.error("Gagal menambah agenda:", error);
      set({ agendas: previous });
      toast.error("Gagal menyimpan agenda akademik.");
      return false;
    }
    void logUserActivity({
      userId,
      aksi: "buat_agenda",
      entitasJenis: "agenda",
      entitasId: nextItem.id,
      ringkasan: `Menambahkan agenda "${nextItem.judul}"`,
    });
    toast.success("Agenda ditambahkan.");
    return true;
  },

  updateAgenda: async (id, input) => {
    const parsed = agendaSchema.safeParse(input);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Data agenda tidak valid.");
      return false;
    }
    const previous = get().agendas;
    set({
      agendas: previous
        .map((item) =>
          item.id === id
            ? {
                ...item,
                matkulId: parsed.data.matkulId ?? null,
                judul: parsed.data.judul,
                jenis: parsed.data.jenis,
                mulaiPada: parsed.data.mulaiPada,
                selesaiPada: parsed.data.selesaiPada,
              }
            : item
        )
        .sort((a, b) => a.mulaiPada.localeCompare(b.mulaiPada)),
    });

    if (!canUseSupabase()) {
      toast.success("Agenda diperbarui.");
      return true;
    }

    const supabase = createClient();
    const { error } = await supabase
      .from("agenda_akademik")
      .update({
        matkul_id: parsed.data.matkulId ?? null,
        judul: parsed.data.judul,
        jenis: parsed.data.jenis,
        mulai_pada: parsed.data.mulaiPada,
        selesai_pada: parsed.data.selesaiPada,
      })
      .eq("agenda_id", id);

    if (error) {
      console.error("Gagal memperbarui agenda:", error);
      set({ agendas: previous });
      toast.error("Gagal memperbarui agenda akademik.");
      return false;
    }
    toast.success("Agenda diperbarui.");
    return true;
  },

  deleteAgenda: async (id) => {
    const previous = get().agendas;
    const deleted = previous.find((item) => item.id === id);
    set({ agendas: previous.filter((item) => item.id !== id) });

    if (!canUseSupabase()) {
      toast.success("Agenda dihapus.");
      return true;
    }

    const supabase = createClient();
    const { error } = await supabase.from("agenda_akademik").delete().eq("agenda_id", id);
    if (error) {
      console.error("Gagal menghapus agenda:", error);
      set({ agendas: previous });
      toast.error("Gagal menghapus agenda akademik.");
      return false;
    }
    if (deleted) {
      void logUserActivity({
        aksi: "hapus_agenda",
        entitasJenis: "agenda",
        entitasId: id,
        ringkasan: `Menghapus agenda "${deleted.judul}"`,
      });
    }
    toast.success("Agenda dihapus.");
    return true;
  },
}));
