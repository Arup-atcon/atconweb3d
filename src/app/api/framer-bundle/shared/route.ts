import {
  applySubstitutions,
  jsResponse,
  loadSiteSettingsRaw,
  notFoundResponse,
  readBundle,
  trimOrNull,
} from "@/lib/framer-bundle-patch";

const FILENAME = "shared-lib.h-DFGwMv.mjs";

const ORIGINALS = {
  footerEmail: "connect@atconglobal.com",
  address: "Avenue Louise 523, 1050 Brussels, Belgium",
  primaryPhone: "+32 470 20 45 12",
  secondaryPhone: "+1 890 123-52-61",
  headerCta: "Let’s talk",
  footerEyebrow: "Let's BUILD Your Digital Future",
  footerCtaButton: "Coffee’s on us, let’s talk",
};

export const dynamic = "force-static";

export async function GET() {
  const bundle = await readBundle(FILENAME);
  if (!bundle) return notFoundResponse();

  const settings = await loadSiteSettingsRaw();
  const contact = ((settings?.contact ?? {}) as Record<string, unknown>);
  const branding = ((settings?.branding ?? {}) as Record<string, unknown>);

  const patched = applySubstitutions(
    bundle,
    [
      { key: "footerEmail", original: ORIGINALS.footerEmail, newValue: trimOrNull(settings?.footerEmail) },
      { key: "address", original: ORIGINALS.address, newValue: trimOrNull(contact.address) },
      { key: "primaryPhone", original: ORIGINALS.primaryPhone, newValue: trimOrNull(contact.primaryPhone) },
      { key: "secondaryPhone", original: ORIGINALS.secondaryPhone, newValue: trimOrNull(contact.secondaryPhone) },
      { key: "headerCta", original: ORIGINALS.headerCta, newValue: trimOrNull(branding.headerCta) },
      { key: "footerEyebrow", original: ORIGINALS.footerEyebrow, newValue: trimOrNull(branding.footerEyebrow) },
      { key: "footerCtaButton", original: ORIGINALS.footerCtaButton, newValue: trimOrNull(branding.footerCtaButton) },
    ],
    "shared",
  );

  return jsResponse(patched);
}
