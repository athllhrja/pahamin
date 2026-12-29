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
    <div className="relative inline-flex w-fit max-w-[240px] flex-col gap-1.5 rounded-xl bg-[#e5e7eb]/85 px-3 py-2.5 pr-12 text-left md:max-w-[200px] md:pr-8 dark:bg-muted">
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
          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>PDF</span>
      </span>
      {onRemove && (
        <button
          type="button"
          disabled={uploading}
          onClick={onRemove}
          aria-label="Hapus lampiran"
          className="absolute top-1/2 right-0.5 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-white/80 hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 md:top-1.5 md:right-1.5 md:h-auto md:w-auto md:translate-y-0 md:p-1 dark:text-muted-foreground dark:hover:bg-card dark:hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
