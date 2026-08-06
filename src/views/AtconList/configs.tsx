import type { ListConfig } from "./types";

// Category labels used by Insights
const INSIGHT_CAT: Record<string, string> = {
  ai: "AI",
  cybersecurity: "Cybersecurity",
  finance: "Finance",
  healthcare: "Healthcare",
  strategy: "Strategy",
  ecommerce: "eCommerce",
  engineering: "Engineering",
};

const FORM_STATUS: Record<string, string> = {
  new: "New",
  in_progress: "In progress",
  responded: "Responded",
  closed: "Closed",
  spam: "Spam",
};

const CAREER_STATUS: Record<string, string> = {
  new: "New",
  reviewing: "Reviewing",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
  hired: "Hired",
};

const NEWSLETTER_STATUS: Record<string, string> = {
  active: "Active",
  unsubscribed: "Unsubscribed",
  bounced: "Bounced",
};

// ---------- Insights ----------
export const insightsConfig: ListConfig = {
  collection: "insights",
  eyebrow: "Content",
  title: "Insights",
  searchKey: "title",
  searchPlaceholder: "Search by title…",
  newButton: { label: "New insight" },
  kpis: [
    { label: "Total", accent: "ink" },
    {
      label: "Published",
      accent: "success",
      where: { _status: { equals: "published" } },
    },
    {
      label: "Drafts",
      accent: "muted",
      where: { _status: { not_equals: "published" } },
    },
    { label: "Added · 7d", accent: "brand", sinceDays: 7 },
  ],
  statusValues: {
    liveLabel: "Published",
    draftLabel: "Drafts",
    isLive: (d) => d._status === "published",
    publishedWhere: { _status: { equals: "published" } },
    draftWhere: { _status: { not_equals: "published" } },
  },
  columns: [
    {
      key: "title",
      label: "Title",
      type: "title",
      subKey: "excerpt",
      width: "1fr",
    },
    {
      key: "category",
      label: "Category",
      type: "tag",
      labels: INSIGHT_CAT,
      width: "140px",
    },
    { key: "date", label: "Date", type: "date", width: "120px" },
    {
      key: "_status",
      label: "Status",
      type: "status",
      width: "110px",
      statusMap: {
        livePredicate: (v) => v === "published",
        liveLabel: "Live",
        draftLabel: "Draft",
      },
    },
  ],
};

// ---------- Invented pages (sections stack) ----------
export const pagesConfig: ListConfig = {
  collection: "pages",
  eyebrow: "Pages",
  title: "Invented pages",
  searchKey: "title",
  newButton: { label: "Invent a page" },
  kpis: [
    { label: "Total", accent: "ink" },
    {
      label: "Published",
      accent: "success",
      where: { _status: { equals: "published" } },
    },
    {
      label: "Drafts",
      accent: "muted",
      where: { _status: { not_equals: "published" } },
    },
  ],
  statusValues: {
    liveLabel: "Published",
    draftLabel: "Drafts",
    isLive: (d) => d._status === "published",
    publishedWhere: { _status: { equals: "published" } },
    draftWhere: { _status: { not_equals: "published" } },
  },
  columns: [
    {
      key: "title",
      label: "Title",
      type: "title",
      subKey: "slug",
      width: "1fr",
    },
    { key: "slug", label: "Slug", type: "text", width: "180px" },
    {
      key: "_status",
      label: "Status",
      type: "status",
      width: "110px",
      statusMap: {
        livePredicate: (v) => v === "published",
        liveLabel: "Live",
        draftLabel: "Draft",
      },
    },
  ],
};

// ---------- Resources ----------
export const resourcesConfig: ListConfig = {
  collection: "resources",
  eyebrow: "Content",
  title: "Resources",
  searchKey: "title",
  newButton: { label: "New resource" },
  kpis: [
    { label: "Total", accent: "ink" },
    {
      label: "Published",
      accent: "success",
      where: { _status: { equals: "published" } },
    },
    {
      label: "Drafts",
      accent: "muted",
      where: { _status: { not_equals: "published" } },
    },
  ],
  statusValues: {
    liveLabel: "Published",
    draftLabel: "Drafts",
    isLive: (d) => d._status === "published",
    publishedWhere: { _status: { equals: "published" } },
    draftWhere: { _status: { not_equals: "published" } },
  },
  columns: [
    {
      key: "title",
      label: "Title",
      type: "title",
      subKey: "description",
      width: "1fr",
    },
    { key: "slug", label: "Slug", type: "text", width: "180px" },
    {
      key: "_status",
      label: "Status",
      type: "status",
      width: "110px",
      statusMap: {
        livePredicate: (v) => v === "published",
        liveLabel: "Live",
        draftLabel: "Draft",
      },
    },
  ],
};

// ---------- Testimonials ----------
export const testimonialsConfig: ListConfig = {
  collection: "testimonials",
  eyebrow: "Content",
  title: "Testimonials",
  searchKey: "authorName",
  searchPlaceholder: "Search by author…",
  newButton: { label: "New testimonial" },
  kpis: [
    { label: "Total", accent: "ink" },
    {
      label: "Published",
      accent: "success",
      where: { _status: { equals: "published" } },
    },
    {
      label: "Drafts",
      accent: "muted",
      where: { _status: { not_equals: "published" } },
    },
  ],
  statusValues: {
    liveLabel: "Published",
    draftLabel: "Drafts",
    isLive: (d) => d._status === "published",
    publishedWhere: { _status: { equals: "published" } },
    draftWhere: { _status: { not_equals: "published" } },
  },
  columns: [
    {
      key: "authorName",
      label: "Author",
      type: "title",
      subKey: "quote",
      width: "1fr",
    },
    { key: "authorTitle", label: "Role", type: "text", width: "200px" },
    {
      key: "_status",
      label: "Status",
      type: "status",
      width: "110px",
      statusMap: {
        livePredicate: (v) => v === "published",
        liveLabel: "Live",
        draftLabel: "Draft",
      },
    },
  ],
};

// ---------- Case Studies ----------
export const caseStudiesConfig: ListConfig = {
  collection: "case-studies",
  eyebrow: "Content",
  title: "Case studies",
  searchKey: "title",
  newButton: { label: "New case study" },
  kpis: [
    { label: "Total", accent: "ink" },
    {
      label: "Published",
      accent: "success",
      where: { _status: { equals: "published" } },
    },
    {
      label: "Drafts",
      accent: "muted",
      where: { _status: { not_equals: "published" } },
    },
  ],
  statusValues: {
    liveLabel: "Published",
    draftLabel: "Drafts",
    isLive: (d) => d._status === "published",
    publishedWhere: { _status: { equals: "published" } },
    draftWhere: { _status: { not_equals: "published" } },
  },
  columns: [
    {
      key: "title",
      label: "Title",
      type: "title",
      subKey: "description",
      width: "1fr",
    },
    { key: "category", label: "Category", type: "text", width: "200px" },
    {
      key: "_status",
      label: "Status",
      type: "status",
      width: "110px",
      statusMap: {
        livePredicate: (v) => v === "published",
        liveLabel: "Live",
        draftLabel: "Draft",
      },
    },
  ],
};

// ---------- Authors ----------
export const authorsConfig: ListConfig = {
  collection: "authors",
  eyebrow: "Content",
  title: "Authors",
  searchKey: "name",
  searchPlaceholder: "Search by name…",
  newButton: { label: "New author" },
  sort: "name",
  kpis: [
    { label: "Total", accent: "ink" },
    { label: "Added · 30d", accent: "brand", sinceDays: 30 },
  ],
  columns: [
    { key: "name", label: "Name", type: "title", subKey: "role", width: "1fr" },
    {
      key: "updatedAt",
      label: "Last update",
      type: "datetime",
      width: "200px",
    },
  ],
};

// ---------- Media ----------
export const mediaConfig: ListConfig = {
  collection: "media",
  eyebrow: "Library",
  title: "Media",
  searchKey: "filename",
  searchPlaceholder: "Search by filename…",
  newButton: { label: "Upload media" },
  sort: "-createdAt",
  kpis: [
    { label: "Total", accent: "ink" },
    { label: "Added · 7d", accent: "brand", sinceDays: 7 },
    { label: "Added · 30d", accent: "muted", sinceDays: 30 },
  ],
  columns: [
    { key: "thumb", label: "", type: "thumbnail", width: "56px" },
    { key: "filename", label: "File", type: "filename", width: "1fr" },
    { key: "mimeType", label: "Type", type: "text", width: "140px" },
    {
      key: "filesize",
      label: "Size",
      type: "filesize",
      width: "100px",
      align: "right",
    },
    { key: "alt", label: "Alt", type: "text", width: "200px" },
  ],
};

// ---------- Jobs ----------
export const jobsConfig: ListConfig = {
  collection: "jobs",
  eyebrow: "Content",
  title: "Jobs",
  searchKey: "title",
  newButton: { label: "New job" },
  kpis: [
    { label: "Total", accent: "ink" },
    {
      label: "Published",
      accent: "success",
      where: { _status: { equals: "published" } },
    },
    {
      label: "Drafts",
      accent: "muted",
      where: { _status: { not_equals: "published" } },
    },
  ],
  statusValues: {
    liveLabel: "Published",
    draftLabel: "Drafts",
    isLive: (d) => d._status === "published",
    publishedWhere: { _status: { equals: "published" } },
    draftWhere: { _status: { not_equals: "published" } },
  },
  columns: [
    {
      key: "title",
      label: "Title",
      type: "title",
      subKey: "department",
      width: "1fr",
    },
    { key: "location", label: "Location", type: "text", width: "160px" },
    {
      key: "_status",
      label: "Status",
      type: "status",
      width: "110px",
      statusMap: {
        livePredicate: (v) => v === "published",
        liveLabel: "Live",
        draftLabel: "Draft",
      },
    },
  ],
};

// ---------- Form Submissions ----------
export const formSubmissionsConfig: ListConfig = {
  collection: "form-submissions",
  eyebrow: "Inbox",
  title: "Contact inquiries",
  searchKey: "email",
  searchPlaceholder: "Search by email…",
  sort: "-createdAt",
  kpis: [
    { label: "Total", accent: "ink" },
    { label: "New", accent: "brand", where: { status: { equals: "new" } } },
    { label: "Last 7 days", accent: "success", sinceDays: 7 },
  ],
  columns: [
    {
      key: "name",
      label: "Name",
      type: "title",
      subKey: "company",
      width: "1fr",
    },
    { key: "email", label: "Email", type: "email", width: "240px" },
    {
      key: "status",
      label: "Status",
      type: "select",
      labels: FORM_STATUS,
      width: "140px",
    },
    { key: "createdAt", label: "Received", type: "datetime", width: "180px" },
  ],
};

// ---------- Solution Inquiries ----------
export const solutionInquiriesConfig: ListConfig = {
  collection: "solution-inquiries",
  eyebrow: "Inbox",
  title: "Solution Inquiries",
  searchKey: "email",
  searchPlaceholder: "Search by email…",
  sort: "-createdAt",
  kpis: [
    { label: "Total", accent: "ink" },
    { label: "New", accent: "brand", where: { status: { equals: "new" } } },
    { label: "Last 7 days", accent: "success", sinceDays: 7 },
  ],
  columns: [
    {
      key: "name",
      label: "Name",
      type: "title",
      subKey: "company",
      width: "1fr",
    },
    { key: "email", label: "Email", type: "email", width: "240px" },
    {
      key: "status",
      label: "Status",
      type: "select",
      labels: FORM_STATUS,
      width: "140px",
    },
    { key: "createdAt", label: "Received", type: "datetime", width: "180px" },
  ],
};

// ---------- Career Applications ----------
export const careerApplicationsConfig: ListConfig = {
  collection: "career-applications",
  eyebrow: "Inbox",
  title: "Career Applications",
  searchKey: "email",
  searchPlaceholder: "Search by email…",
  sort: "-createdAt",
  kpis: [
    { label: "Total", accent: "ink" },
    { label: "Last 7 days", accent: "brand", sinceDays: 7 },
    { label: "Last 30 days", accent: "success", sinceDays: 30 },
  ],
  columns: [
    {
      key: "fullName",
      label: "Applicant",
      type: "title",
      subKey: "email",
      width: "1fr",
    },
    { key: "role", label: "Role", type: "text", width: "200px" },
    {
      key: "status",
      label: "Status",
      type: "select",
      labels: CAREER_STATUS,
      width: "140px",
    },
    { key: "createdAt", label: "Applied", type: "datetime", width: "180px" },
  ],
};

// ---------- Newsletter Subscriptions ----------
export const newsletterSubscriptionsConfig: ListConfig = {
  collection: "newsletter-subscriptions",
  eyebrow: "Inbox",
  title: "Newsletter subscribers",
  searchKey: "email",
  searchPlaceholder: "Search by email…",
  sort: "-createdAt",
  kpis: [
    { label: "Total", accent: "ink" },
    {
      label: "Active",
      accent: "success",
      where: { status: { equals: "active" } },
    },
    { label: "Last 7 days", accent: "brand", sinceDays: 7 },
  ],
  columns: [
    { key: "email", label: "Email", type: "title", width: "1fr" },
    {
      key: "status",
      label: "Status",
      type: "select",
      labels: NEWSLETTER_STATUS,
      width: "140px",
    },
    { key: "source", label: "Source", type: "text", width: "160px" },
    { key: "createdAt", label: "Subscribed", type: "datetime", width: "180px" },
  ],
};

// ---------- Analytics Events ----------
export const analyticsEventsConfig: ListConfig = {
  collection: "analytics-events",
  eyebrow: "Operations",
  title: "Analytics Events",
  searchKey: "path",
  searchPlaceholder: "Search by path…",
  sort: "-createdAt",
  perPage: 50,
  kpis: [
    { label: "Total", accent: "ink" },
    { label: "Last 24h", accent: "brand", sinceDays: 1 },
    { label: "Last 7 days", accent: "success", sinceDays: 7 },
  ],
  columns: [
    {
      key: "path",
      label: "Path",
      type: "title",
      subKey: "referrer",
      width: "1fr",
    },
    { key: "browser", label: "Browser", type: "text", width: "120px" },
    { key: "country", label: "Country", type: "text", width: "120px" },
    { key: "createdAt", label: "When", type: "datetime", width: "180px" },
  ],
};

// ---------- Users ----------
export const usersConfig: ListConfig = {
  collection: "users",
  eyebrow: "Operations",
  title: "Users",
  searchKey: "email",
  // No "new user" button: accounts are auto-provisioned on first Entra login.
  sort: "-createdAt",
  kpis: [
    { label: "Total", accent: "ink" },
    { label: "Added · 30d", accent: "brand", sinceDays: 30 },
  ],
  columns: [
    { key: "email", label: "Email", type: "title", width: "1fr" },
    { key: "role", label: "Role", type: "text", width: "120px" },
    { key: "createdAt", label: "Joined", type: "date", width: "180px" },
    {
      key: "updatedAt",
      label: "Last update",
      type: "datetime",
      width: "200px",
    },
  ],
};
