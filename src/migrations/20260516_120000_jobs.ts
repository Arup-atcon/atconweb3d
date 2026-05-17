import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

const lexicalParagraph = (text: string) =>
  JSON.stringify({
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: [
        {
          type: 'paragraph',
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          textFormat: 0,
          textStyle: '',
          children: [
            {
              type: 'text',
              format: 0,
              style: '',
              mode: 'normal',
              text,
              detail: 0,
              version: 1,
            },
          ],
        },
      ],
    },
  })

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "jobs" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "subtitle" varchar,
      "experience" varchar NOT NULL,
      "department" varchar NOT NULL,
      "location" varchar NOT NULL DEFAULT 'Remote',
      "apply_url" varchar,
      "more_details" jsonb,
      "order" numeric DEFAULT 100,
      "published" boolean DEFAULT true,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "jobs_published_idx"
      ON "jobs" USING btree ("published");
    CREATE INDEX IF NOT EXISTS "jobs_order_idx"
      ON "jobs" USING btree ("order");

    ALTER TABLE "payload_locked_documents_rels"
      ADD COLUMN IF NOT EXISTS "jobs_id" integer;

    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_jobs_fk";

    ALTER TABLE "payload_locked_documents_rels"
      ADD CONSTRAINT "payload_locked_documents_rels_jobs_fk"
      FOREIGN KEY ("jobs_id")
      REFERENCES "public"."jobs"("id")
      ON DELETE cascade ON UPDATE no action;

    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_jobs_id_idx"
      ON "payload_locked_documents_rels" USING btree ("jobs_id");
  `)

  // Seed the three current roles so the page renders identically out of the box.
  const seeds: Array<{
    title: string
    subtitle: string | null
    experience: string
    department: string
    location: string
    moreDetails: string
    order: number
  }> = [
    {
      title: 'Business Analyst',
      subtitle: null,
      experience: '2-5 years',
      department: 'Engineering – AI',
      location: 'Remote',
      order: 10,
      moreDetails:
        'Translate business problems into AI-ready requirements. Partner with engineering and stakeholders to scope, validate, and ship measurable outcomes.',
    },
    {
      title: 'Solution Architect',
      subtitle: null,
      experience: '4-6 years',
      department: 'Engineering',
      location: 'Remote',
      order: 20,
      moreDetails:
        'Design end-to-end architectures across cloud, data, and AI. Lead technical discovery, set patterns, and guide delivery teams from idea to production.',
    },
    {
      title: 'Senior Developer',
      subtitle: '(Full-stack / Data / AI)',
      experience: '4-6 years',
      department: 'Engineering',
      location: 'Remote',
      order: 30,
      moreDetails:
        'Build production systems across the stack — APIs, data pipelines, and AI features. Own quality, mentor peers, and ship pragmatically.',
    },
  ]

  for (const s of seeds) {
    await db.execute(sql`
      INSERT INTO "jobs"
        ("title", "subtitle", "experience", "department", "location", "more_details", "order", "published")
      SELECT
        ${s.title}, ${s.subtitle}, ${s.experience}, ${s.department}, ${s.location},
        ${lexicalParagraph(s.moreDetails)}::jsonb, ${s.order}, true
      WHERE NOT EXISTS (SELECT 1 FROM "jobs" WHERE "title" = ${s.title});
    `)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_jobs_fk";

    DROP INDEX IF EXISTS "payload_locked_documents_rels_jobs_id_idx";

    ALTER TABLE "payload_locked_documents_rels"
      DROP COLUMN IF EXISTS "jobs_id";

    DROP INDEX IF EXISTS "jobs_order_idx";
    DROP INDEX IF EXISTS "jobs_published_idx";
    DROP TABLE IF EXISTS "jobs";
  `)
}
