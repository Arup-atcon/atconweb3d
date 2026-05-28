import type {
  Block,
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
} from "payload";
import { revalidatePath } from "next/cache";

// Block vocabulary for the Insights body. Editors stack these freely to match
// the Figma showcase layout — every section type the design uses is here, so
// any article can be reproduced and any new article can be authored without
// touching code.

const HeadingBlock: Block = {
  slug: "heading",
  labels: { singular: "Heading", plural: "Headings" },
  fields: [
    {
      name: "level",
      type: "select",
      required: true,
      defaultValue: "h2",
      options: [
        { label: "H2", value: "h2" },
        { label: "H3", value: "h3" },
      ],
    },
    { name: "text", type: "text", required: true },
  ],
};

const ParagraphBlock: Block = {
  slug: "paragraph",
  labels: { singular: "Paragraph", plural: "Paragraphs" },
  fields: [
    { name: "text", type: "richText", required: true },
  ],
};

const QuoteBlock: Block = {
  slug: "quote",
  labels: { singular: "Quote", plural: "Quotes" },
  fields: [
    { name: "text", type: "textarea", required: true },
    {
      name: "attribution",
      type: "text",
      admin: { description: "Optional — shown under the quote." },
    },
  ],
};

const ListBlock: Block = {
  slug: "list",
  labels: { singular: "List", plural: "Lists" },
  fields: [
    {
      name: "style",
      type: "select",
      required: true,
      defaultValue: "bullet",
      options: [
        { label: "Bullet", value: "bullet" },
        { label: "Numbered", value: "number" },
      ],
    },
    {
      name: "items",
      type: "array",
      minRows: 1,
      labels: { singular: "Item", plural: "Items" },
      fields: [
        { name: "text", type: "richText", required: true },
      ],
    },
  ],
};

const ImageBlock: Block = {
  slug: "image",
  labels: { singular: "Image", plural: "Images" },
  fields: [
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "caption",
      type: "text",
      admin: { description: "Optional caption under the image." },
    },
  ],
};

const revalidateOnChange: CollectionAfterChangeHook = ({ doc, previousDoc }) => {
  try {
    revalidatePath("/insights");
    if (doc?.slug) revalidatePath(`/insights/${doc.slug}`);
    if (previousDoc?.slug && previousDoc.slug !== doc?.slug) {
      revalidatePath(`/insights/${previousDoc.slug}`);
    }
  } catch {
    // Payload may call hooks outside a Next.js request (seed/migration/CLI).
  }
  return doc;
};

const revalidateOnDelete: CollectionAfterDeleteHook = ({ doc }) => {
  try {
    revalidatePath("/insights");
    if (doc?.slug) revalidatePath(`/insights/${doc.slug}`);
  } catch {
    // Payload may call hooks outside a Next.js request.
  }
  return doc;
};

export const Insights: CollectionConfig = {
  slug: "insights",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "category", "date", "published"],
    group: "Marketing",
    components: {
      // Custom list view replaces Payload's default — hand-built shell with
      // header, KPI strip, refined search, status pills, custom table.
      // The InsightsAdminTools (seed buttons) is imported directly inside
      // the view since beforeListTable is bypassed by a full view override.
      views: {
        list: { Component: "/views/InsightsList/index.tsx#default" },
      },
    },
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [revalidateOnChange],
    afterDelete: [revalidateOnDelete],
  },
  fields: [
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: {
        description: "URL slug, e.g. 'specialized-medical-ai' (used in /insights/<slug>)",
      },
    },
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "date",
      type: "date",
      required: true,
      admin: {
        date: { pickerAppearance: "dayOnly", displayFormat: "MMM d, yyyy" },
      },
    },
    {
      name: "category",
      type: "select",
      required: true,
      options: [
        { label: "AI", value: "ai" },
        { label: "Cybersecurity", value: "cybersecurity" },
        { label: "Finance", value: "finance" },
        { label: "Healthcare", value: "healthcare" },
        { label: "Strategy", value: "strategy" },
        { label: "eCommerce", value: "ecommerce" },
        { label: "Engineering", value: "engineering" },
      ],
    },
    {
      name: "tags",
      type: "array",
      labels: { singular: "Tag", plural: "Tags" },
      fields: [{ name: "label", type: "text", required: true }],
      admin: {
        description: 'Small chips shown on the card (e.g. "AI").',
      },
    },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
      required: false,
    },
    {
      name: "excerpt",
      type: "textarea",
      admin: {
        description: "Short summary for cards and SEO.",
      },
    },
    {
      name: "body",
      type: "blocks",
      blocks: [HeadingBlock, ParagraphBlock, QuoteBlock, ListBlock, ImageBlock],
      admin: {
        description:
          "Stack blocks in any order to build the article. All blocks are repeatable.",
      },
    },
    {
      name: "readTime",
      type: "number",
      admin: { description: "Minutes" },
    },
    {
      name: "authorName",
      type: "text",
      admin: { description: "Shown next to the avatar in the meta strip." },
    },
    {
      name: "authorRole",
      type: "text",
      admin: { description: 'Optional role under the author name, e.g. "Strategy Director".' },
    },
    {
      name: "authorAvatar",
      type: "upload",
      relationTo: "media",
      admin: { description: "Square portrait. Rendered at 156px with corner-rounded frame." },
    },
    {
      name: "published",
      type: "checkbox",
      defaultValue: false,
      index: true,
    },
    {
      name: "featuredOnInsights",
      type: "checkbox",
      defaultValue: false,
      index: true,
      admin: {
        description:
          "Show this article as the hero card on /insights. If none are flagged the newest published article is used.",
      },
    },
    {
      name: "order",
      type: "number",
      admin: {
        description:
          "Manual sort position in the insights grid (lower numbers first). Leave blank to fall back to newest-first by date.",
      },
    },
  ],
};
