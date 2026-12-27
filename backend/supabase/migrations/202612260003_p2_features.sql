begin;

alter table public.tugas
  add column if not exists prasyarat_tugas_id uuid references public.tugas(tugas_id) on delete set null,
  add column if not exists estimasi_menit integer check (estimasi_menit is null or estimasi_menit between 5 and 1440),
  add column if not exists aturan_ulang jsonb check (
    aturan_ulang is null
    or (
      jsonb_typeof(aturan_ulang) = 'object'
      and (aturan_ulang->>'frekuensi') in ('mingguan', 'bulanan')
    )
  );

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'tugas_tidak_siklus_diri'
  ) then
    alter table public.tugas
      add constraint tugas_tidak_siklus_diri
      check (prasyarat_tugas_id is null or prasyarat_tugas_id <> tugas_id);
  end if;
end $$;

create index if not exists tugas_prasyarat_idx on public.tugas(prasyarat_tugas_id)
  where prasyarat_tugas_id is not null;

grant update (prasyarat_tugas_id, estimasi_menit, aturan_ulang) on public.tugas to authenticated;

create or replace function public.tugas_milik_pengguna(p_tugas_id uuid) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  return exists (
    select 1 from public.tugas
    where tugas_id = p_tugas_id
      and user_id = (select auth.uid())
  );
end;
$$;

revoke all on function public.tugas_milik_pengguna(uuid) from public, anon;
grant execute on function public.tugas_milik_pengguna(uuid) to authenticated;

drop policy if exists tugas_insert on public.tugas;
create policy tugas_insert on public.tugas for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (select public.sesi_aktif())
    and (
      matkul_id is null
      or exists (
        select 1 from public.mata_kuliah m
        where m.matkul_id = tugas.matkul_id
          and m.user_id = (select auth.uid())
      )
    )
    and (
      prasyarat_tugas_id is null
      or (
        prasyarat_tugas_id <> tugas_id
        and (select public.tugas_milik_pengguna(prasyarat_tugas_id))
      )
    )
  );

drop policy if exists tugas_update on public.tugas;
create policy tugas_update on public.tugas for update to authenticated
  using ((select auth.uid()) = user_id and (select public.sesi_aktif()))
  with check (
    (select auth.uid()) = user_id
    and (select public.sesi_aktif())
    and (
      matkul_id is null
      or exists (
        select 1 from public.mata_kuliah m
        where m.matkul_id = tugas.matkul_id
          and m.user_id = (select auth.uid())
      )
    )
    and (
      prasyarat_tugas_id is null
      or (
        prasyarat_tugas_id <> tugas_id
        and (select public.tugas_milik_pengguna(prasyarat_tugas_id))
      )
    )
  );

create or replace function public.cegah_siklus_tugas() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  p_owner uuid;
  ada_siklus boolean;
begin
  if new.prasyarat_tugas_id is null then
    return new;
  end if;
  if new.prasyarat_tugas_id = new.tugas_id then
    raise exception 'CYCLIC_DEPENDENCY' using errcode = 'P0001';
  end if;
  select user_id into p_owner from public.tugas where tugas_id = new.prasyarat_tugas_id;
  if p_owner is null or p_owner <> new.user_id then
    raise exception 'INVALID_PREREQUISITE' using errcode = '42501';
  end if;
  with recursive rantai(id, kedalaman) as (
    select prasyarat_tugas_id, 1 from public.tugas where tugas_id = new.prasyarat_tugas_id
    union all
    select t.prasyarat_tugas_id, r.kedalaman + 1
    from public.tugas t
    join rantai r on t.tugas_id = r.id
    where t.prasyarat_tugas_id is not null and r.kedalaman < 50
  )
  select exists (select 1 from rantai where id = new.tugas_id) into ada_siklus;
  if ada_siklus then
    raise exception 'CYCLIC_DEPENDENCY' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke all on function public.cegah_siklus_tugas() from public, anon, authenticated;

drop trigger if exists tugas_anti_siklus on public.tugas;
create trigger tugas_anti_siklus
  before insert or update of prasyarat_tugas_id on public.tugas
  for each row execute function public.cegah_siklus_tugas();

create table if not exists public.agenda_akademik (
  agenda_id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  matkul_id uuid references public.mata_kuliah(matkul_id) on delete set null,
  judul varchar(150) not null check (length(btrim(judul)) between 1 and 150 and judul ~ '[^[:space:]]'),
  jenis varchar(15) not null default 'kegiatan' check (jenis in ('kuliah', 'uts', 'uas', 'kegiatan')),
  mulai_pada timestamptz not null,
  selesai_pada timestamptz not null,
  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz not null default now(),
  check (selesai_pada >= mulai_pada)
);

create index if not exists agenda_akademik_pemilik
  on public.agenda_akademik(user_id, mulai_pada);

drop trigger if exists agenda_akademik_diperbarui on public.agenda_akademik;
create trigger agenda_akademik_diperbarui
  before update on public.agenda_akademik
  for each row execute function public.catat_waktu_perubahan();

alter table public.agenda_akademik enable row level security;
revoke all on public.agenda_akademik from public, anon, authenticated;
grant select,
  insert (agenda_id, user_id, matkul_id, judul, jenis, mulai_pada, selesai_pada),
  update (matkul_id, judul, jenis, mulai_pada, selesai_pada),
  delete on public.agenda_akademik to authenticated;

drop policy if exists agenda_akademik_pemilik on public.agenda_akademik;
create policy agenda_akademik_pemilik
  on public.agenda_akademik for all to authenticated
  using ((select auth.uid()) = user_id and (select public.sesi_aktif()))
  with check (
    (select auth.uid()) = user_id
    and (select public.sesi_aktif())
    and (
      matkul_id is null
      or exists (
        select 1 from public.mata_kuliah m
        where m.matkul_id = agenda_akademik.matkul_id
          and m.user_id = (select auth.uid())
      )
    )
  );

alter table public.dokumen
  add column if not exists versi integer not null default 1 check (versi >= 1);

grant update (versi) on public.dokumen to authenticated;

drop policy if exists pdf_update on storage.objects;
create policy pdf_update on storage.objects for update to authenticated
  using (
    bucket_id = 'dokumen-pdf'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.sesi_aktif())
  )
  with check (
    bucket_id = 'dokumen-pdf'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.sesi_aktif())
    and exists (
      select 1 from public.dokumen d
      where d.lokasi_file = name and d.user_id = (select auth.uid())
    )
  );

alter table public.pesan_chat
  add column if not exists versi_dokumen integer not null default 1 check (versi_dokumen >= 1);

create table if not exists public.riwayat_aktivitas (
  aktivitas_id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  aksi varchar(40) not null check (aksi ~ '[^[:space:]]'),
  entitas_jenis varchar(30) not null check (entitas_jenis ~ '[^[:space:]]'),
  entitas_id uuid,
  ringkasan varchar(255) not null check (ringkasan ~ '[^[:space:]]'),
  dibuat_pada timestamptz not null default now()
);

create index if not exists riwayat_aktivitas_pemilik
  on public.riwayat_aktivitas(user_id, dibuat_pada desc);

alter table public.riwayat_aktivitas enable row level security;
revoke all on public.riwayat_aktivitas from public, anon, authenticated;
grant select,
  insert (user_id, aksi, entitas_jenis, entitas_id, ringkasan),
  delete on public.riwayat_aktivitas to authenticated;

drop policy if exists riwayat_aktivitas_pemilik on public.riwayat_aktivitas;
create policy riwayat_aktivitas_pemilik
  on public.riwayat_aktivitas for all to authenticated
  using ((select auth.uid()) = user_id and (select public.sesi_aktif()))
  with check ((select auth.uid()) = user_id and (select public.sesi_aktif()));

grant insert (semester_id) on public.periode_semester to authenticated;
grant insert (matkul_id) on public.mata_kuliah to authenticated;

commit;
