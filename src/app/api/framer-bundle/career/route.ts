import {
  jsResponse,
  loadSiteSettingsRaw,
  notFoundResponse,
  renderBundle,
  trimOrNull,
} from "@/lib/framer-bundle-patch";

const FILENAME = "9Tg_9GcXIR2rmm0Kd3ZuVBpwkuPJupXgtw-yZirp3rE.CT_Ngurp.mjs";

const ORIGINALS = {
  heroTitle: "Work With People Who Solve Real Problems.",
  heroSubtitle:
    "We are a collective of senior experts, builders, and problem solvers — working together to deliver real outcomes for our clients.",
  heroCtaPrimary: "Join Us",
  heroCtaSecondary: "See Opportunities",
};

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await loadSiteSettingsRaw();
  const hero = ((settings?.careerHero ?? {}) as Record<string, unknown>);

  const patched = await renderBundle("career", FILENAME, settings, () => [
    { key: "heroTitle", original: ORIGINALS.heroTitle, newValue: trimOrNull(hero.title) },
    { key: "heroSubtitle", original: ORIGINALS.heroSubtitle, newValue: trimOrNull(hero.subtitle) },
    { key: "heroCtaPrimary", original: ORIGINALS.heroCtaPrimary, newValue: trimOrNull(hero.ctaPrimaryLabel) },
    { key: "heroCtaSecondary", original: ORIGINALS.heroCtaSecondary, newValue: trimOrNull(hero.ctaSecondaryLabel) },
  ]);

  if (patched === null) return notFoundResponse();
  return jsResponse(patched);
}
