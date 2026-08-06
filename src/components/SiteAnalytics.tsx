"use client";

import { useCallback, useEffect, useState } from "react";

export type AnalyticsConfig = {
  plausibleEnabled?: boolean | null;
  plausibleDomain?: string | null;
  plausibleScriptSrc?: string | null;
  gaEnabled?: boolean | null;
  gaMeasurementId?: string | null;
  atconAnalyticsEnabled?: boolean | null;
  cookieConsentEnabled?: boolean | null;
  cookieBannerBody?: string | null;
  cookieAcceptLabel?: string | null;
  cookieDeclineLabel?: string | null;
  respectDoNotTrack?: boolean | null;
  productionOnly?: boolean | null;
  debugLog?: boolean | null;
};

const CONSENT_KEY = "atcon-analytics-consent";

function isProdHost(): boolean {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  return !(
    h === "localhost" ||
    h === "127.0.0.1" ||
    h.endsWith(".local") ||
    h === "0.0.0.0"
  );
}

function dntEnabled(): boolean {
  if (typeof navigator === "undefined") return false;
  const dnt =
    (navigator as Navigator & { doNotTrack?: string }).doNotTrack ||
    (window as Window & { doNotTrack?: string }).doNotTrack;
  return dnt === "1" || dnt === "yes";
}

function log(debug: boolean, ...args: unknown[]) {
  if (debug) console.info("[analytics]", ...args);
}

function injectScript(src: string, attrs: Record<string, string> = {}) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement("script");
  s.src = src;
  s.async = true;
  s.defer = true;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  document.head.appendChild(s);
}

function loadPlausible(cfg: AnalyticsConfig, debug: boolean) {
  const domain = cfg.plausibleDomain?.trim();
  if (!domain) {
    log(debug, "plausible skipped: no domain");
    return;
  }
  const src =
    cfg.plausibleScriptSrc?.trim() || "https://plausible.io/js/script.js";
  injectScript(src, { "data-domain": domain, defer: "true" });
  log(debug, "plausible loaded", domain);
}

function loadGa(cfg: AnalyticsConfig, debug: boolean) {
  const id = cfg.gaMeasurementId?.trim();
  if (!id) {
    log(debug, "ga4 skipped: no measurement id");
    return;
  }
  injectScript(`https://www.googletagmanager.com/gtag/js?id=${id}`);
  const w = window as Window & {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag(...args: unknown[]) {
    w.dataLayer!.push(args);
  };
  w.gtag("js", new Date());
  w.gtag("config", id);
  log(debug, "ga4 loaded", id);
}

function trackAtcon(debug: boolean) {
  try {
    const body = JSON.stringify({
      path: window.location.pathname + window.location.search,
      referrer: document.referrer || "",
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/track",
        new Blob([body], { type: "application/json" }),
      );
    } else {
      void fetch("/api/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        keepalive: true,
      });
    }
    log(debug, "atcon pageview sent");
  } catch (err) {
    log(debug, "atcon track failed", err);
  }
}

function activate(cfg: AnalyticsConfig) {
  const debug = Boolean(cfg.debugLog);
  if (cfg.plausibleEnabled) loadPlausible(cfg, debug);
  if (cfg.gaEnabled) loadGa(cfg, debug);
  if (cfg.atconAnalyticsEnabled) trackAtcon(debug);
}

/**
 * CMS-driven analytics from Site Settings → Analytics tab.
 * Toggles take effect on the next page load (no deploy).
 */
export function SiteAnalytics({ config }: { config: AnalyticsConfig | null }) {
  const [consent, setConsent] = useState<"unknown" | "accepted" | "declined">(
    "unknown",
  );

  useEffect(() => {
    try {
      const v = localStorage.getItem(CONSENT_KEY);
      if (v === "accepted" || v === "declined") setConsent(v);
    } catch {
      /* private mode */
    }
  }, []);

  const fire = useCallback(() => {
    if (!config) return;
    const debug = Boolean(config.debugLog);

    if (config.productionOnly !== false && !isProdHost()) {
      log(debug, "skipped: non-production host");
      return;
    }
    if (config.respectDoNotTrack !== false && dntEnabled()) {
      log(debug, "skipped: Do Not Track");
      return;
    }

    const needsConsent = Boolean(config.cookieConsentEnabled);
    if (needsConsent) {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem(CONSENT_KEY);
      } catch {
        /* ignore */
      }
      if (stored !== "accepted") {
        log(debug, "waiting for cookie consent");
        return;
      }
    }

    activate(config);
  }, [config]);

  useEffect(() => {
    fire();
  }, [fire, consent]);

  if (!config?.cookieConsentEnabled || consent !== "unknown") return null;

  const body =
    config.cookieBannerBody?.trim() ||
    "We use cookies / analytics to understand how the site is used. You can accept or decline non-essential tracking.";
  const decline = config.cookieDeclineLabel?.trim() || "Decline";
  const accept = config.cookieAcceptLabel?.trim() || "Accept";

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      style={{
        position: "fixed",
        zIndex: 99999,
        left: 16,
        right: 16,
        bottom: 16,
        maxWidth: 480,
        margin: "0 auto",
        padding: "18px 20px",
        borderRadius: 16,
        background: "#001025",
        color: "#fff",
        boxShadow: "0 12px 40px rgba(0,0,0,.35)",
        fontFamily: "var(--font-geist), system-ui, sans-serif",
        fontSize: 14,
        lineHeight: 1.45,
      }}
    >
      <p style={{ margin: "0 0 14px" }}>{body}</p>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button
          type="button"
          onClick={() => {
            try {
              localStorage.setItem(CONSENT_KEY, "declined");
            } catch {
              /* ignore */
            }
            setConsent("declined");
          }}
          style={{
            background: "transparent",
            color: "#fff",
            border: "1px solid rgba(255,255,255,.4)",
            borderRadius: 999,
            padding: "10px 16px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          {decline}
        </button>
        <button
          type="button"
          onClick={() => {
            try {
              localStorage.setItem(CONSENT_KEY, "accepted");
            } catch {
              /* ignore */
            }
            setConsent("accepted");
          }}
          style={{
            background: "#fff",
            color: "#001025",
            border: "none",
            borderRadius: 999,
            padding: "10px 16px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          {accept}
        </button>
      </div>
    </div>
  );
}
