// Shared types for the generic AtconList view used by every collection.

export type ColumnType =
  | "title" // primary identifier — bold + optional sub-line
  | "text" // plain text
  | "tag" // chip
  | "date" // formatted date (Mon D, YYYY)
  | "datetime" // formatted date + time
  | "status" // Live / Draft / etc. with dot
  | "select" // looked up against labels map
  | "email" // plain text styled as email
  | "number" // right-aligned mono
  | "filesize" // bytes → human-readable
  | "filename" // small mono with extension highlight
  | "thumbnail"; // small image preview (uses doc.url + mimeType)

export type ColumnDef = {
  key: string;
  label: string;
  type?: ColumnType;
  width?: string; // grid-template-columns segment, e.g. "140px" / "1fr"
  align?: "left" | "right" | "center";
  subKey?: string; // for title column, optional second line (e.g. "excerpt")
  labels?: Record<string, string>; // for select columns
  statusMap?: {
    livePredicate: (v: unknown) => boolean;
    liveLabel?: string;
    draftLabel?: string;
  };
};

export type KpiDef = {
  label: string;
  // Either a fixed where filter, or a "since" days lookback for "added · 7d" style
  where?: Record<string, unknown>;
  sinceDays?: number;
  accent?: "ink" | "success" | "muted" | "brand";
};

export type ListConfig = {
  collection: string; // payload slug
  eyebrow: string; // "Content" / "Inbox" / etc. — match AdminNav groups
  title: string; // "Insights" / "Jobs"
  /** One-line editor hint under the title (where text lives / what to change). */
  lead?: string;
  newButton?: { label: string; href?: string }; // omit to hide
  searchKey?: string; // field to filter `like` against (default: title)
  searchPlaceholder?: string;
  sort?: string; // default: -updatedAt
  perPage?: number; // default: 20
  columns: ColumnDef[]; // 2–5 typically
  /**
   * Collection uses Payload `orderable: true` (`_order` fractional index).
   * The list sorts by that field and exposes drag handles that POST /api/reorder.
   */
  orderable?: boolean;
  kpis?: KpiDef[]; // optional summary tiles
  statusField?: string; // field that drives the All/Live/Draft pill filter
  statusValues?: {
    liveLabel?: string;
    draftLabel?: string;
    isLive: (doc: Record<string, unknown>) => boolean;
    publishedWhere?: Record<string, unknown>;
    draftWhere?: Record<string, unknown>;
  };
  emptyTitle?: string;
  emptyDescription?: string;
  /** A custom inline component (e.g. seed tools) to render above the table */
  customTool?: React.ReactNode;
};
