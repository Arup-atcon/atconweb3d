/**
 * Seed open roles for /career "Current opportunities".
 *   npx tsx --env-file=.env.local scripts/seed-jobs.ts
 */
import { getPayload } from "payload";
import config from "../src/payload.config";

const ROLES = [
  {
    title: "Business Analyst",
    experience: "2-5 years",
    department: "Engineering – AI",
    location: "Remote",
    aboutRole:
      "Translate business problems into AI-ready requirements. Partner with engineering and stakeholders to scope, validate, and ship measurable outcomes.",
  },
  {
    title: "Solution Architect",
    experience: "4-6 years",
    department: "Engineering",
    location: "Remote",
    aboutRole:
      "Design end-to-end architectures across cloud, data, and AI. Lead technical discovery, set patterns, and guide delivery teams from idea to production.",
  },
  {
    title: "Senior Developer",
    subtitle: "(Full-stack / Data / AI)",
    experience: "4-6 years",
    department: "Engineering",
    location: "Remote",
    aboutRole:
      "Build production systems across the stack — APIs, data pipelines, and AI features. Own quality, mentor peers, and ship pragmatically.",
  },
];

function richPara(text: string) {
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr",
      children: [
        {
          type: "paragraph",
          format: "",
          indent: 0,
          version: 1,
          direction: "ltr",
          children: [
            {
              type: "text",
              format: 0,
              style: "",
              mode: "normal",
              text,
              detail: 0,
              version: 1,
            },
          ],
        },
      ],
    },
  };
}

async function main() {
  const payload = await getPayload({ config });
  let created = 0;
  let updated = 0;

  for (const role of ROLES) {
    const existing = await payload.find({
      collection: "jobs",
      where: { title: { equals: role.title } },
      limit: 1,
      overrideAccess: true,
    });
    const data = {
      title: role.title,
      subtitle: role.subtitle ?? null,
      experience: role.experience,
      department: role.department,
      location: role.location,
      aboutRole: role.aboutRole,
      whatYoullDo: richPara(
        "Partner with the team to ship real outcomes. Scope work, write clear requirements, and close the loop with stakeholders.",
      ),
      requirements: richPara(
        "Strong communication, ownership mindset, and experience shipping production software or data/AI systems.",
      ),
      qualifications: richPara(
        "Prior consulting, domain expertise in regulated industries, or open-source contributions.",
      ),
      _status: "published" as const,
    };

    if (existing.docs[0]) {
      await payload.update({
        collection: "jobs",
        id: existing.docs[0].id,
        data,
        overrideAccess: true,
      });
      updated++;
    } else {
      await payload.create({
        collection: "jobs",
        data,
        overrideAccess: true,
      });
      created++;
    }
  }

  console.log(
    JSON.stringify({ ok: true, created, updated, total: ROLES.length }),
  );
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
