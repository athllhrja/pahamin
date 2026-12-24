begin;

alter table public.tugas
  add column if not exists tenggat date;

grant update (tenggat) on public.tugas to authenticated;

commit;
