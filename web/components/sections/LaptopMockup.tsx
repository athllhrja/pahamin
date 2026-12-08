import {
  Bell,
  LayoutGrid,
  ListTodo,
  MessageSquare,
  Mic,
  Shuffle,
  SquarePlus,
} from "lucide-react";

const SAMPLE_CHATS = [
  "Asisten Data Science Subm...",
  "Merapikan Teks dengan Au...",
  "Penjelasan Kode Python de...",
  "Saran Desain UI/UX Kampu...",
];

export function LaptopMockup() {
  return (
    <div
      aria-label="Pratinjau antarmuka PahamIn di layar laptop"
      className="h-auto w-full -rotate-4 select-none drop-shadow-[0_28px_45px_rgba(15,23,42,0.22)] md:translate-y-2"
    >
      <div className="relative mx-auto w-[92%] overflow-hidden rounded-t-2xl border-[6px] border-[#1F2937] bg-[#1F2937] md:border-[8px]">
        <div className="absolute top-0 left-1/2 z-30 h-2.5 w-14 -translate-x-1/2 rounded-b-md bg-[#1F2937] md:h-3 md:w-20" />

        <div className="relative flex aspect-[16/10] w-full overflow-hidden rounded-t-lg bg-white text-left">
          <div className="flex w-[30%] shrink-0 flex-col justify-between border-r border-[#F3F4F6] bg-white px-2 py-2.5 sm:px-3 sm:py-3">
            <div>
              <div className="flex items-center gap-1.5 px-1 pb-2">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-md bg-[#2563EB] text-white sm:h-5 sm:w-5">
                  <Shuffle className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                </span>
                <span className="text-[10px] font-bold tracking-tight text-[#2563EB] sm:text-xs">
                  PahamIn
                </span>
              </div>

              <div className="mt-1 flex flex-col gap-0.5 text-[7px] sm:text-[9px] lg:text-[10px]">
                <div className="flex items-center gap-1.5 rounded px-1.5 py-1 text-[#6B7280]">
                  <SquarePlus className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                  <span className="truncate">Notebook baru</span>
                </div>
                <div className="flex items-center gap-1.5 rounded border-l-2 border-[#2563EB] bg-[#EFF6FF] px-1.5 py-1 font-semibold text-[#2563EB]">
                  <LayoutGrid className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                  <span className="truncate">Ruang Paham</span>
                </div>
                <div className="flex items-center gap-1.5 rounded px-1.5 py-1 text-[#6B7280]">
                  <ListTodo className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                  <span className="truncate">Matriks Tugas</span>
                </div>
              </div>

              <div className="mt-2.5 px-1.5">
                <p className="text-[6.5px] font-semibold text-[#374151] sm:text-[8px] lg:text-[9px]">
                  Konfigurasi
                </p>
                <div className="mt-1 flex items-center gap-1.5 text-[7px] text-[#6B7280] sm:text-[9px]">
                  <MessageSquare className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                  <span>Chat</span>
                </div>
              </div>

              <div className="mt-2.5 hidden px-1.5 sm:block">
                <p className="text-[7px] font-semibold text-[#374151] lg:text-[9px]">
                  Percakapan
                </p>
                <div className="mt-1 flex flex-col gap-1">
                  {SAMPLE_CHATS.map((chatTitle) => (
                    <span
                      key={chatTitle}
                      className="truncate text-[7px] text-[#9CA3AF] lg:text-[8.5px]"
                    >
                      {chatTitle}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex flex-1 flex-col bg-white">
            <div className="flex h-6 items-center justify-end gap-2 border-b border-[#F3F4F6] px-3 sm:h-8">
              <Bell className="h-2.5 w-2.5 text-[#9CA3AF] sm:h-3 sm:w-3" />
              <span className="h-3.5 w-3.5 rounded-full bg-[#2563EB]/20 sm:h-4 sm:w-4" />
            </div>

            <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 text-center sm:px-6">
              <div className="pointer-events-none absolute top-1/2 left-1/2 h-24 w-24 -translate-x-[75%] -translate-y-1/2 rounded-full bg-rose-200/45 blur-2xl sm:h-32 sm:w-32" />
              <div className="pointer-events-none absolute top-1/2 left-1/2 h-24 w-24 -translate-x-[20%] -translate-y-1/2 rounded-full bg-amber-100/65 blur-2xl sm:h-32 sm:w-32" />

              <p className="relative z-10 text-xs font-bold tracking-tight text-[#1E3A8A] sm:text-base lg:text-xl">
                Sederhanakan Materimu
              </p>
              <p className="relative z-10 mt-1 text-[7px] text-[#6B7280] sm:text-[9px] lg:text-[11px]">
                Semua materi jadi lebih mudah dipahami di sini
              </p>

              <div className="relative z-10 mt-3 flex w-full max-w-[260px] items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-2.5 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.06)] sm:mt-4 sm:max-w-[320px] sm:px-3.5 sm:py-2">
                <span className="flex-1 truncate text-left text-[7px] text-[#9CA3AF] sm:text-[9px] lg:text-[10px]">
                  Materi apa hari ini...
                </span>
                <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[7px] font-semibold text-white sm:px-2.5 sm:py-1 sm:text-[9px]">
                  Add +
                </span>
                <Mic className="h-2.5 w-2.5 shrink-0 text-[#6B7280] sm:h-3 sm:w-3" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto h-3 w-full rounded-b-xl bg-gradient-to-b from-[#E5E7EB] via-[#D1D5DB] to-[#9CA3AF] shadow-inner sm:h-4">
        <div className="mx-auto h-1 w-14 rounded-b-full bg-[#9CA3AF] sm:h-1.5 sm:w-20" />
      </div>
    </div>
  );
}
