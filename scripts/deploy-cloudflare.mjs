// Builds the static site and deploys it to Cloudflare (https://careerhub.scholartrack.ai).
// Run: npm run deploy:cf   (first time on a machine: npx wrangler login)
// Vercel keeps deploying from git on its own; Cloudflare only updates when this runs.
import { execSync } from "node:child_process";
import { existsSync, renameSync, rmSync } from "node:fs";

const run = (cmd, env = {}) => execSync(cmd, { stdio: "inherit", env: { ...process.env, ...env } });

// app/test holds local-only lab pages that need a server; keep them out of the static build.
const parked = existsSync("app/test");
if (parked) renameSync("app/test", "app/_test_local");
try {
  rmSync("out", { recursive: true, force: true });
  run("npx next build", { STATIC_EXPORT: "1" });
} finally {
  if (parked) renameSync("app/_test_local", "app/test");
}
// --use-system-ca: this machine's network inspects HTTPS, so Node must trust the Windows certificate store.
run("npx wrangler deploy -c wrangler.static.jsonc", { NODE_OPTIONS: "--use-system-ca" });
