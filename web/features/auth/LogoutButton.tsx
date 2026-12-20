"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { logout } from "@/lib/api";
import { reportError } from "@backend/errors";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function handleLogout() {
    setBusy(true);
    try {
      await logout();
      router.replace("/masuk");
      router.refresh();
    } catch (error) {
      toast.error(reportError(error, "logout").message);
      setBusy(false);
    }
  }
  return <Button variant="outline" disabled={busy} onClick={handleLogout}>{busy ? "Keluar…" : "Keluar"}</Button>;
}
