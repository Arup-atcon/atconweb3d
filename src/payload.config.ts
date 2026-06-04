import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { azureStorage } from "@payloadcms/storage-azure";
import path from "path";
import { buildConfig } from "payload";
import { fileURLToPath } from "url";
import sharp from "sharp";

import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Insights } from "./collections/Insights";
import { Jobs } from "./collections/Jobs";
import { FormSubmissions } from "./collections/FormSubmissions";
import { CareerApplications } from "./collections/CareerApplications";
import { Pages } from "./collections/Pages";
import { SolutionInquiries } from "./collections/SolutionInquiries";
import { Testimonials } from "./collections/Testimonials";
import { AnalyticsEvents } from "./collections/AnalyticsEvents";
import { NewsletterSubscriptions } from "./collections/NewsletterSubscriptions";
import { Resources } from "./collections/Resources";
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
      // Full Nav override — our icon-rail + hover-expand. Replaces Payload's
      // default sidebar entirely. NavBrand + DashboardNavLink are absorbed.
      Nav: "/components/AdminNav.tsx#default",
      // Global UX enhancements: password eye toggle, mobile nav drawer,
      // friendlier copy on auto-generated fields. Mounted on every admin
      // page including login/forgot screens.
      providers: [
        "/components/AdminEnhancements.tsx#default",
      ],
      views: {
        // Override the default /admin home
        dashboard: {
          Component: "/views/AnalyticsDashboard/index.tsx#default",
        },
        // Fully replace the login screen with our premium split-screen
        // "Sign in with Microsoft" view. The email/password form is disabled
        // on the users collection, so Entra ID is the only way in.
        login: {
          Component: "/views/LoginView/index.tsx#default",
        },
      },
    },
  },
  collections: [Users, Media, Insights, Jobs, FormSubmissions, CareerApplications, Pages, SolutionInquiries, Testimonials, NewsletterSubscriptions, Resources, AnalyticsEvents],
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
  plugins: [
    // Persist media uploads in Azure Blob storage. Required because App Service's
    // local disk is wiped on restart/redeploy, so anything written via Payload's
    // default disk adapter disappears.
    //
    // The plugin is always included so its client components (e.g.
    // AzureClientUploadHandler) get registered in importMap.js at
    // `payload generate:importmap` time, even when dev runs without Azure
    // creds. Functionality is gated via `enabled` instead — falls back to
    // local disk when the env vars aren't set.
    azureStorage({
      enabled: Boolean(
        process.env.AZURE_STORAGE_CONNECTION_STRING &&
          process.env.AZURE_STORAGE_MEDIA_CONTAINER,
      ),
      allowContainerCreate: true,
      connectionString: process.env.AZURE_STORAGE_CONNECTION_STRING ?? "",
      containerName: process.env.AZURE_STORAGE_MEDIA_CONTAINER ?? "",
      baseURL: process.env.AZURE_STORAGE_MEDIA_BASE_URL ?? "",
      collections: {
        media: true,
      },
    }),
  ],
});
