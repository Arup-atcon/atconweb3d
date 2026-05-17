import {
  applySubstitutions,
  jsResponse,
  loadSiteSettingsRaw,
  notFoundResponse,
  readBundle,
  trimOrNull,
} from "@/lib/framer-bundle-patch";

const FILENAME =
  "qQS_bwBV2dzFseXfBye4fNzFD29DyZMJfEDhkulwfEs.CGkj82B8.mjs";

const ORIGINALS = {
  lastUpdated: "Last updated 21/01/2026",
};

export const dynamic = "force-static";

export async function GET() {
  const bundle = await readBundle(FILENAME);
  if (!bundle) return notFoundResponse();

  const settings = await loadSiteSettingsRaw();
  const content = ((settings?.privacyContent ?? {}) as Record<string, unknown>);

  const patched = applySubstitutions(
    bundle,
    [
      { key: "lastUpdated", original: ORIGINALS.lastUpdated, newValue: trimOrNull(content.lastUpdated) },
    ],
    "privacy",
  );

  return jsResponse(patched);
}
