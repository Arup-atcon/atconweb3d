"use client";

import { useEffect } from "react";

/**
 * ATCON admin UX enhancements — mounted globally via admin.components.providers.
 *
 * Responsibilities:
 *  1. Inject a show/hide eye toggle on every <input type="password"> in the admin.
 *     Survives client-side route transitions via MutationObserver.
 *  2. Add a mobile hamburger that toggles body[data-atcon-nav-open] so the
 *     sidebar drawer opens on small screens (CSS handles the slide; this
 *     just flips the attribute and closes on backdrop click / link click).
 *  3. Clean up the "auto-generated" placeholder noise on slug fields by
 *     replacing it with a friendlier inline hint.
 */
export default function AdminEnhancements({ children }: { children?: React.ReactNode }) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    /* ────────────────────────── Password eye toggle ────────────────────────── */

    const EYE_OPEN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    const EYE_OFF = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

    const decoratePasswordInput = (input: HTMLInputElement) => {
      if (input.dataset.atconPwDecorated === "true") return;
      input.dataset.atconPwDecorated = "true";

      // Wrap input in a positioning container if it isn't already wrapped.
      let wrap = input.closest(".atcon-pw-wrap") as HTMLElement | null;
      if (!wrap) {
        wrap = document.createElement("span");
        wrap.className = "atcon-pw-wrap";
        const parent = input.parentNode;
        if (!parent) return;
        parent.insertBefore(wrap, input);
        wrap.appendChild(input);
      }

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "atcon-pw-toggle";
      toggle.setAttribute("aria-label", "Show password");
      toggle.setAttribute("tabindex", "0");
      toggle.innerHTML = EYE_OPEN;

      toggle.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const showing = input.type === "text";
        if (showing) {
          input.type = "password";
          toggle.innerHTML = EYE_OPEN;
          toggle.setAttribute("aria-label", "Show password");
          input.removeAttribute("data-atcon-pw");
        } else {
          input.type = "text";
          toggle.innerHTML = EYE_OFF;
          toggle.setAttribute("aria-label", "Hide password");
          input.setAttribute("data-atcon-pw", "true");
        }
      });

      wrap.appendChild(toggle);
    };

    const scanPasswordInputs = (root: ParentNode = document) => {
      const inputs = root.querySelectorAll<HTMLInputElement>(
        'input[type="password"]:not([data-atcon-pw-decorated="true"])',
      );
      inputs.forEach(decoratePasswordInput);
    };

    /* ────────────────────────── Mobile nav drawer ──────────────────────────
       Removed: the user has a real Collapse button at the bottom of the nav,
       so the floating hamburger duplicates that. AdminNav itself handles all
       breakpoints by collapsing to 64px (icon-only) on every screen size. */

    const ensureMobileTrigger = () => { /* intentionally a no-op */ };

    const closeDrawerOnNavClick = (e: MouseEvent) => {
      if (window.innerWidth > 900) return;
      const link = (e.target as HTMLElement | null)?.closest(".nav__link a, .nav__link");
      if (link) document.body.setAttribute("data-atcon-nav-open", "false");
    };

    const closeDrawerOnBackdropClick = (e: MouseEvent) => {
      if (document.body.getAttribute("data-atcon-nav-open") !== "true") return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      // If click is outside the nav and outside the trigger, close.
      if (!target.closest(".nav") && !target.closest(".atcon-mobile-trigger")) {
        document.body.setAttribute("data-atcon-nav-open", "false");
      }
    };

    const closeDrawerOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") document.body.setAttribute("data-atcon-nav-open", "false");
    };

    /* ────────────────────────── Slug field friendly hint ────────────────────────── */

    const friendlySlugHints = () => {
      document.querySelectorAll<HTMLElement>(".field-description").forEach((el) => {
        const t = el.textContent?.trim().toLowerCase() ?? "";
        if (t.includes("auto-generated") && el.dataset.atconHinted !== "true") {
          el.dataset.atconHinted = "true";
          el.textContent = "Auto-filled from the title — you can edit it before publishing.";
        }
      });
    };

    /* ────────────────────────── Initial pass + observer ────────────────────────── */

    scanPasswordInputs();
    ensureMobileTrigger();
    friendlySlugHints();

    const observer = new MutationObserver((mutations) => {
      let needPwScan = false;
      let needNavScan = false;
      let needHintScan = false;
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (
            node.matches?.('input[type="password"]') ||
            node.querySelector?.('input[type="password"]')
          ) {
            needPwScan = true;
          }
          if (node.matches?.(".nav") || node.querySelector?.(".nav")) {
            needNavScan = true;
          }
          if (node.querySelector?.(".field-description")) {
            needHintScan = true;
          }
        });
      }
      if (needPwScan) scanPasswordInputs();
      if (needNavScan) ensureMobileTrigger();
      if (needHintScan) friendlySlugHints();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    document.addEventListener("click", closeDrawerOnNavClick);
    document.addEventListener("click", closeDrawerOnBackdropClick);
    document.addEventListener("keydown", closeDrawerOnEscape);

    return () => {
      observer.disconnect();
      document.removeEventListener("click", closeDrawerOnNavClick);
      document.removeEventListener("click", closeDrawerOnBackdropClick);
      document.removeEventListener("keydown", closeDrawerOnEscape);
    };
  }, []);

  return <>{children}</>;
}
