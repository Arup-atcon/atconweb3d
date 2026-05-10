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
  function wireContactForm() {
    const root = document.getElementById("contact_form");
    if (!root) return;

    const buttons = Array.from(root.querySelectorAll("button, [role='button']"));
    const submitBtn = buttons[buttons.length - 1];
    if (!submitBtn) return;

    submitBtn.addEventListener(
      "click",
      (e) => {
        const name = trim(findByPlaceholder(root, "john smith", "full name", "your name")?.value);
        const emailEl = findByPlaceholder(root, "your@email.com", "@email", "email");
        const email = trim(emailEl?.value);
        const company = trim(findByPlaceholder(root, "company name", "company")?.value);
        const role = trim(findByPlaceholder(root, "your role", "role", "position")?.value);
        const challenge = trim(root.querySelector("textarea")?.value);

        if (!name || !email || !challenge) return; // let native validation surface blanks

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();

        submitBtn.disabled = true;
        fetch(ENDPOINTS.contact, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, company, role, challenge }),
        })
          .then((r) => {
            if (r.ok) {
              root.querySelectorAll("input, textarea").forEach((el) => {
                if (!el.disabled && el.type !== "hidden") el.value = "";
              });
            }
          })
          .catch((err) => console.error("[atcon contact]", err))
          .finally(() => {
            submitBtn.disabled = false;
          });
      },
      true,
    );
  }

  // ---------- Career form (career.html) ----------
  function wireCareerForm() {
    const form =
      document.querySelector('form[data-framer-name*="career" i]') ||
      document.querySelector('form[data-framer-name*="apply" i]') ||
      document.querySelector('form[data-framer-name*="connect" i]') ||
      document.querySelector("form");
    if (!form) return;

    // Inject CV file input if not already present (matches prior visual exactly).
    if (!form.querySelector('input[type=file][name=cv]')) {
      const cvField = document.createElement("div");
      cvField.style.cssText =
        "margin:12px 0;display:flex;flex-direction:column;gap:6px;font:14px/1.4 Geist,sans-serif;color:#001025;";
      cvField.innerHTML =
        '<label for="atcon-cv" style="font-weight:500">Attach CV (PDF or DOCX, max 10 MB)</label>' +
        '<input id="atcon-cv" type="file" name="cv" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required style="font:inherit"/>';
      form.appendChild(cvField);
    }

    // Inject consent checkbox if not already present (matches prior visual exactly).
    if (!form.querySelector('input[name=consentStored]')) {
      const consent = document.createElement("label");
      consent.style.cssText =
        "display:flex;gap:8px;align-items:flex-start;margin:12px 0;font:13px/1.4 Geist,sans-serif;color:#001025;cursor:pointer";
      consent.innerHTML =
        '<input type="checkbox" name="consentStored" required style="margin-top:3px;flex-shrink:0">' +
        "<span>I consent to ATCON storing my CV for recruitment purposes.</span>";
      form.appendChild(consent);
    }

    form.addEventListener(
      "submit",
      (e) => {
        const consent = form.querySelector('input[name=consentStored]');
        const cv = form.querySelector('input[type=file][name=cv]');
        if (!consent || !cv) return;
        e.preventDefault();
        e.stopImmediatePropagation();

        if (!consent.checked) {
          alert("Please tick the consent checkbox to submit your CV.");
          return;
        }
        if (!cv.files || !cv.files.length) {
          alert("Please attach your CV.");
          return;
        }
        const file = cv.files[0];
        if (file.size > 10 * 1024 * 1024) {
          alert("CV exceeds the 10 MB limit.");
          return;
        }

        // Auto-assign name= to inputs missing it, by placeholder/type, so FormData picks them up.
        form.querySelectorAll("input").forEach((input) => {
          if (input.name) return;
          const p = (input.placeholder || "").toLowerCase();
          const t = (input.type || "").toLowerCase();
          if (t === "email" || p.includes("@") || p.includes("email")) input.name = "email";
          else if (p.includes("john smith") || p.includes("full name") || p.includes("your name"))
            input.name = "fullName";
          else if (t === "tel" || p.includes("phone")) input.name = "phone";
          else if (p.includes("linkedin")) input.name = "linkedin";
          else if (p.includes("role") || p.includes("position")) input.name = "role";
        });
        form.querySelectorAll("textarea").forEach((ta) => {
          if (!ta.name) ta.name = "coverLetter";
        });

        const fd = new FormData();
        ["fullName", "name", "email", "phone", "role", "linkedin", "coverLetter", "message"].forEach(
          (n) => {
            const el = form.querySelector('[name="' + n + '"]');
            if (el && el.value) {
              let key = n;
              if (n === "name") key = "fullName";
              if (n === "message") key = "coverLetter";
              fd.append(key, el.value);
            }
          },
        );
        fd.append("consentStored", "true");
        fd.append("cv", file, file.name);

        const btn = form.querySelector("button[type=submit], input[type=submit]");
        const orig = btn ? btn.disabled : false;
        if (btn) btn.disabled = true;

        fetch(ENDPOINTS.career, { method: "POST", body: fd })
          .then((r) => {
            if (r.status === 202) {
              form.innerHTML =
                '<div style="padding:24px 0;font:16px/1.5 Geist,sans-serif;color:#001025">' +
                "Thanks — your application is in. We will reach out within a few business days." +
                "</div>";
            } else {
              return r.json().then((j) => {
                throw new Error(j.error || "HTTP " + r.status);
              });
            }
          })
          .catch((err) => {
            alert(
              "Could not submit: " +
                err.message +
                "\nEmail us at connect@atconglobal.com instead.",
            );
            if (btn) btn.disabled = orig;
          });
      },
      true,
    );
  }

  function init() {
    try {
      wireContactForm();
    } catch (e) {
      console.error("[atcon] contact init", e);
    }
    try {
      wireCareerForm();
    } catch (e) {
      console.error("[atcon] career init", e);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
