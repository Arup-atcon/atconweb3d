import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";

import { JsonLd } from "@/components/JsonLd";
import PreviewListener from "@/components/PreviewListener";
import {
  RenderBlocks,
  type CaseStudyCard,
  type PageLayoutBlock,
} from "@/components/blocks/RenderBlocks";
import type { TestimonialItem } from "@/components/TestimonialsSlider";
import { getPageBySlug, listPageSlugs } from "@/lib/pages";
import {
  getPublished,
  getSiteSettings,
  heroVideoUrl,
  mediaUrl,
} from "@/lib/cms";
import {
  breadcrumbSchema,
  buildPageMetadata,
  faqSchema,
  ogImageFrom,
  readSeoGroup,
  webPageSchema,
} from "@/lib/seo";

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

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [page, settings] = await Promise.all([
    getPageBySlug(slug),
    getSiteSettings(),
  ]);
  // Unknown slug: the body 404s, so keep it out of the index.
  if (!page) {
    return { title: "Page not found", robots: { index: false, follow: true } };
  }
  const seo = readSeoGroup(page.seo);
  return buildPageMetadata({
    path: `/${slug}`,
    title: seo.title ?? page.title,
    description: seo.description,
    image: ogImageFrom(seo.ogImage),
    noIndex: seo.noIndex,
    settings,
  });
}

export default async function CmsPage({ params }: PageProps) {
  const { slug } = await params;
  const { isEnabled: isDraft } = await draftMode();
  const page = await getPageBySlug(slug, { draft: isDraft });
  if (!page) notFound();

  const blocks = (page.layout ?? []) as PageLayoutBlock[];
  const needsTestimonials = blocks.some(
    (b) => b.blockType === "testimonialsBlock",
  );
  const needsCaseStudies = blocks.some(
    (b) => b.blockType === "caseStudiesBlock",
  );

  const [settings, testimonialDocs, caseStudyDocs] = await Promise.all([
    getSiteSettings(),
    needsTestimonials ? getPublished("testimonials") : Promise.resolve([]),
    needsCaseStudies ? getPublished("case-studies") : Promise.resolve([]),
  ]);

  const testimonials: TestimonialItem[] = testimonialDocs.map((d) => ({
    quote: d.quote ?? "",
    authorName: d.authorName ?? "",
    authorTitle: d.authorTitle ?? "",
    photoUrl:
      d.authorPhoto && typeof d.authorPhoto === "object"
        ? (d.authorPhoto.url ?? null)
        : null,
  }));
  const caseStudies: CaseStudyCard[] = caseStudyDocs.map((c) => ({
    category: c.category ?? "",
    title: c.title,
    description: c.description ?? "",
    imageUrl: mediaUrl(c.image) || null,
  }));

  /* FAQ rich result, built from the FAQ blocks actually rendered on the page.
     Google penalises FAQPage markup whose answers aren't visible to the user,
     so this reads the same block data RenderBlocks paints below — it can never
     describe questions the page doesn't show. */
  const faqEntries = blocks
    .filter((b) => b.blockType === "faq")
    .flatMap(
      (b) =>
        (b as { items?: { question?: string; answer?: string }[] }).items ?? [],
    )
    .filter((item) => item.question?.trim() && item.answer?.trim())
    .map((item) => ({
      question: (item.question as string).trim(),
      answer: (item.answer as string).trim(),
    }));

  return (
    <main className="cms-page">
      <JsonLd
        data={[
          webPageSchema({
            path: `/${slug}`,
            name: page.seo?.metaTitle?.trim() || page.title,
            description: page.seo?.metaDescription?.trim() || undefined,
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: page.title, path: `/${slug}` },
          ]),
          ...(faqEntries.length ? [faqSchema(faqEntries)] : []),
        ]}
      />
      {isDraft ? <PreviewListener /> : null}
      <RenderBlocks
        blocks={blocks}
        heroVideoUrl={heroVideoUrl(settings)}
        testimonials={testimonials}
        caseStudies={caseStudies}
      />
    </main>
  );
}
