import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_insights_category" ADD VALUE IF NOT EXISTS 'ai';
  `)
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Postgres does not support removing values from an enum without
  // recreating the type. Leaving this as a no-op is the standard pattern.
}
