begin;

create schema if not exists extensions;
create extension if not exists vector with schema extensions;
grant usage on schema extensions to authenticated;

alter table public.dokumen
  drop constraint dokumen_status_proses_check,
  add constraint dokumen_status_proses_check
    check (status_proses in ('PENDING', 'PROCESSING', 'READY', 'FAILED')),
  add column jumlah_halaman integer check (jumlah_halaman between 1 and 20),
  add column kode_error varchar(30),
  add column ringkasan text,
  add column ringkasan_dibuat_pada timestamptz,
  add column diproses_pada timestamptz,
  add constraint dokumen_kode_error_check
    check ((status_proses = 'FAILED') = (kode_error is not null)),
  add constraint dokumen_ringkasan_check
    check ((ringkasan is null) = (ringkasan_dibuat_pada is null)),
  add constraint dokumen_id_pemilik unique (dokumen_id, user_id);

revoke insert on public.dokumen from authenticated;
grant insert (dokumen_id, user_id, nama_file, lokasi_file, ukuran_file, diunggah_pada)
  on public.dokumen to authenticated;
grant update (status_proses, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada, diproses_pada)
  on public.dokumen to authenticated;

create table public.potongan_dokumen (
  potongan_id uuid primary key default gen_random_uuid(),
  dokumen_id uuid not null references public.dokumen(dokumen_id) on delete cascade,
  urutan integer not null check (urutan > 0),
  halaman integer not null check (halaman between 1 and 20),
  isi text not null check (isi ~ '[^[:space:]]'),
  embedding extensions.vector(768) not null check (extensions.vector_norm(embedding) > 0),
  unique (dokumen_id, urutan)
);

create index potongan_embedding_cosine on public.potongan_dokumen
  using hnsw (embedding extensions.vector_cosine_ops);

create table public.pesan_chat (
  pesan_id uuid primary key default gen_random_uuid(),
  dokumen_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  peran varchar(9) not null check (peran in ('user', 'assistant')),
  isi text not null check (isi ~ '[^[:space:]]'),
  sumber jsonb check (sumber is null or (peran = 'assistant' and jsonb_typeof(sumber) = 'array')),
  urutan integer not null check (urutan > 0),
  dibuat_pada timestamptz not null default now(),
  foreign key (dokumen_id, user_id) references public.dokumen(dokumen_id, user_id) on delete cascade,
  unique (dokumen_id, urutan)
);

create index pesan_chat_pemilik on public.pesan_chat(user_id, dibuat_pada);

alter table public.potongan_dokumen enable row level security;
alter table public.pesan_chat enable row level security;
revoke all on public.potongan_dokumen, public.pesan_chat from public, anon, authenticated;
grant select, insert, delete on public.potongan_dokumen to authenticated;
grant select, insert on public.pesan_chat to authenticated;

create policy potongan_pemilik on public.potongan_dokumen for all to authenticated
  using (exists (
    select 1 from public.dokumen
    where dokumen.dokumen_id = potongan_dokumen.dokumen_id
  ))
  with check (exists (
    select 1 from public.dokumen
    where dokumen.dokumen_id = potongan_dokumen.dokumen_id
  ));

create policy pesan_pemilik on public.pesan_chat for all to authenticated
  using (user_id = (select auth.uid()) and (select public.sesi_aktif()))
  with check (
    user_id = (select auth.uid()) and (select public.sesi_aktif())
    and exists (
      select 1 from public.dokumen where dokumen.dokumen_id = pesan_chat.dokumen_id
    )
  );

create function public.cari_potongan(
  p_dokumen_id uuid,
  p_embedding extensions.vector(768),
  p_limit integer default 5
)
returns table (potongan_id uuid, halaman integer, isi text, similarity double precision)
language sql stable security invoker set search_path = '' as $$
  with potongan_terpilih as materialized (
    select potongan_id, halaman, isi, embedding
    from public.potongan_dokumen
    where dokumen_id = p_dokumen_id
  )
  select potongan_id, halaman, isi,
         1 - (embedding operator(extensions.<=>) p_embedding::extensions.vector(768)) as similarity
  from potongan_terpilih
  where extensions.vector_norm(p_embedding) > 0
  order by embedding operator(extensions.<=>) p_embedding::extensions.vector(768), potongan_id
  limit greatest(0, least(coalesce(p_limit, 5), 5));
$$;

revoke all on function public.cari_potongan(uuid, extensions.vector, integer) from public, anon, authenticated;
grant execute on function public.cari_potongan(uuid, extensions.vector, integer) to authenticated;

commit;
