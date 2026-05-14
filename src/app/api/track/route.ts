import { NextRequest, after } from "next/server";
import crypto from "crypto";
import geoip from "geoip-lite";
import { getPayload } from "payload";
import config from "@payload-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOT_RE =
  /(bot|crawl|spider|preview|fetch|wget|curl|monitor|pingdom|lighthouse|headless|chrome-headless)/i;

const todayUtc = () => new Date().toISOString().slice(0, 10);

function visitorHash(ip: string, ua: string): string {
  const salt = (process.env.PAYLOAD_SECRET || "atcon-fallback-salt") + ":" + todayUtc();
  return crypto
    .createHash("sha256")
    .update(ip + "|" + ua + "|" + salt)
    .digest("hex")
    .slice(0, 16);
}

function parseUA(ua: string): { browser: string; os: string; device: string } {
  if (BOT_RE.test(ua)) return { browser: "Bot", os: "Bot", device: "bot" };

  let browser = "Other";
  if (/Edg\//.test(ua)) browser = "Edge";
  else if (/OPR\//.test(ua)) browser = "Opera";
  else if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) browser = "Chrome";
  else if (/Firefox\//.test(ua)) browser = "Firefox";
  else if (/Safari\//.test(ua)) browser = "Safari";

  let os = "Other";
  if (/iPhone|iPad|iPod/.test(ua)) os = "iOS";
  else if (/Android/.test(ua)) os = "Android";
  else if (/Mac OS X|Macintosh/.test(ua)) os = "macOS";
  else if (/Windows/.test(ua)) os = "Windows";
  else if (/Linux/.test(ua)) os = "Linux";

  let device = "desktop";
  if (/iPad|Tablet/i.test(ua)) device = "tablet";
  else if (/Mobile|iPhone|Android/.test(ua)) device = "mobile";

  return { browser, os, device };
}

function clientIP(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return (
    req.headers.get("x-real-ip") ||
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-azure-clientip") ||
    ""
  );
}

function clientCountry(req: NextRequest, ip: string): string | null {
  const fromHeader =
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("cf-ipcountry") ||
    req.headers.get("x-azure-ref-country");
  if (fromHeader) return fromHeader.toUpperCase();

  if (!ip) return null;
  // Strip IPv6-mapped IPv4 prefix (e.g. ::ffff:1.2.3.4) so the bundled GeoLite2
  // database can match. Private/loopback IPs return null from geoip.lookup.
  const normalized = ip.startsWith("::ffff:") ? ip.slice(7) : ip;
  return geoip.lookup(normalized)?.country ?? null;
}

export async function POST(req: NextRequest) {
  let body: { path?: string; referrer?: string } = {};
  try {
    body = await req.json();
  } catch {
    // sendBeacon may post an empty body — just ignore and 204.
  }

  if (!body.path || typeof body.path !== "string") {
    return new Response(null, { status: 204 });
  }

  const ua = req.headers.get("user-agent") || "";
  const parsed = parseUA(ua);

  // Drop bots silently — they'd otherwise dominate the stats.
  if (parsed.device === "bot") return new Response(null, { status: 204 });

  const ip = clientIP(req);
  const country = clientCountry(req, ip);

  const eventData = {
    path: body.path.slice(0, 512),
    referrer: (body.referrer || "").slice(0, 512) || null,
    visitorHash: ip ? visitorHash(ip, ua) : null,
    browser: parsed.browser,
    os: parsed.os,
    device: parsed.device,
    country: country,
    userAgent: ua.slice(0, 512),
  };

  // Defer the write so the tracker gets an instant 204 — DB latency never
  // lands on the visitor's page load. A failure here is non-fatal (analytics
  // dropping a row is acceptable) but we surface it in logs for debugging.
  after(async () => {
    try {
      const payload = await getPayload({ config });
      await payload.create({
        collection: "analytics-events",
        data: eventData,
      });
    } catch (err) {
      console.warn("[atcon track] insert failed:", {
        path: eventData.path,
        err: err instanceof Error ? err.message : String(err),
      });
    }
  });

  return new Response(null, { status: 204 });
}
