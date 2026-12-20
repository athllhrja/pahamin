begin;

alter table public.dokumen add column penghapusan_dimulai_pada timestamptz;
grant update(penghapusan_dimulai_pada) on public.dokumen to authenticated;

create function public.jaga_status_dokumen() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if old.penghapusan_dimulai_pada is not null and (new.status_proses <> old.status_proses or new.penghapusan_dimulai_pada is null) then
    raise exception 'NOT_FOUND' using errcode = 'P0002';
  end if;
  if new.status_proses = 'READY' and not exists (select 1 from public.potongan_dokumen where dokumen_id = new.dokumen_id) then
    raise exception 'DOCUMENT_NOT_READY' using errcode = '23514';
  end if;
  if new.penghapusan_dimulai_pada is not null and new.status_proses = 'PROCESSING' then
    raise exception 'PROCESSING_CONFLICT' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger dokumen_status before update on public.dokumen for each row execute function public.jaga_status_dokumen();

create function public.siapkan_hapus_dokumen(p_dokumen_id uuid) returns public.dokumen
language plpgsql security invoker set search_path = '' as $$
declare hasil public.dokumen;
begin
  select * into hasil from public.dokumen where dokumen_id = p_dokumen_id for update;
  if not found then raise exception 'NOT_FOUND' using errcode = 'P0002'; end if;
  if hasil.status_proses = 'PROCESSING' then raise exception 'PROCESSING_CONFLICT' using errcode = 'P0001'; end if;
  update public.dokumen set penghapusan_dimulai_pada = coalesce(penghapusan_dimulai_pada, now())
    where dokumen_id = p_dokumen_id returning * into hasil;
  return hasil;
end;
$$;

create function public.mulai_pemrosesan(p_dokumen_id uuid) returns timestamptz
language plpgsql security invoker set search_path = '' as $$
declare waktu timestamptz;
begin
  update public.dokumen set status_proses = 'PROCESSING', kode_error = null, diproses_pada = clock_timestamp(), ringkasan = null, ringkasan_dibuat_pada = null
  where dokumen_id = p_dokumen_id and status_proses in ('PENDING', 'FAILED') and penghapusan_dimulai_pada is null returning diproses_pada into waktu;
  if not found then raise exception 'DOCUMENT_NOT_READY' using errcode = 'P0001'; end if;
  delete from public.potongan_dokumen where dokumen_id = p_dokumen_id;
  return waktu;
end;
$$;

create function public.selesaikan_pemrosesan(p_dokumen_id uuid, p_diproses_pada timestamptz, p_jumlah_halaman integer, p_potongan jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from public.dokumen where dokumen_id = p_dokumen_id and status_proses = 'PROCESSING'
    and diproses_pada = p_diproses_pada and penghapusan_dimulai_pada is null for update;
  if not found then raise exception 'DOCUMENT_NOT_READY' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_potongan) <> 'array' or jsonb_array_length(p_potongan) = 0 then
    raise exception 'VALIDATION_ERROR' using errcode = '23514';
  end if;
  delete from public.potongan_dokumen where dokumen_id = p_dokumen_id;
  insert into public.potongan_dokumen(dokumen_id, urutan, halaman, isi, embedding)
    select p_dokumen_id, (item->>'urutan')::integer, (item->>'halaman')::integer, item->>'isi', (item->>'embedding')::extensions.vector(768)
    from jsonb_array_elements(p_potongan) as item;
  update public.dokumen set status_proses = 'READY', jumlah_halaman = p_jumlah_halaman where dokumen_id = p_dokumen_id;
end;
$$;

create function public.gagalkan_pemrosesan(p_dokumen_id uuid, p_diproses_pada timestamptz, p_kode_error text)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from public.dokumen where dokumen_id = p_dokumen_id and status_proses = 'PROCESSING'
    and diproses_pada = p_diproses_pada for update;
  if not found then raise exception 'DOCUMENT_NOT_READY' using errcode = 'P0001'; end if;
  delete from public.potongan_dokumen where dokumen_id = p_dokumen_id;
  update public.dokumen set status_proses = 'FAILED', kode_error = p_kode_error where dokumen_id = p_dokumen_id;
end;
$$;

drop policy pdf_insert on storage.objects;
create policy pdf_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'dokumen-pdf' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.sesi_aktif())
  and exists (select 1 from public.dokumen d where d.lokasi_file = name and d.status_proses = 'PENDING' and d.penghapusan_dimulai_pada is null)
);

revoke execute on function public.siapkan_hapus_dokumen(uuid), public.mulai_pemrosesan(uuid), public.selesaikan_pemrosesan(uuid,timestamptz,integer,jsonb), public.gagalkan_pemrosesan(uuid,timestamptz,text) from public, anon;
grant execute on function public.siapkan_hapus_dokumen(uuid), public.mulai_pemrosesan(uuid), public.selesaikan_pemrosesan(uuid,timestamptz,integer,jsonb), public.gagalkan_pemrosesan(uuid,timestamptz,text) to authenticated;

commit;
