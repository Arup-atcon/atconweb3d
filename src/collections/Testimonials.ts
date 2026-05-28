import type { CollectionConfig } from "payload";

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  admin: {
    useAsTitle: "authorName",
    defaultColumns: ["authorName", "authorTitle", "order", "published"],
    description:
      "Client quotes shown in the home page 'What people have to say' slider. Published items are sorted by `order` ascending; the counter and slider auto-adjust as you add or remove rows.",
    group: "Marketing",
    components: {
      views: { list: { Component: "/views/lists/TestimonialsList.tsx#default" } },
    },
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: "quote",
      type: "textarea",
      required: true,
      admin: { description: "The testimonial text. No surrounding quotes needed — the UI adds them." },
    },
    { name: "authorName", type: "text", required: true, admin: { description: 'e.g. "Kith Williams"' } },
    {
      name: "authorTitle",
      type: "text",
      required: true,
      admin: { description: 'e.g. "CEO, Sinquc" or "Principal Architect at SEL"' },
    },
    {
      name: "authorPhoto",
      type: "upload",
      relationTo: "media",
      required: false,
      admin: { description: "Headshot, square crop recommended. Falls back to a placeholder if empty." },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 100,
      admin: { description: "Lower numbers appear first. Use 10/20/30 to leave gaps for reordering." },
    },
    {
      name: "published",
      type: "checkbox",
      defaultValue: true,
      index: true,
    },
  ],
};
