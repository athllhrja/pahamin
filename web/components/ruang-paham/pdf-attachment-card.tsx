import { FileText, Loader2, X } from "lucide-react";

interface PdfAttachmentCardProps {
  fileName: string;
  uploading?: boolean;
  onRemove?: () => void;
}

export function PdfAttachmentCard({
  fileName,
  uploading = false,
  onRemove,
}: PdfAttachmentCardProps) {
  return (
    <div className="relative inline-flex w-fit max-w-[200px] flex-col gap-1.5 rounded-xl bg-[#e5e7eb]/85 px-3 py-2.5 pr-8 text-left dark:bg-muted">
      <span className="truncate text-xs font-medium text-[#374151] dark:text-foreground">
        {fileName}
      </span>
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6b7280] dark:text-muted-foreground">
        {uploading ? (
          <Loader2
            aria-label="Mengunggah berkas"
            className="h-3.5 w-3.5 shrink-0 animate-spin text-[#2563eb]"
          />
        ) : (
          <FileText className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>PDF</span>
      </span>
      {onRemove && (
        <button
          type="button"
          disabled={uploading}
          onClick={onRemove}
          aria-label="Hapus lampiran"
          className="absolute top-1.5 right-1.5 cursor-pointer rounded-full p-1 text-[#6b7280] transition hover:bg-white/80 hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 dark:text-muted-foreground dark:hover:bg-card dark:hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
