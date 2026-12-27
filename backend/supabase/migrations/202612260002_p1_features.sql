begin;

create table if not exists public.periode_semester (
  semester_id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nama varchar(60) not null check (nama ~ '[^[:space:]]'),
  tanggal_mulai date not null,
  tanggal_selesai date not null,
  aktif boolean not null default true,
  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz not null default now(),
  check (tanggal_selesai > tanggal_mulai)
);

create index if not exists periode_semester_pemilik
  on public.periode_semester(user_id, aktif, tanggal_mulai desc);

create trigger periode_semester_diperbarui
  before update on public.periode_semester
  for each row execute function public.catat_waktu_perubahan();

alter table public.periode_semester enable row level security;
revoke all on public.periode_semester from public, anon, authenticated;
grant select, insert (semester_id, user_id, nama, tanggal_mulai, tanggal_selesai, aktif),
  update (nama, tanggal_mulai, tanggal_selesai, aktif),
  delete on public.periode_semester to authenticated;

create policy periode_semester_pemilik
  on public.periode_semester for all to authenticated
  using ((select auth.uid()) = user_id and (select public.sesi_aktif()))
  with check ((select auth.uid()) = user_id and (select public.sesi_aktif()));

create table if not exists public.mata_kuliah (
  matkul_id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  semester_id uuid references public.periode_semester(semester_id) on delete set null,
  kode varchar(20),
  nama varchar(100) not null check (nama ~ '[^[:space:]]'),
  warna varchar(20) not null default '#2563EB',
  ikon varchar(30) not null default 'book',
  dibuat_pada timestamptz not null default now()
);

create unique index if not exists mata_kuliah_unik_semester
  on public.mata_kuliah(user_id, semester_id, lower(nama))
  where semester_id is not null;

create unique index if not exists mata_kuliah_unik_umum
  on public.mata_kuliah(user_id, lower(nama))
  where semester_id is null;

alter table public.mata_kuliah enable row level security;
revoke all on public.mata_kuliah from public, anon, authenticated;
grant select, insert (matkul_id, user_id, semester_id, kode, nama, warna, ikon),
  update (semester_id, kode, nama, warna, ikon),
  delete on public.mata_kuliah to authenticated;

create policy mata_kuliah_pemilik
  on public.mata_kuliah for all to authenticated
  using ((select auth.uid()) = user_id and (select public.sesi_aktif()))
  with check (
    (select auth.uid()) = user_id
    and (select public.sesi_aktif())
    and (
      semester_id is null
      or exists (
        select 1 from public.periode_semester s
        where s.semester_id = mata_kuliah.semester_id
          and s.user_id = (select auth.uid())
      )
    )
  );

alter table public.tugas
  add column if not exists status_tugas varchar(15) not null default 'TODO'
    check (status_tugas in ('TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED')),
  add column if not exists selesai_pada timestamptz,
  add column if not exists matkul_id uuid references public.mata_kuliah(matkul_id) on delete set null;

update public.tugas
set
  status_tugas = case when selesai then 'DONE' else 'TODO' end,
  selesai_pada = case when selesai then coalesce(diperbarui_pada, dibuat_pada, now()) else null end
where status_tugas = 'TODO' and selesai = true;

grant update (status_tugas, selesai_pada, matkul_id) on public.tugas to authenticated;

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
  );

create or replace function public.selaraskan_status_tugas() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.status_tugas = 'DONE' or new.selesai = true then
      new.status_tugas := 'DONE';
      new.selesai := true;
      new.selesai_pada := coalesce(new.selesai_pada, statement_timestamp());
    else
      new.selesai := false;
      new.selesai_pada := null;
    end if;
    return new;
  end if;

  if new.status_tugas is distinct from old.status_tugas then
    new.selesai := (new.status_tugas = 'DONE');
  elsif new.selesai is distinct from old.selesai then
    new.status_tugas := case when new.selesai then 'DONE' else 'TODO' end;
  end if;

  if new.status_tugas = 'DONE' then
    new.selesai := true;
    new.selesai_pada := coalesce(old.selesai_pada, new.selesai_pada, statement_timestamp());
  else
    new.selesai := false;
    new.selesai_pada := null;
  end if;

  return new;
end;
$$;

revoke all on function public.selaraskan_status_tugas() from public, anon, authenticated;

drop trigger if exists tugas_selaraskan_status on public.tugas;
create trigger tugas_selaraskan_status
  before insert or update on public.tugas
  for each row execute function public.selaraskan_status_tugas();

alter table public.dokumen
  add column if not exists kategori varchar(20) not null default 'materi'
    check (kategori in ('silabus', 'materi', 'referensi', 'tugas')),
  add column if not exists matkul_id uuid references public.mata_kuliah(matkul_id) on delete set null,
  add column if not exists diarsipkan boolean not null default false;

grant update (kategori, matkul_id, diarsipkan) on public.dokumen to authenticated;

drop policy if exists dokumen_pemilik on public.dokumen;
create policy dokumen_pemilik on public.dokumen for all to authenticated
  using ((select auth.uid()) = user_id and (select public.sesi_aktif()))
  with check (
    (select auth.uid()) = user_id
    and (select public.sesi_aktif())
    and (
      matkul_id is null
      or exists (
        select 1 from public.mata_kuliah m
        where m.matkul_id = dokumen.matkul_id
          and m.user_id = (select auth.uid())
      )
    )
  );

create or replace function public.periksa_kuota_dokumen() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  update public.profil_pengguna set diperbarui_pada = now() where user_id = new.user_id;
  if not found then raise exception 'AUTH_INVALID' using errcode = '42501'; end if;
  if coalesce(new.diarsipkan, false) = false and (
    select count(*) from public.dokumen where user_id = new.user_id and diarsipkan = false
  ) >= 10 then
    raise exception 'QUOTA_EXCEEDED' using errcode = 'P0001';
  end if;
  if (select count(*) from public.dokumen where user_id = new.user_id) >= 30 then
    raise exception 'ARCHIVE_QUOTA_EXCEEDED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create or replace function public.periksa_arsip_dokumen() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if old.diarsipkan = false and new.diarsipkan = true and new.status_proses <> 'READY' then
    raise exception 'ARCHIVE_REQUIRES_READY' using errcode = 'P0001';
  end if;
  if old.diarsipkan = true and new.diarsipkan = false and (
    select count(*) from public.dokumen where user_id = new.user_id and diarsipkan = false
  ) >= 10 then
    raise exception 'QUOTA_EXCEEDED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke all on function public.periksa_arsip_dokumen() from public, anon, authenticated;

drop trigger if exists dokumen_arsip_guard on public.dokumen;
create trigger dokumen_arsip_guard
  before update of diarsipkan on public.dokumen
  for each row execute function public.periksa_arsip_dokumen();

create table if not exists public.tugas_dokumen (
  tugas_id uuid not null references public.tugas(tugas_id) on delete cascade,
  dokumen_id uuid not null references public.dokumen(dokumen_id) on delete cascade,
  dibuat_pada timestamptz not null default now(),
  primary key (tugas_id, dokumen_id)
);

create index if not exists tugas_dokumen_dokumen_idx on public.tugas_dokumen(dokumen_id);

alter table public.tugas_dokumen enable row level security;
revoke all on public.tugas_dokumen from public, anon, authenticated;
grant select, insert, delete on public.tugas_dokumen to authenticated;

create policy tugas_dokumen_pemilik on public.tugas_dokumen for all to authenticated
  using (
    (select public.sesi_aktif())
    and exists (
      select 1 from public.tugas t
      where t.tugas_id = tugas_dokumen.tugas_id
        and t.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.dokumen d
      where d.dokumen_id = tugas_dokumen.dokumen_id
        and d.user_id = (select auth.uid())
    )
  )
  with check (
    (select public.sesi_aktif())
    and exists (
      select 1 from public.tugas t
      where t.tugas_id = tugas_dokumen.tugas_id
        and t.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.dokumen d
      where d.dokumen_id = tugas_dokumen.dokumen_id
        and d.user_id = (select auth.uid())
    )
  );

create table if not exists public.notifikasi_pengguna (
  notifikasi_id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  jenis varchar(20) not null check (jenis in ('task_due', 'task_overdue', 'streak', 'system')),
  target_id uuid not null default '00000000-0000-0000-0000-000000000000'::uuid,
  tanggal_pemicu date not null,
  judul varchar(120) not null check (judul ~ '[^[:space:]]'),
  pesan text not null check (pesan ~ '[^[:space:]]'),
  dibaca boolean not null default false,
  dibuat_pada timestamptz not null default now(),
  constraint notifikasi_unik_harian unique (user_id, jenis, target_id, tanggal_pemicu)
);

create index if not exists notifikasi_pengguna_pemilik
  on public.notifikasi_pengguna(user_id, dibaca, dibuat_pada desc);

alter table public.notifikasi_pengguna enable row level security;
revoke all on public.notifikasi_pengguna from public, anon, authenticated;
grant select,
  insert (user_id, jenis, target_id, tanggal_pemicu, judul, pesan),
  update (dibaca),
  delete on public.notifikasi_pengguna to authenticated;

create policy notifikasi_pengguna_pemilik on public.notifikasi_pengguna for all to authenticated
  using ((select auth.uid()) = user_id and (select public.sesi_aktif()))
  with check ((select auth.uid()) = user_id and (select public.sesi_aktif()));

commit;
