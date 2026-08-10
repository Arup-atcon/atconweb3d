import type { CollectionConfig } from "payload";
import { notifySubmission } from "@/lib/notify";
import { isEditor } from "../access/roles";

export const SolutionInquiries: CollectionConfig = {
  slug: "solution-inquiries",
  hooks: {
    /* Notify on creation only — an editor changing status to "contacted" must
       not re-send. Lives here rather than in the API route so a submission
       created by any path (admin, REST, GraphQL, seed) is announced too. */
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== "create") return;
        await notifySubmission(req.payload, "solution", doc);
      },
    ],
  },
  admin: {
    // The person, not their address: the title is what the document header, the
    // search results and any relationship picker show.
    useAsTitle: "name",
    defaultColumns: [
      "name",
      "email",
      "company",
      "challenge",
      "timeline",
      "budget",
      "status",
      "createdAt",
    ],
    description: "Multi-step solution wizard submissions from the home page.",
    group: "Inbox",
    components: {
      views: {
        list: { Component: "/views/lists/SolutionInquiriesList.tsx#default" },
      },
    },
  },
  access: {
    // Public create serves the solution wizard. Viewers stay read-only after that.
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
            "The wizard answers as one brief, plus how to reach them. The fields below stay editable.",
          fields: [
            {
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
                      metaFields: [{ path: "company", label: "Company" }],
                      contactFields: [{ path: "email", label: "Email" }],
                      // Every wizard answer is a short phrase the visitor chose
                      // from a list, so they read as one brief rather than as a
                      // quoted message plus four more inputs to scan down.
                      briefFields: [
                        { path: "challenge", label: "Challenge" },
                        { path: "timeline", label: "Timeline" },
                        { path: "teamSize", label: "Team size" },
                        { path: "budget", label: "Budget" },
                        {
                          path: "recommendation",
                          label: "Recommended to them",
                        },
                      ],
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
                {
                  name: "company",
                  type: "text",
                  required: true,
                  admin: { width: "50%" },
                },
                {
                  name: "challenge",
                  type: "text",
                  admin: {
                    width: "50%",
                    description: "The challenge they selected.",
                  },
                },
              ],
            },
            {
              type: "row",
              fields: [
                { name: "timeline", type: "text", admin: { width: "33%" } },
                { name: "teamSize", type: "text", admin: { width: "33%" } },
                { name: "budget", type: "text", admin: { width: "34%" } },
              ],
            },
            {
              name: "recommendation",
              type: "text",
              admin: {
                description:
                  "Auto-generated recommendation title returned to the visitor.",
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
