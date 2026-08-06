import { sha256 } from "./postgres";

/**
 * Abuse protection for the public form endpoints.
 *
 * Before this, /api/forms/{contact,career,solution} and /api/newsletter had
 * none: no rate limit, no honeypot, no captcha. A script could post unlimited
 * inquiries, and every one of them creates a row an editor has to triage.
 *
 * Two independent checks, because each catches a different thing:
 *
 *   honeypot   a field real users never see and never fill. Catches the naive
 *              "fill every input" bots, which is most of them, at zero cost to
 *              a legitimate submitter.
 *   rate limit per-IP sliding window. Catches anything that gets past the
 *              honeypot by being slow but persistent.
 *
 * Deliberately NOT a captcha: it taxes every real user on a B2B enquiry form to
 * stop a problem this site does not yet have. If volume proves otherwise,
 * Turnstile drops in behind `verifyChallenge` without touching the routes.
 *
 * The limiter is in-process, so each App Service instance keeps its own counts.
 * With one instance that is exact; scaled out, the effective limit multiplies by
 * instance count. That is a deliberate trade — a shared Redis counter is real
 * infrastructure for a form that sees a handful of submissions a day. It fails
 * open on purpose: a memory-limited counter must never reject a real customer.
 */

/* Re-exported so server routes have a single import for guard + field name.
   Defined in forms-shared.ts because client components need it too. */
export { HONEYPOT_FIELD } from "./forms-shared";

type Bucket = { hits: number[] };

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PER_WINDOW = 5;
/** Hard cap on tracked IPs so a distributed flood cannot grow this unbounded. */
const MAX_TRACKED = 5_000;

const buckets = new Map<string, Bucket>();

/** Drops timestamps outside the window, and the whole entry once it is empty. */
const prune = (now: number): void => {
  for (const [key, bucket] of buckets) {
    bucket.hits = bucket.hits.filter((t) => now - t < WINDOW_MS);
    if (bucket.hits.length === 0) buckets.delete(key);
  }
};

export type GuardResult =
  | { ok: true }
  | { ok: false; status: 400 | 429; error: string };

/**
 * Returns the caller's IP from the proxy header, or "" when it cannot be
 * determined. Azure App Service and Front Door both set x-forwarded-for; the
 * left-most entry is the client.
 */
export const clientIp = (req: Request): string =>
  (req.headers.get("x-forwarded-for") ?? "").split(",")[0]!.trim();

/**
 * Honeypot + rate limit. Call once per submission, before writing anything.
 *
 * `honeypotValue` is whatever arrived in the HONEYPOT_FIELD field — JSON bodies
 * and multipart bodies read it differently, so the caller extracts it.
 */
export async function guardSubmission(
  req: Request,
  honeypotValue: unknown,
): Promise<GuardResult> {
  // A real browser leaves this empty: it is visually hidden and aria-hidden,
  // and no autofill targets it. Anything here is automation.
  if (typeof honeypotValue === "string" && honeypotValue.trim() !== "") {
    return { ok: false, status: 400, error: "Submission rejected" };
  }

  const ip = clientIp(req);
  // No IP means no key to count against — let it through rather than blocking
  // every submitter behind a proxy that strips the header.
  if (!ip) return { ok: true };

  const now = Date.now();
  prune(now);

  if (buckets.size >= MAX_TRACKED && !buckets.has(await sha256(ip))) {
    return { ok: true }; // fail open rather than reject a real submitter
  }

  // Hashed so the in-memory structure never holds a raw IP, matching how the
  // submission rows already store ipHash.
  const key = await sha256(ip);
  const bucket = buckets.get(key) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((t) => now - t < WINDOW_MS);

  if (bucket.hits.length >= MAX_PER_WINDOW) {
    buckets.set(key, bucket);
    return {
      ok: false,
      status: 429,
      error: "Too many submissions. Please try again in a few minutes.",
    };
  }

  bucket.hits.push(now);
  buckets.set(key, bucket);
  return { ok: true };
}

/** Test seam — resets the window so suites don't leak counts into each other. */
export const __resetRateLimit = (): void => buckets.clear();

/**
 * The 400 JSON shape every form route returns. Was defined three times, once
 * per route, with the same body each time.
 */
export const bad = (message: string): Response =>
  Response.json({ error: message }, { status: 400 });

/**
 * Hashed caller IP for storing on a submission row, or undefined when the
 * proxy did not give us one. Replaces the same two lines repeated in four
 * routes, each re-implementing the x-forwarded-for split.
 */
export async function hashedClientIp(
  req: Request,
): Promise<string | undefined> {
  const ip = clientIp(req);
  return ip ? await sha256(ip) : undefined;
}
