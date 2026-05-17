import {
  applySubstitutions,
  jsResponse,
  loadSiteSettingsRaw,
  notFoundResponse,
  readBundle,
  trimOrNull,
} from "@/lib/framer-bundle-patch";

const FILENAME = "9Tg_9GcXIR2rmm0Kd3ZuVBpwkuPJupXgtw-yZirp3rE.CT_Ngurp.mjs";

const ORIGINALS = {
  heroTitle: "Work With People Who Solve Real Problems.",
  heroSubtitle:
    "We are a collective of senior experts, builders, and problem solvers — working together to deliver real outcomes for our clients.",
  heroCtaPrimary: "Join Us",
  heroCtaSecondary: "See Opportunities",
  valueProp1: "A network of like-minded professionals",
  valueProp2Title: "Senior Experts",
  valueProp2Body: "People who can think, advise, and deliver.",
  valueProp3: "Think in systems, not tasks",
};

export const dynamic = "force-static";

export async function GET() {
  const bundle = await readBundle(FILENAME);
  if (!bundle) return notFoundResponse();

  const settings = await loadSiteSettingsRaw();
  const hero = ((settings?.careerHero ?? {}) as Record<string, unknown>);
  const content = ((settings?.careerContent ?? {}) as Record<string, unknown>);

  const patched = applySubstitutions(
    bundle,
    [
      { key: "heroTitle", original: ORIGINALS.heroTitle, newValue: trimOrNull(hero.title) },
      { key: "heroSubtitle", original: ORIGINALS.heroSubtitle, newValue: trimOrNull(hero.subtitle) },
      { key: "heroCtaPrimary", original: ORIGINALS.heroCtaPrimary, newValue: trimOrNull(hero.ctaPrimaryLabel) },
      { key: "heroCtaSecondary", original: ORIGINALS.heroCtaSecondary, newValue: trimOrNull(hero.ctaSecondaryLabel) },
      { key: "valueProp1", original: ORIGINALS.valueProp1, newValue: trimOrNull(content.valueProp1) },
      { key: "valueProp2Title", original: ORIGINALS.valueProp2Title, newValue: trimOrNull(content.valueProp2Title) },
      { key: "valueProp2Body", original: ORIGINALS.valueProp2Body, newValue: trimOrNull(content.valueProp2Body) },
      { key: "valueProp3", original: ORIGINALS.valueProp3, newValue: trimOrNull(content.valueProp3) },
    ],
    "career",
  );

  return jsResponse(patched);
}
