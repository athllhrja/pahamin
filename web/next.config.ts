import type { NextConfig } from "next";
import { getPublicConfig } from "../backend/config";
import path from "node:path";

if (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) getPublicConfig();

const nextConfig: NextConfig = {
  turbopack: { root: path.resolve(process.cwd(), "..") },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
    ] }];
  },
};

export default nextConfig;
