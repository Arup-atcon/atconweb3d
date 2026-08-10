import type { CollectionConfig } from "payload";
import { notifySubmission } from "@/lib/notify";
import { isEditor } from "../access/roles";

export const FormSubmissions: CollectionConfig = {
  slug: "form-submissions",
  hooks: {
    /* Notify on creation only — an editor changing status to "contacted" must
       not re-send. Lives here rather than in the API route so a submission
       created by any path (admin, REST, GraphQL, seed) is announced too. */
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== "create") return;
        await notifySubmission(req.payload, "contact", doc);
      },
    ],
  },
  admin: {
    // The person, not their address: the title is what the document header, the
    // search results and any relationship picker show.
    useAsTitle: "name",
    defaultColumns: ["name", "email", "company", "status", "createdAt"],
    description: "Contact form submissions from /contact-us.",
    group: "Inbox",
    components: {
      views: {
        list: { Component: "/views/lists/FormSubmissionsList.tsx#default" },
      },
    },
  },
  labels: { singular: "Contact Inquiry", plural: "Contact Inquiries" },
  access: {
    // Public create serves the contact form. Viewers stay read-only after that.
    read: ({ req: { user } }) => Boolean(user),
    create: () => true,
    update: isEditor,
    delete: isEditor,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Review",
          description:
            "What they sent and how to reach them. The fields below stay editable — fix a typo in an address before you reply.",
          fields: [
            {
              // Identity, contact and the message itself, in the order a reader
              // needs them. The raw inputs stay underneath for corrections.
              name: "inquiryReview",
              type: "ui",
              admin: {
                components: {
                  Field: {
                    path: "/components/InquiryReview.tsx",
                    exportName: "default",
                    clientProps: {
                      stages: [
                        { value: "new", label: "New" },
                        { value: "contacted", label: "Contacted" },
                        { value: "archived", label: "Archived" },
                      ],
                      titleField: "name",
                      metaFields: [
                        { path: "company", label: "Company" },
                        { path: "role", label: "Role" },
                      ],
                      // Only what you can actually reach them on — company and
                      // role are already on the line under their name.
                      contactFields: [{ path: "email", label: "Email" }],
                      messageField: {
                        path: "challenge",
                        label: "Their challenge",
                      },
                    },
                  },
                },
              },
            },
            {
              type: "row",
              fields: [
                {
                  name: "name",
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
                { name: "company", type: "text", admin: { width: "50%" } },
                {
                  name: "role",
                  type: "text",
                  admin: {
                    width: "50%",
                    description: "Their job title, as they typed it.",
                  },
                },
              ],
            },
            {
              name: "challenge",
              type: "textarea",
              required: true,
              admin: {
                description: "The message they submitted. Shown in full above.",
              },
            },
          ],
        },
        {
          label: "Audit",
          description: "Kept for abuse investigations, not normally edited.",
          fields: [
            {
              name: "ipHash",
              label: "IP hash",
              type: "text",
              admin: {
                readOnly: true,
                description: "SHA-256 of submitter IP.",
              },
            },
          ],
        },
      ],
    },
    // Sidebar so the state sits beside Save, matching Career Applications.
    {
      name: "status",
      type: "select",
      defaultValue: "new",
      admin: {
        position: "sidebar",
        description: "Where this inquiry stands.",
        components: {
          Cell: "/components/cells/StatusCell.tsx#StatusCell",
        },
      },
      options: [
        { label: "New", value: "new" },
        { label: "Contacted", value: "contacted" },
        { label: "Archived", value: "archived" },
      ],
    },
  ],
};
