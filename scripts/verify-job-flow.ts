/**
 * Proves the Jobs flow works the way an editor needs it to: create a role with
 * every description field populated, confirm it comes back published, then
 * delete it. Run with `npx tsx scripts/verify-job-flow.ts`.
 *
 * Exists because "the collection has the right fields" and "an editor can add a
 * job and see it on the site" are different claims, and only the second one
 * matters. Cleans up after itself so it is safe to re-run.
 */
import { getPayload } from "payload";
import config from "../src/payload.config";

/** Minimal Lexical document — what a richText field stores. */
const rich = (paragraphs: string[]) => ({
  root: {
    type: "root",
    format: "" as const,
    indent: 0,
    version: 1,
    direction: "ltr" as const,
    children: paragraphs.map((text) => ({
      type: "paragraph",
      format: "" as const,
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: [
        {
          type: "text",
          detail: 0,
          format: 0,
          mode: "normal",
          style: "",
          text,
          version: 1,
        },
      ],
    })),
  },
});

(async () => {
  const payload = await getPayload({ config });
  const SLUG_MARK = "zz-verify-temp-role";

  // Leave nothing behind from an interrupted earlier run.
  const stale = await payload.find({
    collection: "jobs",
    where: { title: { equals: SLUG_MARK } },
    limit: 10,
    overrideAccess: true,
  });
  for (const d of stale.docs) {
    await payload.delete({
      collection: "jobs",
      id: d.id,
      overrideAccess: true,
    });
  }

  const created = await payload.create({
    collection: "jobs",
    overrideAccess: true,
    data: {
      title: SLUG_MARK,
      subtitle: "Temporary role created by verify-job-flow.ts",
      experience: "5+ years",
      department: "Engineering",
      location: "Remote — UK",
      applyUrl: "https://example.com/apply",
      aboutRole:
        "Verifying that an editor can add a role and fill every field.",
      whatYoullDo: rich(["Ship the thing.", "Then ship the next thing."]),
      requirements: rich(["Knows what a migration is."]),
      qualifications: rich(["Has opinions about CSS."]),
      _status: "published",
    } as never,
  });

  const readBack = (await payload.findByID({
    collection: "jobs",
    id: created.id,
    depth: 0,
    overrideAccess: true,
  })) as Record<string, unknown>;

  const FIELDS = [
    "title",
    "subtitle",
    "experience",
    "department",
    "location",
    "applyUrl",
    "aboutRole",
    "whatYoullDo",
    "requirements",
    "qualifications",
  ];
  const missing = FIELDS.filter((f) => {
    const v = readBack[f];
    return v === undefined || v === null || v === "";
  });

  console.log(
    `created job id=${created.id} status=${String(readBack._status)}`,
  );
  console.log(
    missing.length === 0
      ? "ALL FIELDS PERSISTED ✓"
      : `MISSING AFTER SAVE: ${missing.join(", ")}`,
  );

  // Does the public query pick it up? This is the query the career page runs.
  const published = await payload.find({
    collection: "jobs",
    where: { _status: { equals: "published" } },
    limit: 50,
    depth: 0,
  });
  console.log(
    `public published query returns ${published.totalDocs} job(s); includes ours: ${published.docs.some((d) => d.id === created.id)}`,
  );

  await payload.delete({
    collection: "jobs",
    id: created.id,
    overrideAccess: true,
  });
  console.log("temp role deleted ✓");
  process.exit(0);
})();
