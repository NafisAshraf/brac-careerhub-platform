import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a plain static site into out/ for Cloudflare (careerhub.scholartrack.ai).
// Every page is static, so nothing needs a server there. Vercel builds without it, as before.
const staticExport = !!process.env.STATIC_EXPORT;

const nextConfig: NextConfig = staticExport
  ? { output: "export", trailingSlash: false, images: { unoptimized: true } }
  : {};

export default nextConfig;
