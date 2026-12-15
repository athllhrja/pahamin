begin;

create extension if not exists pg_cron;

create index dokumen_menunggu_pemrosesan on public.dokumen(diproses_pada)
  where status_proses = 'PROCESSING';

select cron.schedule(
  'bersihkan-dokumen-macet',
  '* * * * *',
  $$
    update public.dokumen
    set status_proses = 'FAILED', kode_error = 'TIMEOUT'
    where status_proses = 'PROCESSING'
      and diproses_pada < now() - interval '10 minutes'
  $$
);

commit;
