/**
 * Atcon — insights hydration
 *
 * Conservative, additive enhancement: fetches /api/insights from Payload and
 * patches title + date text content of the existing static cards in-place.
 *
 * Rules:
 * - DOM structure is NEVER changed. No nodes added or removed. No CSS edits.
 * - Only textContent of two known <p> nodes per card is touched.
 * - Any error → silent, baked-in cards survive. The page degrades gracefully.
 * - Runs after window 'load' + 300 ms to let Framer finish its own paint pass.
 */
(() => {
  "use strict";

  const ENDPOINT = "/api/insights/?limit=20&where%5Bpublished%5D%5Bequals%5D=true";

  // Selectors derived from the Framer extract.
  const HERO_CARD = 'a.framer-1r4j729[href^="./insights/"]';
  const GRID_CARD = 'a.framer-11s7kqq[href^="./insights/"]';
  const HERO_TITLE = "p.framer-styles-preset-wu0lhy";
  const GRID_TITLE = "p.framer-styles-preset-7zacx6";
  const DATE = "p.framer-styles-preset-u0034l";

  function formatDate(iso) {
    if (!iso) return null;
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return null;
      const month = d.toLocaleDateString("en-US", { month: "short" });
      return `${month} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
    } catch {
      return null;
    }
  }

  function slugOf(card) {
    const href = card.getAttribute("href") || "";
    const cleaned = href.replace(/\/+$/, "");
    return cleaned.split("/").pop();
  }

  function patchCard(card, titleSelector, bySlug) {
    try {
      const slug = slugOf(card);
      const d = bySlug[slug];
      if (!d) return;
      if (d.title) {
        const titleEl = card.querySelector(titleSelector);
        if (titleEl && titleEl.textContent !== d.title) titleEl.textContent = d.title;
      }
      const formatted = formatDate(d.date);
      if (formatted) {
        const dateEl = card.querySelector(DATE);
        if (dateEl && dateEl.textContent !== formatted) dateEl.textContent = formatted;
      }
    } catch (e) {
      console.warn("[atcon hydrate] patch failed for card:", e);
    }
  }

  async function hydrate() {
    try {
      const res = await fetch(ENDPOINT, { credentials: "same-origin" });
      if (!res.ok) {
        console.warn("[atcon hydrate] API not ok:", res.status, "— keeping static cards");
        return;
      }
      const data = await res.json();
      if (!data?.docs?.length) return;

      const bySlug = Object.create(null);
      for (const d of data.docs) bySlug[d.slug] = d;

      document.querySelectorAll(HERO_CARD).forEach((c) => patchCard(c, HERO_TITLE, bySlug));
      document.querySelectorAll(GRID_CARD).forEach((c) => patchCard(c, GRID_TITLE, bySlug));
    } catch (err) {
      console.warn("[atcon hydrate] failed silently:", err);
    }
  }

  function schedule() {
    setTimeout(hydrate, 300);
  }

  if (document.readyState === "complete") {
    schedule();
  } else {
    window.addEventListener("load", schedule, { once: true });
  }
})();
