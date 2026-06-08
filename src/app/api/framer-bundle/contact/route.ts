import {
  jsResponse,
  loadSiteSettingsRaw,
  notFoundResponse,
  renderBundle,
  trimOrNull,
} from "@/lib/framer-bundle-patch";

const FILENAME = "9C7BbYnucbO579Z6DUqfC2X8EXR4t5eaWd47CnDYH3A.B7hRvZiE.mjs";

const ORIGINALS = {
  heroTitle: "Let's Simplify What's Slowing You Down",
  heroSubtitle:
    "If operational complexity is increasing and your systems aren't keeping up, let's talk.",
  introHeading: "WHo we work with",
  introBody:
    "We work best with leaders who see the gap between where they are and where they need to be and are serious about closing it.",
  formHeading: "Share your challenge.",
  formSubmitLabel: "Send Inquiry",
};

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await loadSiteSettingsRaw();
  const hero = ((settings?.contactHero ?? {}) as Record<string, unknown>);
  const content = ((settings?.contactContent ?? {}) as Record<string, unknown>);

  const patched = await renderBundle("contact", FILENAME, settings, () => [
    { key: "heroTitle", original: ORIGINALS.heroTitle, newValue: trimOrNull(hero.title) },
    { key: "heroSubtitle", original: ORIGINALS.heroSubtitle, newValue: trimOrNull(hero.subtitle) },
    { key: "introHeading", original: ORIGINALS.introHeading, newValue: trimOrNull(content.introHeading) },
    { key: "introBody", original: ORIGINALS.introBody, newValue: trimOrNull(content.introBody) },
    { key: "formHeading", original: ORIGINALS.formHeading, newValue: trimOrNull(content.formHeading) },
    { key: "formSubmitLabel", original: ORIGINALS.formSubmitLabel, newValue: trimOrNull(content.formSubmitLabel) },
  ]);

  if (patched === null) return notFoundResponse();
  return jsResponse(patched);
}
