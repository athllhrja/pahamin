begin;

create table public.admin_pahamin (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admin_pahamin enable row level security;
revoke all on public.admin_pahamin from public, anon, authenticated;

alter table public.umpan_balik
  add column status varchar(10) not null default 'baru'
  check (status in ('baru', 'diproses', 'selesai'));

create function public.akses_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.sesi_aktif() and exists (
    select 1 from public.admin_pahamin where user_id = auth.uid()
  );
$$;

create function public.ringkasan_admin() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.akses_admin() then
    raise exception 'Akses ditolak' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'pengguna', (select count(*) from auth.users),
    'tugas', (select count(*) from public.tugas),
    'selesai', (select count(*) from public.tugas where selesai),
    'pdfSiap', (select count(*) from public.dokumen where status_proses = 'READY'),
    'pdfGagal', (select count(*) from public.dokumen where status_proses = 'FAILED'),
    'bugTerbuka', (select count(*) from public.umpan_balik where jenis = 'bug' and status <> 'selesai')
  );
end;
$$;

create function public.pengguna_admin(p_cari text, p_offset integer)
returns table (id uuid, nama text, email text, terdaftar timestamptz, tugas bigint, dokumen bigint, "isAdmin" boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.akses_admin() then
    raise exception 'Akses ditolak' using errcode = '42501';
  end if;
  return query
    select akun.id, akun.raw_user_meta_data->>'full_name', akun.email::text, akun.created_at,
      (select count(*) from public.tugas where user_id = akun.id),
      (select count(*) from public.dokumen where user_id = akun.id),
      exists (select 1 from public.admin_pahamin where user_id = akun.id)
    from auth.users akun
    where strpos(lower(coalesce(akun.email, '')), lower(p_cari)) > 0
       or strpos(lower(coalesce(akun.raw_user_meta_data->>'full_name', '')), lower(p_cari)) > 0
    order by akun.created_at desc, akun.id
    limit 21 offset p_offset;
end;
$$;

create function public.umpan_balik_admin(p_jenis text, p_tanggal date, p_offset integer)
returns table (id uuid, jenis varchar, isi text, status varchar, dibuat_pada timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.akses_admin() then
    raise exception 'Akses ditolak' using errcode = '42501';
  end if;
  return query
    select laporan.umpan_balik_id, laporan.jenis, laporan.isi, laporan.status, laporan.dibuat_pada
    from public.umpan_balik laporan
    where (p_jenis is null or laporan.jenis = p_jenis)
      and (p_tanggal is null or (laporan.dibuat_pada at time zone 'Asia/Jakarta')::date = p_tanggal)
    order by laporan.dibuat_pada desc, laporan.umpan_balik_id
    limit 21 offset p_offset;
end;
$$;

create function public.ubah_status_admin(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.akses_admin() then
    raise exception 'Akses ditolak' using errcode = '42501';
  end if;
  update public.umpan_balik set status = p_status where umpan_balik_id = p_id;
  if not found then
    raise exception 'Laporan tidak ditemukan';
  end if;
end;
$$;

revoke all on function public.akses_admin(), public.ringkasan_admin(),
  public.pengguna_admin(text, integer), public.umpan_balik_admin(text, date, integer),
  public.ubah_status_admin(uuid, text) from public, anon, authenticated;
grant execute on function public.akses_admin(), public.ringkasan_admin(),
  public.pengguna_admin(text, integer), public.umpan_balik_admin(text, date, integer),
  public.ubah_status_admin(uuid, text) to authenticated;

commit;
