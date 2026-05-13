/**
 * Atcon — cookie consent banner
 *
 * Replaces the Framer-generated cookie popup with a working version.
 * Mounts a bottom-fixed banner with Accept / Reject buttons; persists the
 * choice in localStorage so the banner does not reappear after a decision.
 *
 * Colors and copy mirror the previous Framer popup (Atcon blue #0065ED,
 * gray reject button). Layout is a single-row bar at the bottom of the
 * viewport — collapses to stacked layout on narrow screens.
 *
 * To re-trigger during testing:
 *   localStorage.removeItem("atcon-cookie-consent")
 */
(() => {
  "use strict";

  const STORAGE_KEY = "atcon-cookie-consent";
  const CONSENT_EVENT = "atcon:consent";
  const SETTINGS_ENDPOINT = "/api/globals/site-settings";
  const POLICY_HREF = "/privacy-policy";

  if (typeof window === "undefined" || typeof document === "undefined") return;

  // Suppress Framer's runtime cookie banner. Even though the static SSR snapshot was
  // removed from index.html, Framer's JS rebuilds the banner on hydrate. CSS with
  // !important wins over the inline styles Framer sets.
  if (!document.getElementById("atcon-suppress-framer-cookie")) {
    const suppress = document.createElement("style");
    suppress.id = "atcon-suppress-framer-cookie";
    suppress.textContent =
      '[class*="framer-cookie-banner"],' +
      '[id^="__framer-cookie-component"]{' +
      'display:none!important;visibility:hidden!important;opacity:0!important;' +
      'pointer-events:none!important;' +
      '}';
    (document.head || document.documentElement).appendChild(suppress);
  }

  if (window.localStorage.getItem(STORAGE_KEY)) return;
  if (document.getElementById("atcon-cookie-banner")) return;

  async function consentEnabledViaCMS() {
    try {
      const res = await fetch(SETTINGS_ENDPOINT, { credentials: "same-origin" });
      if (!res.ok) return false;
      const settings = await res.json();
      return Boolean(settings && settings.analytics && settings.analytics.cookieConsentEnabled);
    } catch {
      return false;
    }
  }

  const STYLES = `
#atcon-cookie-banner {
  position: fixed;
  left: 50%;
  bottom: 20px;
  transform: translateX(-50%);
  width: min(960px, calc(100% - 32px));
  background: #ffffff;
  color: #444444;
  border-radius: 14px;
  box-shadow: 0 10px 40px rgba(0, 17, 42, 0.18), inset 0 0 0 1px rgba(0, 0, 0, 0.05);
  font-family: Geist, "Geist Placeholder", Inter, system-ui, -apple-system, sans-serif;
  z-index: 2147483000;
  padding: 16px 20px;
  opacity: 0;
  transform: translate(-50%, 12px);
  transition: opacity 240ms ease, transform 240ms ease;
}
#atcon-cookie-banner.is-visible {
  opacity: 1;
  transform: translate(-50%, 0);
}
#atcon-cookie-banner .acb-inner {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}
#atcon-cookie-banner .acb-text {
  flex: 1 1 320px;
  font-size: 14px;
  line-height: 1.45;
}
#atcon-cookie-banner .acb-title {
  display: block;
  color: #0065ED;
  font-weight: 600;
  font-size: 15px;
  margin-bottom: 2px;
}
#atcon-cookie-banner .acb-link {
  color: #0065ED;
  text-decoration: underline;
}
#atcon-cookie-banner .acb-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}
#atcon-cookie-banner button {
  appearance: none;
  border: 0;
  cursor: pointer;
  padding: 10px 18px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  font-family: inherit;
  line-height: 1;
  transition: background 160ms ease, transform 160ms ease;
}
#atcon-cookie-banner button:active { transform: scale(0.97); }
#atcon-cookie-banner .acb-reject { background: #eeeeee; color: #444444; }
#atcon-cookie-banner .acb-reject:hover { background: #e0e0e0; }
#atcon-cookie-banner .acb-accept { background: #0065ED; color: #ffffff; }
#atcon-cookie-banner .acb-accept:hover { background: #0052C0; }
@media (max-width: 560px) {
  #atcon-cookie-banner {
    bottom: 10px;
    padding: 12px 14px;
    width: calc(100% - 20px);
    border-radius: 12px;
  }
  #atcon-cookie-banner .acb-inner { flex-direction: column; align-items: stretch; gap: 10px; }
  #atcon-cookie-banner .acb-text { font-size: 12.5px; line-height: 1.4; }
  #atcon-cookie-banner .acb-title { font-size: 13px; margin-bottom: 1px; }
  #atcon-cookie-banner .acb-actions { gap: 8px; }
  #atcon-cookie-banner .acb-actions button {
    flex: 1 1 0;
    padding: 9px 14px;
    font-size: 13px;
  }
}
`;

  function mount() {
    const style = document.createElement("style");
    style.id = "atcon-cookie-banner-style";
    style.textContent = STYLES;
    document.head.appendChild(style);

    const wrap = document.createElement("div");
    wrap.id = "atcon-cookie-banner";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-live", "polite");
    wrap.setAttribute("aria-label", "Cookie consent");
    wrap.innerHTML = `
      <div class="acb-inner">
        <div class="acb-text">
          <span class="acb-title">Cookie Settings</span>
          <span>We use cookies to personalize content, run ads, and analyze traffic. Read our <a class="acb-link" href="${POLICY_HREF}">Cookie Policy</a>.</span>
        </div>
        <div class="acb-actions">
          <button type="button" class="acb-reject" data-choice="rejected">Reject</button>
          <button type="button" class="acb-accept" data-choice="accepted">Accept</button>
        </div>
      </div>
    `;

    wrap.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      const choice = target.getAttribute("data-choice");
      if (!choice) return;
      window.localStorage.setItem(STORAGE_KEY, choice);
      window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: { choice } }));
      wrap.classList.remove("is-visible");
      window.setTimeout(() => wrap.remove(), 260);
    });

    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add("is-visible"));
  }

  async function maybeMount() {
    if (!(await consentEnabledViaCMS())) return;
    mount();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", maybeMount, { once: true });
  } else {
    maybeMount();
  }
})();
