import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import { RichText } from "@payloadcms/richtext-lexical/react";

import PreviewListener from "@/components/PreviewListener";
import { getPageBySlug, listPageSlugs } from "@/lib/pages";

export const revalidate = 60;

type PageProps = {
  params: Promise<{ slug: string }>;
};

// Pre-render published pages. Reserved static routes (/career, /contact-us,
// /privacy-policy, /insights) are more specific and win over this catch-all.
export async function generateStaticParams() {
  const slugs = await listPageSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) return { title: "Page not found" };
  return {
    title: page.seo?.metaTitle || page.title,
    description: page.seo?.metaDescription || undefined,
  };
}

export default async function CmsPage({ params }: PageProps) {
  const { slug } = await params;
  const { isEnabled: isDraft } = await draftMode();
  const page = await getPageBySlug(slug, { draft: isDraft });
  if (!page) notFound();

  return (
    <main className="cms-page">
      {isDraft ? <PreviewListener /> : null}
      <h1>{page.title}</h1>
      {page.body ? <RichText data={page.body} /> : null}
    </main>
  );
}
