"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoWordmark } from "@atconglobal/platform-ui";

/**
 * AdminNav — mirror of RAG-chatbot's sidebar pattern.
 *
 * - Default collapsed (64px); click toggle at bottom to expand to 220px.
 * - No hover-expand, no pin. Single boolean state, persisted to localStorage.
 * - Content area shifts right when expanded (via body[data-atcon-nav-expanded]
 *   + CSS transition on .template-default__main margin-left).
 * - Tooltip on collapsed hover; label inline when expanded.
 */

type Item = { href: string; label: string; icon: JSX.Element };
type Group = { label: string; items: Item[] };

const I = {
  dash: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>,
  insights: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>,
  pages: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg>,
  media: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.5-3.5a2 2 0 0 0-2.83 0L5 21"/></svg>,
  testimonials: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 6.1H3M21 12.1H3M15.1 18.1H3"/></svg>,
  resources: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="m12 8 6 4-6 4-6-4Z"/><path d="M20 17V7l-8-5-8 5v10l8 5z"/></svg>,
  forms: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>,
  solution: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.4 1 1 1 1.7V18h6v-1.6c0-.7.4-1.3 1-1.7A7 7 0 0 0 12 2Z"/></svg>,
  career: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>,
  newsletter: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="m22 7-10 5L2 7"/><rect x="2" y="5" width="20" height="14" rx="3"/></svg>,
  analytics: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m7 15 4-6 4 3 5-8"/></svg>,
  jobs: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>,
  users: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  settings: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9A1.6 1.6 0 0 0 10 4.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>,
  panelOpen: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/></svg>,
  panelClose: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/></svg>,
  logout: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
};

const GROUPS: Group[] = [
  {
    label: "Workspace",
    items: [{ href: "/admin", label: "Dashboard", icon: I.dash }],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/collections/insights", label: "Insights", icon: I.insights },
      { href: "/admin/collections/pages", label: "Pages", icon: I.pages },
      { href: "/admin/collections/resources", label: "Resources", icon: I.resources },
      { href: "/admin/collections/testimonials", label: "Testimonials", icon: I.testimonials },
      { href: "/admin/collections/media", label: "Media", icon: I.media },
    ],
  },
  {
    label: "Inbox",
    items: [
      { href: "/admin/collections/form-submissions", label: "Form Submissions", icon: I.forms },
      { href: "/admin/collections/solution-inquiries", label: "Solution Inquiries", icon: I.solution },
      { href: "/admin/collections/career-applications", label: "Career Applications", icon: I.career },
      { href: "/admin/collections/newsletter-subscriptions", label: "Newsletter", icon: I.newsletter },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/admin/collections/jobs", label: "Jobs", icon: I.jobs },
      { href: "/admin/collections/analytics-events", label: "Analytics", icon: I.analytics },
      { href: "/admin/collections/users", label: "Users", icon: I.users },
      { href: "/admin/globals/site-settings", label: "Site Settings", icon: I.settings },
    ],
  },
];

const LS_KEY = "atcon:nav:collapsed";

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  // Read the saved state synchronously on the client so the first paint
  // already has the right width — avoids the flash that comes from defaulting
  // collapsed and then expanding in useEffect.
  // Server and first client render BOTH default to collapsed, so the SSR HTML
  // matches what React produces during hydration. Reading localStorage *during
  // render* (as before) made the server say "collapsed" and the client say
  // "expanded" — that desync is the hydration mismatch that flagged "1 Issue".
  // The saved preference is adopted in the mount effect below instead.
  const [collapsed, setCollapsed] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  // Adopt the saved preference once, after mount (post-hydration).
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(LS_KEY) !== "false");
    } catch { /* ignore */ }
    setHydrated(true);
  }, []);

  // Persist + reflect to <body> for the CSS content-shift. Gated on `hydrated`
  // so the initial mount (default `true`) doesn't clobber the stored value
  // before the effect above has read it.
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(LS_KEY, String(collapsed)); } catch { /* ignore */ }
    document.body.setAttribute("data-atcon-nav-expanded", String(!collapsed));
  }, [collapsed, hydrated]);

  // ⌘B / Ctrl+B toggle (RAG keyboard shortcut)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setCollapsed((c) => !c);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/users/logout", { method: "POST", credentials: "include" });
    } finally {
      router.push("/admin/login");
    }
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname?.startsWith(href);
  };

  return (
    <aside
      className="atcon-nav"
      data-expanded={!collapsed ? "true" : "false"}
      aria-label="Admin navigation"
    >
      {/* Brand block — A mark + TCON wordmark at matched heights */}
      <Link href="/admin" className="atcon-nav__brand" prefetch={false} aria-label="ATCON home">
        <span className="atcon-nav__mark" aria-hidden>
          <svg width="24" height="24" viewBox="0 0 71 68" fill="none">
            <path d="M.12 67.14c-.06 0-.1-.06-.07-.11L29.87.05A.05.05 0 0 1 29.94 0h12.16c.06 0 .1.06.07.11L12.8 67.09a.07.07 0 0 1-.07.05Z" fill="currentColor"/>
            <path d="M70.09 66.9c.05 0 .09-.05.07-.1L50.77 22.66a.07.07 0 0 0-.14 0L44.45 36.43a.13.13 0 0 0 0 .19l13.37 30.23a.08.08 0 0 0 .07.05Z" fill="url(#atcon-mark-grad)"/>
            <defs>
              <linearGradient id="atcon-mark-grad" x1="50.7" y1="22.5" x2="70.2" y2="66.9" gradientUnits="userSpaceOnUse">
                <stop offset=".005" stopColor="#D3FFE4"/>
                <stop offset=".3" stopColor="#EBFF39"/>
                <stop offset=".7" stopColor="#0065ED"/>
                <stop offset="1" stopColor="#00112A"/>
              </linearGradient>
            </defs>
          </svg>
        </span>
        <span className="atcon-nav__wordmark" aria-hidden={collapsed}>
          <span className="atcon-nav__wordmark-svg" aria-hidden>
            <LogoWordmark size={22} />
          </span>
        </span>
      </Link>

      {/* Groups */}
      <nav className="atcon-nav__scroll">
        {GROUPS.map((g, gi) => (
          <div className="atcon-nav__group" key={g.label}>
            {gi > 0 ? <div className="atcon-nav__divider" aria-hidden /> : null}
            <div className="atcon-nav__group-label">{g.label}</div>
            <ul className="atcon-nav__list">
              {g.items.map((it) => {
                const active = isActive(it.href);
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      prefetch
                      className={`atcon-nav__item${active ? " is-active" : ""}`}
                      data-tip={it.label}
                    >
                      <span className="atcon-nav__icon" aria-hidden>{it.icon}</span>
                      <span className="atcon-nav__label">{it.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer — collapse toggle, profile, logout */}
      <div className="atcon-nav__foot">
        <button
          type="button"
          className="atcon-nav__toggle"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          data-tip={collapsed ? "Expand sidebar  ⌘B" : "Collapse sidebar  ⌘B"}
        >
          <span className="atcon-nav__icon" aria-hidden>{collapsed ? I.panelOpen : I.panelClose}</span>
          <span className="atcon-nav__label">Collapse</span>
        </button>

        <Link
          href="/admin/account"
          prefetch={false}
          className={`atcon-nav__profile${pathname?.startsWith("/admin/account") ? " is-active" : ""}`}
          data-tip="Account"
        >
          <span className="atcon-nav__avatar" aria-hidden>
            A
            <span className="atcon-nav__live" />
          </span>
          <span className="atcon-nav__profile-meta">
            <span className="atcon-nav__profile-name">Account</span>
            <span className="atcon-nav__profile-sub">Signed in</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="atcon-nav__item atcon-nav__item--button atcon-nav__item--logout"
          data-tip="Log out"
        >
          <span className="atcon-nav__icon" aria-hidden>{I.logout}</span>
          <span className="atcon-nav__label">Log out</span>
        </button>
      </div>
    </aside>
  );
}
