import { postgresAdapter } from "@payloadcms/db-postgres";
import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { azureStorage } from "@payloadcms/storage-azure";
import path from "path";
import { buildConfig } from "payload";
import { fileURLToPath } from "url";
import sharp from "sharp";

import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Authors } from "./collections/Authors";
import { Insights } from "./collections/Insights";
import { Jobs } from "./collections/Jobs";
import { FormSubmissions } from "./collections/FormSubmissions";
import { CareerApplications } from "./collections/CareerApplications";
import { Pages } from "./collections/Pages";
import { SolutionInquiries } from "./collections/SolutionInquiries";
import { Testimonials } from "./collections/Testimonials";
import { CaseStudies } from "./collections/CaseStudies";
import { AnalyticsEvents } from "./collections/AnalyticsEvents";
import { NewsletterSubscriptions } from "./collections/NewsletterSubscriptions";
import { Resources } from "./collections/Resources";
import { SiteSettings } from "./globals/SiteSettings";
import { HomePage } from "./globals/HomePage";
import { CareerPage } from "./globals/CareerPage";
import { ContactPage } from "./globals/ContactPage";
import { InsightsPage } from "./globals/InsightsPage";
import { PrivacyPolicy } from "./globals/PrivacyPolicy";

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
      icons: [{ rel: "icon", type: "image/svg+xml", url: "/favicon.svg" }],
    },
    components: {
      graphics: {
        Logo: "/components/Logo.tsx#Logo",
        Icon: "/components/Icon.tsx#Icon",
      },
      // Custom admin sidebar — a persistent 250px labelled nav with a
      // "Jump to…" filter, replacing Payload's default `Nav`. Every collection
      // and global has a row (see src/components/AdminNav.tsx); the earlier
      // icon-rail was removed because it hid content surfaces.
      Nav: "/components/AdminNav.tsx#default",
      // Site typefaces first (Geist + Inter), then UI enhancements.
      providers: [
        "/components/AdminFonts.tsx#default",
        "/components/AdminEnhancements.tsx#default",
      ],
      views: {
        // Default /admin home — traffic analytics (KPIs, world map, channels).
        // Routed through ControlCenter.tsx so legacy import-map caches that still
        // resolve that path still render the real dashboard after regenerating.
        dashboard: {
          Component: "/views/ControlCenter/index.tsx#default",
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
  collections: [
    Users,
    Media,
    Authors,
    Insights,
    Jobs,
    FormSubmissions,
    CareerApplications,
    Pages,
    SolutionInquiries,
    Testimonials,
    CaseStudies,
    NewsletterSubscriptions,
    Resources,
    AnalyticsEvents,
  ],
  globals: [
    SiteSettings,
    HomePage,
    CareerPage,
    ContactPage,
    InsightsPage,
    PrivacyPolicy,
  ],
  editor: lexicalEditor(),

  /* Outbound email for submission notifications (see lib/notify.ts).
   *
   * Registered only when SMTP_HOST is set. Without it Payload keeps its default
   * behaviour of writing messages to the console, which is what you want
   * locally — an adapter configured with empty credentials would instead fail
   * on every send and bury the real log in connection errors.
   *
   * SMTP_* are the transport; EMAIL_FROM_* are the envelope. FORM_NOTIFY_TO
   * (read in lib/notify.ts) decides who gets told. */
  ...(process.env.SMTP_HOST
    ? {
        email: nodemailerAdapter({
          defaultFromName: process.env.EMAIL_FROM_NAME || "ATCON Website",
          defaultFromAddress:
            process.env.EMAIL_FROM_ADDRESS || "no-reply@atconglobal.com",
          transportOptions: {
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            // Port 465 is implicit TLS; 587 upgrades with STARTTLS.
            secure: Number(process.env.SMTP_PORT || 587) === 465,
            auth:
              process.env.SMTP_USER && process.env.SMTP_PASS
                ? {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS,
                  }
                : undefined,
          },
        }),
      }
    : {}),

  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI,
    },
    // Migrations are the source of truth (default false). Opt-in locally with
    // PAYLOAD_DB_PUSH=true to bootstrap a new schema against a disposable DB.
    push: process.env.PAYLOAD_DB_PUSH === "true",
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
