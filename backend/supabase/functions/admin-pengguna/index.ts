import { createClient } from "npm:@supabase/supabase-js@2.117.0";
import { z } from "npm:zod@4.6.5";

const requestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    fullName: z.string().trim().min(2).max(100),
    email: z.string().trim().email(),
    password: z.string().min(8).max(72).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/),
  }),
  z.object({ action: z.literal("delete"), id: z.uuid() }),
]);

const url = Deno.env.get("SUPABASE_URL")!;
const auth = { autoRefreshToken: false, persistSession: false };
const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth });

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
  const access = await client.rpc("akses_admin");
  if (access.data !== true) return new Response(null, { status: 403 });

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "Data pengguna tidak valid." });
  const input = parsed.data;

  if (input.action === "create") {
    const { error } = await admin.auth.admin.createUser({
      email: input.email,
      password: input.password,
      email_confirm: true,
      user_metadata: { full_name: input.fullName },
    });
    if (error) {
      const message = error.code === "email_exists" ? "Email sudah terdaftar." : "Gagal membuat akun.";
      return Response.json({ message });
    }
  } else {
    const target = await admin.from("admin_pahamin").select("user_id").eq("user_id", input.id).maybeSingle();
    if (target.error) return new Response(null, { status: 500 });
    if (target.data || input.id === user.id) return Response.json({ message: "Akun admin dilindungi." });

    const files = await admin.storage.from("dokumen-pdf").list(input.id, { limit: 1 });
    if (files.error) return new Response(null, { status: 500 });
    if (files.data.length) {
      return Response.json({ message: "Pengguna perlu menghapus PDF miliknya sebelum akun dihapus." });
    }
    const { error } = await admin.auth.admin.deleteUser(input.id);
    if (error) return Response.json({ message: "Gagal menghapus akun." });
  }
  return Response.json({ message: null });
});
