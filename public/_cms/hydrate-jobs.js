/**
 * Atcon — career page job-list hydration.
 *
 * Renders the "Current opportunities" cards entirely from Payload CMS so the
 * marketing team can add, edit, and delete roles without touching code.
 *
 * Strategy (mirrors testimonials-slider.js):
 *   1. Hide Framer's baked-in jobs container (.framer-fcunzz that we did NOT
 *      mark) with CSS only — no DOM mutation, so React's hydration never
 *      mismatches and Framer's reconciliation can't wipe us out.
 *   2. Insert our own .framer-fcunzz right after Framer's, tagged with
 *      data-atcon-jobs="true". We reuse the same Framer class names on our
 *      cards so the CSS rules already in the page give us a 1:1 visual match.
 *   3. Re-use career-apply.js for the Apply Now modal — it auto-detects the
 *      role from the nearest [data-text-fill="true"] gradient title, which we
 *      preserve verbatim. "More details" opens a CMS-driven modal owned here.
 *   4. If the API fails or returns 0 jobs, do nothing — Framer's static cards
 *      stay visible as a graceful fallback.
 */
(() => {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (!/^\/career(\b|\/)/.test(location.pathname)) return;

  const ENDPOINT =
    "/api/jobs/?limit=50&where%5Bpublished%5D%5Bequals%5D=true&sort=order&depth=0";

  const HIDE_FRAMER_CSS = `
.framer-fcunzz:not([data-atcon-jobs]) { display: none !important; }
`;

  // Inject the "hide original" rule SYNCHRONOUSLY at script-parse time.
  // Doing it now (instead of after the API responds) prevents Framer's baked
  // jobs from flashing on screen during the ~600ms wait before hydration.
  // If the fetch later fails we'll remove this style as a fallback.
  (function preHide() {
    if (document.getElementById("atcon-hide-framer-jobs")) return;
    const s = document.createElement("style");
    s.id = "atcon-hide-framer-jobs";
    s.textContent = HIDE_FRAMER_CSS;
    (document.head || document.documentElement).appendChild(s);
  })();

  function showFramerFallback() {
    const s = document.getElementById("atcon-hide-framer-jobs");
    if (s && s.parentNode) s.parentNode.removeChild(s);
  }

  const MODAL_STYLES = `
.atcon-jd-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483645;
  background: rgba(1, 13, 29, 0.6);
  backdrop-filter: blur(8px) saturate(140%);
  -webkit-backdrop-filter: blur(8px) saturate(140%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  box-sizing: border-box;
  opacity: 0;
  transition: opacity 200ms ease;
  font-family: "Geist", "Geist Placeholder", system-ui, -apple-system, sans-serif;
}
.atcon-jd-overlay.is-open { opacity: 1; }
.atcon-jd-card {
  width: 100%;
  max-width: 1300px;
  height: min(594px, calc(100vh - 96px));
  background: #ffffff;
  color: #010d1d;
  border-radius: 28px;
  box-sizing: border-box;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.6) inset,
    0 32px 80px -24px rgba(1, 13, 29, 0.4),
    0 10px 28px rgba(1, 13, 29, 0.16);
  transform: translateY(16px) scale(0.985);
  transition: transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.atcon-jd-overlay.is-open .atcon-jd-card { transform: translateY(0) scale(1); }
.atcon-jd-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  padding: 32px 44px 24px;
  border-bottom: 1px solid rgba(1, 13, 29, 0.08);
  flex-shrink: 0;
}
.atcon-jd-headleft { min-width: 0; flex: 1 1 auto; }
.atcon-jd-titlerow {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}
.atcon-jd-title {
  font-size: 30px;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.015em;
  background: linear-gradient(90deg, rgb(0, 101, 237) 0%, rgb(235, 255, 57) 144%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  word-break: break-word;
  margin: 0;
}
.atcon-jd-titleexp {
  font-size: 20px;
  font-weight: 400;
  color: #6b7280;
  line-height: 1.2;
  letter-spacing: -0.005em;
}
.atcon-jd-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 15px;
  font-weight: 500;
  color: #001025;
}
.atcon-jd-meta-row { display: inline-flex; align-items: center; gap: 10px; }
.atcon-jd-meta-label { color: rgba(1, 13, 29, 0.45); min-width: 88px; font-weight: 500; }
.atcon-jd-meta-dash { color: rgba(1, 13, 29, 0.4); }
.atcon-jd-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.atcon-jd-btn {
  appearance: none;
  border: 1.5px solid transparent;
  border-radius: 999px;
  padding: 11px 28px;
  font-size: 15px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition:
    transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1),
    background 160ms ease,
    border-color 160ms ease,
    box-shadow 200ms ease,
    color 160ms ease;
  white-space: nowrap;
  letter-spacing: -0.005em;
}
.atcon-jd-btn--ghost {
  background: transparent;
  color: #010d1d;
  border-color: rgba(1, 13, 29, 0.22);
}
.atcon-jd-btn--ghost:hover {
  border-color: rgba(1, 13, 29, 0.55);
  background: rgba(1, 13, 29, 0.035);
  transform: translateY(-1px);
}
.atcon-jd-btn--primary {
  background: #010d1d;
  color: #ffffff;
  box-shadow: 0 6px 18px -8px rgba(1, 13, 29, 0.6);
}
.atcon-jd-btn--primary:hover {
  background: #0a1b35;
  transform: translateY(-1px);
  box-shadow: 0 10px 24px -8px rgba(1, 13, 29, 0.7);
}
.atcon-jd-btn:active { transform: scale(0.97); }
.atcon-jd-body {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 28px 44px 36px;
  scrollbar-width: thin;
  scrollbar-color: rgba(1, 13, 29, 0.2) transparent;
}
.atcon-jd-body::-webkit-scrollbar { width: 8px; }
.atcon-jd-body::-webkit-scrollbar-track { background: transparent; }
.atcon-jd-body::-webkit-scrollbar-thumb {
  background: rgba(1, 13, 29, 0.18);
  border-radius: 999px;
  border: 2px solid #ffffff;
}
.atcon-jd-body::-webkit-scrollbar-thumb:hover { background: rgba(1, 13, 29, 0.32); }
.atcon-jd-section { margin-bottom: 24px; }
.atcon-jd-section:last-child { margin-bottom: 0; }
.atcon-jd-section h3 {
  font-size: 17px;
  font-weight: 600;
  color: #010d1d;
  margin: 0 0 10px;
  letter-spacing: -0.005em;
}
.atcon-jd-prose {
  font-size: 15px;
  line-height: 1.55;
  color: rgba(1, 13, 29, 0.82);
}
.atcon-jd-prose p { margin: 0 0 4px; }
.atcon-jd-prose p:last-child { margin-bottom: 0; }
.atcon-jd-prose ul, .atcon-jd-prose ol { margin: 0; padding: 0 0 0 18px; }
.atcon-jd-prose li { margin-bottom: 4px; padding-left: 2px; }
.atcon-jd-prose li:last-child { margin-bottom: 0; }
.atcon-jd-prose a { color: #0065ed; text-decoration: underline; }
.atcon-jd-prose strong { color: #010d1d; font-weight: 600; }
.atcon-jd-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
}
.atcon-jd-empty { font-style: italic; color: rgba(1, 13, 29, 0.5); }
@media (max-width: 1024px) {
  .atcon-jd-card { max-width: 860px; }
  .atcon-jd-header { padding: 28px 32px 22px; }
  .atcon-jd-body { padding: 24px 32px 32px; }
  .atcon-jd-cols { gap: 28px; }
}
@media (max-width: 768px) {
  .atcon-jd-card {
    max-width: 720px;
    height: calc(100vh - 64px);
    border-radius: 24px;
  }
  .atcon-jd-overlay { padding: 32px 16px; }
  .atcon-jd-header { flex-direction: column; padding: 24px 24px 20px; }
  .atcon-jd-actions { align-self: stretch; }
  .atcon-jd-actions .atcon-jd-btn { flex: 1 1 0; padding: 11px 20px; }
  .atcon-jd-body { padding: 20px 24px 28px; }
  .atcon-jd-cols { grid-template-columns: 1fr; gap: 22px; }
  .atcon-jd-title { font-size: 26px; }
  .atcon-jd-titleexp { font-size: 18px; }
}
@media (max-width: 480px) {
  .atcon-jd-overlay { padding: 16px 12px; }
  .atcon-jd-card { height: calc(100vh - 32px); border-radius: 22px; }
  .atcon-jd-header { padding: 20px 18px 16px; }
  .atcon-jd-body { padding: 18px 18px 24px; }
  .atcon-jd-title { font-size: 24px; }
  .atcon-jd-titleexp { font-size: 16px; }
  .atcon-jd-meta { font-size: 14px; }
  .atcon-jd-meta-label { min-width: 80px; }
}
`;

  function injectStyles() {
    // Hide-CSS is already injected at parse-time (preHide) — only the modal
    // styles still need to be added on demand here.
    if (!document.getElementById("atcon-jd-styles")) {
      const s = document.createElement("style");
      s.id = "atcon-jd-styles";
      s.textContent = MODAL_STYLES;
      document.head.appendChild(s);
    }
  }

  function escapeHTML(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Minimal Lexical → HTML renderer for the rich-text "moreDetails" field.
  // Covers paragraph, heading, list, link, and inline formatting (bold, italic,
  // underline, strikethrough, code) — enough for job descriptions. Anything we
  // don't recognise falls through to its children, so unsupported nodes still
  // render their text rather than disappearing.
  function lexToHTML(node) {
    if (!node || typeof node !== "object") return "";
    const t = node.type;

    if (t === "text") {
      let html = escapeHTML(node.text || "");
      const fmt = node.format || 0;
      if (fmt & 1) html = `<strong>${html}</strong>`;
      if (fmt & 2) html = `<em>${html}</em>`;
      if (fmt & 4) html = `<s>${html}</s>`;
      if (fmt & 8) html = `<u>${html}</u>`;
      if (fmt & 16) html = `<code>${html}</code>`;
      return html;
    }
    if (t === "linebreak") return "<br>";

    const childHTML = (node.children || []).map(lexToHTML).join("");

    if (t === "root") return childHTML;
    if (t === "paragraph") return `<p>${childHTML || "&nbsp;"}</p>`;
    if (t === "heading") {
      const tag = (node.tag || "h3").replace(/[^a-zA-Z0-9]/g, "");
      return `<${tag}>${childHTML}</${tag}>`;
    }
    if (t === "list") {
      const tag = node.listType === "number" ? "ol" : "ul";
      return `<${tag}>${childHTML}</${tag}>`;
    }
    if (t === "listitem") return `<li>${childHTML}</li>`;
    if (t === "link") {
      const url = (node.fields && node.fields.url) || node.url || "#";
      const safeUrl = /^(https?:|mailto:|tel:|\/)/i.test(url) ? url : "#";
      const target = node.fields && node.fields.newTab ? ' target="_blank" rel="noopener"' : "";
      return `<a href="${escapeHTML(safeUrl)}"${target}>${childHTML}</a>`;
    }
    if (t === "quote") return `<blockquote>${childHTML}</blockquote>`;
    return childHTML;
  }

  function renderRichText(rich) {
    if (!rich || !rich.root) return "";
    return lexToHTML(rich.root).trim();
  }

  function plainParagraphs(text) {
    if (!text) return "";
    return String(text)
      .split(/\n{2,}/)
      .map((p) => `<p>${escapeHTML(p.trim()).replace(/\n/g, "<br>")}</p>`)
      .join("");
  }

  function buildBody(job) {
    const parts = [];
    if (job.aboutRole) {
      parts.push(
        `<div class="atcon-jd-section"><h3>About the Role</h3><div class="atcon-jd-prose">${plainParagraphs(job.aboutRole)}</div></div>`,
      );
    }
    const whatHTML = renderRichText(job.whatYoullDo);
    if (whatHTML) {
      parts.push(
        `<div class="atcon-jd-section"><h3>What You'll Do</h3><div class="atcon-jd-prose">${whatHTML}</div></div>`,
      );
    }
    const reqHTML = renderRichText(job.requirements);
    const qualHTML = renderRichText(job.qualifications);
    if (reqHTML || qualHTML) {
      parts.push(
        `<div class="atcon-jd-section"><div class="atcon-jd-cols">
          <div><h3>Requirements</h3><div class="atcon-jd-prose">${reqHTML || '<p class="atcon-jd-empty">—</p>'}</div></div>
          <div><h3>Qualifications (Nice to Have)</h3><div class="atcon-jd-prose">${qualHTML || '<p class="atcon-jd-empty">—</p>'}</div></div>
        </div></div>`,
      );
    }

    if (parts.length === 0) {
      const legacy = renderRichText(job.moreDetails);
      if (legacy) {
        return `<div class="atcon-jd-section"><div class="atcon-jd-prose">${legacy}</div></div>`;
      }
      return `<div class="atcon-jd-section"><p class="atcon-jd-empty">No additional details have been added for this role yet.</p></div>`;
    }
    return parts.join("");
  }

  // Build a single role card using the SAME Framer hash classes as the first
  // baked-in card (framer-rrwc9c outer, framer-dbftab inner row, framer-tg0zfm
  // left column, etc.). Because Framer emits these as multi-selector class
  // rules, every card we render gets pixel-identical styling for free.
  function renderCard(job) {
    const titleSpan = `<span data-text-fill="true" style="background-image:linear-gradient(90deg, rgb(0, 101, 237) 0%, rgb(235, 255, 57) 144%)" class="framer-text">${escapeHTML(job.title)}${job.subtitle ? " " : ""}</span>`;
    const subtitleSpan = job.subtitle
      ? `<span style="--framer-text-color:rgb(102, 102, 102);--framer-font-weight:300" class="framer-text">${escapeHTML(job.subtitle)}</span>`
      : "";

    const metaP = (text) =>
      `<p dir="auto" style="--font-selector:R0Y7R2Vpc3QtNTAw;--framer-font-family:&quot;Geist&quot;, &quot;Geist Placeholder&quot;, sans-serif;--framer-font-weight:500;--framer-line-height:120%;--framer-text-color:rgb(0, 16, 37)" class="framer-text">${escapeHTML(text)}</p>`;

    const dashSvg = `<div data-framer-component-type="SVG" data-framer-name="." aria-hidden="true" class="framer-sv2le7" style="image-rendering:pixelated;flex-shrink:0;fill:rgba(0,0,0,1);color:rgba(0,0,0,1)"><div class="svgContainer" style="width:100%;height:100%;aspect-ratio:inherit"><svg style="width:100%;height:100%;" viewBox="0 0 11 6" preserveAspectRatio="none" width="100%" height="100%"><use href="#svg-613463642_311"></use></svg></div></div>`;

    return `
<div class="framer-rrwc9c" data-framer-name="Frame 259" data-atcon-job-id="${escapeHTML(job.id)}">
  <div class="framer-dbftab" data-framer-name="Frame 302">
    <div class="framer-tg0zfm" data-framer-name="Frame 292">
      <div class="framer-3b0kmn" data-framer-name="${escapeHTML(job.title)}" data-framer-component-type="RichTextContainer" style="transform:none">
        <p class="framer-text framer-styles-preset-hh331y" data-styles-preset="cV1jWPYgl" dir="auto">${titleSpan}${subtitleSpan}</p>
      </div>
      <div class="framer-grrqf7" data-framer-name="Frame 297">
        <div class="framer-11wzh8b" data-framer-name="Frame 298">
          <div class="framer-1a1qyyq" data-framer-name="Experience" data-framer-component-type="RichTextContainer" style="transform:none">${metaP("Experience")}</div>
          ${dashSvg}
          <div class="framer-1d09h67" data-framer-name="${escapeHTML(job.experience)}" data-framer-component-type="RichTextContainer" style="transform:none">${metaP(job.experience)}</div>
        </div>
        <div class="framer-cvveva" data-framer-name="Frame 296">
          <div class="framer-173ohxd" data-framer-name="Department" data-framer-component-type="RichTextContainer" style="transform:none">${metaP("Department")}</div>
          ${dashSvg}
          <div class="framer-1j5mm6o" data-framer-name="${escapeHTML(job.department)}" data-framer-component-type="RichTextContainer" style="transform:none">${metaP(job.department)}</div>
        </div>
        <div class="framer-803hnn" data-framer-name="Frame 297">
          <div class="framer-1t7sm0d" data-framer-name="Location" data-framer-component-type="RichTextContainer" style="transform:none">${metaP("Location")}</div>
          ${dashSvg}
          <div class="framer-1tgxhw7" data-framer-name="${escapeHTML(job.location)}" data-framer-component-type="RichTextContainer" style="transform:none">${metaP(job.location)}</div>
        </div>
      </div>
    </div>
    <div class="framer-e7grdk" data-framer-name="Frame 299">
      <div class="framer-1b1kdd2" data-framer-name="Frame 294" data-atcon-apply="true" tabindex="0">
        <div class="framer-qhwjdm" data-framer-name="Apply Now" data-framer-component-type="RichTextContainer" style="transform:none">
          <p dir="auto" style="--font-selector:SW50ZXItU2VtaUJvbGQ=;--framer-font-size:18px;--framer-font-weight:600;--framer-text-color:rgb(255, 255, 255)" class="framer-text">Apply Now</p>
        </div>
      </div>
      <div class="framer-d5rwuw" data-border="true" data-framer-name="Frame 295" data-atcon-more="true" tabindex="0">
        <div class="framer-1wbqhgd" data-framer-name="More details" data-framer-component-type="RichTextContainer" style="transform:none">
          <p dir="auto" style="--font-selector:SW50ZXItU2VtaUJvbGQ=;--framer-font-size:18px;--framer-font-weight:600;--framer-text-color:rgb(0, 16, 37)" class="framer-text">More details</p>
        </div>
      </div>
    </div>
  </div>
</div>`;
  }

  let modalEl = null;
  let lastFocused = null;

  function closeModal() {
    if (!modalEl) return;
    const el = modalEl;
    modalEl = null;
    el.classList.remove("is-open");
    setTimeout(() => {
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }, 220);
    document.removeEventListener("keydown", onModalKey, true);
    document.documentElement.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      try {
        lastFocused.focus();
      } catch (_) {}
    }
  }

  function onModalKey(e) {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeModal();
    }
  }

  function openMoreDetailsModal(job) {
    if (modalEl) closeModal();
    lastFocused = document.activeElement;

    const overlay = document.createElement("div");
    overlay.className = "atcon-jd-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", `${job.title} — role details`);

    overlay.innerHTML = `
      <div class="atcon-jd-card" role="document">
        <div class="atcon-jd-header">
          <div class="atcon-jd-headleft">
            <div class="atcon-jd-titlerow">
              <h2 class="atcon-jd-title">${escapeHTML(job.title)}</h2>
              <span class="atcon-jd-titleexp">(${escapeHTML(job.experience)})</span>
            </div>
            <div class="atcon-jd-meta">
              <div class="atcon-jd-meta-row">
                <span class="atcon-jd-meta-label">Department</span>
                <span class="atcon-jd-meta-dash">-</span>
                <span>${escapeHTML(job.department)}</span>
              </div>
              <div class="atcon-jd-meta-row">
                <span class="atcon-jd-meta-label">Location</span>
                <span class="atcon-jd-meta-dash">-</span>
                <span>${escapeHTML(job.location)}</span>
              </div>
            </div>
          </div>
          <div class="atcon-jd-actions">
            <button type="button" class="atcon-jd-btn atcon-jd-btn--primary" data-action="apply">Apply Now</button>
            <button type="button" class="atcon-jd-btn atcon-jd-btn--ghost" data-action="close">Close</button>
          </div>
        </div>
        <div class="atcon-jd-body">${buildBody(job)}</div>
      </div>
    `;

    document.body.appendChild(overlay);
    modalEl = overlay;
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => overlay.classList.add("is-open"));

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
    overlay.querySelectorAll('[data-action="close"]').forEach((b) =>
      b.addEventListener("click", closeModal),
    );
    const applyBtn = overlay.querySelector('[data-action="apply"]');
    if (applyBtn) {
      applyBtn.addEventListener("click", () => {
        // career-apply.js detects role from gradient title; the modal's
        // .atcon-jd-title element ISN'T the trigger context, so we close this
        // modal first then synthesize a click on the role's Apply Now button
        // in the cards section so the existing CV-upload modal opens with the
        // correct role.
        const card = document.querySelector(`[data-atcon-job-id="${job.id}"]`);
        const trigger = card && card.querySelector('[data-atcon-apply="true"]');
        closeModal();
        if (trigger) setTimeout(() => trigger.click(), 240);
      });
    }
    document.addEventListener("keydown", onModalKey, true);
  }

  function attachContainerHandlers(container, jobsById) {
    container.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const moreBtn = target.closest('[data-atcon-more="true"]');
      if (moreBtn) {
        const card = moreBtn.closest("[data-atcon-job-id]");
        const id = card && card.getAttribute("data-atcon-job-id");
        const job = id ? jobsById[id] : null;
        if (job) {
          e.preventDefault();
          e.stopPropagation();
          openMoreDetailsModal(job);
        }
        return;
      }

      const applyBtn = target.closest('[data-atcon-apply="true"]');
      if (applyBtn) {
        const card = applyBtn.closest("[data-atcon-job-id]");
        const id = card && card.getAttribute("data-atcon-job-id");
        const job = id ? jobsById[id] : null;
        if (job && job.applyUrl) {
          // External application link configured in the CMS — honour it
          // instead of opening the in-page CV form.
          e.preventDefault();
          e.stopPropagation();
          window.open(job.applyUrl, "_blank", "noopener");
        }
        // Otherwise fall through and let career-apply.js handle it (it walks
        // the DOM up from the click and detects the role from the gradient
        // title we preserve on every card).
      }
    });
  }

  async function hydrate() {
    let originalContainer = document.querySelector(".framer-fcunzz");
    if (!originalContainer) {
      // Framer markup not present — nothing to hydrate against. Drop the
      // hide-rule so we don't suppress something the user actually wants.
      showFramerFallback();
      return;
    }

    let jobs;
    try {
      const res = await fetch(ENDPOINT, { credentials: "same-origin" });
      if (!res.ok) {
        console.warn("[atcon hydrate-jobs] API not ok:", res.status, "— restoring baked cards");
        showFramerFallback();
        return;
      }
      const data = await res.json();
      jobs = (data && data.docs) || [];
    } catch (err) {
      console.warn("[atcon hydrate-jobs] fetch failed:", err);
      showFramerFallback();
      return;
    }

    if (!jobs.length) {
      // CMS is empty — fall back to the baked Framer cards rather than show
      // an empty section.
      showFramerFallback();
      return;
    }

    injectStyles();

    const ourContainer = document.createElement("div");
    ourContainer.className = "framer-fcunzz";
    ourContainer.setAttribute("data-atcon-jobs", "true");
    ourContainer.innerHTML = jobs.map(renderCard).join("");

    originalContainer.parentNode.insertBefore(ourContainer, originalContainer.nextSibling);

    const jobsById = Object.create(null);
    for (const j of jobs) jobsById[j.id] = j;
    attachContainerHandlers(ourContainer, jobsById);

    console.info("[atcon hydrate-jobs] rendered", jobs.length, "role(s) from CMS");
  }

  function schedule() {
    // 600ms after window.load gives Framer's React enough time to finish its
    // own client hydration before we mount our DOM next to it.
    setTimeout(hydrate, 600);
  }

  if (document.readyState === "complete") {
    schedule();
  } else {
    window.addEventListener("load", schedule, { once: true });
  }
})();
