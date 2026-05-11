import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "path";
import { buildConfig } from "payload";
import { fileURLToPath } from "url";
import sharp from "sharp";

import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Insights } from "./collections/Insights";
import { FormSubmissions } from "./collections/FormSubmissions";
import { CareerApplications } from "./collections/CareerApplications";
import { Pages } from "./collections/Pages";
import { SiteSettings } from "./globals/SiteSettings";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: " — Atcon CMS",
      description: "Atcon content management system",
    },
    components: {
      graphics: {
        Logo: "/components/Logo.tsx#Logo",
        Icon: "/components/Icon.tsx#Icon",
      },
      actions: ["/components/ThemeToggle.tsx#ThemeToggle"],
    },
  },
  collections: [Users, Media, Insights, FormSubmissions, CareerApplications, Pages],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI,
    },
    // Bootstrap-only: syncs schema on first connect. Once initial migration is
    // committed (npm run migrate:create initial) and CI runs npm run migrate
    // before start, set this to false.
    push: true,
  }),
  sharp,
  plugins: [],
});
