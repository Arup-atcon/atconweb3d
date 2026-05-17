/**
 * Atcon — Apply Now modal.
 *
 * Wires every "Apply Now" button on the career page (both the opportunity
 * cards and the "More details" detail modal) to a small popup form that
 * collects name, email, and a CV, then POSTs to /api/forms/career/.
 *
 * Role detection: walk up from the clicked Apply Now, find the nearest
 * ancestor that contains a gradient-styled title ([data-text-fill="true"]),
 * and use its text as the role. That element is the role title both inside
 * the cards and inside the More details modal.
 */
(() => {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (!/^\/career(\b|\/)/.test(location.pathname)) return;

  const ENDPOINT = "/api/forms/career/";
  const MAX_BYTES = 10 * 1024 * 1024;

  const STYLES = `
.atcon-apply-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483646;
  background: rgba(1, 13, 29, 0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
  opacity: 0;
  transition: opacity 180ms ease;
  font-family: "Geist", "Geist Placeholder", system-ui, -apple-system, sans-serif;
}
.atcon-apply-overlay.is-open { opacity: 1; }
.atcon-apply-card {
  width: 100%;
  max-width: 560px;
  background: #ffffff;
  color: #010d1d;
  border-radius: 28px;
  padding: 36px 36px 32px;
  box-sizing: border-box;
  box-shadow: 0 30px 80px rgba(1, 13, 29, 0.35);
  transform: translateY(12px) scale(0.98);
  transition: transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
  max-height: calc(100vh - 48px);
  overflow-y: auto;
}
.atcon-apply-overlay.is-open .atcon-apply-card { transform: translateY(0) scale(1); }
.atcon-apply-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}
.atcon-apply-titlewrap { min-width: 0; }
.atcon-apply-eyebrow {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(1, 13, 29, 0.55);
  margin-bottom: 8px;
}
.atcon-apply-title {
  font-size: 26px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.01em;
  background: linear-gradient(90deg, rgb(0, 101, 237) 0%, rgb(235, 255, 57) 144%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  word-break: break-word;
}
.atcon-apply-close {
  appearance: none;
  border: 2px solid rgba(1, 13, 29, 0.2);
  background: transparent;
  color: #010d1d;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  flex-shrink: 0;
  transition: background 160ms ease, border-color 160ms ease, transform 160ms ease;
  font-family: inherit;
}
.atcon-apply-close:hover { background: rgba(1, 13, 29, 0.06); border-color: rgba(1, 13, 29, 0.35); }
.atcon-apply-close:active { transform: scale(0.94); }
.atcon-apply-form { display: flex; flex-direction: column; gap: 16px; }
.atcon-apply-field { display: flex; flex-direction: column; gap: 6px; }
.atcon-apply-label {
  font-size: 13px;
  font-weight: 500;
  color: rgba(1, 13, 29, 0.7);
  letter-spacing: 0;
}
.atcon-apply-label .req { color: #d23838; margin-left: 2px; }
.atcon-apply-input {
  appearance: none;
  border: 1.5px solid rgba(1, 13, 29, 0.15);
  background: #f7f9fc;
  border-radius: 12px;
  padding: 12px 14px;
  font-size: 15px;
  color: #010d1d;
  font-family: inherit;
  transition: border-color 140ms ease, background 140ms ease;
  width: 100%;
  box-sizing: border-box;
}
.atcon-apply-input:focus {
  outline: none;
  border-color: rgba(0, 101, 237, 0.6);
  background: #ffffff;
}
.atcon-apply-input::placeholder { color: rgba(1, 13, 29, 0.35); }
.atcon-apply-file {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1.5px dashed rgba(1, 13, 29, 0.22);
  background: #f7f9fc;
  border-radius: 12px;
  padding: 14px;
  cursor: pointer;
  transition: border-color 140ms ease, background 140ms ease;
}
.atcon-apply-file:hover { border-color: rgba(0, 101, 237, 0.5); background: #f0f4fa; }
.atcon-apply-file input[type="file"] { display: none; }
.atcon-apply-file-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 10px;
  background: linear-gradient(135deg, #0065ed 0%, #84bc88 100%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}
.atcon-apply-file-text { min-width: 0; }
.atcon-apply-file-primary {
  font-size: 14px;
  font-weight: 500;
  color: #010d1d;
  line-height: 1.3;
  word-break: break-all;
}
.atcon-apply-file-secondary {
  font-size: 12px;
  color: rgba(1, 13, 29, 0.55);
  margin-top: 2px;
}
.atcon-apply-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}
.atcon-apply-btn {
  appearance: none;
  border: 2px solid transparent;
  border-radius: 999px;
  padding: 12px 28px;
  font-size: 15px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: transform 140ms ease, background 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease;
}
.atcon-apply-btn--ghost {
  background: transparent;
  color: #010d1d;
  border-color: rgba(1, 13, 29, 0.2);
}
.atcon-apply-btn--ghost:hover { border-color: rgba(1, 13, 29, 0.4); background: rgba(1, 13, 29, 0.04); }
.atcon-apply-btn--primary {
  background: #010d1d;
  color: #ffffff;
}
.atcon-apply-btn--primary:hover { background: #0a1b35; }
.atcon-apply-btn:active { transform: scale(0.97); }
.atcon-apply-btn[disabled] { opacity: 0.55; cursor: not-allowed; }
.atcon-apply-consent {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  color: rgba(1, 13, 29, 0.7);
  line-height: 1.4;
  cursor: pointer;
  user-select: none;
}
.atcon-apply-consent input[type="checkbox"] {
  margin-top: 2px;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  accent-color: #0065ed;
  cursor: pointer;
}
.atcon-apply-error {
  background: rgba(210, 56, 56, 0.08);
  color: #8a1e1e;
  border: 1px solid rgba(210, 56, 56, 0.2);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 14px;
}
.atcon-apply-success {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  padding: 12px 4px 4px;
}
.atcon-apply-success-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0065ed 0%, #84bc88 100%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}
.atcon-apply-success-title { font-size: 22px; font-weight: 600; color: #010d1d; }
.atcon-apply-success-body { font-size: 15px; color: rgba(1, 13, 29, 0.7); line-height: 1.5; }
@media (max-width: 600px) {
  .atcon-apply-overlay { padding: 12px; align-items: flex-start; padding-top: 40px; }
  .atcon-apply-card { padding: 24px 20px; border-radius: 22px; }
  .atcon-apply-title { font-size: 22px; }
  .atcon-apply-actions { flex-direction: column-reverse; align-items: stretch; }
  .atcon-apply-btn { width: 100%; }
}
`;

  function ensureStyles() {
    if (document.getElementById("atcon-apply-styles")) return;
    const style = document.createElement("style");
    style.id = "atcon-apply-styles";
    style.textContent = STYLES;
    document.head.appendChild(style);
  }

  function escapeHTML(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatBytes(n) {
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
    return (n / 1024 / 1024).toFixed(2) + " MB";
  }

  // Walk up from an Apply Now element and return the role title text.
  //
  // We previously walked all the way to <body> and took the first
  // [data-text-fill="true"] in document order — once the walk reached an
  // ancestor that contained both the card and the page hero, the hero's
  // gradient title (e.g. "WHO WE ARE") sorted first and got picked instead
  // of the actual role. Two narrower lookups before falling back fix that:
  //
  //   1. Prefer the gradient title inside the same job card identified by
  //      `data-atcon-job-id` (set by hydrate-jobs.js on every rendered card).
  //   2. Otherwise prefer the gradient title inside the job-details modal,
  //      if the click happened from within it.
  //   3. Last resort, fall back to a shallow upward walk that only accepts
  //      an unambiguous subtree (exactly one gradient title under it).
  function detectRole(startEl) {
    if (!startEl) return "";

    const card = startEl.closest && startEl.closest("[data-atcon-job-id]");
    if (card) {
      const inCard = card.querySelector('[data-text-fill="true"]');
      const text = (inCard && inCard.textContent || "").trim();
      if (text && text.length < 120) return text;
    }

    const detailsModal = startEl.closest && startEl.closest(".atcon-jd-card");
    if (detailsModal) {
      const titleEl = detailsModal.querySelector(".atcon-jd-title");
      const text = (titleEl && titleEl.textContent || "").trim();
      if (text && text.length < 120) return text;
    }

    let cur = startEl;
    for (let depth = 0; depth < 8 && cur; depth++) {
      if (cur.querySelector) {
        const candidates = cur.querySelectorAll('[data-text-fill="true"]');
        if (candidates.length === 1) {
          const text = (candidates[0].textContent || "").trim();
          if (text && text.length < 120) return text;
        }
      }
      cur = cur.parentElement;
    }
    return "";
  }

  // Determines whether a click should open the Apply Now modal. We match by
  // visible text rather than a single selector because Framer's DOM nests the
  // text node deeper than the actual clickable wrapper.
  function findApplyTrigger(target) {
    let cur = target;
    for (let i = 0; i < 12 && cur && cur !== document.body; i++) {
      // Skip our own modal.
      if (cur.closest && cur.closest(".atcon-apply-overlay")) return null;
      const text = (cur.innerText || cur.textContent || "").trim();
      if (text && text.length < 30 && /^apply\s*now$/i.test(text)) {
        return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  let overlay = null;
  let lastFocused = null;

  function closeModal() {
    if (!overlay) return;
    overlay.classList.remove("is-open");
    const el = overlay;
    overlay = null;
    setTimeout(() => {
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }, 220);
    document.removeEventListener("keydown", onKeydown, true);
    document.documentElement.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      try { lastFocused.focus(); } catch (_) {}
    }
  }

  function onKeydown(e) {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeModal();
    }
  }

  function renderSuccess(card, role) {
    card.innerHTML = `
      <div class="atcon-apply-success">
        <div class="atcon-apply-success-icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <div class="atcon-apply-success-title">Application received</div>
        <div class="atcon-apply-success-body">
          Thanks for applying${role ? ` for <strong>${escapeHTML(role)}</strong>` : ""}. Our team will review your CV and get back to you soon.
        </div>
        <div class="atcon-apply-actions" style="margin-top:18px;justify-content:center;">
          <button type="button" class="atcon-apply-btn atcon-apply-btn--primary" data-action="close">Done</button>
        </div>
      </div>
    `;
    const btn = card.querySelector('[data-action="close"]');
    if (btn) btn.addEventListener("click", closeModal);
  }

  function openModal(role) {
    ensureStyles();
    if (overlay) closeModal();
    lastFocused = document.activeElement;

    overlay = document.createElement("div");
    overlay.className = "atcon-apply-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", role ? `Apply for ${role}` : "Apply now");

    overlay.innerHTML = `
      <div class="atcon-apply-card" role="document">
        <div class="atcon-apply-header">
          <div class="atcon-apply-titlewrap">
            <div class="atcon-apply-eyebrow">Apply for the role</div>
            <div class="atcon-apply-title" data-role="title">${escapeHTML(role || "Open Application")}</div>
          </div>
          <button type="button" class="atcon-apply-close" data-action="close" aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <form class="atcon-apply-form" novalidate>
          <div class="atcon-apply-field">
            <label class="atcon-apply-label" for="atcon-apply-name">Full name<span class="req">*</span></label>
            <input class="atcon-apply-input" id="atcon-apply-name" name="fullName" type="text" autocomplete="name" placeholder="Jane Doe" required>
          </div>
          <div class="atcon-apply-field">
            <label class="atcon-apply-label" for="atcon-apply-email">Email<span class="req">*</span></label>
            <input class="atcon-apply-input" id="atcon-apply-email" name="email" type="email" autocomplete="email" placeholder="you@email.com" required>
          </div>
          <div class="atcon-apply-field">
            <label class="atcon-apply-label" for="atcon-apply-cv">CV<span class="req">*</span></label>
            <label class="atcon-apply-file" for="atcon-apply-cv">
              <span class="atcon-apply-file-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              </span>
              <span class="atcon-apply-file-text">
                <span class="atcon-apply-file-primary" data-role="file-name">Upload your CV</span>
                <span class="atcon-apply-file-secondary" data-role="file-meta">PDF or Word, up to 10MB</span>
              </span>
              <input id="atcon-apply-cv" name="cv" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required>
            </label>
          </div>
          <label class="atcon-apply-consent">
            <input type="checkbox" name="consentStored" data-role="consent" checked required>
            <span>I consent to ATCON storing my CV for recruitment purposes.</span>
          </label>
          <div class="atcon-apply-error" data-role="error" hidden></div>
          <div class="atcon-apply-actions">
            <button type="button" class="atcon-apply-btn atcon-apply-btn--ghost" data-action="close">Cancel</button>
            <button type="submit" class="atcon-apply-btn atcon-apply-btn--primary" data-role="submit">Submit application</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => overlay.classList.add("is-open"));

    const card = overlay.querySelector(".atcon-apply-card");
    const form = overlay.querySelector("form");
    const fileInput = overlay.querySelector('input[type="file"]');
    const fileNameEl = overlay.querySelector('[data-role="file-name"]');
    const fileMetaEl = overlay.querySelector('[data-role="file-meta"]');
    const errorEl = overlay.querySelector('[data-role="error"]');
    const submitBtn = overlay.querySelector('[data-role="submit"]');

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
    overlay.querySelectorAll('[data-action="close"]').forEach((b) => {
      b.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", onKeydown, true);

    fileInput.addEventListener("change", () => {
      const f = fileInput.files && fileInput.files[0];
      if (f) {
        fileNameEl.textContent = f.name;
        fileMetaEl.textContent = formatBytes(f.size) + " — click to replace";
      } else {
        fileNameEl.textContent = "Upload your CV";
        fileMetaEl.textContent = "PDF or Word, up to 10MB";
      }
    });

    setTimeout(() => {
      const nameEl = overlay.querySelector("#atcon-apply-name");
      if (nameEl) nameEl.focus();
    }, 50);

    function showError(msg) {
      errorEl.textContent = msg;
      errorEl.hidden = false;
    }
    function clearError() {
      errorEl.hidden = true;
      errorEl.textContent = "";
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearError();
      const fullName = form.fullName.value.trim();
      const email = form.email.value.trim();
      const file = fileInput.files && fileInput.files[0];

      if (!fullName) return showError("Please enter your name.");
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError("Please enter a valid email.");
      if (!file) return showError("Please attach your CV.");
      if (file.size > MAX_BYTES) return showError("CV must be smaller than 10MB.");
      const consentEl = form.querySelector('[data-role="consent"]');
      if (!consentEl || !consentEl.checked) return showError("Please confirm consent to continue.");

      const fd = new FormData();
      fd.append("fullName", fullName);
      fd.append("email", email);
      fd.append("role", role || "");
      fd.append("consentStored", "true");
      fd.append("cv", file, file.name);

      submitBtn.disabled = true;
      const originalLabel = submitBtn.textContent;
      submitBtn.textContent = "Submitting…";

      try {
        const res = await fetch(ENDPOINT, { method: "POST", body: fd });
        if (!res.ok) {
          let detail = "";
          try {
            const j = await res.json();
            detail = j && j.error ? j.error : "";
          } catch (_) {}
          showError(detail || `Submission failed (${res.status}). Please try again.`);
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
          return;
        }
        renderSuccess(card, role);
      } catch (err) {
        console.error("[atcon career] submit failed", err);
        showError("Network error. Please try again.");
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });
  }

  // Capture-phase click handler so we run before Framer's React onClick.
  document.addEventListener(
    "click",
    (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const trigger = findApplyTrigger(target);
      if (!trigger) return;
      e.preventDefault();
      e.stopPropagation();
      const role = detectRole(trigger);
      openModal(role);
    },
    true,
  );

  console.info("[atcon career-apply] installed");
})();
