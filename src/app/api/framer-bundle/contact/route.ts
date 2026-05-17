import {
  applySubstitutions,
  jsResponse,
  loadSiteSettingsRaw,
  notFoundResponse,
  readBundle,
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
};

export const dynamic = "force-static";

export async function GET() {
  const bundle = await readBundle(FILENAME);
  if (!bundle) return notFoundResponse();

  const settings = await loadSiteSettingsRaw();
  const hero = ((settings?.contactHero ?? {}) as Record<string, unknown>);
  const content = ((settings?.contactContent ?? {}) as Record<string, unknown>);

  const patched = applySubstitutions(
    bundle,
    [
      { key: "heroTitle", original: ORIGINALS.heroTitle, newValue: trimOrNull(hero.title) },
      { key: "heroSubtitle", original: ORIGINALS.heroSubtitle, newValue: trimOrNull(hero.subtitle) },
      { key: "introHeading", original: ORIGINALS.introHeading, newValue: trimOrNull(content.introHeading) },
      { key: "introBody", original: ORIGINALS.introBody, newValue: trimOrNull(content.introBody) },
    ],
    "contact",
  );

  return jsResponse(patched);
}
