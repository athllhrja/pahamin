begin;

create function public.simpan_tugas(p_tugas_id uuid, p_judul text, p_mendesak boolean, p_penting boolean, p_selesai boolean, p_posisi integer)
returns public.tugas language plpgsql security invoker set search_path = '' as $$
declare
  hasil public.tugas;
  posisi_tujuan integer;
begin
  update public.profil_pengguna set diperbarui_pada = now() where user_id = auth.uid();
  if not found then raise exception 'AUTH_INVALID' using errcode = '42501'; end if;
  if p_posisi < 0 then raise exception 'VALIDATION_ERROR' using errcode = '23514'; end if;
  if p_tugas_id is not null and not exists (select 1 from public.tugas where tugas_id = p_tugas_id) then
    raise exception 'NOT_FOUND' using errcode = 'P0002';
  end if;
  with urutan_baru as (
    select tugas_id, (row_number() over (partition by mendesak, penting order by posisi, dibuat_pada, tugas_id) - 1)::integer as posisi
    from public.tugas where user_id = auth.uid() and (p_tugas_id is null or tugas_id <> p_tugas_id)
  ) update public.tugas set posisi = urutan_baru.posisi from urutan_baru where tugas.tugas_id = urutan_baru.tugas_id;
  select least(p_posisi, count(*)::integer) into posisi_tujuan from public.tugas
    where user_id = auth.uid() and mendesak = p_mendesak and penting = p_penting and (p_tugas_id is null or tugas_id <> p_tugas_id);
  update public.tugas set posisi = posisi + 1 where user_id = auth.uid() and mendesak = p_mendesak and penting = p_penting
    and posisi >= posisi_tujuan and (p_tugas_id is null or tugas_id <> p_tugas_id);
  if p_tugas_id is null then
    insert into public.tugas(judul, mendesak, penting, selesai, posisi)
      values (btrim(p_judul), p_mendesak, p_penting, p_selesai, posisi_tujuan) returning * into hasil;
  else
    update public.tugas set judul = btrim(p_judul), mendesak = p_mendesak, penting = p_penting, selesai = p_selesai, posisi = posisi_tujuan
      where tugas_id = p_tugas_id returning * into hasil;
  end if;
  return hasil;
end;
$$;

create function public.hapus_tugas(p_tugas_id uuid) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  update public.profil_pengguna set diperbarui_pada = now() where user_id = auth.uid();
  if not found then raise exception 'AUTH_INVALID' using errcode = '42501'; end if;
  delete from public.tugas where tugas_id = p_tugas_id;
  if not found then raise exception 'NOT_FOUND' using errcode = 'P0002'; end if;
  with urutan_baru as (
    select tugas_id, (row_number() over (partition by mendesak, penting order by posisi, dibuat_pada, tugas_id) - 1)::integer as posisi
    from public.tugas where user_id = auth.uid()
  ) update public.tugas set posisi = urutan_baru.posisi from urutan_baru where tugas.tugas_id = urutan_baru.tugas_id;
end;
$$;

create function public.cari_potongan(p_dokumen_id uuid, p_embedding extensions.vector(768), p_limit integer default 5)
returns table(potongan_id uuid, halaman integer, isi text, similarity double precision)
language sql stable security invoker set search_path = '' as $$
  select p.potongan_id, p.halaman, p.isi, 1 - (p.embedding operator(extensions.<=>) p_embedding)
  from public.potongan_dokumen p join public.dokumen d using (dokumen_id)
  where p.dokumen_id = p_dokumen_id and d.status_proses = 'READY'
  order by p.embedding operator(extensions.<=>) p_embedding
  limit greatest(0, least(coalesce(p_limit, 5), 5));
$$;

create function public.hitung_streak(p_hari_ini date default (now() at time zone 'Asia/Jakarta')::date)
returns integer language sql stable security invoker set search_path = '' as $$
  with hari as (
    select distinct (dibuat_pada at time zone 'Asia/Jakarta')::date as tanggal
    from public.pesan_chat where user_id = auth.uid() and peran = 'user'
      and (dibuat_pada at time zone 'Asia/Jakarta')::date <= p_hari_ini
  ), terurut as (
    select tanggal, row_number() over (order by tanggal desc)::integer as urutan, max(tanggal) over () as terakhir from hari
  )
  select count(*)::integer from terurut
    where terakhir >= p_hari_ini - 1 and tanggal = terakhir - (urutan - 1);
$$;

create function public.statistik_belajar()
returns table(jumlah_dokumen bigint, jumlah_pertanyaan bigint, streak_belajar integer)
language sql stable security invoker set search_path = '' as $$
  select (select count(*) from public.dokumen where user_id = auth.uid() and status_proses = 'READY'),
    (select count(*) from public.pesan_chat where user_id = auth.uid() and peran = 'user'), public.hitung_streak();
$$;

create function public.perbarui_streak() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  update public.profil_pengguna set streak_belajar = public.hitung_streak() where user_id = auth.uid();
  return null;
end;
$$;
create trigger pesan_streak after insert or delete on public.pesan_chat for each statement execute function public.perbarui_streak();

create function public.periksa_sumber_pesan() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare rujukan jsonb;
begin
  if new.sumber is not null then
    if jsonb_array_length(new.sumber) > 5 then raise exception 'VALIDATION_ERROR' using errcode = '23514'; end if;
    for rujukan in select value from jsonb_array_elements(new.sumber) loop
      if not exists (select 1 from public.potongan_dokumen where dokumen_id = new.dokumen_id
        and potongan_id::text = rujukan->>'potongan_id' and halaman::text = rujukan->>'halaman') then
        raise exception 'VALIDATION_ERROR' using errcode = '23514';
      end if;
    end loop;
  end if;
  return new;
end;
$$;
create trigger pesan_sumber before insert on public.pesan_chat for each row execute function public.periksa_sumber_pesan();

create function public.simpan_percakapan(p_dokumen_id uuid, p_pertanyaan text, p_jawaban text, p_sumber jsonb default '[]'::jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare urutan_berikut integer;
begin
  perform 1 from public.dokumen where dokumen_id = p_dokumen_id and status_proses = 'READY' for update;
  if not found then raise exception 'NOT_FOUND' using errcode = 'P0002'; end if;
  select coalesce(max(urutan), -1) + 1 into urutan_berikut from public.pesan_chat where dokumen_id = p_dokumen_id;
  insert into public.pesan_chat(dokumen_id, peran, isi, sumber, urutan) values
    (p_dokumen_id, 'user', btrim(p_pertanyaan), null, urutan_berikut),
    (p_dokumen_id, 'assistant', btrim(p_jawaban), p_sumber, urutan_berikut + 1);
end;
$$;

create function public.periksa_preferensi() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if exists (select 1 from jsonb_object_keys(new.preferensi) as k(nama) where nama not in ('tema', 'ukuran_teks', 'bahasa', 'notifikasi'))
    or (new.preferensi ? 'tema' and new.preferensi->>'tema' not in ('light', 'dark', 'system'))
    or (new.preferensi ? 'ukuran_teks' and new.preferensi->>'ukuran_teks' not in ('small', 'medium', 'large'))
    or (new.preferensi ? 'bahasa' and new.preferensi->>'bahasa' not in ('id', 'en'))
    or (new.preferensi ? 'notifikasi' and jsonb_typeof(new.preferensi->'notifikasi') <> 'boolean')
    or exists (select 1 from jsonb_each(new.preferensi) where value = 'null'::jsonb) then
    raise exception 'VALIDATION_ERROR' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger profil_preferensi before insert or update on public.profil_pengguna for each row execute function public.periksa_preferensi();

revoke execute on function public.simpan_tugas(uuid,text,boolean,boolean,boolean,integer), public.hapus_tugas(uuid), public.cari_potongan(uuid,extensions.vector,integer), public.hitung_streak(date), public.statistik_belajar(), public.simpan_percakapan(uuid,text,text,jsonb) from public, anon;
grant execute on function public.simpan_tugas(uuid,text,boolean,boolean,boolean,integer), public.hapus_tugas(uuid), public.cari_potongan(uuid,extensions.vector,integer), public.hitung_streak(date), public.statistik_belajar(), public.simpan_percakapan(uuid,text,text,jsonb) to authenticated;

commit;
