begin;

create schema if not exists extensions;
create extension if not exists vector with schema extensions;

create table public.profil_pengguna (
  user_id uuid primary key references auth.users(id) on delete cascade,
  streak_belajar integer not null default 0 check (streak_belajar >= 0),
  preferensi jsonb not null default '{}'::jsonb check (jsonb_typeof(preferensi) = 'object'),
  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz not null default now()
);

create table public.tugas (
  tugas_id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  judul varchar(150) not null check (length(btrim(judul)) between 1 and 150 and judul ~ '[^[:space:]]'),
  mendesak boolean not null,
  penting boolean not null,
  selesai boolean not null default false,
  posisi integer not null default 0 check (posisi >= 0),
  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz not null default now()
);
create index tugas_pemilik_posisi on public.tugas(user_id, mendesak, penting, posisi, tugas_id);

create table public.dokumen (
  dokumen_id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nama_file varchar(255) not null check (length(btrim(nama_file)) > 0),
  lokasi_file varchar(512) not null unique,
  ukuran_file bigint not null check (ukuran_file between 1 and 5242880),
  jumlah_halaman integer check (jumlah_halaman > 0),
  status_proses varchar(10) not null default 'PENDING' check (status_proses in ('PENDING', 'PROCESSING', 'READY', 'FAILED')),
  kode_error varchar(30) check (kode_error in ('INVALID_PDF', 'ENCRYPTED', 'EMPTY', 'NO_TEXT', 'TIMEOUT', 'UPSTREAM_UNAVAILABLE', 'INTERNAL_ERROR')),
  ringkasan text,
  ringkasan_dibuat_pada timestamptz,
  diproses_pada timestamptz,
  dibuat_pada timestamptz not null default now(),
  unique (dokumen_id, user_id),
  check (lokasi_file = user_id::text || '/' || dokumen_id::text || '.pdf'),
  check ((status_proses = 'FAILED') = (kode_error is not null)),
  check ((ringkasan is null) = (ringkasan_dibuat_pada is null)),
  check (status_proses <> 'PROCESSING' or diproses_pada is not null),
  check (status_proses <> 'READY' or jumlah_halaman is not null)
);
create index dokumen_pemilik on public.dokumen(user_id);
create index dokumen_macet on public.dokumen(diproses_pada) where status_proses = 'PROCESSING';

create table public.potongan_dokumen (
  potongan_id uuid primary key default gen_random_uuid(),
  dokumen_id uuid not null references public.dokumen(dokumen_id) on delete cascade,
  urutan integer not null check (urutan >= 0),
  halaman integer not null check (halaman between 1 and 20),
  isi text not null check (length(btrim(isi)) > 0),
  embedding extensions.vector(768) not null,
  unique (dokumen_id, urutan)
);
create index potongan_embedding on public.potongan_dokumen using hnsw (embedding extensions.vector_cosine_ops);

create table public.pesan_chat (
  pesan_id uuid primary key default gen_random_uuid(),
  dokumen_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  peran varchar(9) not null check (peran in ('user', 'assistant')),
  isi text not null check (length(btrim(isi)) > 0 and isi ~ '[^[:space:]]'),
  sumber jsonb,
  urutan integer not null check (urutan >= 0),
  dibuat_pada timestamptz not null default now(),
  foreign key (dokumen_id, user_id) references public.dokumen(dokumen_id, user_id) on delete cascade,
  unique (dokumen_id, urutan),
  check (peran <> 'user' or (length(isi) <= 1000 and sumber is null)),
  check (sumber is null or jsonb_typeof(sumber) = 'array')
);
create index pesan_pemilik_waktu on public.pesan_chat(user_id, dibuat_pada) where peran = 'user';

create table public.umpan_balik (
  umpan_balik_id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  jenis varchar(8) not null check (jenis in ('bug', 'feedback')),
  isi text not null check (length(btrim(isi)) between 1 and 2000 and isi ~ '[^[:space:]]'),
  dibuat_pada timestamptz not null default now()
);
create index umpan_pemilik on public.umpan_balik(user_id);

create function public.perbarui_timestamp() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.diperbarui_pada := now();
  return new;
end;
$$;
create trigger tugas_timestamp before update on public.tugas for each row execute function public.perbarui_timestamp();
create trigger profil_timestamp before update on public.profil_pengguna for each row execute function public.perbarui_timestamp();

create function public.buat_profil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profil_pengguna(user_id) values (new.id);
  return new;
end;
$$;
revoke all on function public.buat_profil() from public, anon, authenticated;
create trigger saat_akun_dibuat after insert on auth.users for each row execute function public.buat_profil();
insert into public.profil_pengguna(user_id) select id from auth.users on conflict do nothing;

commit;
