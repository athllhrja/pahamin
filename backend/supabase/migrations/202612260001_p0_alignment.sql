begin;

alter table public.dokumen
  add column if not exists embed_provider varchar(20),
  add column if not exists embed_model varchar(60);

grant update (embed_provider, embed_model, nama_file, ukuran_file)
  on public.dokumen to authenticated;

commit;
