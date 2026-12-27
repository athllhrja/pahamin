begin;

create table if not exists public.pengaturan_sistem (
  id boolean primary key default true check (id),
  maintenance_aktif boolean not null default false,
  pesan_maintenance text not null default 'PahaMIn sedang dalam pemeliharaan terjadwal. Silakan coba beberapa saat lagi.'
    check (length(pesan_maintenance) <= 500 and pesan_maintenance ~ '[^[:space:]]'),
  diperbarui_pada timestamptz not null default now()
);

insert into public.pengaturan_sistem (id)
values (true)
on conflict (id) do nothing;

alter table public.pengaturan_sistem enable row level security;
revoke all on public.pengaturan_sistem from public, anon, authenticated;
grant select on public.pengaturan_sistem to anon, authenticated;

drop policy if exists pengaturan_sistem_select on public.pengaturan_sistem;
create policy pengaturan_sistem_select on public.pengaturan_sistem
  for select to anon, authenticated
  using (true);

create or replace function public.status_maintenance() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'aktif', coalesce((select maintenance_aktif from public.pengaturan_sistem where id = true), false),
    'pesan', coalesce(
      (select pesan_maintenance from public.pengaturan_sistem where id = true),
      'PahaMIn sedang dalam pemeliharaan terjadwal. Silakan coba beberapa saat lagi.'
    ),
    'diperbarui_pada', coalesce((select diperbarui_pada from public.pengaturan_sistem where id = true), now())
  );
$$;

create or replace function public.ubah_maintenance_admin(p_aktif boolean, p_pesan text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  hasil public.pengaturan_sistem;
begin
  if not public.akses_admin() then
    raise exception 'Akses ditolak' using errcode = '42501';
  end if;
  insert into public.pengaturan_sistem (id, maintenance_aktif, pesan_maintenance, diperbarui_pada)
  values (true, p_aktif, trim(p_pesan), statement_timestamp())
  on conflict (id) do update
    set maintenance_aktif = excluded.maintenance_aktif,
        pesan_maintenance = excluded.pesan_maintenance,
        diperbarui_pada = excluded.diperbarui_pada
  returning * into hasil;
  return jsonb_build_object(
    'aktif', hasil.maintenance_aktif,
    'pesan', hasil.pesan_maintenance,
    'diperbarui_pada', hasil.diperbarui_pada
  );
end;
$$;

create or replace function public.monitoring_admin() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.akses_admin() then
    raise exception 'Akses ditolak' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'pdfErrors', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object('kode', kode, 'jumlah', jumlah)
          order by jumlah desc, kode asc
        )
        from (
          select coalesce(kode_error, 'UNKNOWN') as kode, count(*)::integer as jumlah
          from public.dokumen
          where status_proses = 'FAILED'
          group by coalesce(kode_error, 'UNKNOWN')
        ) ringkasan_error
      ),
      '[]'::jsonb
    ),
    'totalChat', (select count(*)::integer from public.pesan_chat where peran = 'assistant'),
    'insufficientChat', (
      select count(*)::integer
      from public.pesan_chat
      where peran = 'assistant'
        and isi = 'Informasi tersebut tidak ditemukan dalam materi.'
    ),
    'totalUkuranPdf', (select coalesce(sum(ukuran_file), 0)::bigint from public.dokumen),
    'totalPotongan', (select count(*)::integer from public.potongan_dokumen)
  );
end;
$$;

revoke all on function public.status_maintenance() from public;
grant execute on function public.status_maintenance() to anon, authenticated;

revoke all on function public.ubah_maintenance_admin(boolean, text), public.monitoring_admin()
  from public, anon, authenticated;
grant execute on function public.ubah_maintenance_admin(boolean, text), public.monitoring_admin()
  to authenticated;

commit;
