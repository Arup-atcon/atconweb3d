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
import { SolutionInquiries } from "./collections/SolutionInquiries";
import { Testimonials } from "./collections/Testimonials";
import { AnalyticsEvents } from "./collections/AnalyticsEvents";
import { SiteSettings } from "./globals/SiteSettings";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: "light",
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: " — ATCON CMS",
      description: "ATCON content management system",
      icons: [
        { rel: "icon", type: "image/svg+xml", url: "/favicon.svg" },
      ],
    },
    components: {
      graphics: {
        Logo: "/components/Logo.tsx#Logo",
        Icon: "/components/Icon.tsx#Icon",
      },
      beforeNavLinks: [
        "/components/NavBrand.tsx#NavBrand",
        "/components/DashboardNavLink.tsx#default",
      ],
      views: {
        // Distinct key from the built-in "dashboard" view so we don't override
        // the /admin home AND register a custom route — that double-registration
        // is what caused the duplicate sidebar bug.
        analyticsDashboard: {
          Component: "/views/AnalyticsDashboard/index.tsx#default",
          path: "/dashboard",
        },
      },
    },
  },
  collections: [Users, Media, Insights, FormSubmissions, CareerApplications, Pages, SolutionInquiries, Testimonials, AnalyticsEvents],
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
    push: false,
  }),
  sharp,
  plugins: [],
});
