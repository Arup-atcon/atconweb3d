/**
 * Atcon — testimonials slider (complete replacement).
 *
 * Replaces Framer's hardcoded slider with a custom, fully CMS-driven slider
 * that supports any number of testimonials.
 *
 *   GET /api/testimonials/?where[published][equals]=true&sort=order&depth=1
 *
 * Strategy:
 *   1. Locate Framer's testimonial container via [data-framer-name="testimonials"]
 *      (more robust than text walking — covers ALL responsive variants Framer
 *      may have nested inside the same container).
 *   2. Hide it with display:none.
 *   3. Insert our own card right before it. Plain DOM with our own click
 *      handlers — Framer's React never sees these events.
 *
 * If CMS returns 0 testimonials → script no-ops, Framer's original stays
 * visible as a fallback.
 */
(() => {
  "use strict";

  // Inlined endpoint returns each authorPhoto as a base64 data URI (sharp-resized
  // to 144×144 WebP, ~5KB each). Single round trip, zero per-image network cost.
  const ENDPOINT = "/api/testimonials-inline/";

  if (typeof window === "undefined" || typeof document === "undefined") return;

  // Hide every Framer testimonial container via CSS only.
  // We never mutate Framer's React-owned DOM (mutation triggers React error
  // #422 hydration mismatch and Framer recreates its slider, wiping us out).
  const HIDE_FRAMER_CSS = `
[data-framer-name="testimonials"],
[id="testimonials"]:not(#atcon-testimonials-root):not([data-atcon-testimonials-root]) {
  display: none !important;
}
`;

  const STYLES = `
.atcon-testimonials-section {
  display: flex;
  justify-content: center;
  width: 100%;
  padding: 60px 24px;
  box-sizing: border-box;
  background: transparent;
}
.atcon-testimonials-card {
  width: 100%;
  max-width: 1280px
  ;
  min-height: 670px;
  background: #e6eaef;
  border-radius: 48px;
  padding: 56px 88px;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
  font-family: "Geist", "Geist Placeholder", system-ui, -apple-system, sans-serif;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 240px;
  grid-template-rows: auto minmax(0, 1fr) auto;
  column-gap: 24px;
  row-gap: 0;
}
.atcon-testimonials-header {
  grid-column: 1;
  grid-row: 1;
  align-self: start;
  font-size: 18px;
  font-weight: 600;
  line-height: 23px;
  letter-spacing: 0;
  text-transform: uppercase;
  background: linear-gradient(90deg, #196cdd 0%, #84bc88 55%, #ebff39 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}
.atcon-testimonials-marks {
  grid-column: 2;
  grid-row: 1 / span 2;
  justify-self: end;
  align-self: start;
  width: 250px;
  height: auto;
  flex-shrink: 0;
}
.atcon-testimonials-quote {
  grid-column: 1;
  grid-row: 2;
  align-self: start;
  font-size: 40px;
  line-height: 1.18;
  color: #010d1d;
  margin: 40px 0 0 0;
  font-weight: 400;
  letter-spacing: -1px;
  font-family: inherit;
  transition: opacity 220ms ease, transform 220ms ease;
}
.atcon-testimonials-footer {
  grid-column: 1 / -1;
  grid-row: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 48px;
}
.atcon-testimonials-author {
  display: flex;
  align-items: center;
  gap: 20px;
  transition: opacity 220ms ease, transform 220ms ease;
}
.atcon-testimonials-photo,
.atcon-testimonials-photo-placeholder {
  width: 72px;
  height: 72px;
  border-radius: 16px;
  flex-shrink: 0;
}
.atcon-testimonials-photo {
  object-fit: cover;
  display: block;
}
.atcon-testimonials-photo-placeholder {
  background: linear-gradient(135deg, #196cdd 0%, #84bc88 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 700;
  font-size: 24px;
  letter-spacing: -0.02em;
}
.atcon-testimonials-author-text {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.atcon-testimonials-name {
  font-size: 22px;
  font-weight: 600;
  line-height: 33px;
  color: #010d1d;
  letter-spacing: 0;
}
.atcon-testimonials-title {
  font-size: 18px;
  font-weight: 400;
  line-height: 27px;
  color: rgba(1, 13, 29, 0.6);
  letter-spacing: 0;
}
.atcon-testimonials-controls {
  display: flex;
  align-items: center;
  gap: 16px;
}
.atcon-testimonials-nav {
  display: flex;
  gap: 12px;
}
.atcon-testimonials-btn {
  appearance: none;
  box-sizing: border-box;
  border: 2px solid rgba(1, 13, 29, 0.2);
  background: transparent;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: #010d1d;
  transition: background 160ms ease, border-color 160ms ease, transform 160ms ease, color 160ms ease;
  font-family: inherit;
}
.atcon-testimonials-btn:hover {
  background: rgba(1, 13, 29, 0.06);
  border-color: rgba(1, 13, 29, 0.35);
}
.atcon-testimonials-btn:active { transform: scale(0.94); }
.atcon-testimonials-counter {
  font-size: 20px;
  font-weight: 500;
  line-height: 30px;
  color: #010d1d;
  letter-spacing: 0;
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
}
.atcon-testimonials-counter .sep { color: rgba(1, 13, 29, 0.4); font-weight: 400; }
.atcon-testimonials-counter .total { color: #010d1d; opacity: 0.5; }
.atcon-testimonials-card.is-fading .atcon-testimonials-quote,
.atcon-testimonials-card.is-fading .atcon-testimonials-author {
  opacity: 0;
  transform: translateY(6px);
}
@media (max-width: 810px) {
  .atcon-testimonials-section { padding: 32px 16px; }
  .atcon-testimonials-card {
    padding: 36px 24px 32px;
    border-radius: 28px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    min-height: 0;
    row-gap: 0;
  }
  .atcon-testimonials-header {
    font-size: 14px;
    margin-bottom: 26px;
    align-self: center;
    text-align: center;
  }
  .atcon-testimonials-marks {
    width: 96px;
    height: auto;
    margin-bottom: 22px;
    justify-self: center;
    align-self: center;
    margin-top: 0;
  }
  .atcon-testimonials-quote {
    font-size: 18px;
    line-height: 1.45;
    margin-bottom: 32px;
    text-align: center;
    align-self: center;
  }
  .atcon-testimonials-footer {
    flex-direction: column;
    gap: 20px;
    align-items: center;
    width: 100%;
  }
  .atcon-testimonials-author {
    flex-direction: column;
    gap: 10px;
    align-items: center;
  }
  .atcon-testimonials-photo,
  .atcon-testimonials-photo-placeholder {
    width: 56px;
    height: 56px;
    border-radius: 12px;
  }
  .atcon-testimonials-photo-placeholder { font-size: 18px; }
  .atcon-testimonials-name { font-size: 15px; }
  .atcon-testimonials-title { font-size: 13px; }
  .atcon-testimonials-controls {
    flex-direction: column;
    gap: 12px;
    align-items: center;
  }
  .atcon-testimonials-btn { width: 40px; height: 40px; }
  .atcon-testimonials-counter { font-size: 16px; }
}
`;

  const MARKS_SVG = `
<svg class="atcon-testimonials-marks" viewBox="0 0 251 211" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs>
    <linearGradient id="atcon-marks-grad" x1="418.653" y1="426.533" x2="-388.996" y2="390.129" gradientUnits="userSpaceOnUse">
      <stop stop-color="#00112A" stop-opacity="0"/>
      <stop offset="0.254808" stop-color="#EBFF39"/>
      <stop offset="0.677885" stop-color="#0065ED"/>
      <stop offset="1" stop-color="#AAFFCC"/>
    </linearGradient>
  </defs>
  <path d="M173.512 164.883C182.376 164.883 190.391 161.284 196.182 155.494C201.972 149.704 205.571 141.688 205.571 132.822V111.885H151.266C144.396 111.885 138.834 106.323 138.834 99.4531V12.4316C138.834 5.56152 144.396 0 151.266 0H238.286C245.156 0 250.718 5.56152 250.718 12.4316V132.822C250.718 175.45 216.138 210.029 173.512 210.029V164.883ZM34.6777 164.883C43.5423 164.883 51.5572 161.284 57.3477 155.494C63.1382 149.704 66.7373 141.688 66.7373 132.822V111.885H12.4316C5.56152 111.885 0 106.323 0 99.4531V12.4316C0 5.56152 5.56152 0 12.4316 0H99.4521C106.322 0 111.884 5.56152 111.884 12.4316V132.822C111.884 175.45 77.3043 210.029 34.6777 210.029V164.883Z" fill="url(#atcon-marks-grad)"/>
</svg>`;

  const PREV_ICON = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const NEXT_ICON = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6L15 12L9 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function escapeHTML(s) {
    if (s == null) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initials(name) {
    if (!name) return "•";
    const parts = String(name).trim().split(/\s+/).slice(0, 2);
    return parts.map((p) => p[0].toUpperCase()).join("");
  }

  function findOriginalSections() {
    const found = new Set();
    document
      .querySelectorAll('[data-framer-name="testimonials"], [id="testimonials"]')
      .forEach((el) => found.add(el));
    if (found.size > 0) return Array.from(found);

    // Fallback: walk text nodes for the section header, then ascend to a sizeable card.
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = (node.textContent || "").trim().toLowerCase();
      if (text === "what people have to say" || text.startsWith("what people have to say")) {
        let cur = node.parentElement;
        for (let depth = 0; depth < 20 && cur; depth++) {
          if (cur.querySelector && cur.querySelector("img") && cur.offsetWidth > 200) {
            found.add(cur);
            break;
          }
          cur = cur.parentElement;
        }
      }
    }
    return Array.from(found);
  }

  function ensureStyles() {
    if (document.getElementById("atcon-testimonials-styles")) return;
    const style = document.createElement("style");
    style.id = "atcon-testimonials-styles";
    style.textContent = STYLES;
    document.head.appendChild(style);
  }

  // Hide Framer's slider ONLY after we've successfully mounted our own.
  // If the CMS fetch fails or returns no items, Framer's slider stays
  // visible as a fallback — otherwise we'd leave a blank gap on the page.
  function hideFramerOriginals() {
    if (document.getElementById("atcon-testimonials-hide-framer")) return;
    const style = document.createElement("style");
    style.id = "atcon-testimonials-hide-framer";
    style.textContent = HIDE_FRAMER_CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  function buildCard(items, currentIndex) {
    const t = items[currentIndex];
    const cur = String(currentIndex + 1).padStart(2, "0");
    const tot = String(items.length).padStart(2, "0");
    const photoUrl = t.authorPhoto && t.authorPhoto.url ? t.authorPhoto.url : "";
    const photoHTML = photoUrl
      ? `<img class="atcon-testimonials-photo" src="${escapeHTML(photoUrl)}" alt="${escapeHTML(t.authorName)}" loading="lazy">`
      : `<div class="atcon-testimonials-photo-placeholder" aria-hidden="true">${escapeHTML(initials(t.authorName))}</div>`;
    return `
      <section class="atcon-testimonials-section" data-atcon-testimonials="1">
        <div class="atcon-testimonials-card">
          <div class="atcon-testimonials-header">WHAT PEOPLE HAVE TO SAY</div>
          ${MARKS_SVG}
          <p class="atcon-testimonials-quote" data-role="quote">"${escapeHTML(t.quote || "")}"</p>
          <div class="atcon-testimonials-footer">
            <div class="atcon-testimonials-author" data-role="author">
              <div data-role="photo">${photoHTML}</div>
              <div class="atcon-testimonials-author-text">
                <div class="atcon-testimonials-name" data-role="name">${escapeHTML(t.authorName || "")}</div>
                <div class="atcon-testimonials-title" data-role="title">${escapeHTML(t.authorTitle || "")}</div>
              </div>
            </div>
            <div class="atcon-testimonials-controls">
              <div class="atcon-testimonials-nav">
                <button type="button" class="atcon-testimonials-btn atcon-testimonials-btn--prev" data-direction="prev" aria-label="Previous testimonial">${PREV_ICON}</button>
                <button type="button" class="atcon-testimonials-btn atcon-testimonials-btn--next" data-direction="next" aria-label="Next testimonial">${NEXT_ICON}</button>
              </div>
              <div class="atcon-testimonials-counter">
                <span class="current" data-role="current">${cur}</span>
                <span class="sep">/</span>
                <span class="total" data-role="total">${tot}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function whenLoaded() {
    return new Promise((resolve) => {
      if (document.readyState === "complete") return resolve();
      window.addEventListener("load", () => resolve(), { once: true });
    });
  }

  function revealFramerFallback() {
    const prehide = document.getElementById("atcon-testimonials-prehide");
    if (prehide && prehide.parentNode) prehide.parentNode.removeChild(prehide);
  }

  async function init() {
    let items = [];
    try {
      const res = await fetch(ENDPOINT, { credentials: "same-origin" });
      if (!res.ok) {
        console.warn("[atcon testimonials] fetch failed:", res.status);
        revealFramerFallback();
        return;
      }
      const json = await res.json();
      items = Array.isArray(json.docs) ? json.docs : [];
    } catch (e) {
      console.warn("[atcon testimonials] fetch error:", e);
      revealFramerFallback();
      return;
    }
    if (items.length === 0) {
      console.info("[atcon testimonials] no CMS rows, Framer fallback stays");
      revealFramerFallback();
      return;
    }

    // Preload every author photo into the browser cache so slide changes paint
    // instantly instead of waiting for a network fetch on each click.
    items.forEach((t) => {
      const url = t && t.authorPhoto && t.authorPhoto.url;
      if (url) {
        const img = new Image();
        img.decoding = "async";
        img.src = url;
      }
    });

    // Wait for Framer's React to fully hydrate. If we insert during
    // hydration, React reconciliation removes our extra sibling.
    await whenLoaded();
    await new Promise((r) => setTimeout(r, 200));

    let originals = findOriginalSections();
    if (originals.length === 0) {
      await new Promise((resolve) => {
        const start = Date.now();
        const id = setInterval(() => {
          originals = findOriginalSections();
          if (originals.length > 0 || Date.now() - start > 6000) {
            clearInterval(id);
            resolve();
          }
        }, 200);
      });
    }
    if (originals.length === 0) {
      console.warn("[atcon testimonials] original section not found, aborting replacement");
      revealFramerFallback();
      return;
    }

    ensureStyles();

    const wrapper = document.createElement("section");
    wrapper.id = "atcon-testimonials-root";
    wrapper.setAttribute("data-atcon-testimonials-root", "1");
    wrapper.innerHTML = buildCard(items, 0);

    let anchor = originals[0];
    if (anchor.id) {
      const a = document.createElement("a");
      a.id = anchor.id + "-atcon";
      a.setAttribute("aria-hidden", "true");
      a.style.cssText =
        "display:block;position:relative;top:-80px;visibility:hidden;";
      wrapper.insertBefore(a, wrapper.firstChild);
    }

    // Inherit layout-affecting properties from the original at every
    // breakpoint. Framer's page-level flex/grid containers assign explicit
    // `order:` and width to children — without copying them, our wrapper
    // jumps to a different slot at certain breakpoints (e.g. order:22 on
    // mobile shoves the original to row 22 of the flex container, while our
    // order-0 wrapper lands at the top of the page).
    function syncLayoutFromAnchor() {
      if (!anchor || !anchor.isConnected) return;
      const cs = getComputedStyle(anchor);
      wrapper.style.order = cs.order || "0";
      wrapper.style.alignSelf = cs.alignSelf || "auto";
      wrapper.style.justifySelf = cs.justifySelf || "auto";
      wrapper.style.gridColumn = cs.gridColumn || "auto";
      wrapper.style.gridRow = cs.gridRow || "auto";
      wrapper.style.flex = "0 0 auto";
      wrapper.style.width = "100%";
      wrapper.style.display = "block";
    }
    syncLayoutFromAnchor();

    anchor.parentNode.insertBefore(wrapper, anchor);
    hideFramerOriginals();
    // Re-sync after first paint (some Framer styles apply post-hydration).
    requestAnimationFrame(syncLayoutFromAnchor);
    // And re-sync on viewport changes so the breakpoint-specific order
    // (`order: 22` on ≤810px) is always inherited correctly.
    window.addEventListener("resize", syncLayoutFromAnchor, { passive: true });

    // Framer's React may still remove unexpected siblings on subsequent
    // re-renders (resize, scroll-driven animations). Re-insert if it does —
    // but ONLY next to a real testimonials anchor on the current page.
    //
    // Why: Framer uses SPA-style navigation between pages (the body is
    // swapped in place). After navigating to a page without a testimonials
    // section (e.g. /insights), our wrapper has been removed and there is
    // no anchor. The previous fallback of `body.appendChild(wrapper)`
    // pinned the slider to the end of the new page — below the footer.
    const observer = new MutationObserver(() => {
      if (wrapper.isConnected) return;
      const fresh = findOriginalSections().filter(
        (n) => !wrapper.contains(n) && n !== wrapper,
      );
      if (fresh.length === 0) return;
      anchor = fresh[0];
      anchor.parentNode.insertBefore(wrapper, anchor);
      console.info("[atcon testimonials] re-inserted after removal");
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 15000);

    let currentIndex = 0;
    const total = items.length;

    function updateCard(nextIndex) {
      const card = wrapper.querySelector(".atcon-testimonials-card");
      if (!card) return;
      card.classList.add("is-fading");
      window.setTimeout(() => {
        currentIndex = nextIndex;
        const t = items[currentIndex];
        const cur = String(currentIndex + 1).padStart(2, "0");
        const quoteEl = card.querySelector('[data-role="quote"]');
        const nameEl = card.querySelector('[data-role="name"]');
        const titleEl = card.querySelector('[data-role="title"]');
        const photoSlot = card.querySelector('[data-role="photo"]');
        const currentEl = card.querySelector('[data-role="current"]');
        if (quoteEl) quoteEl.textContent = `"${t.quote || ""}"`;
        if (nameEl) nameEl.textContent = t.authorName || "";
        if (titleEl) titleEl.textContent = t.authorTitle || "";
        if (currentEl) currentEl.textContent = cur;
        if (photoSlot) {
          const url = t.authorPhoto && t.authorPhoto.url;
          if (url) {
            photoSlot.innerHTML = `<img class="atcon-testimonials-photo" src="${escapeHTML(url)}" alt="${escapeHTML(t.authorName || "")}" loading="lazy">`;
          } else {
            photoSlot.innerHTML = `<div class="atcon-testimonials-photo-placeholder" aria-hidden="true">${escapeHTML(initials(t.authorName))}</div>`;
          }
        }
        window.requestAnimationFrame(() => card.classList.remove("is-fading"));
      }, 180);
    }

    wrapper.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const btn = target.closest(".atcon-testimonials-btn");
      if (!btn) return;
      const dir = btn.getAttribute("data-direction");
      const next =
        dir === "prev"
          ? (currentIndex - 1 + total) % total
          : (currentIndex + 1) % total;
      console.info(`[atcon testimonials] ${dir} → ${next + 1}/${total}`);
      updateCard(next);
    });

    console.info(
      `[atcon testimonials] mounted custom slider with ${total} testimonial${total === 1 ? "" : "s"} (hid ${originals.length} framer variant${originals.length === 1 ? "" : "s"})`,
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
