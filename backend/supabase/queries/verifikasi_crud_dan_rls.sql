begin;

insert into auth.users (id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'uji.mahasiswa1@pahamin.local'),
  ('22222222-2222-4222-8222-222222222222', 'uji.mahasiswa2@pahamin.local')
on conflict (id) do nothing;

insert into auth.sessions (id, user_id)
values
  ('aaaaaaaa-aaaa-4aaa-8aaa-000000000001', '11111111-1111-4111-8111-111111111111'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-000000000002', '22222222-2222-4222-8222-222222222222')
on conflict (id) do nothing;

update public.profil_pengguna
set preferensi = '{"theme":"dark","textSize":"large","language":"id","notifications":true}'::jsonb
where user_id = '11111111-1111-4111-8111-111111111111';

insert into public.tugas (user_id, judul, mendesak, penting, selesai, posisi)
values
  ('11111111-1111-4111-8111-111111111111', 'Finalisasi laporan Sprint 3', true, true, false, 0),
  ('11111111-1111-4111-8111-111111111111', 'Pelajari materi Pengujian Lanjut', false, true, false, 0),
  ('11111111-1111-4111-8111-111111111111', 'Balas pesan koordinasi kelompok', true, false, false, 0),
  ('11111111-1111-4111-8111-111111111111', 'Rapikan arsip catatan lama', false, false, true, 0);

update public.tugas
set selesai = true, posisi = 1
where user_id = '11111111-1111-4111-8111-111111111111'
  and judul = 'Finalisasi laporan Sprint 3';

insert into public.dokumen (
  dokumen_id,
  user_id,
  nama_file,
  lokasi_file,
  ukuran_file
)
values (
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  '11111111-1111-4111-8111-111111111111',
  'modul_basis_data.pdf',
  '11111111-1111-4111-8111-111111111111/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa.pdf',
  245760
);

update public.dokumen
set
  status_proses = 'READY',
  jumlah_halaman = 3,
  kode_error = null,
  ringkasan = 'Modul ini membahas normalisasi basis data, indeks HNSW pgvector, dan isolasi Row Level Security.',
  ringkasan_dibuat_pada = now(),
  diproses_pada = now()
where dokumen_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

insert into public.potongan_dokumen (dokumen_id, urutan, halaman, isi, embedding)
values
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    1,
    1,
    'Normalisasi menjaga integritas data relasional hingga bentuk ketiga (3NF).',
    array_fill(0.1::float4, array[768])::extensions.vector(768)
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    2,
    2,
    'Row Level Security membatasi akses baris tabel sesuai pemilik auth.uid().',
    array_fill(0.2::float4, array[768])::extensions.vector(768)
  );

insert into public.pesan_chat (dokumen_id, user_id, peran, isi, sumber, urutan)
values
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    '11111111-1111-4111-8111-111111111111',
    'user',
    'Apa fungsi Row Level Security pada dokumen ini?',
    null,
    1
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    '11111111-1111-4111-8111-111111111111',
    'assistant',
    'Row Level Security membatasi akses baris tabel agar hanya pemilik auth.uid() yang dapat membacanya.',
    '[{"halaman": 2}]'::jsonb,
    2
  );

insert into public.umpan_balik (user_id, jenis, isi)
values
  ('11111111-1111-4111-8111-111111111111', 'feedback', 'Fitur Matriks Tugas sangat membantu menyusun prioritas mingguan.'),
  ('11111111-1111-4111-8111-111111111111', 'bug', 'Tombol mic belum mengaktifkan input suara pada perangkat uji.');

select user_id, streak_belajar, preferensi, dibuat_pada, diperbarui_pada
from public.profil_pengguna
where user_id = '11111111-1111-4111-8111-111111111111';

select tugas_id, judul, mendesak, penting, selesai, posisi, dibuat_pada, diperbarui_pada
from public.tugas
where user_id = '11111111-1111-4111-8111-111111111111'
order by mendesak desc, penting desc, posisi asc;

select dokumen_id, nama_file, lokasi_file, ukuran_file, status_proses, jumlah_halaman, kode_error, ringkasan_dibuat_pada, dibuat_pada
from public.dokumen
where user_id = '11111111-1111-4111-8111-111111111111';

select potongan_id, dokumen_id, urutan, halaman, isi
from public.potongan_dokumen
where dokumen_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
order by urutan asc;

select pesan_id, dokumen_id, peran, isi, sumber, urutan, dibuat_pada
from public.pesan_chat
where dokumen_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
order by urutan asc;

select umpan_balik_id, jenis, isi, dibuat_pada
from public.umpan_balik
where user_id = '11111111-1111-4111-8111-111111111111'
order by dibuat_pada desc;

select potongan_id, halaman, isi, similarity
from public.cari_potongan(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid,
  array_fill(0.15::float4, array[768])::extensions.vector(768),
  5
);

select public.hitung_streak_belajar('11111111-1111-4111-8111-111111111111'::uuid) as streak_terhitung;

set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","session_id":"bbbbbbbb-bbbb-4bbb-8bbb-000000000002"}',
  true
);

select
  (select count(*) from public.profil_pengguna where user_id = '11111111-1111-4111-8111-111111111111') as rls_profil_terlihat,
  (select count(*) from public.tugas where user_id = '11111111-1111-4111-8111-111111111111') as rls_tugas_terlihat,
  (select count(*) from public.dokumen where user_id = '11111111-1111-4111-8111-111111111111') as rls_dokumen_terlihat,
  (select count(*) from public.potongan_dokumen where dokumen_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') as rls_potongan_terlihat,
  (select count(*) from public.pesan_chat where dokumen_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') as rls_pesan_terlihat,
  (select count(*) from public.umpan_balik where user_id = '11111111-1111-4111-8111-111111111111') as rls_umpan_balik_terlihat;

reset role;

rollback;
