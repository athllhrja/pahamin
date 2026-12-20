"use client";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  useEffect(() => { console.error({ code: "PAGE_UNAVAILABLE" }); toast.error("Halaman belum dapat dimuat. Coba lagi."); }, []);
  return <div role="alert" className="space-y-4"><p>Data belum dapat dimuat. Periksa koneksi dan konfigurasi Supabase.</p><Button onClick={reset}>Coba lagi</Button></div>;
}
