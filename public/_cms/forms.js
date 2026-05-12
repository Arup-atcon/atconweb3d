/**
 * Atcon — form interceptor
 *
 * Hijacks submit on the Framer-extracted contact + career forms and posts
 * them to the Payload-backed Next.js API instead of Framer's dead endpoints.
 *
 * Visual fidelity: the career form's CV file input, consent checkbox, success
 * message, and inline alerts are reproduced exactly as the prior inline script
 * shipped them. Inputs without name= get one assigned at runtime so FormData
 * can read them; no DOM is removed or restyled.
 */
(() => {
  "use strict";

  const ENDPOINTS = {
    contact: "/api/forms/contact/",
    career: "/api/forms/career/",
  };

  function findByPlaceholder(root, ...needles) {
    const els = root.querySelectorAll("input, textarea");
    const lower = needles.map((n) => n.toLowerCase());
    for (const el of els) {
      const p = (el.placeholder || "").toLowerCase();
      if (lower.some((n) => p.includes(n))) return el;
    }
    return null;
  }

  function trim(v) {
    return typeof v === "string" ? v.trim() : "";
  }

  // ---------- Contact form (contact-us.html) ----------
  // Framer renders inputs inside <div id="contact_form"> with a real <button>
  // submit. We listen at document level (capture) and POST in parallel — so
  // Framer's own success UI keeps working while our backend also gets the
  // submission.
  function wireContactForm() {
    if (!/^\/contact-us(\b|\/)/.test(location.pathname)) return;

    document.addEventListener(
      "click",
      (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        const root = document.getElementById("contact_form");
        if (!root || !root.contains(target)) return;
        const btn = target.closest('button, [role="button"]');
        if (!btn) return;
        if (btn.disabled || btn.getAttribute("aria-disabled") === "true") return;

        const name = trim(findByPlaceholder(root, "john smith", "full name", "your name")?.value);
        const email = trim(
          findByPlaceholder(root, "your@email.com", "@email", "email")?.value,
        );
        const company = trim(findByPlaceholder(root, "company name", "company")?.value);
        const role = trim(findByPlaceholder(root, "your role", "role", "position")?.value);
        const challenge = trim(root.querySelector("textarea")?.value);

        if (!name || !email || !challenge) return;

        fetch(ENDPOINTS.contact, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, company, role, challenge }),
        })
          .then(async (r) => {
            if (r.ok) {
              console.info("[atcon contact] saved to backend");
            } else {
              const detail = await r.text().catch(() => "");
              console.error("[atcon contact] backend rejected", r.status, detail);
            }
          })
          .catch((err) => console.error("[atcon contact] network error", err));
      },
      true,
    );
  }

  // ---------- Career form (career.html) ----------
  // Framer's extract dispatches submits through paths we can't easily intercept
  // at the click level. We use a multi-strategy capture: continuously cache
  // input values; watch the DOM for the "Application received" success card;
  // and POST once. If Framer ever does call fetch/XHR for the submit, we mirror
  // that too. Whichever strategy fires first wins; the others bail.
  function wireCareerForm() {
    if (!/^\/career(\b|\/)/.test(location.pathname)) return;
    console.info("[atcon career] interceptor armed (multi-strategy)");

    let submitted = false;
    const cached = { fullName: "", email: "", file: null };

    // --- strategy 1: continuously cache the visible input values ---
    setInterval(() => {
      const n = trim(document.querySelector('input[placeholder="John Smith"]')?.value);
      const e = trim(
        document.querySelector('input[type="email"], input[placeholder*="@"]')?.value,
      );
      if (n) cached.fullName = n;
      if (e) cached.email = e;
      // Scan ALL file inputs — Framer often has multiple, find one with a file.
      const inputs = document.querySelectorAll('input[type="file"]');
      for (const inp of inputs) {
        if (inp.files && inp.files[0]) {
          cached.file = inp.files[0];
          break;
        }
      }
    }, 250);

    // --- strategy 1b: cache file the instant the user picks one ---
    document.addEventListener(
      "change",
      (e) => {
        const t = e.target;
        if (t instanceof HTMLInputElement && t.type === "file" && t.files && t.files[0]) {
          cached.file = t.files[0];
          console.info(
            "[atcon career] file captured via change event:",
            t.files[0].name,
            t.files[0].size,
          );
        }
      },
      true,
    );

    function submitNow(source) {
      if (submitted) return;
      if (!cached.fullName || !cached.email || !cached.file) {
        console.warn(`[atcon career] ${source}: missing data, not submitting`, {
          hasName: !!cached.fullName,
          hasEmail: !!cached.email,
          hasFile: !!cached.file,
        });
        return;
      }
      if (cached.file.size > 10 * 1024 * 1024) {
        console.warn(`[atcon career] ${source}: file > 10MB, skipping`);
        return;
      }
      submitted = true;
      const fd = new FormData();
      fd.append("fullName", cached.fullName);
      fd.append("email", cached.email);
      fd.append("consentStored", "true");
      fd.append("cv", cached.file, cached.file.name);
      console.info(`[atcon career] POSTing (trigger=${source})`, {
        name: cached.fullName,
        email: cached.email,
        fileName: cached.file.name,
        fileSize: cached.file.size,
      });
      fetch(ENDPOINTS.career, { method: "POST", body: fd })
        .then(async (r) => {
          if (r.ok) {
            console.info(`[atcon career] ✓ saved (${r.status}) via ${source}`);
          } else {
            const detail = await r.text().catch(() => "");
            console.error(`[atcon career] ✗ ${r.status}`, detail);
          }
        })
        .catch((err) => console.error("[atcon career] ✗ network", err));
    }

    // --- strategy 2: watch for the success card to appear ---
    const successObserver = new MutationObserver(() => {
      const body = document.body.innerText || "";
      if (
        /application received/i.test(body) ||
        /thank you for reaching out/i.test(body)
      ) {
        submitNow("success-mutation");
      }
    });
    successObserver.observe(document.body, { childList: true, subtree: true, characterData: true });

    // --- strategy 3: hook click at window level (earliest capture) ---
    window.addEventListener(
      "click",
      (e) => {
        if (!(e.target instanceof Element)) return;
        let cur = e.target;
        for (let i = 0; i < 10 && cur && cur !== document.body; i++) {
          const text = (cur.innerText || cur.textContent || "").trim();
          if (text && text.length < 40 && /\bapply\s*now\b/i.test(text)) {
            console.info("[atcon career] window click on Apply Now");
            // Defer briefly so cached.file picks up a just-selected CV
            setTimeout(() => submitNow("window-click"), 50);
            return;
          }
          cur = cur.parentElement;
        }
      },
      true,
    );

    // --- strategy 4: hook fetch & XHR so any POST Framer fires triggers us ---
    const origFetch = window.fetch;
    window.fetch = function (input, init) {
      try {
        const method = (init && init.method) || (typeof input !== "string" && input.method) || "GET";
        if (String(method).toUpperCase() === "POST") {
          // Defer so the form values still exist when we read them
          setTimeout(() => submitNow("fetch-hook"), 0);
        }
      } catch (_) {}
      return origFetch.apply(this, arguments);
    };
    const XHRopen = XMLHttpRequest.prototype.open;
    const XHRsend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m) {
      this.__atconMethod = m;
      return XHRopen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function () {
      if ((this.__atconMethod || "").toUpperCase() === "POST") {
        setTimeout(() => submitNow("xhr-hook"), 0);
      }
      return XHRsend.apply(this, arguments);
    };
  }

  function init() {
    try {
      wireContactForm();
    } catch (e) {
      console.error("[atcon] contact init", e);
    }
    // Career form submission is now handled directly by a Framer-JS patch that
    // POSTs FormData (name/email/cv) to /api/forms/career/. Keeping the legacy
    // multi-strategy interceptor enabled would double-submit, so it is disabled.
    // The fetch hook inside wireCareerForm() would also catch its own patched
    // POST and fire submitNow again. If we ever need it back, gate it on a
    // missing Framer patch (e.g. check for "[atcon career] POSTing" sentinel).
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
