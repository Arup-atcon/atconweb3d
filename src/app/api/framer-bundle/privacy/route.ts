import {
  jsResponse,
  loadSiteSettingsRaw,
  notFoundResponse,
  renderBundle,
  trimOrNull,
} from "@/lib/framer-bundle-patch";

const FILENAME =
  "qQS_bwBV2dzFseXfBye4fNzFD29DyZMJfEDhkulwfEs.CGkj82B8.mjs";

const ORIGINALS = {
  lastUpdated: "Last updated 21/01/2026",
};

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await loadSiteSettingsRaw();
  const content = ((settings?.privacyContent ?? {}) as Record<string, unknown>);

  const patched = await renderBundle("privacy", FILENAME, settings, () => [
    { key: "lastUpdated", original: ORIGINALS.lastUpdated, newValue: trimOrNull(content.lastUpdated) },
  ]);

  if (patched === null) return notFoundResponse();
  return jsResponse(patched);
}
