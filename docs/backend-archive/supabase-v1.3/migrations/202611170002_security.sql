begin;

create function public.sesi_aktif() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.sessions
    where id::text = (select auth.jwt()->>'session_id')
      and user_id = (select auth.uid())
      and (not_after is null or not_after > now())
  );
$$;
revoke all on function public.sesi_aktif() from public, anon;
grant execute on function public.sesi_aktif() to authenticated;

alter table public.profil_pengguna enable row level security;
alter table public.tugas enable row level security;
alter table public.dokumen enable row level security;
alter table public.potongan_dokumen enable row level security;
alter table public.pesan_chat enable row level security;
alter table public.umpan_balik enable row level security;

revoke all on public.profil_pengguna, public.tugas, public.dokumen, public.potongan_dokumen, public.pesan_chat, public.umpan_balik from anon, authenticated;
grant select, update(preferensi, streak_belajar, diperbarui_pada) on public.profil_pengguna to authenticated;
grant select, insert, delete on public.tugas, public.dokumen to authenticated;
grant update(judul, mendesak, penting, selesai, posisi) on public.tugas to authenticated;
grant update(status_proses, kode_error, jumlah_halaman, ringkasan, ringkasan_dibuat_pada, diproses_pada) on public.dokumen to authenticated;
grant select, insert, delete on public.potongan_dokumen to authenticated;
grant select, insert on public.pesan_chat, public.umpan_balik to authenticated;

create policy profil_select on public.profil_pengguna for select to authenticated using ((select auth.uid()) = user_id and (select public.sesi_aktif()));
create policy profil_update on public.profil_pengguna for update to authenticated using ((select auth.uid()) = user_id and (select public.sesi_aktif())) with check ((select auth.uid()) = user_id and (select public.sesi_aktif()));
create policy tugas_pemilik on public.tugas for all to authenticated using ((select auth.uid()) = user_id and (select public.sesi_aktif())) with check ((select auth.uid()) = user_id and (select public.sesi_aktif()));
create policy dokumen_pemilik on public.dokumen for all to authenticated using ((select auth.uid()) = user_id and (select public.sesi_aktif())) with check ((select auth.uid()) = user_id and (select public.sesi_aktif()));
create policy potongan_select on public.potongan_dokumen for select to authenticated using (exists (select 1 from public.dokumen d where d.dokumen_id = potongan_dokumen.dokumen_id));
create policy potongan_insert on public.potongan_dokumen for insert to authenticated with check (exists (select 1 from public.dokumen d where d.dokumen_id = potongan_dokumen.dokumen_id));
create policy potongan_delete on public.potongan_dokumen for delete to authenticated using (exists (select 1 from public.dokumen d where d.dokumen_id = potongan_dokumen.dokumen_id));
create policy pesan_select on public.pesan_chat for select to authenticated using ((select auth.uid()) = user_id and (select public.sesi_aktif()));
create policy pesan_insert on public.pesan_chat for insert to authenticated with check ((select auth.uid()) = user_id and (select public.sesi_aktif()) and exists (select 1 from public.dokumen d where d.dokumen_id = pesan_chat.dokumen_id and d.user_id = pesan_chat.user_id and d.status_proses = 'READY'));
create policy umpan_select on public.umpan_balik for select to authenticated using ((select auth.uid()) = user_id and (select public.sesi_aktif()));
create policy umpan_insert on public.umpan_balik for insert to authenticated with check ((select auth.uid()) = user_id and (select public.sesi_aktif()));

create function public.periksa_kuota_dokumen() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  update public.profil_pengguna set diperbarui_pada = now() where user_id = new.user_id;
  if not found then raise exception 'AUTH_INVALID' using errcode = '42501'; end if;
  if (select count(*) from public.dokumen where user_id = new.user_id) >= 10 then
    raise exception 'QUOTA_EXCEEDED' using errcode = 'P0001';
  end if;
  if new.status_proses <> 'PENDING' or new.ringkasan is not null then
    raise exception 'VALIDATION_ERROR' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger dokumen_kuota before insert on public.dokumen for each row execute function public.periksa_kuota_dokumen();

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('dokumen-pdf', 'dokumen-pdf', false, 5242880, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['application/pdf'];

create policy pdf_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'dokumen-pdf' and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select public.sesi_aktif())
  and exists (select 1 from public.dokumen d where d.lokasi_file = name and d.status_proses = 'PENDING')
);
create policy pdf_select on storage.objects for select to authenticated using (
  bucket_id = 'dokumen-pdf' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.sesi_aktif())
);
create policy pdf_delete on storage.objects for delete to authenticated using (
  bucket_id = 'dokumen-pdf' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.sesi_aktif())
);

create function public.cegah_file_yatim() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if exists (select 1 from storage.objects where bucket_id = 'dokumen-pdf' and name = old.lokasi_file) then
    raise exception 'STORAGE_DELETE_REQUIRED' using errcode = '23514';
  end if;
  return old;
end;
$$;
create trigger dokumen_hapus_file before delete on public.dokumen for each row execute function public.cegah_file_yatim();

commit;
