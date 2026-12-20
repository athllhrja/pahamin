create extension if not exists pg_cron;

select cron.schedule('bersihkan-dokumen-macet', '* * * * *', $job$
  with macet as (
    update public.dokumen set status_proses = 'FAILED', kode_error = 'TIMEOUT', ringkasan = null, ringkasan_dibuat_pada = null
    where status_proses = 'PROCESSING' and diproses_pada < now() - interval '10 minutes'
    returning dokumen_id
  ) delete from public.potongan_dokumen where dokumen_id in (select dokumen_id from macet);
$job$);
