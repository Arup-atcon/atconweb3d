/**
 * Atcon — CMS-controlled analytics loader.
 *
 * Reads /api/globals/site-settings, then injects only the analytics providers
 * the admin has toggled on. Designed to be safe-by-default:
 *
 *   - Skipped on localhost / 127.0.0.1 / *.local when `productionOnly` is set
 *   - Skipped entirely when navigator.doNotTrack is "1" and `respectDoNotTrack`
 *     is set
 *   - Idempotent: never injects the same provider's script twice (handles HMR,
 *     SPA re-mounts, and the bfcache restore)
 *   - All decisions logged when `debugLog` is on
 *
 * Toggle providers from /admin → Site Settings → Analytics. No deploy needed.
 */
(() => {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;

  const ENDPOINT = "/api/globals/site-settings";
  const DATASET_MARKER = "atconAnalytics";
  const CONSENT_STORAGE_KEY = "atcon-cookie-consent";
  const CONSENT_EVENT = "atcon:consent";

  // ---------- helpers ----------

  function isLocalHost() {
    const h = (window.location && window.location.hostname) || "";
    return (
      h === "localhost" ||
      h === "127.0.0.1" ||
      h === "0.0.0.0" ||
      h === "::1" ||
      h.endsWith(".local") ||
      h.endsWith(".localhost")
    );
  }

  function hasDoNotTrack() {
    const dnt =
      navigator.doNotTrack ||
      window.doNotTrack ||
      (navigator).msDoNotTrack;
    return dnt === "1" || dnt === 1 || dnt === "yes";
  }

  function hasAcceptedConsent() {
    try {
      return window.localStorage.getItem(CONSENT_STORAGE_KEY) === "accepted";
    } catch {
      return false;
    }
  }

  function waitForConsent() {
    return new Promise((resolve) => {
      if (hasAcceptedConsent()) return resolve("accepted");
      const onChoice = (e) => {
        const choice = e && e.detail && e.detail.choice;
        if (choice === "accepted" || choice === "rejected") {
          window.removeEventListener(CONSENT_EVENT, onChoice);
          resolve(choice);
        }
      };
      window.addEventListener(CONSENT_EVENT, onChoice);
    });
  }

  function alreadyInjected(provider) {
    return Boolean(
      document.querySelector(
        `script[data-${DATASET_MARKER}="${provider}"]`,
      ),
    );
  }

  function injectScript({ src, attrs, provider, async = true, defer = false }) {
    if (alreadyInjected(provider)) return null;
    const s = document.createElement("script");
    s.src = src;
    if (async) s.async = true;
    if (defer) s.defer = true;
    s.dataset[DATASET_MARKER] = provider;
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null) continue;
        s.setAttribute(k, String(v));
      }
    }
    (document.head || document.documentElement).appendChild(s);
    return s;
  }

  function injectInline({ code, provider }) {
    if (alreadyInjected(provider + "-inline")) return null;
    const s = document.createElement("script");
    s.textContent = code;
    s.dataset[DATASET_MARKER] = provider + "-inline";
    (document.head || document.documentElement).appendChild(s);
    return s;
  }

  // ---------- providers ----------

  function loadPlausible({ domain, scriptSrc }, log) {
    if (!domain) {
      log("plausible skipped: no domain configured");
      return false;
    }
    const src = scriptSrc || "https://plausible.io/js/script.js";
    injectScript({
      src,
      provider: "plausible",
      defer: true,
      async: false,
      attrs: { "data-domain": domain },
    });
    log("plausible loaded for domain:", domain);
    return true;
  }

  function loadAtcon(_unused, log) {
    if (alreadyInjected("atcon-tracker")) {
      log("atcon skipped: already tracked this page load");
      return false;
    }
    // Mark this load as tracked so SPA re-mounts don't double-count.
    const marker = document.createElement("script");
    marker.dataset[DATASET_MARKER] = "atcon-tracker";
    (document.head || document.documentElement).appendChild(marker);

    try {
      const body = JSON.stringify({
        path: window.location.pathname + window.location.search,
        referrer: document.referrer || "",
      });
      if (typeof navigator.sendBeacon === "function") {
        const blob = new Blob([body], { type: "application/json" });
        navigator.sendBeacon("/api/track/", blob);
      } else {
        fetch("/api/track/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true,
          credentials: "same-origin",
        }).catch(() => {});
      }
      log("atcon tracked:", window.location.pathname);
      return true;
    } catch (e) {
      console.warn("[atcon analytics] track error:", e);
      return false;
    }
  }

  function loadGA4({ measurementId }, log) {
    if (!measurementId) {
      log("ga4 skipped: no measurement id configured");
      return false;
    }
    injectScript({
      src: `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
        measurementId,
      )}`,
      provider: "ga4",
      async: true,
    });
    injectInline({
      provider: "ga4",
      code: `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        window.gtag = gtag;
        gtag('js', new Date());
        gtag('config', ${JSON.stringify(measurementId)}, { anonymize_ip: true });
      `,
    });
    log("ga4 loaded:", measurementId);
    return true;
  }

  // ---------- entry ----------

  async function init() {
    let settings = null;
    try {
      const res = await fetch(ENDPOINT, { credentials: "same-origin" });
      if (!res.ok) {
        console.warn("[atcon analytics] fetch failed:", res.status);
        return;
      }
      settings = await res.json();
    } catch (e) {
      console.warn("[atcon analytics] fetch error:", e);
      return;
    }

    const cfg = (settings && settings.analytics) || {};
    const log = cfg.debugLog
      ? (...args) => console.info("[atcon analytics]", ...args)
      : () => {};

    log("settings:", {
      plausibleEnabled: !!cfg.plausibleEnabled,
      gaEnabled: !!cfg.gaEnabled,
      atconAnalyticsEnabled: !!cfg.atconAnalyticsEnabled,
      cookieConsentEnabled: !!cfg.cookieConsentEnabled,
      respectDoNotTrack: cfg.respectDoNotTrack !== false,
      productionOnly: cfg.productionOnly !== false,
    });

    if (cfg.respectDoNotTrack !== false && hasDoNotTrack()) {
      log("skipped all providers: Do-Not-Track is on");
      return;
    }
    if (cfg.productionOnly !== false && isLocalHost()) {
      log("skipped all providers: hostname is local");
      return;
    }

    if (cfg.cookieConsentEnabled) {
      const choice = await waitForConsent();
      if (choice !== "accepted") {
        log("skipped all providers: visitor rejected consent");
        return;
      }
      log("consent accepted, proceeding to load providers");
    }

    const loaded = [];
    if (cfg.plausibleEnabled) {
      if (
        loadPlausible(
          {
            domain: cfg.plausibleDomain,
            scriptSrc: cfg.plausibleScriptSrc,
          },
          log,
        )
      ) {
        loaded.push("plausible");
      }
    }
    if (cfg.gaEnabled) {
      if (loadGA4({ measurementId: cfg.gaMeasurementId }, log)) {
        loaded.push("ga4");
      }
    }
    if (cfg.atconAnalyticsEnabled) {
      if (loadAtcon({}, log)) loaded.push("atcon");
    }

    if (loaded.length > 0) {
      console.info(
        `[atcon analytics] loaded providers: ${loaded.join(", ")}`,
      );
    } else {
      log("no providers loaded");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
