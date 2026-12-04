begin;

alter table public.profil_pengguna
  add column dibuat_pada timestamptz,
  add column streak_belajar integer not null default 0 check (streak_belajar >= 0),
  add column preferensi jsonb not null default '{}'::jsonb check (jsonb_typeof(preferensi) = 'object');

update public.profil_pengguna as profil
set dibuat_pada = coalesce(akun.created_at, profil.diperbarui_pada)
from auth.users as akun
where akun.id = profil.user_id;

alter table public.profil_pengguna
  alter column dibuat_pada set default now(),
  alter column dibuat_pada set not null;

grant update (preferensi) on public.profil_pengguna to authenticated;
grant update (judul, mendesak, penting, selesai, posisi), delete on public.tugas to authenticated;

create policy tugas_update on public.tugas for update to authenticated
  using ((select auth.uid()) = user_id and (select public.sesi_aktif()))
  with check ((select auth.uid()) = user_id and (select public.sesi_aktif()));

create policy tugas_delete on public.tugas for delete to authenticated
  using ((select auth.uid()) = user_id and (select public.sesi_aktif()));

create function public.catat_waktu_perubahan() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.diperbarui_pada := statement_timestamp();
  return new;
end;
$$;

revoke all on function public.catat_waktu_perubahan() from public, anon, authenticated;

create trigger tugas_diperbarui before update on public.tugas
  for each row execute function public.catat_waktu_perubahan();

create trigger profil_diperbarui before update on public.profil_pengguna
  for each row execute function public.catat_waktu_perubahan();

create table public.umpan_balik (
  umpan_balik_id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  jenis varchar(8) not null check (jenis in ('bug', 'feedback')),
  isi text not null check (length(isi) <= 2000 and isi ~ '[^[:space:]]'),
  dibuat_pada timestamptz not null default now()
);

create index umpan_balik_pemilik on public.umpan_balik(user_id, dibuat_pada);
alter table public.umpan_balik enable row level security;
revoke all on public.umpan_balik from public, anon, authenticated;
grant select on public.umpan_balik to authenticated;
grant insert (jenis, isi) on public.umpan_balik to authenticated;

create policy umpan_balik_select on public.umpan_balik for select to authenticated
  using ((select auth.uid()) = user_id and (select public.sesi_aktif()));

create policy umpan_balik_insert on public.umpan_balik for insert to authenticated
  with check ((select auth.uid()) = user_id and (select public.sesi_aktif()));

create function public.hitung_streak_belajar(p_user_id uuid) returns integer
language sql stable security invoker set search_path = '' as $$
  with tanggal_chat as (
    select distinct (dibuat_pada at time zone 'Asia/Jakarta')::date as hari
    from public.pesan_chat
    where user_id = p_user_id and peran = 'user'
      and dibuat_pada <= statement_timestamp()
  ),
  urutan_hari as (
    select hari, max(hari) over () as hari_terakhir,
           row_number() over (order by hari desc) as urutan
    from tanggal_chat
  )
  select count(*)::integer
  from urutan_hari
  where hari_terakhir >= (statement_timestamp() at time zone 'Asia/Jakarta')::date - 1
    and hari = hari_terakhir - (urutan::integer - 1);
$$;

revoke all on function public.hitung_streak_belajar(uuid) from public, anon, authenticated;

update public.profil_pengguna as profil
set streak_belajar = public.hitung_streak_belajar(profil.user_id)
where exists (
  select 1 from public.pesan_chat
  where user_id = profil.user_id and peran = 'user'
);

create function public.perbarui_streak_belajar() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  pemilik uuid := case when tg_op = 'DELETE' then old.user_id else new.user_id end;
  streak integer;
begin
  perform 1 from public.profil_pengguna where user_id = pemilik for update;
  if not found then
    return null;
  end if;

  streak := public.hitung_streak_belajar(pemilik);
  update public.profil_pengguna
  set streak_belajar = streak
  where user_id = pemilik and streak_belajar is distinct from streak;
  return null;
end;
$$;

revoke all on function public.perbarui_streak_belajar() from public, anon, authenticated;

create trigger streak_setelah_chat after insert on public.pesan_chat
  for each row when (new.peran = 'user') execute function public.perbarui_streak_belajar();

create trigger streak_setelah_hapus_chat after delete on public.pesan_chat
  for each row when (old.peran = 'user') execute function public.perbarui_streak_belajar();

commit;
