"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminFilterSchema, type AdminFilter } from "@/lib/schemas/admin";

const TYPES = { "": "Semua jenis", bug: "Bug", feedback: "Saran" };

export function AdminFilters({ filter }: { filter: AdminFilter }) {
  const router = useRouter();
  const { register, control, handleSubmit } = useForm({
    resolver: zodResolver(adminFilterSchema),
    defaultValues: filter,
  });

  return (
    <form
      className="ui-enter flex flex-wrap items-center gap-3"
      onSubmit={handleSubmit(({ cari, jenis, tanggal, menu }) => {
        const params = new URLSearchParams({ menu });
        if (menu === "pengguna" && cari) params.set("cari", cari);
        if (menu === "umpan-balik" && jenis) params.set("jenis", jenis);
        if (menu === "umpan-balik" && tanggal) params.set("tanggal", tanggal);
        router.push(`/admin?${params}`);
      })}
    >
      {filter.menu === "pengguna" ? (
        <Input
          {...register("cari")}
          type="search"
          aria-label="Nama atau email"
          placeholder="Cari nama atau email"
          maxLength={255}
          className="h-10 max-w-sm bg-card"
        />
      ) : (
        <>
          <Controller
            control={control}
            name="jenis"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  aria-label="Jenis laporan"
                  className="h-10 min-w-36 bg-card"
                >
                  <SelectValue>{TYPES[field.value]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TYPES).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <Input
            {...register("tanggal")}
            type="date"
            aria-label="Tanggal laporan"
            className="h-10 w-auto bg-card"
          />
        </>
      )}
      <Button
        type="submit"
        className="h-10 cursor-pointer bg-[#2563eb] text-white"
      >
        <Search className="h-4 w-4" />
        {filter.menu === "pengguna" ? "Cari" : "Terapkan"}
      </Button>
      {(filter.cari || filter.jenis || filter.tanggal) && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push(`/admin?menu=${filter.menu}`)}
        >
          Hapus filter
        </Button>
      )}
    </form>
  );
}
