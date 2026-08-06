import { describe, it, expect } from "vitest";

import {
  createTableToAddColumns,
  extractSqlBlocks,
  isIdempotentError,
  isDropLike,
  requiresSsl,
  splitSqlStatements,
  statementPreview,
} from "./migrate-sql";

describe("createTableToAddColumns", () => {
  it("turns a skipped CREATE TABLE into additive ADD COLUMN statements", () => {
    const adds = createTableToAddColumns(
      `CREATE TABLE IF NOT EXISTS "insights" (
         "id" serial PRIMARY KEY NOT NULL,
         "title" varchar NOT NULL,
         "author_id" integer,
         "category" "enum_insights_category" DEFAULT 'ai' NOT NULL,
         CONSTRAINT "insights_slug_unique" UNIQUE("slug")
       )`,
    );
    expect(adds).toEqual([
      `ALTER TABLE "insights" ADD COLUMN IF NOT EXISTS "id" serial`,
      `ALTER TABLE "insights" ADD COLUMN IF NOT EXISTS "title" varchar`,
      `ALTER TABLE "insights" ADD COLUMN IF NOT EXISTS "author_id" integer`,
      `ALTER TABLE "insights" ADD COLUMN IF NOT EXISTS "category" "enum_insights_category" DEFAULT 'ai' NOT NULL`,
    ]);
  });

  it("drops NOT NULL when there is no default, since existing rows have nulls", () => {
    const adds = createTableToAddColumns(
      `CREATE TABLE "t" ("a" varchar NOT NULL, "b" boolean DEFAULT false NOT NULL)`,
    );
    expect(adds[0]).toBe(
      `ALTER TABLE "t" ADD COLUMN IF NOT EXISTS "a" varchar`,
    );
    expect(adds[1]).toBe(
      `ALTER TABLE "t" ADD COLUMN IF NOT EXISTS "b" boolean DEFAULT false NOT NULL`,
    );
  });

  it("never emits DROP and ignores table-level constraints", () => {
    const adds = createTableToAddColumns(
      `CREATE TABLE "t" (
         "id" integer,
         PRIMARY KEY ("id"),
         FOREIGN KEY ("x") REFERENCES "y"("id"),
         CHECK ("id" > 0)
       )`,
    );
    expect(adds).toEqual([
      `ALTER TABLE "t" ADD COLUMN IF NOT EXISTS "id" integer`,
    ]);
    expect(adds.join(" ")).not.toMatch(/DROP/i);
  });

  it("strips inline REFERENCES so column order never breaks the add", () => {
    const adds = createTableToAddColumns(
      `CREATE TABLE "t" ("author_id" integer REFERENCES "authors"("id") ON DELETE set null)`,
    );
    expect(adds).toEqual([
      `ALTER TABLE "t" ADD COLUMN IF NOT EXISTS "author_id" integer`,
    ]);
  });

  it("returns nothing for statements that are not CREATE TABLE", () => {
    expect(createTableToAddColumns(`CREATE TYPE "e" AS ENUM('a')`)).toEqual([]);
    expect(
      createTableToAddColumns(`ALTER TABLE "t" ADD COLUMN "a" varchar`),
    ).toEqual([]);
  });
});

describe("requiresSsl", () => {
  it("requires TLS for Azure Postgres", () => {
    expect(
      requiresSsl("postgres://u:p@atcon.postgres.database.azure.com:5432/db"),
    ).toBe(true);
  });

  it("skips TLS for local Postgres, which does not offer it", () => {
    expect(requiresSsl("postgres://arup@127.0.0.1:5432/db")).toBe(false);
    expect(requiresSsl("postgres://arup@localhost:5432/db")).toBe(false);
  });

  it("honours an explicit sslmode", () => {
    expect(requiresSsl("postgres://u@127.0.0.1:5432/db?sslmode=require")).toBe(
      true,
    );
    expect(
      requiresSsl("postgres://u@host.example.com/db?sslmode=disable"),
    ).toBe(false);
  });

  it("fails closed when the URI cannot be parsed", () => {
    expect(requiresSsl("not a url")).toBe(true);
    expect(requiresSsl(undefined)).toBe(false);
  });
});

describe("splitSqlStatements", () => {
  it("splits on semicolon and keeps dollar-quoted bodies whole", () => {
    const block = `
      CREATE TYPE "public"."e" AS ENUM('a');
      DO $$ BEGIN
        CREATE TYPE "public"."f" AS ENUM('b');
      EXCEPTION WHEN duplicate_object THEN null; END $$;
      CREATE TABLE "t" ("id" serial);
    `;
    const stmts = splitSqlStatements(block);
    expect(stmts).toHaveLength(3);
    expect(stmts[0]).toMatch(/CREATE TYPE "public"\."e"/);
    expect(stmts[1]).toMatch(/DO \$\$/);
    expect(stmts[1]).toMatch(/END \$\$/);
    expect(stmts[2]).toMatch(/CREATE TABLE "t"/);
  });
});

describe("isIdempotentError — bridge safety", () => {
  it("treats already-exists codes as ignorable", () => {
    expect(
      isIdempotentError(
        { code: "42710", message: 'type "x" already exists' },
        "CREATE TYPE \"x\" AS ENUM ('a')",
      ),
    ).toBe(true);
    expect(
      isIdempotentError(
        { code: "42P07", message: 'relation "t" already exists' },
        'CREATE TABLE "t" (id int)',
      ),
    ).toBe(true);
    expect(
      isIdempotentError(
        { code: "42701", message: 'column "c" of relation "t" already exists' },
        'ALTER TABLE "t" ADD COLUMN "c" int',
      ),
    ).toBe(true);
  });

  it("treats missing objects as ignorable only on DROP", () => {
    expect(
      isIdempotentError(
        { code: "42P01", message: 'relation "x" does not exist' },
        'DROP TABLE "x"',
      ),
    ).toBe(true);
    expect(
      isIdempotentError(
        { code: "42P01", message: 'relation "x" does not exist' },
        'ALTER TABLE "x" ADD COLUMN "c" int',
      ),
    ).toBe(false);
  });

  it("never treats 25P02 (aborted TX) as success — that was the prod failure", () => {
    // After a statement errors inside BEGIN, Postgres returns this for every
    // following command until ROLLBACK. Ignoring it masked the bug.
    expect(
      isIdempotentError(
        {
          code: "25P02",
          message:
            "current transaction is aborted, commands ignored until end of transaction block",
        },
        'CREATE TABLE "home_page" (id int)',
      ),
    ).toBe(false);
  });
});

describe("extractSqlBlocks", () => {
  it("pulls sql`...` bodies from an up() stub", () => {
    const body = `
      await db.execute(sql\`
        CREATE TABLE "a" (id int);
      \`);
      await db.execute(sql\`
        CREATE TABLE "b" (id int);
      \`);
    `;
    const blocks = extractSqlBlocks(body);
    expect(blocks).toHaveLength(2);
    expect(blocks[0]).toMatch(/"a"/);
    expect(blocks[1]).toMatch(/"b"/);
  });
});

describe("isDropLike / statementPreview", () => {
  it("detects drops", () => {
    expect(isDropLike('DROP TYPE "x"')).toBe(true);
    expect(isDropLike('ALTER TABLE "t" DROP COLUMN "c"')).toBe(true);
    expect(isDropLike('CREATE TABLE "t" (id int)')).toBe(false);
  });

  it("previews statements", () => {
    expect(statementPreview("  CREATE   TABLE  \n t ", 20)).toBe(
      "CREATE TABLE t",
    );
  });
});
