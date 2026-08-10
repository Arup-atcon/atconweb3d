"use client";

import { Link } from "@payloadcms/ui";
import { usePathname } from "next/navigation";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { BrandLockup } from "./BrandLockup";
import { Icon } from "./Icon";

/**
 * ATCON admin sidebar — replaces Payload's default `Nav`.
 *
 * Registered via `admin.components.Nav` in payload.config.ts.
 *
 * Portal to document.body so Payload's NavWrapper `inert` attribute cannot
 * block clicks. Navigation uses Payload's `Link` (startRouteTransition +
 * router.push) — never force navOpen or hard location.assign, both of which
 * previously fought Payload's route transition / loading overlay and left
 * the admin stuck on a spinning progress bar.
 */

const ADMIN = "/admin";
const DASHBOARD = `${ADMIN}/`;

type NavItem = {
  label: string;
  href: string;
  icon: keyof typeof ICONS;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

/* ---------------------------------------------------------------------------
   Icons — 18px, 1.75 stroke, drawn inline so the sidebar ships no icon dep.
   --------------------------------------------------------------------------- */

const ICONS = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="8" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="11" width="7" height="10" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  home: (
    <>
      <path d="M3 10.2 12 3.5l9 6.7" />
      <path d="M5.5 9v10.5h13V9" />
      <path d="M9.75 20V13.5h4.5V20" />
    </>
  ),
  briefcase: (
    <>
      <rect x="2.75" y="7.5" width="18.5" height="12.75" rx="2.25" />
      <path d="M8.5 7.5V5.75A1.75 1.75 0 0 1 10.25 4h3.5a1.75 1.75 0 0 1 1.75 1.75V7.5" />
      <path d="M2.75 12.5h18.5" />
    </>
  ),
  mail: (
    <>
      <rect x="2.75" y="4.75" width="18.5" height="14.5" rx="2.25" />
      <path d="m3.5 7.5 7.4 5.35a2 2 0 0 0 2.2 0L20.5 7.5" />
    </>
  ),
  newspaper: (
    <>
      <path d="M4 5.5h11.5v13.75H5.5A1.5 1.5 0 0 1 4 17.75Z" />
      <path d="M15.5 8.5H19a1 1 0 0 1 1 1v8.25a1.5 1.5 0 0 1-1.5 1.5h-3" />
      <path d="M6.75 8.75h6" />
      <path d="M6.75 12h6" />
      <path d="M6.75 15.25h4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.25 4.75 6v5.5c0 4.35 2.95 7.6 7.25 9.25 4.3-1.65 7.25-4.9 7.25-9.25V6Z" />
      <path d="m9.25 11.75 2 2 3.5-3.75" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3.25 3.5 7.5 12 11.75l8.5-4.25Z" />
      <path d="m3.5 12.25 8.5 4.25 8.5-4.25" />
      <path d="m3.5 16.75 8.5 4.25 8.5-4.25" />
    </>
  ),
  fileText: (
    <>
      <path d="M14 3.25H7A1.75 1.75 0 0 0 5.25 5v14A1.75 1.75 0 0 0 7 20.75h10A1.75 1.75 0 0 0 18.75 19V8Z" />
      <path d="M14 3.25V8h4.75" />
      <path d="M8.5 12.5h7" />
      <path d="M8.5 16h4.5" />
    </>
  ),
  authorPen: (
    <>
      <circle cx="10" cy="8" r="3.25" />
      <path d="M4.25 20c0-3.05 2.6-5.25 5.75-5.25 1.05 0 2.03.24 2.87.67" />
      <path d="m19.5 12.5-5.25 5.25-2.5.5.5-2.5 5.25-5.25a1.42 1.42 0 0 1 2 2Z" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="5.25" />
      <path d="m8.5 13.75-1.25 6.5L12 18l4.75 2.25-1.25-6.5" />
    </>
  ),
  quote: (
    <>
      <rect x="3" y="4.25" width="18" height="13" rx="2.25" />
      <path d="M8 17.25 6.75 20.75l4.25-3.5" />
      <path d="M9.25 8.25c-1.1 0-1.9.8-1.9 1.9s.8 1.85 1.9 1.85c.4 0-.15 1.5-1.15 2.1" />
      <path d="M15.25 8.25c-1.1 0-1.9.8-1.9 1.9s.8 1.85 1.9 1.85c.4 0-.15 1.5-1.15 2.1" />
    </>
  ),
  clipboardList: (
    <>
      <path d="M9 4.75H7.25A1.75 1.75 0 0 0 5.5 6.5V19a1.75 1.75 0 0 0 1.75 1.75h9.5A1.75 1.75 0 0 0 18.5 19V6.5a1.75 1.75 0 0 0-1.75-1.75H15" />
      <rect x="9" y="2.75" width="6" height="4" rx="1.25" />
      <path d="M8.75 11.5h6.5" />
      <path d="M8.75 15.25h4.25" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.75C10.5 5.4 8.5 4.75 5.5 4.75A1.25 1.25 0 0 0 4.25 6v11.5c3 0 5.5.65 7.75 2 2.25-1.35 4.75-2 7.75-2V6a1.25 1.25 0 0 0-1.25-1.25c-3 0-5 .65-6.5 2Z" />
      <path d="M12 6.75v12.75" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4.25" width="18" height="15.5" rx="2.25" />
      <circle cx="8.75" cy="9.75" r="1.75" />
      <path d="m3.75 17.5 4.6-4.3a1.75 1.75 0 0 1 2.4 0l3.1 2.9 2-1.85a1.75 1.75 0 0 1 2.4 0l2.1 1.95" />
    </>
  ),
  inbox: (
    <>
      <path d="M3 13.5h4.25l1.5 2.75h6.5l1.5-2.75H21" />
      <path d="M6.4 4.75h11.2a1.75 1.75 0 0 1 1.6 1.06l2.05 4.85c.1.22.15.46.15.7V18a1.75 1.75 0 0 1-1.75 1.75H4.35A1.75 1.75 0 0 1 2.6 18v-6.64c0-.24.05-.48.15-.7L4.8 5.81a1.75 1.75 0 0 1 1.6-1.06Z" />
    </>
  ),
  fileUser: (
    <>
      <path d="M14 3.25H7A1.75 1.75 0 0 0 5.25 5v14A1.75 1.75 0 0 0 7 20.75h10A1.75 1.75 0 0 0 18.75 19V8Z" />
      <path d="M14 3.25V8h4.75" />
      <circle cx="12" cy="12.75" r="2" />
      <path d="M8.75 18.25c0-1.6 1.45-2.75 3.25-2.75s3.25 1.15 3.25 2.75" />
    </>
  ),
  bulb: (
    <>
      <path d="M9.25 17.5a6 6 0 1 1 5.5 0" />
      <path d="M9.25 17.5v1.25a2.75 2.75 0 0 0 5.5 0V17.5" />
      <path d="M10.5 20.75h3" />
    </>
  ),
  atSign: (
    <>
      <circle cx="12" cy="12" r="3.75" />
      <path d="M15.75 8.25v4.75a2.75 2.75 0 0 0 5.15 1.35A9.25 9.25 0 1 0 17.5 19.5" />
    </>
  ),
  activity: (
    <>
      <path d="M3 12.5h3.5l2.25-6 3.5 11 2.5-7.25 1.5 2.25H21" />
    </>
  ),
  users: (
    <>
      <circle cx="9.25" cy="8" r="3.5" />
      <path d="M2.75 20c0-3.2 2.9-5.5 6.5-5.5s6.5 2.3 6.5 5.5" />
      <path d="M16.5 4.9a3.5 3.5 0 0 1 0 6.7" />
      <path d="M18 14.9c2 .8 3.25 2.45 3.25 4.35" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="2.9" />
      <path d="M19.6 14.6a1.5 1.5 0 0 0 .3 1.65l.1.1a1.6 1.6 0 1 1-2.25 2.25l-.1-.1a1.5 1.5 0 0 0-2.55 1.07v.28a1.6 1.6 0 1 1-3.2 0v-.15a1.5 1.5 0 0 0-2.65-1 1.6 1.6 0 1 1-2.25-2.25l.1-.1a1.5 1.5 0 0 0-1.07-2.55H3.7a1.6 1.6 0 1 1 0-3.2h.15a1.5 1.5 0 0 0 1-2.65l-.1-.1A1.6 1.6 0 1 1 7 5.6l.1.1a1.5 1.5 0 0 0 2.55-1.07V4.4a1.6 1.6 0 1 1 3.2 0v.15a1.5 1.5 0 0 0 2.55 1.07l.1-.1A1.6 1.6 0 1 1 17.75 7.8l-.1.1a1.5 1.5 0 0 0 1.07 2.55h.28a1.6 1.6 0 1 1 0 3.2h-.15a1.5 1.5 0 0 0-1.25.95Z" />
    </>
  ),
} as const;

const NavIcon: React.FC<{ name: keyof typeof ICONS }> = ({ name }) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {ICONS[name]}
  </svg>
);

/* ---------------------------------------------------------------------------
   Destinations — every slug verified against src/payload.config.ts
   --------------------------------------------------------------------------- */

const collection = (slug: string) => `${ADMIN}/collections/${slug}/`;
const global = (slug: string) => `${ADMIN}/globals/${slug}/`;

const GROUPS: NavGroup[] = [
  {
    label: "Workspace",
    items: [{ label: "Dashboard", href: DASHBOARD, icon: "dashboard" }],
  },
  {
    label: "Pages",
    items: [
      { label: "Home Page", href: global("home-page"), icon: "home" },
      { label: "Career Page", href: global("career-page"), icon: "briefcase" },
      { label: "Contact Page", href: global("contact-page"), icon: "mail" },
      {
        label: "Insights Page",
        href: global("insights-page"),
        icon: "newspaper",
      },
      {
        label: "Privacy Policy",
        href: global("privacy-policy"),
        icon: "shield",
      },
      { label: "Pages", href: collection("pages"), icon: "layers" },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "Insights", href: collection("insights"), icon: "fileText" },
      { label: "Authors", href: collection("authors"), icon: "authorPen" },
      {
        label: "Case Studies",
        href: collection("case-studies"),
        icon: "award",
      },
      {
        label: "Testimonials",
        href: collection("testimonials"),
        icon: "quote",
      },
      { label: "Jobs", href: collection("jobs"), icon: "clipboardList" },
      { label: "Resources", href: collection("resources"), icon: "book" },
      { label: "Media", href: collection("media"), icon: "image" },
    ],
  },
  {
    label: "Inbox",
    items: [
      {
        label: "Contact Inquiries",
        href: collection("form-submissions"),
        icon: "inbox",
      },
      {
        label: "Career Applications",
        href: collection("career-applications"),
        icon: "fileUser",
      },
      {
        label: "Solution Inquiries",
        href: collection("solution-inquiries"),
        icon: "bulb",
      },
      {
        label: "Newsletter Subscribers",
        href: collection("newsletter-subscriptions"),
        icon: "atSign",
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        label: "Analytics Events",
        href: collection("analytics-events"),
        icon: "activity",
      },
      { label: "Users", href: collection("users"), icon: "users" },
      {
        label: "Site Settings",
        href: global("site-settings"),
        icon: "settings",
      },
    ],
  },
];

const trimSlash = (value: string) => value.replace(/\/+$/, "") || "/";

const isActive = (href: string, pathname: string): boolean => {
  const path = trimSlash(pathname);
  const target = trimSlash(href);
  if (target === ADMIN) return path === ADMIN;
  return path === target || path.startsWith(`${target}/`);
};

/* ---------------------------------------------------------------------------
   Footer identity
   --------------------------------------------------------------------------- */

type Me = { email: string; role?: string | null };

const useMe = () => {
  const [state, setState] = useState<{
    status: "loading" | "ready" | "error";
    me: Me | null;
  }>({
    status: "loading",
    me: null,
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/users/me", { credentials: "include" })
      .then((res) =>
        res.ok ? res.json() : Promise.reject(new Error(String(res.status))),
      )
      .then((data: { user?: Me | null }) => {
        if (cancelled) return;
        setState(
          data?.user?.email
            ? { status: "ready", me: data.user }
            : { status: "error", me: null },
        );
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", me: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
};

const COLLAPSE_KEY = "atcon:sb:collapsed";
const WIDTH_STYLE_ID = "atcon-sb-width";
const SB_COLLAPSED = "68px";
const WIDTH_RULE = `:root{--atcon-sb-w:${SB_COLLAPSED}}`;

const readCollapsed = (): boolean => {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === "true";
  } catch {
    return false;
  }
};

const applyWidth = (collapsed: boolean): void => {
  const existing = document.getElementById(WIDTH_STYLE_ID);
  if (!collapsed) {
    existing?.remove();
    return;
  }
  if (existing) return;
  const style = document.createElement("style");
  style.id = WIDTH_STYLE_ID;
  style.textContent = WIDTH_RULE;
  document.head.appendChild(style);
};

const AdminNav: React.FC = () => {
  const pathname = usePathname() ?? DASHBOARD;
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { status, me } = useMe();

  useEffect(() => {
    setCollapsed(readCollapsed());
    setHydrated(true);
    setPortalReady(true);
    document.documentElement.classList.add("atcon-sb-ready");
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    applyWidth(collapsed);
    try {
      window.localStorage.setItem(COLLAPSE_KEY, String(collapsed));
    } catch {
      /* private browsing */
    }
  }, [collapsed, hydrated]);

  useEffect(() => {
    if (collapsed) setQuery("");
  }, [collapsed]);

  const visibleGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GROUPS;
    return GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => item.label.toLowerCase().includes(q)),
    })).filter((group) => group.items.length > 0);
  }, [query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        return;
      }
      if (event.key === "\\" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setCollapsed((c) => !c);
        return;
      }
      if (event.key === "Escape") {
        setQuery("");
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const logout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/users/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore
    }
    window.location.href = `${ADMIN}/login/`;
  }, []);

  const role = (me?.role ?? "").toLowerCase();

  const chrome = (
    <>
      <button
        type="button"
        className="atcon-sb-burger"
        aria-label={drawerOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={drawerOpen}
        aria-controls="atcon-sidebar"
        onClick={() => setDrawerOpen((open) => !open)}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {drawerOpen ? (
            <>
              <path d="M6 6l12 12" />
              <path d="M18 6 6 18" />
            </>
          ) : (
            <>
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </>
          )}
        </svg>
      </button>

      {drawerOpen ? (
        <div
          className="atcon-sb-backdrop"
          role="presentation"
          onClick={() => setDrawerOpen(false)}
        />
      ) : null}

      <aside
        id="atcon-sidebar"
        className="atcon-sb"
        data-open={drawerOpen ? "true" : "false"}
        data-collapsed={collapsed ? "true" : "false"}
        aria-label="ATCON admin navigation"
      >
        <Link
          href={DASHBOARD}
          className="atcon-sb__brand"
          aria-label="ATCON CMS — dashboard"
        >
          {/* Collapsed rail has room for the A only; expanded shows the full
              lockup as a single svg so the mark and wordmark cannot separate. */}
          {collapsed ? (
            <span className="atcon-sb__mark" aria-hidden="true">
              <Icon />
            </span>
          ) : (
            <span className="atcon-sb__lockup" aria-hidden="true">
              <BrandLockup height={20} accent />
            </span>
          )}
          <span className="atcon-sb__sub" aria-hidden="true">
            CMS
          </span>
        </Link>

        <div className="atcon-sb__filter">
          <svg
            className="atcon-sb__filter-icon"
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.25" />
            <path d="m15.25 15.25 4.25 4.25" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="atcon-sb__filter-input"
            placeholder="Jump to…"
            value={query}
            spellCheck={false}
            autoComplete="off"
            aria-label="Filter navigation"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setQuery("");
              }
            }}
          />
          {query ? (
            <button
              type="button"
              className="atcon-sb__filter-clear"
              aria-label="Clear filter"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              <svg
                viewBox="0 0 24 24"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12" />
                <path d="M18 6 6 18" />
              </svg>
            </button>
          ) : (
            <span className="atcon-sb__filter-kbd" aria-hidden="true">
              ⌘K
            </span>
          )}
        </div>

        <nav className="atcon-sb__scroll" aria-label="Content areas">
          {visibleGroups.length === 0 ? (
            <p className="atcon-sb__empty" role="status">
              No matches
            </p>
          ) : (
            visibleGroups.map((group) => (
              <section className="atcon-sb__group" key={group.label}>
                <h2 className="atcon-sb__group-label">{group.label}</h2>
                <ul className="atcon-sb__list">
                  {group.items.map((item) => {
                    const active = isActive(item.href, pathname);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={`atcon-sb__item${active ? " is-active" : ""}`}
                          aria-current={active ? "page" : undefined}
                          data-label={item.label}
                          title={collapsed ? item.label : undefined}
                        >
                          <span className="atcon-sb__item-icon">
                            <NavIcon name={item.icon} />
                          </span>
                          <span className="atcon-sb__item-label">
                            {item.label}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </nav>

        <div className="atcon-sb__foot">
          <button
            type="button"
            className="atcon-sb__collapse"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            title={
              collapsed ? "Expand sidebar (⌘\\)" : "Collapse sidebar (⌘\\)"
            }
            onClick={() => setCollapsed((c) => !c)}
          >
            <span className="atcon-sb__collapse-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {collapsed ? (
                  <>
                    <path d="M9 6h11" />
                    <path d="M9 12h11" />
                    <path d="M9 18h11" />
                    <path d="M4 8l4 4-4 4" />
                  </>
                ) : (
                  <>
                    <path d="M4 6h11" />
                    <path d="M4 12h11" />
                    <path d="M4 18h11" />
                    <path d="M20 8l-4 4 4 4" />
                  </>
                )}
              </svg>
            </span>
            <span className="atcon-sb__collapse-label">
              {collapsed ? "Expand" : "Collapse"}
            </span>
            <span className="atcon-sb__collapse-kbd" aria-hidden="true">
              ⌘\
            </span>
          </button>

          <div className="atcon-sb__foot-row">
            {status === "loading" ? (
              <div className="atcon-sb__me is-skeleton" aria-hidden="true">
                <span className="atcon-sb__avatar atcon-sb__skel-dot" />
                <span className="atcon-sb__me-meta">
                  <span className="atcon-sb__skel-line" />
                  <span className="atcon-sb__skel-line is-short" />
                </span>
              </div>
            ) : me ? (
              <div className="atcon-sb__me">
                <span className="atcon-sb__avatar" aria-hidden="true">
                  {me.email.charAt(0).toUpperCase()}
                </span>
                <span className="atcon-sb__me-meta">
                  <span className="atcon-sb__me-email" title={me.email}>
                    {me.email.includes("@") ? me.email.split("@")[0] : me.email}
                  </span>
                  {role ? (
                    <span className={`atcon-sb__role is-${role}`}>{role}</span>
                  ) : null}
                </span>
              </div>
            ) : (
              <div className="atcon-sb__me" />
            )}
            <button
              type="button"
              className="atcon-sb__logout"
              aria-label="Log out"
              title="Log out"
              disabled={loggingOut}
              onClick={logout}
            >
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9.75 20.25H6A1.75 1.75 0 0 1 4.25 18.5v-13A1.75 1.75 0 0 1 6 3.75h3.75" />
                <path d="M15.5 8.25 19.75 12l-4.25 3.75" />
                <path d="M19.75 12H9.5" />
              </svg>
            </button>
          </div>
        </div>
      </aside>
    </>
  );

  // Portal out of Payload's NavWrapper (which may set inert on closed drawer).
  if (!portalReady || typeof document === "undefined") {
    return chrome;
  }
  return createPortal(chrome, document.body);
};
export default AdminNav;
