import { getPayload, type Payload } from "payload";
import config from "@payload-config";

// Build-time DATABASE_URI in .gitlab-ci.yml is intentionally a placeholder:
//   postgresql://build:build@localhost:5432/build
// Real DB connection only exists at runtime on Azure App Service.
//
// All readers used during `next build` (SSG pages, force-static routes,
// the site layout) must tolerate the DB being unreachable. Callers already
// have try/catch around their queries, but Payload's postgres adapter can
// emit an internal async rejection during `init()` that escapes the awaited
// promise on Linux/Node 24 — that's what's breaking the GitLab build.
//
// The defense is to skip getPayload entirely when we recognise the build
// placeholder, so no pool is ever created and no rejection can escape.
function isPlaceholderBuildUri(uri: string | undefined): boolean {
  if (!uri) return true;
  return /^postgres(?:ql)?:\/\/build:build@/i.test(uri);
}

let cachedSkip: boolean | null = null;

export async function getPayloadSafe(): Promise<Payload | null> {
  if (cachedSkip === null) {
    cachedSkip = isPlaceholderBuildUri(process.env.DATABASE_URI);
  }
  if (cachedSkip) return null;
  try {
    return await getPayload({ config });
  } catch (err) {
    console.warn(
      "[payload-safe] getPayload failed:",
      (err as Error).message,
    );
    return null;
  }
}
