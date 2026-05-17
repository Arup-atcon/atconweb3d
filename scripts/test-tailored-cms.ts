// One-shot smoke test for the Tailored-Solution bundle patching path.
// Sets a sentinel value, fetches the served bundle, and checks the value
// appears. Re-running with empty fields clears the overrides.
//
//   npx tsx scripts/test-tailored-cms.ts
import { getPayload } from "payload";
import config from "../src/payload.config";

const RESET = {
  eyebrow: "",
  headingLine1: "",
  headingLine2: "",
  step1Title: "",
  step2Title: "",
  step3Title: "",
  step4Title: "",
  step5Title: "",
  optionsSubtitle: "",
  step5Subtitle: "",
};

(async () => {
  const payload = await getPayload({ config });
  await payload.updateGlobal({
    slug: "site-settings",
    data: { tailoredSolution: RESET } as any,
  });
  console.log("cleared tailoredSolution overrides");
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
