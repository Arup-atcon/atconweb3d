import type { CollectionConfig } from "payload";

export const CareerApplications: CollectionConfig = {
  slug: "career-applications",
  admin: {
    useAsTitle: "email",
    defaultColumns: ["fullName", "email", "role", "scanStatus", "status", "submittedAt"],
    description: "Career applications submitted from /career. CVs live in Azure Blob; this collection mirrors metadata for review.",
    group: "Submissions",
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: () => true,
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: "fullName", type: "text", required: true },
    { name: "email", type: "email", required: true },
    { name: "phone", type: "text" },
    { name: "role", type: "text" },
    { name: "linkedin", type: "text" },
    { name: "coverLetter", type: "textarea" },
    {
      name: "consentStored",
      type: "checkbox",
      required: true,
      admin: { description: 'User checked "I consent to ATCON storing my CV for recruitment purposes."' },
    },
    { name: "consentAt", type: "date" },
    {
      name: "cv",
      type: "upload",
      relationTo: "media",
      admin: { description: "Uploaded CV — viewable and downloadable here." },
    },
    {
      name: "cvBlobPath",
      type: "text",
      admin: { description: "Azure Blob path mirror: cv-uploads/YYYY/MM/{uuid}-{filename}." },
    },
    { name: "cvFileSize", type: "number", admin: { description: "Bytes." } },
    { name: "cvMimeType", type: "text" },
    {
      name: "scanStatus",
      type: "select",
      defaultValue: "pending",
      options: [
        { label: "Pending", value: "pending" },
        { label: "Clean", value: "clean" },
        { label: "Infected", value: "infected" },
      ],
      admin: { description: "Updated by Defender for Storage scan webhook." },
    },
    {
      name: "status",
      type: "select",
      defaultValue: "new",
      options: [
        { label: "New", value: "new" },
        { label: "Reviewing", value: "reviewing" },
        { label: "Contacted", value: "contacted" },
        { label: "Rejected", value: "rejected" },
        { label: "Hired", value: "hired" },
      ],
    },
    {
      name: "ipHash",
      type: "text",
      admin: { readOnly: true, description: "SHA-256 of submitter IP." },
    },
    {
      name: "postgresId",
      type: "text",
      admin: { readOnly: true, description: "ID of the Postgres applications row (source of truth)." },
    },
    { name: "submittedAt", type: "date" },
  ],
};
