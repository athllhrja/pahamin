import { test, before, after, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const DOCUMENT_ID = "33333333-3333-4333-8333-333333333333";
const QUERY_VECTOR = JSON.stringify([1, ...Array<number>(767).fill(0)]);
const OTHER_VECTOR = JSON.stringify([0, 1, ...Array<number>(766).fill(0)]);
let database: PGlite;

async function asUser(userId = USER_A) {
  await database.exec("set role authenticated");
  await database.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: userId, session_id: userId })]);
}
async function createDocument(id = DOCUMENT_ID) {
  await database.query("insert into public.dokumen(dokumen_id,nama_file,lokasi_file,ukuran_file) values ($1::uuid,'materi.pdf',auth.uid()::text || '/' || $1::uuid::text || '.pdf',100)", [id]);
}

before(async () => {
  database = new PGlite({ extensions: { vector } });
  await database.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create schema auth;
    create schema storage;
    create schema cron;
    create table auth.users(id uuid primary key, created_at timestamptz default now());
    create table auth.sessions(id uuid primary key, user_id uuid references auth.users(id), not_after timestamptz);
    create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text);
    create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1, '/') $$;
    create table cron.job(jobname text primary key, schedule text, command text);
    create function cron.schedule(text, text, text) returns bigint language sql as $$
      insert into cron.job values ($1, $2, $3) returning 1::bigint;
    $$;
    alter table storage.objects enable row level security;
    grant usage on schema auth, storage, public to authenticated, anon;
    grant select, insert, delete on storage.objects to authenticated;
  `);
  for (const filename of (await readdir("supabase/migrations")).sort()) {
    const sql = await readFile(path.join("supabase/migrations", filename), "utf8");
    await database.exec(sql.replace(/^create extension if not exists pg_cron;$/m, ""));
  }
  await database.query("insert into auth.users(id) values ($1),($2)", [USER_A, USER_B]);
  await database.query("insert into auth.sessions(id,user_id) values ($1,$1),($2,$2)", [USER_A, USER_B]);
});
after(async () => { await database?.close(); });
beforeEach(async () => { await database.exec("begin"); await asUser(); });
afterEach(async () => { await database.exec("rollback; reset role"); });

test("application tables have RLS and the cosine vector index exists", async () => {
  const tables = await database.query<{ relname: string; relrowsecurity: boolean }>("select relname, relrowsecurity from pg_class where relnamespace='public'::regnamespace and relkind='r' order by relname");
  assert.deepEqual(tables.rows.map((row) => row.relname), ["dokumen", "pesan_chat", "potongan_dokumen", "profil_pengguna", "tugas", "umpan_balik"]);
  assert.ok(tables.rows.every((row) => row.relrowsecurity));
  const index = await database.query<{ indexdef: string }>("select indexdef from pg_indexes where schemaname='public' and indexname='potongan_embedding_cosine'");
  assert.match(index.rows[0].indexdef, /USING hnsw .*vector_cosine_ops/);
});
test("new account receives a profile for the quota lock", async () => {
  assert.equal((await database.query("select * from public.profil_pengguna")).rows.length, 1);
});
test("task create persists validated title and quadrant attributes", async () => {
  await database.query("insert into public.tugas(judul,mendesak,penting) values ('Belajar',false,true)");
  const tasks = await database.query<{ judul: string; mendesak: boolean; penting: boolean }>("select * from public.tugas");
  assert.equal(tasks.rows[0].judul, "Belajar");
  assert.equal(tasks.rows[0].mendesak, false);
  assert.equal(tasks.rows[0].penting, true);
});
test("database rejects whitespace-only task title", async () => {
  await assert.rejects(database.query("insert into public.tugas(judul,mendesak,penting) values ('   ',true,true)"));
});
test("quota permits ten documents and rejects the eleventh", async () => {
  for (let index = 0; index < 10; index++) await createDocument(crypto.randomUUID());
  await assert.rejects(createDocument(crypto.randomUUID()), /QUOTA_EXCEEDED/);
});
test("receipt cannot claim success without a stored object", async () => {
  await createDocument();
  await assert.rejects(database.query("update public.dokumen set diunggah_pada=now()"), /UPLOAD_NOT_COMPLETE/);
});
test("stored PDF receives receipt and remains PENDING without AI", async () => {
  await createDocument();
  await database.query("insert into storage.objects(bucket_id,name) values ('dokumen-pdf',$1)", [USER_A + "/" + DOCUMENT_ID + ".pdf"]);
  await database.query("update public.dokumen set diunggah_pada=now()");
  const result = await database.query<{ status_proses: string; diunggah_pada: string }>("select * from public.dokumen");
  assert.equal(result.rows[0].status_proses, "PENDING");
  assert.ok(result.rows[0].diunggah_pada);
});
test("account B cannot read account A tasks, metadata or file", async () => {
  await createDocument();
  await database.query("insert into public.tugas(judul,mendesak,penting) values ('Rahasia',true,true)");
  await database.query("insert into storage.objects(bucket_id,name) values ('dokumen-pdf',$1)", [USER_A + "/" + DOCUMENT_ID + ".pdf"]);
  await asUser(USER_B);
  for (const table of ["public.tugas", "public.dokumen", "storage.objects"]) {
    assert.equal((await database.query("select * from " + table)).rows.length, 0);
  }
  assert.equal((await database.query("delete from public.dokumen returning *")).rows.length, 0);
  assert.equal((await database.query("delete from storage.objects returning *")).rows.length, 0);
  await assert.rejects(database.query("insert into public.tugas(user_id,judul,mendesak,penting) values ($1,'Palsu',true,true)", [USER_A]));
});
test("Storage rejects uploads without metadata", async () => {
  await assert.rejects(database.query("insert into storage.objects(bucket_id,name) values ('dokumen-pdf',$1)", [USER_A + "/" + DOCUMENT_ID + ".pdf"]));
});
test("metadata cannot be deleted before the file", async () => {
  await createDocument();
  await database.query("insert into storage.objects(bucket_id,name) values ('dokumen-pdf',$1)", [USER_A + "/" + DOCUMENT_ID + ".pdf"]);
  await assert.rejects(database.query("delete from public.dokumen"), /STORAGE_DELETE_REQUIRED/);
});
test("revoked session no longer reads stored tasks", async () => {
  await database.query("insert into public.tugas(judul,mendesak,penting) values ('Belajar',true,true)");
  await database.exec("reset role");
  await database.query("delete from auth.sessions where id=$1", [USER_A]);
  await asUser();
  assert.equal((await database.query("select * from public.tugas")).rows.length, 0);
});
test("anonymous access is denied", async () => {
  await database.exec("reset role; set role anon");
  await assert.rejects(database.query("select * from public.tugas"), /permission denied/);
});

test("document processing can persist status, pages and a cached summary", async () => {
  await createDocument();
  await database.query("update public.dokumen set status_proses='PROCESSING', jumlah_halaman=20, diproses_pada=now()");
  await database.query("update public.dokumen set status_proses='READY', ringkasan=$1, ringkasan_dibuat_pada=now()", ['{"summary":"Materi belajar","key_points":["Bab 1"]}']);
  const result = await database.query<{ status_proses: string; jumlah_halaman: number }>("select status_proses, jumlah_halaman from public.dokumen");
  assert.deepEqual(result.rows, [{ status_proses: "READY", jumlah_halaman: 20 }]);
  await assert.rejects(database.query("update public.dokumen set status_proses='FAILED'"), /dokumen_kode_error_check/);
});

test("retrieval ranks chunks within the selected document and caps results at five", async () => {
  await createDocument();
  const otherDocument = crypto.randomUUID();
  await createDocument(otherDocument);
  await database.query(
    "insert into public.potongan_dokumen(dokumen_id, urutan, halaman, isi, embedding) select $1::uuid, urutan, urutan, 'Potongan ' || urutan, case when urutan=6 then $2::extensions.vector else $3::extensions.vector end from generate_series(1, 6) as urutan",
    [DOCUMENT_ID, QUERY_VECTOR, OTHER_VECTOR],
  );
  await database.query(
    "insert into public.potongan_dokumen(dokumen_id, urutan, halaman, isi, embedding) values ($1,1,1,'Dokumen lain',$2)",
    [otherDocument, QUERY_VECTOR],
  );
  const result = await database.query<{ halaman: number; isi: string; similarity: number }>(
    "select halaman, isi, similarity from public.cari_potongan($1,$2,100)",
    [DOCUMENT_ID, QUERY_VECTOR],
  );
  assert.equal(result.rows.length, 5);
  assert.deepEqual(result.rows[0], { halaman: 6, isi: "Potongan 6", similarity: 1 });
  assert.ok(result.rows.every((row) => row.isi.startsWith("Potongan ")));
});

test("account B cannot read account A chunks, search results or chat history", async () => {
  await createDocument();
  await database.query("insert into public.potongan_dokumen(dokumen_id, urutan, halaman, isi, embedding) values ($1,1,1,'Materi pribadi',$2)", [DOCUMENT_ID, QUERY_VECTOR]);
  await database.query("insert into public.pesan_chat(dokumen_id, peran, isi, urutan) values ($1,'user','Pertanyaan',1), ($1,'assistant','Jawaban',2)", [DOCUMENT_ID]);
  assert.equal((await database.query("select * from public.pesan_chat")).rows.length, 2);
  await asUser(USER_B);
  assert.equal((await database.query("select * from public.potongan_dokumen")).rows.length, 0);
  assert.equal((await database.query("select * from public.cari_potongan($1,$2)", [DOCUMENT_ID, QUERY_VECTOR])).rows.length, 0);
  assert.equal((await database.query("select * from public.pesan_chat")).rows.length, 0);
  await assert.rejects(database.query("insert into public.pesan_chat(dokumen_id, peran, isi, urutan) values ($1,'user','Ilegal',3)", [DOCUMENT_ID]), /row-level security/);
});

test("task owners can move and delete tasks with an automatic update timestamp", async () => {
  await database.query("insert into public.tugas(judul, mendesak, penting, diperbarui_pada) values ('Belajar',false,true,'2000-01-01T00:00:00Z')");
  await asUser(USER_B);
  assert.equal((await database.query("update public.tugas set selesai=true returning tugas_id")).rows.length, 0);
  assert.equal((await database.query("delete from public.tugas returning tugas_id")).rows.length, 0);
  await asUser(USER_A);
  const updated = await database.query<{ applied: boolean }>(
    "update public.tugas set mendesak=true, penting=false, posisi=1 returning mendesak and not penting and posisi=1 and diperbarui_pada > dibuat_pada as applied",
  );
  assert.deepEqual(updated.rows, [{ applied: true }]);
  assert.equal((await database.query("delete from public.tugas returning tugas_id")).rows.length, 1);
});

test("profile owners can save preferences and profiles have creation dates", async () => {
  const updated = await database.query<{ preferensi: { tema: string }; dibuat: boolean }>(
    "update public.profil_pengguna set preferensi=$1 returning preferensi, dibuat_pada is not null as dibuat",
    ['{"tema":"gelap"}'],
  );
  assert.deepEqual(updated.rows, [{ preferensi: { tema: "gelap" }, dibuat: true }]);
  await asUser(USER_B);
  assert.equal((await database.query("update public.profil_pengguna set preferensi='{}' where user_id=$1 returning user_id", [USER_A])).rows.length, 0);
  await assert.rejects(database.query("update public.profil_pengguna set preferensi='[]'"), /profil_pengguna_preferensi_check/);
});

test("feedback is private and rejects empty content", async () => {
  await database.query("insert into public.umpan_balik(jenis, isi) values ('bug','PDF belum tampil')");
  const result = await database.query<{ user_id: string }>("select user_id from public.umpan_balik");
  assert.deepEqual(result.rows, [{ user_id: USER_A }]);
  await asUser(USER_B);
  assert.equal((await database.query("select * from public.umpan_balik")).rows.length, 0);
  await assert.rejects(database.query("insert into public.umpan_balik(jenis, isi) values ('feedback','   ')"), /umpan_balik_isi_check/);
});

test("the study streak uses consecutive Jakarta dates and ignores assistant messages", async () => {
  await createDocument();
  await database.query(
    `insert into public.pesan_chat(dokumen_id, peran, isi, urutan, dibuat_pada)
      values
        ($1, 'user', 'Empat hari yang lalu', 1, ((now() at time zone 'Asia/Jakarta')::date - 4)::timestamp at time zone 'Asia/Jakarta'),
        ($1, 'assistant', 'Dua hari yang lalu', 2, ((now() at time zone 'Asia/Jakarta')::date - 2)::timestamp at time zone 'Asia/Jakarta'),
        ($1, 'user', 'Kemarin', 3, ((now() at time zone 'Asia/Jakarta')::date - 1)::timestamp at time zone 'Asia/Jakarta'),
        ($1, 'user', 'Hari ini', 4, now()),
        ($1, 'user', 'Hari ini lagi', 5, now())`,
    [DOCUMENT_ID],
  );
  assert.deepEqual((await database.query("select streak_belajar from public.profil_pengguna")).rows, [{ streak_belajar: 2 }]);
  await database.query("delete from public.dokumen where dokumen_id=$1", [DOCUMENT_ID]);
  assert.deepEqual((await database.query("select streak_belajar from public.profil_pengguna")).rows, [{ streak_belajar: 0 }]);
});

test("the scheduled timeout command only fails stale processing documents", async () => {
  const freshDocument = crypto.randomUUID();
  const readyDocument = crypto.randomUUID();
  await createDocument();
  await createDocument(freshDocument);
  await createDocument(readyDocument);
  await database.query("update public.dokumen set status_proses='PROCESSING', diproses_pada=now() - interval '11 minutes' where dokumen_id=$1", [DOCUMENT_ID]);
  await database.query("update public.dokumen set status_proses='PROCESSING', diproses_pada=now() where dokumen_id=$1", [freshDocument]);
  await database.query("update public.dokumen set status_proses='READY', diproses_pada=now() - interval '11 minutes' where dokumen_id=$1", [readyDocument]);
  await database.exec("reset role");
  const job = await database.query<{ schedule: string; command: string }>("select schedule, command from cron.job where jobname='bersihkan-dokumen-macet'");
  assert.equal(job.rows[0].schedule, "* * * * *");
  await database.exec(job.rows[0].command);
  await asUser();
  const result = await database.query<{ status_proses: string; kode_error: string | null }>(
    "select status_proses, kode_error from public.dokumen where dokumen_id in ($1,$2,$3) order by status_proses",
    [DOCUMENT_ID, freshDocument, readyDocument],
  );
  assert.deepEqual(result.rows, [
    { status_proses: "FAILED", kode_error: "TIMEOUT" },
    { status_proses: "PROCESSING", kode_error: null },
    { status_proses: "READY", kode_error: null },
  ]);
});
