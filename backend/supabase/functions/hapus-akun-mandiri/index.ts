import { createClient } from "npm:@supabase/supabase-js@2.117.0";
import { z } from "npm:zod@4.6.5";

const requestSchema = z.object({
  confirmation: z.literal("HAPUS AKUN"),
});

const url = Deno.env.get("SUPABASE_URL")!;
const auth = { autoRefreshToken: false, persistSession: false };
const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth });

async function emptyUserStorageBucket(userId: string): Promise<boolean> {
  for (let iteration = 0; iteration < 50; iteration += 1) {
    const listed = await admin.storage.from("dokumen-pdf").list(userId, { limit: 100 });
    if (listed.error) return false;
    const files = listed.data ?? [];
    if (files.length === 0) return true;
    const paths = files.map((file) => `${userId}/${file.name}`);
    const removed = await admin.storage.from("dokumen-pdf").remove(paths);
    if (removed.error) return false;
  }
  return false;
}

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return new Response(null, { status: 401 });

  const client = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    auth,
    global: { headers: { Authorization: authorization } },
  });
  const { data: { user } } = await client.auth.getUser(authorization.slice(7));
  if (!user) return new Response(null, { status: 401 });

  const sessionCheck = await client.rpc("sesi_aktif");
  if (sessionCheck.data !== true) return new Response(null, { status: 401 });

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ ok: false, message: "Ketik HAPUS AKUN untuk konfirmasi." }, { status: 400 });
  }

  const adminRow = await admin
    .from("admin_pahamin")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (adminRow.error) return new Response(null, { status: 500 });
  if (adminRow.data) {
    return Response.json(
      { ok: false, message: "Akun administrator tidak dapat dihapus mandiri." },
      { status: 403 },
    );
  }

  const cleared = await emptyUserStorageBucket(user.id);
  if (!cleared) {
    return Response.json(
      { ok: false, message: "Gagal membersihkan berkas penyimpanan akun." },
      { status: 500 },
    );
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return Response.json({ ok: false, message: "Gagal menghapus akun secara permanen." }, { status: 500 });
  }

  return Response.json({ ok: true, message: null });
});
