import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { draftMode } from "next/headers";
import { RichText } from "@payloadcms/richtext-lexical/react";

import { JsonLd } from "@/components/JsonLd";
import PreviewListener from "@/components/PreviewListener";
import { getPrivacyPolicy, getSiteSettings } from "@/lib/cms";
import {
  breadcrumbSchema,
  buildPageMetadata,
  ogImageFrom,
  readSeoGroup,
  webPageSchema,
} from "@/lib/seo";
import styles from "./page.module.css";

// Section headings use Inter 700 (matching the original Framer page); the title
// and body use Geist, already loaded on the site shell.
const interHeading = Inter({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
  variable: "--font-inter-heading",
});

export const revalidate = 60;

const DEFAULT_DESC =
  "How ATCON Global collects, uses, and protects your personal data.";

export async function generateMetadata(): Promise<Metadata> {
  const [pp, settings] = await Promise.all([
    getPrivacyPolicy(),
    getSiteSettings(),
  ]);
  const seo = readSeoGroup(pp?.seo);
  return buildPageMetadata({
    path: "/privacy-policy",
    title: seo.title ?? "Privacy Policy",
    titleAbsolute: true,
    description: seo.description ?? DEFAULT_DESC,
    image: ogImageFrom(seo.ogImage),
    noIndex: seo.noIndex,
    settings,
  });
}

export default async function PrivacyPolicyPage() {
  const { isEnabled: isDraft } = await draftMode();
  const pp = await getPrivacyPolicy({ draft: isDraft });

  const title = pp?.title || "Privacy Policy";
  const lastUpdated = pp?.lastUpdated || "";
  const sections = pp?.sections ?? [];

  return (
    <div className={`${interHeading.variable} ${styles.page}`}>
      <JsonLd
        data={[
          webPageSchema({
            path: "/privacy-policy",
            name: title,
            description: pp?.seo?.description?.trim() || DEFAULT_DESC,
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: title, path: "/privacy-policy" },
          ]),
        ]}
      />
      {isDraft ? <PreviewListener /> : null}
      <div className={styles.container}>
        <header className={styles.head}>
          <h1 className={styles.title}>{title}</h1>
          {lastUpdated ? <p className={styles.updated}>{lastUpdated}</p> : null}
        </header>

        {sections.map((section, i) => (
          <section key={section.id ?? i} className={styles.section}>
            <h2 className={styles.heading}>{section.heading}</h2>
            {section.body ? (
              <div className={styles.body}>
                <RichText data={section.body} />
              </div>
            ) : null}
          </section>
        ))}
      </div>
    </div>
  );
}
