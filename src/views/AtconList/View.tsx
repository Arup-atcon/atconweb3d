import type { AdminViewServerProps } from "payload";
import Link from "next/link";

import { COLLECTION_GUIDES } from "@/lib/editorGuides";
import SearchBar from "./SearchBar";
import OrderableRows from "./OrderableRows";
import type { ColumnDef, ListConfig } from "./types";

type SearchParams = {
  search?: string;
  status?: "all" | "published" | "draft";
  page?: string;
};

function fmtDate(d: unknown, withTime = false) {
  if (!d) return "—";
  try {
    const date = new Date(d as string | number | Date);
    if (Number.isNaN(date.getTime())) return "—";
    if (withTime) {
      return date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    }
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function fmtBytes(n: unknown) {
  const bytes = Number(n);
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  );
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function fmtFilename(name: unknown) {
  if (typeof name !== "string" || !name) return "—";
  const idx = name.lastIndexOf(".");
  if (idx <= 0 || idx === name.length - 1) return name;
  return (
    <>
      <span>{name.slice(0, idx)}</span>
      <span style={{ color: "var(--muted-fg)", opacity: 0.7 }}>
        {name.slice(idx)}
      </span>
    </>
  );
}

/* Labels for select columns come from the collection's own field options.
   Hand-written maps here drifted from the fields they described — the Inbox
   lists rendered a raw lowercase "contacted", "archived" and "subscribed"
   because those values were never in the copy — and drift like that is silent.
   The field is the single source of truth, so ask it. */
type FieldLike = {
  name?: string;
  type?: string;
  options?: unknown;
  fields?: FieldLike[];
  tabs?: { fields?: FieldLike[] }[];
};

function findField(
  fields: FieldLike[] | undefined,
  name: string,
): FieldLike | undefined {
  for (const field of fields ?? []) {
    if (field.name === name) return field;
    const nested =
      findField(field.fields, name) ??
      field.tabs?.reduce<FieldLike | undefined>(
        (found, tab) => found ?? findField(tab.fields, name),
        undefined,
      );
    if (nested) return nested;
  }
  return undefined;
}

function optionLabels(field: FieldLike | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!Array.isArray(field?.options)) return out;
  for (const option of field.options) {
    if (typeof option === "string") out[option] = option;
    else if (option && typeof option === "object") {
      const { value, label } = option as { value?: unknown; label?: unknown };
      if (typeof value === "string") {
        out[value] = typeof label === "string" ? label : value;
      }
    }
  }
  return out;
}

/* Lifecycle values across the Inbox collections, grouped by what they mean to
   the person scanning the list: still needs attention, went well, went badly,
   or closed without drama. Anything unlisted stays neutral. */
const TONE: Record<string, "brand" | "good" | "bad" | "muted"> = {
  new: "brand",
  pending: "brand",
  reviewing: "brand",
  contacted: "good",
  hired: "good",
  clean: "good",
  subscribed: "good",
  rejected: "bad",
  infected: "bad",
  bounced: "bad",
  spam: "bad",
  archived: "muted",
  unsubscribed: "muted",
  closed: "muted",
};

function getValue(doc: Record<string, unknown>, key: string): unknown {
  // Support dotted paths: "author.name"
  return key.split(".").reduce<unknown>((acc, k) => {
    if (acc && typeof acc === "object")
      return (acc as Record<string, unknown>)[k];
    return undefined;
  }, doc);
}

function renderThumb(doc: Record<string, unknown>) {
  const url = (doc.url ?? doc.thumbnailURL) as string | undefined;
  const mime = (doc.mimeType ?? "") as string;
  const alt = (doc.alt ?? doc.filename ?? "") as string;
  if (url && mime.startsWith("image/")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="atcon-thumb" src={url} alt={alt} loading="lazy" />;
  }
  return (
    <span className="atcon-thumb atcon-thumb--file" aria-hidden>
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    </span>
  );
}

function renderCell(
  col: ColumnDef,
  doc: Record<string, unknown>,
  fieldLabels: Record<string, string> = {},
) {
  const raw = getValue(doc, col.key);
  switch (col.type) {
    case "thumbnail":
      return renderThumb(doc);
    case "date":
      return fmtDate(raw);
    case "datetime":
      return fmtDate(raw, true);
    case "tag": {
      const label = col.labels?.[String(raw)] ?? (raw ? String(raw) : "—");
      if (label === "—")
        return <span style={{ color: "var(--muted-fg)" }}>—</span>;
      return <span className="atcon-tag">{label}</span>;
    }
    case "select": {
      const value = raw ? String(raw) : "";
      if (!value) return <span style={{ color: "var(--muted-fg)" }}>—</span>;
      const label = col.labels?.[value] ?? fieldLabels[value] ?? value;
      /* Same pill vocabulary as the review screens, so a status means the same
         thing whether you meet it in a list or on the document. */
      return (
        <span
          className={`atcon-status atcon-status--${TONE[value] ?? "neutral"}`}
        >
          <span className="atcon-status__dot" aria-hidden />
          {label}
        </span>
      );
    }
    case "status": {
      const live = col.statusMap?.livePredicate(raw) ?? Boolean(raw);
      return (
        <span
          className={`atcon-status atcon-status--${live ? "live" : "draft"}`}
        >
          <span className="atcon-status__dot" aria-hidden />
          {live
            ? (col.statusMap?.liveLabel ?? "Live")
            : (col.statusMap?.draftLabel ?? "Draft")}
        </span>
      );
    }
    case "email":
      return (
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "12.5px",
            color: "var(--fg)",
          }}
        >
          {raw ? String(raw) : "—"}
        </span>
      );
    case "number":
      return (
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "12.5px",
            color: "var(--muted-fg)",
          }}
        >
          {raw != null ? String(raw) : "—"}
        </span>
      );
    case "filesize":
      return (
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "12px",
            color: "var(--muted-fg)",
          }}
        >
          {fmtBytes(raw)}
        </span>
      );
    case "filename":
      return (
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "12.5px" }}>
          {fmtFilename(raw)}
        </span>
      );
    case "title":
    case "text":
    default:
      return raw != null && raw !== "" ? (
        String(raw)
      ) : (
        <span style={{ color: "var(--muted-fg)" }}>—</span>
      );
  }
}

export default async function AtconListView(
  props: AdminViewServerProps & { config: ListConfig },
) {
  const { payload, searchParams, config, initPageResult } =
    props as AdminViewServerProps & {
      searchParams: SearchParams;
      config: ListConfig;
    };

  const role = (
    initPageResult?.req?.user as { role?: string } | null | undefined
  )?.role;
  const canWrite = role === "admin" || role === "editor";
  const orderable = Boolean(config.orderable);

  /* Resolved once per render, not per row. An explicit `labels` map in the list
     config still wins — Insights uses one to spell "eCommerce" and "AI". */
  const collectionFields = payload.collections?.[
    config.collection as keyof typeof payload.collections
  ]?.config?.fields as FieldLike[] | undefined;
  const derivedLabels: Record<string, Record<string, string>> = {};
  for (const col of config.columns) {
    if (col.type !== "select" && col.type !== "tag") continue;
    derivedLabels[col.key] = optionLabels(findField(collectionFields, col.key));
  }

  const PER_PAGE = config.perPage ?? 20;
  const search = (searchParams?.search ?? "").trim();
  const status = (searchParams?.status ?? "all") as
    | "all"
    | "published"
    | "draft";
  const page = Math.max(1, Number(searchParams?.page) || 1);
  const searchKey = config.searchKey ?? "title";

  const where: Record<string, unknown> = {};
  if (search) where[searchKey] = { like: search };
  if (status === "published" && config.statusValues?.publishedWhere) {
    Object.assign(where, config.statusValues.publishedWhere);
  }
  if (status === "draft" && config.statusValues?.draftWhere) {
    Object.assign(where, config.statusValues.draftWhere);
  }

  const list = await payload.find({
    collection: config.collection as never,
    page,
    limit: PER_PAGE,
    // Orderable collections must be listed in `_order` so drag + site match.
    sort: orderable ? "_order" : (config.sort ?? "-updatedAt"),
    where: (Object.keys(where).length ? where : undefined) as never,
    depth: 0,
  });

  const hasStatusFilter = Boolean(config.statusValues);
  let totalAll = list.totalDocs;
  let totalPub = 0;
  let totalDraft = 0;
  if (hasStatusFilter) {
    const [a, p, d] = await Promise.all([
      payload.count({ collection: config.collection as never }),
      config.statusValues?.publishedWhere
        ? payload.count({
            collection: config.collection as never,
            where: config.statusValues.publishedWhere as never,
          })
        : Promise.resolve({ totalDocs: 0 }),
      config.statusValues?.draftWhere
        ? payload.count({
            collection: config.collection as never,
            where: config.statusValues.draftWhere as never,
          })
        : Promise.resolve({ totalDocs: 0 }),
    ]);
    totalAll = a.totalDocs;
    totalPub = p.totalDocs;
    totalDraft = d.totalDocs;
  }

  const kpis = await Promise.all(
    (config.kpis ?? []).map(async (k) => {
      try {
        /* A tile filtering on a status value the field doesn't offer counts
           nothing and looks like a real, permanent zero — the "Active"
           subscriber tile read 0 for months against a value the field never
           had. Say so in the log rather than let the number lie quietly. */
        const statusFilter = (k.where as Record<string, { equals?: unknown }>)
          ?.status?.equals;
        if (typeof statusFilter === "string") {
          const known = derivedLabels.status ?? {};
          if (Object.keys(known).length && !(statusFilter in known)) {
            payload.logger.warn(
              `[list:${config.collection}] KPI "${k.label}" filters status="${statusFilter}", which is not one of: ${Object.keys(known).join(", ")}`,
            );
          }
        }

        let where = k.where;
        if (k.sinceDays) {
          const since = new Date(
            Date.now() - k.sinceDays * 86400000,
          ).toISOString();
          where = { ...(where ?? {}), createdAt: { greater_than: since } };
        }
        const res = where
          ? await payload.count({
              collection: config.collection as never,
              where: where as never,
            })
          : await payload.count({ collection: config.collection as never });
        return { ...k, value: res.totalDocs };
      } catch {
        // Invalid enum / where clause for this collection — show 0 instead of crashing.
        return { ...k, value: 0 };
      }
    }),
  );

  const totalPages = Math.max(1, Math.ceil(list.totalDocs / PER_PAGE));
  const showing = list.docs.length;
  const startIdx = (page - 1) * PER_PAGE + (showing ? 1 : 0);
  const endIdx = (page - 1) * PER_PAGE + showing;

  const statusHref = (s: "all" | "published" | "draft") => {
    const p = new URLSearchParams();
    if (search) p.set("search", search);
    if (s !== "all") p.set("status", s);
    const q = p.toString();
    return q ? `?${q}` : "";
  };
  const pageHref = (n: number) => {
    const p = new URLSearchParams();
    if (search) p.set("search", search);
    if (status !== "all") p.set("status", status);
    if (n !== 1) p.set("page", String(n));
    const q = p.toString();
    return q ? `?${q}` : "";
  };

  const columnsTemplate = config.columns.map((c) => c.width ?? "1fr").join(" ");
  const gridTemplate =
    orderable && canWrite ? `28px ${columnsTemplate}` : columnsTemplate;

  const newHref =
    config.newButton?.href ?? `/admin/collections/${config.collection}/create`;
  const guide = COLLECTION_GUIDES[config.collection];
  const eyebrow = guide?.group ?? config.eyebrow;
  const title = guide?.title ?? config.title;

  return (
    <>
      <div className="atcon-list">
        {/* Header — same chrome as edit screens (.atcon-page-head) */}
        <header className="atcon-list__header atcon-page-head">
          <div className="atcon-list__heading atcon-page-head__text">
            <span className="atcon-list__eyebrow atcon-page-head__eyebrow">
              {eyebrow}
            </span>
            <h1 className="atcon-list__title atcon-page-head__title">
              {title}
            </h1>
            <p className="atcon-list__sub atcon-page-head__meta">
              <span>{totalAll} total</span>
              {hasStatusFilter ? (
                <>
                  <span aria-hidden>·</span>
                  <span className="atcon-list__sub-strong">
                    {totalPub}{" "}
                    {config.statusValues?.liveLabel?.toLowerCase() ??
                      "published"}
                  </span>
                  <span aria-hidden>·</span>
                  <span>
                    {totalDraft}{" "}
                    {config.statusValues?.draftLabel?.toLowerCase() ?? "drafts"}
                  </span>
                </>
              ) : null}
            </p>
          </div>
          {config.newButton && canWrite ? (
            <div className="atcon-list__header-actions">
              <Link
                href={newHref}
                prefetch={false}
                className="atcon-btn atcon-btn--primary"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>{config.newButton.label}</span>
              </Link>
            </div>
          ) : null}
        </header>

        {/* KPI strip */}
        {kpis.length > 0 ? (
          <section className="atcon-kpi" aria-label="Summary">
            {kpis.map((k) => (
              <div
                key={k.label}
                className={`atcon-kpi__tile atcon-kpi__tile--${k.accent ?? "muted"}`}
              >
                <span className="atcon-kpi__label">{k.label}</span>
                <span className="atcon-kpi__value">{k.value}</span>
              </div>
            ))}
          </section>
        ) : null}

        {/* Controls */}
        <section
          className="atcon-list__controls"
          aria-label="Filter and search"
        >
          <SearchBar
            placeholder={
              config.searchPlaceholder ??
              `Search ${config.title.toLowerCase()}…`
            }
          />
          {hasStatusFilter ? (
            <div
              className="atcon-list__pills"
              role="tablist"
              aria-label="Filter by status"
            >
              <Link
                href={statusHref("all")}
                prefetch={false}
                role="tab"
                aria-selected={status === "all"}
                className={`atcon-list__pill${status === "all" ? " is-active" : ""}`}
              >
                All <span className="atcon-list__pill-count">{totalAll}</span>
              </Link>
              <Link
                href={statusHref("published")}
                prefetch={false}
                role="tab"
                aria-selected={status === "published"}
                className={`atcon-list__pill${status === "published" ? " is-active" : ""}`}
              >
                {config.statusValues?.liveLabel ?? "Published"}{" "}
                <span className="atcon-list__pill-count">{totalPub}</span>
              </Link>
              <Link
                href={statusHref("draft")}
                prefetch={false}
                role="tab"
                aria-selected={status === "draft"}
                className={`atcon-list__pill${status === "draft" ? " is-active" : ""}`}
              >
                {config.statusValues?.draftLabel ?? "Drafts"}{" "}
                <span className="atcon-list__pill-count">{totalDraft}</span>
              </Link>
            </div>
          ) : null}
        </section>

        {/* Optional custom tool (e.g. Insights seed buttons) */}
        {config.customTool ? (
          <div className="atcon-list__tools">{config.customTool}</div>
        ) : null}

        {/* Table or empty */}
        {list.docs.length === 0 ? (
          <div className="atcon-empty">
            <div className="atcon-empty__icon" aria-hidden>
              <svg
                viewBox="0 0 24 24"
                width="28"
                height="28"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M9 12h6M9 16h4M9 8h6" />
              </svg>
            </div>
            <h2 className="atcon-empty__title">
              {search
                ? "No matches"
                : (config.emptyTitle ?? `No ${config.title.toLowerCase()} yet`)}
            </h2>
            <p className="atcon-empty__sub">
              {search
                ? "Try a different search term, or clear the filter to see everything."
                : (config.emptyDescription ??
                  "Once entries exist, they'll show up here.")}
            </p>
            {!search && config.newButton && canWrite ? (
              <Link
                href={newHref}
                prefetch={false}
                className="atcon-btn atcon-btn--primary"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>{config.newButton.label}</span>
              </Link>
            ) : null}
          </div>
        ) : (
          <div
            className="atcon-table"
            role="region"
            aria-label={`${config.title} list`}
          >
            <div
              className="atcon-table__head"
              role="row"
              style={{ gridTemplateColumns: gridTemplate }}
            >
              {orderable && canWrite ? (
                <div
                  className="atcon-table__cell atcon-table__cell--handle"
                  role="columnheader"
                  aria-label="Reorder"
                />
              ) : null}
              {config.columns.map((c) => (
                <div
                  key={c.key}
                  className="atcon-table__cell"
                  role="columnheader"
                  style={{ textAlign: c.align ?? "left" }}
                >
                  {c.label}
                </div>
              ))}
            </div>
            <ul
              className={`atcon-table__body${orderable ? " atcon-table__body--orderable" : ""}`}
            >
              {(() => {
                const rowEls = list.docs.map((d: Record<string, unknown>) => (
                  <li
                    key={String(d.id)}
                    className="atcon-table__row"
                    data-id={String(d.id)}
                    data-order={
                      typeof d._order === "string" ||
                      typeof d._order === "number"
                        ? String(d._order)
                        : ""
                    }
                  >
                    <Link
                      href={`/admin/collections/${config.collection}/${d.id}`}
                      prefetch={false}
                      className="atcon-table__link"
                      role="row"
                      style={{
                        gridTemplateColumns: columnsTemplate,
                      }}
                    >
                      {config.columns.map((c, ci) => {
                        const isTitle = c.type === "title" || ci === 0;
                        if (isTitle) {
                          const raw = getValue(d, c.key);
                          const sub = c.subKey ? getValue(d, c.subKey) : null;
                          return (
                            <div
                              key={c.key}
                              className="atcon-table__cell atcon-table__cell--title"
                              role="cell"
                            >
                              <span className="atcon-table__title">
                                {raw != null && raw !== ""
                                  ? String(raw)
                                  : "Untitled"}
                              </span>
                              {sub != null && sub !== "" ? (
                                <span className="atcon-table__excerpt">
                                  {String(sub)}
                                </span>
                              ) : null}
                            </div>
                          );
                        }
                        return (
                          <div
                            key={c.key}
                            className="atcon-table__cell"
                            role="cell"
                            style={{ textAlign: c.align ?? "left" }}
                          >
                            {renderCell(c, d, derivedLabels[c.key])}
                          </div>
                        );
                      })}
                    </Link>
                  </li>
                ));

                if (orderable && canWrite) {
                  return (
                    <OrderableRows
                      collection={config.collection}
                      canReorder={canWrite}
                    >
                      {rowEls}
                    </OrderableRows>
                  );
                }
                return rowEls;
              })()}
            </ul>
          </div>
        )}

        {/* Pagination */}
        {list.docs.length > 0 ? (
          <footer className="atcon-list__foot">
            <span className="atcon-list__count">
              {startIdx}–{endIdx} of {list.totalDocs}
            </span>
            <nav className="atcon-list__pager" aria-label="Pagination">
              <Link
                href={pageHref(Math.max(1, page - 1))}
                prefetch={false}
                aria-disabled={page === 1}
                className={`atcon-list__pager-btn${page === 1 ? " is-disabled" : ""}`}
                aria-label="Previous page"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                <span>Prev</span>
              </Link>
              <span className="atcon-list__pager-page">
                Page <strong>{page}</strong> of {totalPages}
              </span>
              <Link
                href={pageHref(Math.min(totalPages, page + 1))}
                prefetch={false}
                aria-disabled={page === totalPages}
                className={`atcon-list__pager-btn${page === totalPages ? " is-disabled" : ""}`}
                aria-label="Next page"
              >
                <span>Next</span>
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </Link>
            </nav>
          </footer>
        ) : null}
      </div>
    </>
  );
}
