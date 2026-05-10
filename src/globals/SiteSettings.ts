import type { GlobalConfig } from "payload";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  admin: {
    description: "Global site copy: footer email, navigation links, social links.",
  },
  access: {
    read: () => true,
  },
  fields: [
    { name: "companyName", type: "text", defaultValue: "Atcon" },
    {
      name: "footerEmail",
      type: "email",
      admin: { description: "Email displayed in the footer 'Get in touch' block." },
    },
    {
      name: "navigation",
      type: "array",
      labels: { singular: "Nav link", plural: "Nav links" },
      fields: [
        { name: "label", type: "text", required: true },
        { name: "href", type: "text", required: true },
      ],
    },
    {
      name: "socialLinks",
      type: "array",
      labels: { singular: "Social link", plural: "Social links" },
      fields: [
        { name: "platform", type: "text", required: true },
        { name: "url", type: "text", required: true },
      ],
    },
  ],
};
