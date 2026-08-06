/**
 * Editor-facing copy for list headers + edit screens.
 * Eyebrows match AdminNav groups (Pages / Content / Inbox / Operations).
 * used by: AtconList configs, AdminEnhancements edit chrome.
 */

export type EditorGuide = {
  /** Nav group — used as the mono eyebrow on list + edit headers */
  group: "Pages" | "Content" | "Inbox" | "Operations" | "Workspace";
  /** Short page title (sentence case where natural; proper names as product labels) */
  title: string;
  /** One line under the title on list views */
  lead: string;
  /** Where the edited content appears on the website */
  showsOn: string;
  /** How editors should work this screen */
  howToEdit: string;
};

export const COLLECTION_GUIDES: Record<string, EditorGuide> = {
  pages: {
    group: "Pages",
    title: "Invented pages",
    lead: "Extra website pages built from section blocks when Home / Career / Contact is not enough.",
    showsOn: "Your chosen URL (add a nav link in Site Settings to surface it)",
    howToEdit:
      "Edit Title for the H1, then stack sections. Publish when ready. Nav is not automatic — add the link under Site Settings → Header.",
  },
  insights: {
    group: "Content",
    title: "Insights",
    lead: "Articles on the insights listing and each article page.",
    showsOn: "/insights and /insights/[slug]",
    howToEdit:
      "Title, excerpt, and body are the public text. Use category + author for cards. Leave as Draft until Publish.",
  },
  resources: {
    group: "Content",
    title: "Resources",
    lead: "Resource cards on the insights page.",
    showsOn: "/insights · Resources section",
    howToEdit:
      "Edit title, description, and link. Publish to show on the site.",
  },
  testimonials: {
    group: "Content",
    title: "Testimonials",
    lead: "Quotes used on the home page slider.",
    showsOn: "Home · What people have to say",
    howToEdit:
      "Author name, role, quote, and photo. Section heading is edited on Home Page, not here.",
  },
  "case-studies": {
    group: "Content",
    title: "Case studies",
    lead: "Project rows on the home case-studies section.",
    showsOn: "Home · Case studies",
    howToEdit:
      "Title, description, category, and media. Section heading lives on Home Page.",
  },
  authors: {
    group: "Content",
    title: "Authors",
    lead: "People attached to insight articles.",
    showsOn: "Insight cards and articles",
    howToEdit: "Name, role, and photo. Link authors from each insight record.",
  },
  media: {
    group: "Content",
    title: "Media",
    lead: "Images and files used across the site.",
    showsOn: "Wherever the file is embedded",
    howToEdit:
      "Upload here, set alt text, then pick the file from any image field.",
  },
  jobs: {
    group: "Content",
    title: "Jobs",
    lead: "Open roles listed on the career page.",
    showsOn: "/career · Opportunities",
    howToEdit:
      "Edit title, experience, location, and description. Drag to reorder. Publish so it shows on the site. Section headings for Opportunities are on Career Page.",
  },
  "form-submissions": {
    group: "Inbox",
    title: "Contact inquiries",
    lead: "Messages from the contact form.",
    showsOn: "Admin only (not public pages)",
    howToEdit:
      "Update status as you work the lead. Do not edit visitor copy as website content.",
  },
  "career-applications": {
    group: "Inbox",
    title: "Career applications",
    lead: "Applications from the career apply flow.",
    showsOn: "Admin only",
    howToEdit: "Review résumé attachments and move status as you hire.",
  },
  "solution-inquiries": {
    group: "Inbox",
    title: "Solution inquiries",
    lead: "Leads from the home solution wizard.",
    showsOn: "Admin only",
    howToEdit: "Review recommendation answers and follow up with the contact.",
  },
  "newsletter-subscriptions": {
    group: "Inbox",
    title: "Newsletter subscribers",
    lead: "Emails from the insights newsletter form.",
    showsOn: "Admin only",
    howToEdit:
      "Status tracks active / unsubscribed. Export via database if needed.",
  },
  "analytics-events": {
    group: "Operations",
    title: "Analytics events",
    lead: "Raw pageview rows feeding the dashboard.",
    showsOn: "Dashboard charts (not public marketing pages)",
    howToEdit: "Read-only browse. Prefer the Dashboard view for metrics.",
  },
  users: {
    group: "Operations",
    title: "Users",
    lead: "CMS accounts (usually from Microsoft sign-in).",
    showsOn: "Admin access only",
    howToEdit:
      "Assign role if needed. New editors typically appear on first Microsoft login.",
  },
};

export const GLOBAL_GUIDES: Record<string, EditorGuide> = {
  "site-settings": {
    group: "Operations",
    title: "Site settings",
    lead: "Header, footer, logos, contacts, and defaults used on every page.",
    showsOn: "Header · footer · logos · SEO defaults · notifications",
    howToEdit:
      "Header → Nav links controls top menu labels and URLs. Footer addresses and phones also live here. Save / publish when drafts apply.",
  },
  "home-page": {
    group: "Pages",
    title: "Home page",
    lead: "Every marketing section on the homepage, in site order.",
    showsOn: "/",
    howToEdit:
      "Tabs are page sections (Hero, Problems, Services…). Edit the text fields on that tab. Case studies and testimonials content come from Collections — here you only edit those section titles.",
  },
  "career-page": {
    group: "Pages",
    title: "Career page",
    lead: "Career marketing copy, culture sections, and opportunities headings.",
    showsOn: "/career",
    howToEdit:
      "Tabs match on-page sections. Job listings themselves are under Content → Jobs. Publish so the live page updates.",
  },
  "contact-page": {
    group: "Pages",
    title: "Contact page",
    lead: "Hero, intro, and form labels for contact.",
    showsOn: "/contact-us",
    howToEdit:
      "Edit labels and helper text. Inbox submissions land under Contact inquiries — not here.",
  },
  "insights-page": {
    group: "Pages",
    title: "Insights page",
    lead: "Listing hero, newsletter block, and resources section headings.",
    showsOn: "/insights",
    howToEdit:
      "Page chrome lives here. Individual articles are Content → Insights; downloads/cards may use Resources.",
  },
  "privacy-policy": {
    group: "Pages",
    title: "Privacy policy",
    lead: "Legal sections on the privacy page.",
    showsOn: "/privacy-policy",
    howToEdit:
      "Update section headings and body copy. Keep structure; lawyers own the wording.",
  },
};

export function guideFromPath(pathname: string): EditorGuide | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  const col = path.match(/\/admin\/collections\/([^/]+)/);
  if (col?.[1] && COLLECTION_GUIDES[col[1]]) return COLLECTION_GUIDES[col[1]];
  const glob = path.match(/\/admin\/globals\/([^/]+)/);
  if (glob?.[1] && GLOBAL_GUIDES[glob[1]]) return GLOBAL_GUIDES[glob[1]];
  return null;
}

export function isEditPath(pathname: string): boolean {
  const p = pathname.replace(/\/+$/, "");
  if (/\/admin\/globals\/[^/]+$/.test(p)) return true;
  if (/\/admin\/collections\/[^/]+\/(create|[^/]+)$/.test(p)) {
    // list is /collections/slug — edit is /collections/slug/id or create
    return !/\/admin\/collections\/[^/]+$/.test(p);
  }
  return false;
}

export function isListPath(pathname: string): boolean {
  return /\/admin\/collections\/[^/]+\/?$/.test(pathname);
}
