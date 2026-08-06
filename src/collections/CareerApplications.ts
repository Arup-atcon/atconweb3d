import type { CollectionBeforeChangeHook, CollectionConfig } from "payload";
import { extractCv } from "../lib/cvScan";
import { notifySubmission } from "@/lib/notify";

// When a CV is attached (or replaced), pull out phone / LinkedIn / name and
// pre-fill empty fields. Runs as beforeChange so the extracted values land in
// the same INSERT/UPDATE — no second query needed, and no transaction race.
const autoScanCv: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req,
  operation,
}) => {
  const curCvId =
    data?.cv && typeof data.cv === "object" ? (data.cv as { id: number | string }).id : data?.cv;
  const prevCvId =
    originalDoc?.cv && typeof originalDoc.cv === "object"
      ? (originalDoc.cv as { id: number | string }).id
      : originalDoc?.cv;

  const cvChanged = operation === "create" || curCvId !== prevCvId;
  if (!curCvId || !cvChanged) return data;

  let media: { filename?: string; mimeType?: string } | null = null;
  try {
    const found = await req.payload.findByID({
      collection: "media",
      id: curCvId,
      depth: 0,
      overrideAccess: true,
    });
    media = found as { filename?: string; mimeType?: string };
  } catch (err) {
    console.warn("[career hook] media lookup failed:", err);
  }
  if (!media?.filename) return data;

  let result: Awaited<ReturnType<typeof extractCv>> | null = null;
  try {
    result = await extractCv({ filename: media.filename, mimeType: media.mimeType });
  } catch (err) {
    console.warn("[career hook] CV extraction failed:", err);
  }

  // Fill only the blanks — never overwrite a reviewer's manual edit.
  if (result) {
    if (!data.phone && result.phone) data.phone = result.phone;
    if (!data.linkedin && result.linkedin) data.linkedin = result.linkedin;
    if (!data.fullName && result.fullName) data.fullName = result.fullName;
  }
  data.scanStatus = result && result.text ? "clean" : "pending";
  data.cvScannedAt = new Date().toISOString();

  return data;
};

export const CareerApplications: CollectionConfig = {
  slug: "career-applications",
  admin: {
    useAsTitle: "fullName",
    defaultColumns: ["fullName", "email", "role", "scanStatus", "status", "submittedAt"],
    description: "Career applications submitted from /career.",
    group: "Inbox",
    components: {
      views: { list: { Component: "/views/lists/CareerApplicationsList.tsx#default" } },
    },
  },
  labels: { singular: "Career Application", plural: "Career Applications" },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: () => true,
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    beforeChange: [autoScanCv],
    /* Notify on creation only — a status change must not re-send. */
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== "create") return;
        await notifySubmission(req.payload, "career", doc);
      },
    ],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Applicant",
          description: "Candidate details — auto-filled from the CV when possible.",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "fullName",
                  type: "text",
                  required: true,
                  admin: { width: "50%" },
                },
                {
                  name: "email",
                  type: "email",
                  required: true,
                  admin: { width: "50%" },
                },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "phone",
                  type: "text",
                  admin: { width: "50%", description: "Auto-extracted from CV." },
                },
                {
                  name: "linkedin",
                  type: "text",
                  admin: { width: "50%", description: "Auto-extracted from CV." },
                },
              ],
            },
            {
              name: "role",
              type: "text",
              admin: { description: "Role the applicant clicked Apply Now on." },
            },
            {
              // Kept in schema so existing rows don't error, but hidden from the
              // admin UI — the application form doesn't collect a cover letter.
              name: "coverLetter",
              type: "textarea",
              admin: { hidden: true },
            },
          ],
        },
        {
          label: "CV",
          description: "Uploaded CV — preview and download.",
          fields: [
            {
              name: "cvPreview",
              type: "ui",
              admin: {
                components: {
                  Field: "/components/CvPreview.tsx#default",
                },
              },
            },
            {
              name: "cv",
              type: "upload",
              relationTo: "media",
              admin: { description: "PDF or Word file. Replacing it re-runs the auto-scan." },
            },
            {
              type: "row",
              fields: [
                {
                  name: "scanStatus",
                  type: "select",
                  defaultValue: "pending",
                  admin: {
                    width: "50%",
                    description: "Auto-set after extraction. Defender for Storage can override later.",
                    components: { Cell: "/components/cells/StatusCell.tsx#StatusCell" },
                  },
                  options: [
                    { label: "Pending", value: "pending" },
                    { label: "Clean", value: "clean" },
                    { label: "Infected", value: "infected" },
                  ],
                },
                {
                  name: "cvScannedAt",
                  type: "date",
                  admin: {
                    width: "50%",
                    readOnly: true,
                    description: "Last auto-scan timestamp.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Admin",
          description: "Internal bookkeeping — kept for audit, not normally edited.",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "consentStored",
                  type: "checkbox",
                  required: true,
                  admin: {
                    width: "50%",
                    description: "User confirmed CV storage consent at submission.",
                  },
                },
                {
                  name: "consentAt",
                  type: "date",
                  admin: { width: "50%", readOnly: true },
                },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "cvFileSize",
                  type: "number",
                  admin: { width: "33%", readOnly: true, description: "Bytes." },
                },
                {
                  name: "cvMimeType",
                  type: "text",
                  admin: { width: "33%", readOnly: true },
                },
                {
                  name: "submittedAt",
                  type: "date",
                  admin: { width: "34%", readOnly: true },
                },
              ],
            },
            {
              name: "cvBlobPath",
              type: "text",
              admin: { readOnly: true, description: "Azure Blob path mirror." },
            },
            {
              name: "ipHash",
              type: "text",
              admin: { readOnly: true, description: "SHA-256 of submitter IP." },
            },
            {
              name: "postgresId",
              type: "text",
              admin: { readOnly: true, description: "Postgres applications row id." },
            },
          ],
        },
      ],
    },
    // Sidebar fields — quick-glance status from the list/edit screen.
    {
      name: "status",
      type: "select",
      defaultValue: "new",
      admin: {
        position: "sidebar",
        description: "Recruiter pipeline state.",
        components: { Cell: "/components/cells/StatusCell.tsx#StatusCell" },
      },
      options: [
        { label: "New", value: "new" },
        { label: "Reviewing", value: "reviewing" },
        { label: "Contacted", value: "contacted" },
        { label: "Rejected", value: "rejected" },
        { label: "Hired", value: "hired" },
      ],
    },
  ],
};
