import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAcademicStore } from "@/lib/stores/academic-store";

const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();

vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}));

const mockInsert = vi.fn();
const mockDeleteEq = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => ({
      insert: (payload: unknown) => mockInsert(table, payload),
      update: () => ({
        eq: () => Promise.resolve({ error: null }),
      }),
      delete: () => ({
        eq: (col: string, val: string) => mockDeleteEq(table, col, val),
      }),
    }),
  }),
}));

describe("useAcademicStore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAcademicStore.setState({
      semesters: [],
      courses: [],
      selectedSemesterFilter: "all",
      selectedCourseFilter: "all",
    });
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  });

  it("menolak semester dengan tanggal selesai sebelum tanggal mulai (BR-05)", async () => {
    const ok = await useAcademicStore.getState().addSemester("user-1", {
      nama: "Ganjil 2026",
      tanggalMulai: "2026-09-01",
      tanggalSelesai: "2026-08-01",
      aktif: true,
    });

    expect(ok).toBe(false);
    expect(mockInsert).not.toHaveBeenCalled();
    expect(useAcademicStore.getState().semesters).toHaveLength(0);
    expect(mockToastError).toHaveBeenCalled();
  });

  it("menambahkan semester lalu memutus semesterId mata kuliah saat semester dihapus", async () => {
    mockInsert.mockResolvedValue({ error: null });
    mockDeleteEq.mockResolvedValue({ error: null });

    const okSem = await useAcademicStore.getState().addSemester("user-1", {
      nama: "Genap 2026",
      tanggalMulai: "2026-02-01",
      tanggalSelesai: "2026-06-30",
      aktif: true,
    });
    expect(okSem).toBe(true);
    const semId = useAcademicStore.getState().semesters[0].id;

    const okCourse = await useAcademicStore.getState().addCourse("user-1", {
      nama: "Kecerdasan Buatan",
      kode: "IF401",
      semesterId: semId,
      warna: "#2563EB",
      ikon: "code",
    });
    expect(okCourse).toBe(true);
    expect(useAcademicStore.getState().courses[0].semesterId).toBe(semId);

    const deleted = await useAcademicStore.getState().deleteSemester(semId);
    expect(deleted).toBe(true);
    expect(useAcademicStore.getState().semesters).toHaveLength(0);
    expect(useAcademicStore.getState().courses[0].semesterId).toBeNull();
  });

  it("melakukan rollback mata kuliah dan menampilkan pesan duplikat pada error 23505", async () => {
    mockInsert.mockResolvedValueOnce({ error: { code: "23505", message: "duplicate" } });
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const ok = await useAcademicStore.getState().addCourse("user-1", {
      nama: "Kalkulus",
      kode: "MA101",
      semesterId: "",
      warna: "#059669",
      ikon: "calculator",
    });

    expect(ok).toBe(false);
    expect(useAcademicStore.getState().courses).toHaveLength(0);
    expect(mockToastError).toHaveBeenCalledWith(
      "Nama mata kuliah sudah ada pada semester ini."
    );
    consoleSpy.mockRestore();
  });
});
