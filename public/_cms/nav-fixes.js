/**
 * Atcon — navigation fixes.
 *
 * Fixes hero CTAs whose Framer-generated href points at the wrong section.
 *
 * Why JS instead of editing the static HTML href:
 *   Framer's React hydration reconciles the DOM against its virtual tree.
 *   Editing href="..." in index.html gets reverted to Framer's expected
 *   value once the bundle hydrates. We intercept the click in the capture
 *   phase to scroll the correct target before Framer's handler runs.
 */
(() => {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;

  const FIXES = [
    {
      // Hero CTA: text "See How We Work" → must scroll to How We Work section
      matchText: "see how we work",
      // Resolve target dynamically because Framer's React hydration strips
      // any static id we add to its DOM.
      resolveTarget: findHowWeWorkSection,
    },
  ];

  // The "How We Work" section in this Framer export is the one whose
  // visible header is the gradient text "How We Work". Framer didn't
  // assign a stable id to it (there's another section also named
  // data-framer-name="growth" that's "Growth Creates Complexity"), so we
  // locate the section by walking up from the header text node.
  function findHowWeWorkSection() {
    // Pass 1: find any element whose direct text is "How We Work".
    const candidates = [];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      null,
    );
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = (node.textContent || "").trim().toLowerCase();
      if (text === "how we work") {
        candidates.push(node.parentElement);
      }
    }
    if (candidates.length === 0) return null;
    // Walk up each candidate to the nearest sizeable section ancestor.
    for (const el of candidates) {
      let cur = el;
      for (let depth = 0; depth < 25 && cur; depth++) {
        if (
          cur.getAttribute &&
          cur.getAttribute("data-framer-name") === "growth" &&
          cur.offsetHeight > 200
        ) {
          return cur;
        }
        cur = cur.parentElement;
      }
    }
    // Fallback: use the header element itself.
    return candidates[0];
  }

  function scrollToTarget(target) {
    if (!target) {
      console.warn("[atcon nav-fixes] target not found");
      return false;
    }
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }

  // One click handler at document root, capture phase — fires before any
  // descendant handler (Framer's React onClick, etc.).
  function onCapture(e) {
    const link = e.target && e.target.closest && e.target.closest("a");
    if (!link) return;

    // /insights is now a Next.js route (not a Framer page). Framer's SPA
    // router would otherwise try to swap it in-place and either flash the
    // wrong content or show the old cached page. Force a full reload so
    // the browser hits the Next.js handler cleanly.
    const href = link.getAttribute("href") || "";
    if (href === "/insights" || href === "/insights/" || href.startsWith("/insights/") || href.startsWith("/insights?")) {
      e.preventDefault();
      e.stopPropagation();
      window.location.assign(href);
      return;
    }

    const text = (link.textContent || "").trim().toLowerCase();
    for (const fix of FIXES) {
      if (text === fix.matchText || text.startsWith(fix.matchText)) {
        e.preventDefault();
        e.stopPropagation();
        scrollToTarget(fix.resolveTarget());
        return;
      }
    }
  }

  function install() {
    document.addEventListener("click", onCapture, true);
    console.info("[atcon nav-fixes] installed");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", install, { once: true });
  } else {
    install();
  }
})();
