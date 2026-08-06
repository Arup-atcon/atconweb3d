/**
 * Shared privacy-policy content seed. Used by scripts/seed.ts (master) and
 * scripts/seed-privacy.ts (standalone).
 */
import type { Payload } from "payload";

// ---- minimal Lexical builders (matches @payloadcms/richtext-lexical) ----
type Run = { t: string; b?: boolean };
const text = (t: string, bold = false) => ({
  type: "text",
  version: 1,
  text: t,
  format: bold ? 1 : 0,
  style: "",
  mode: "normal",
  detail: 0,
});
const paragraph = (runs: string | Run[]) => ({
  type: "paragraph",
  version: 1,
  format: "",
  indent: 0,
  direction: "ltr",
  textFormat: 0,
  textStyle: "",
  children:
    typeof runs === "string" ? [text(runs)] : runs.map((r) => text(r.t, r.b)),
});
const listItem = (t: string, i: number) => ({
  type: "listitem",
  version: 1,
  format: "",
  indent: 0,
  direction: "ltr",
  value: i + 1,
  children: [text(t)],
});
const bulletList = (items: string[]) => ({
  type: "list",
  version: 1,
  format: "",
  indent: 0,
  direction: "ltr",
  listType: "bullet",
  start: 1,
  tag: "ul",
  children: items.map(listItem),
});
type Block =
  | { type: "p"; runs: string | Run[] }
  | { type: "ul"; items: string[] };
const richText = (blocks: Block[]) => ({
  root: {
    type: "root",
    format: "",
    indent: 0,
    version: 1,
    direction: "ltr",
    children: blocks.map((b) =>
      b.type === "p" ? paragraph(b.runs) : bulletList(b.items),
    ),
  },
});

const P = (runs: string | Run[]): Block => ({ type: "p", runs });
const UL = (items: string[]): Block => ({ type: "ul", items });

const SECTIONS: { heading: string; blocks: Block[] }[] = [
  {
    heading: "Introduction",
    blocks: [
      P([
        {
          t: "The sole purpose of this Privacy Policy is to explain which, and how Personal Data regarding our (potential) clients, partners, or individuals partaking in our construction, engineering, and global consulting services, is processed and disclosed by ",
        },
        { t: "ATCON Global", b: true },
        { t: " and its respective affiliates (“us”, “we”, “our” or “ATCON”)." },
      ]),
      P(
        "ATCON Global gathers and processes Personal Data when you, as an individual or on behalf of a company, make use of our services, visit our website, or provide consent for data collection. By providing us with your Personal Data, you agree to its collection and use in accordance with this Privacy Policy. We collect this data to provide, improve, and secure our services to you.",
      ),
    ],
  },
  {
    heading: "What’s Getting Collected",
    blocks: [
      P(
        "While using our website or engaging in our professional services, we may ask you to provide us with Personal Data that can be used to contact or identify you. Personal Data may include, but is not limited to:",
      ),
      UL([
        "Your first and last name",
        "Your professional email address",
        "Your phone number",
        "Your company name and job title",
        "Project-related data and site locations",
        "Your IP address",
        "Your browser and device type",
      ]),
      P(
        "We do not knowingly collect personally identifiable information from anyone under the age of 18. If we become aware that we have collected Personal Data from children without verification of parental consent, we will immediately remove that information from our servers.",
      ),
    ],
  },
  {
    heading: "Cookies and Tracking Data",
    blocks: [
      P(
        "We use cookies and similar tracking technologies to monitor activity on our website and hold certain information. We employ functional and analytical cookies to benchmark the performance of our website, allowing us to improve its design and accessibility.",
      ),
      P(
        "You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our digital services.",
      ),
    ],
  },
  {
    heading: "Use of Data",
    blocks: [
      P("ATCON Global uses the collected data for various purposes:"),
      UL([
        "To provide and maintain our consulting and project services.",
        "To notify you about changes to our services or project updates.",
        "To provide customer care and technical support.",
        "To provide analysis or valuable information so that we can improve our web experience.",
        "To monitor the usage of the website to detect and address technical issues.",
        "To process inquiries related to global partnerships and careers.",
      ]),
    ],
  },
  {
    heading: "Transfer of Data",
    blocks: [
      P(
        "Your information, including Personal Data, may be transferred to—and maintained on—computers located outside of your state, province, or country where data protection laws may differ. By submitting your Personal Data, you represent your consent to this transfer. ATCON Global will take all steps reasonably necessary to ensure that your data is treated securely and in accordance with this Privacy Policy.",
      ),
    ],
  },
  {
    heading: "Disclosure of Data",
    blocks: [
      P(
        "ATCON Global may disclose your Personal Data in good faith belief that such action is necessary to:",
      ),
      UL([
        "Comply with a legal obligation or government request.",
        "Protect and defend the rights or property of ATCON Global.",
        "Prevent or investigate possible wrongdoing in connection with our services.",
        "Protect the personal safety of users of the service or the public.",
        "Protect against legal liability.",
      ]),
    ],
  },
  {
    heading: "Security of Data",
    blocks: [
      P(
        "The security of your data is important to us, but remember that no method of transmission over the Internet or electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your Personal Data, we cannot guarantee its absolute security.",
      ),
    ],
  },
  {
    heading: "Third-Party Analytics",
    blocks: [
      P(
        "We may use third-party Service Providers, such as Google Analytics, to monitor and analyze the use of our website. These services track and report website traffic and may use the collected data to contextualize and personalize ads on their own advertising networks.",
      ),
    ],
  },
  {
    heading: "Off-site Links",
    blocks: [
      P(
        "Our website may contain links to other sites that are not operated by us (e.g., industry partners or social media). We strongly advise you to review the Privacy Policy of every site you visit. We have no control over and assume no responsibility for the content or privacy practices of any third-party sites.",
      ),
    ],
  },
  {
    heading: "Changes to This Policy",
    blocks: [
      P(
        "We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the “Last Updated” date at the top. You are advised to review this Privacy Policy periodically for any changes.",
      ),
    ],
  },
  {
    heading: "Contact Us",
    blocks: [
      P(
        "Our website may contain links to other sites that are not operated by us (e.g., industry partners or social media). We strongly advise you to review the Privacy Policy of every site you visit. We have no control over and assume no responsibility for the content or privacy practices of any third-party sites.",
      ),
    ],
  },
];

export async function seedPrivacyPolicy(payload: Payload): Promise<void> {
  await payload.updateGlobal({
    slug: "privacy-policy",
    data: {
      title: "Privacy Policy",
      lastUpdated: "Last updated 21/01/2026",
      sections: SECTIONS.map((s) => ({
        heading: s.heading,
        body: richText(s.blocks) as unknown as never,
      })),
      _status: "published",
    } as never,
    draft: false,
  });
  console.log(`Seeded privacy-policy global with ${SECTIONS.length} sections.`);
}
