"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { DocumentRow } from "@backend/types/database";
import { listDocuments, uploadDocument } from "@/lib/api";
import { uploadSchema, type UploadInput } from "@backend/schemas";
import { reportError } from "@backend/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DocumentList() {
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const { handleSubmit, setValue, reset, formState: { errors, isSubmitting } } = useForm<UploadInput>({
    resolver: zodResolver(uploadSchema),
  });
  async function refresh() {
    try {
      setDocuments(await listDocuments());
      setLoaded(true);
      setFailed(false);
    } catch (error) {
      setFailed(true);
      toast.error(reportError(error, "documents-load").message);
    }
  }
  useEffect(() => {
    let active = true;
    void listDocuments().then((data) => {
      if (active) { setDocuments(data); setLoaded(true); }
    }).catch((error: unknown) => {
      if (active) { setFailed(true); toast.error(reportError(error, "documents-load").message); }
    });
    return () => { active = false; };
  }, []);

  return <div className="space-y-6">
    <header>
      <h1 className="text-3xl font-semibold text-primary">Ruang Paham</h1>
      <p className="mt-2">Simpan materi PDF maksimal 5 MB. Maksimal 10 dokumen per akun.</p>
    </header>
    <form className="space-y-4 rounded-2xl bg-card p-6 shadow-sm" aria-busy={isSubmitting}
      onSubmit={handleSubmit(async ({ file }, event) => {
        try {
          const document = await uploadDocument(file);
          setDocuments((previous) => [document, ...previous]);
          reset();
          (event?.target as HTMLFormElement | undefined)?.reset();
          toast.success("Materi berhasil diunggah.");
        } catch (error) {
          const safeError = reportError(error, "document-upload");
          toast.error(safeError.message);
        }
      })}>
      <label htmlFor="pdf">Pilih materi PDF</label>
      <Input id="pdf" type="file" accept=".pdf,application/pdf" disabled={isSubmitting}
        aria-invalid={!!errors.file} aria-describedby="pdf-error"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) setValue("file", file, { shouldValidate: true });
          else reset();
        }} />
      <p id="pdf-error" className="text-sm text-destructive">{errors.file?.message}</p>
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Mengunggah…" : "Unggah materi"}</Button>
    </form>
    <Button variant="outline" disabled={isSubmitting} onClick={refresh}>{failed ? "Coba muat ulang" : "Muat ulang daftar"}</Button>
    <div aria-live="polite" className="space-y-3">
      {!loaded && !failed && <p>Memuat materi…</p>}
      {loaded && documents.length === 0 && <p>Belum ada materi.</p>}
      {documents.map((document) => <article key={document.dokumen_id} className="space-y-2 rounded-2xl bg-card p-5 shadow-sm">
        <h2 className="break-words font-semibold">{document.nama_file}</h2>
        <p>{(document.ukuran_file / 1024).toFixed(0)} KB</p>
        <p>{document.diunggah_pada ? "Materi tersimpan" : "Unggahan belum terkonfirmasi"}</p>
      </article>)}
    </div>
  </div>;
}
