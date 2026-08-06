/**
 * Form constants and validation shared by the browser and the server.
 *
 * Deliberately dependency-free so a client component can import it without
 * dragging server-only code into the bundle. The rate limiter in `form-guard.ts`
 * needs `crypto` and holds process-wide state, so anything a form component
 * needs lives here instead and `form-guard` imports from this file.
 *
 * Before this existed, `EMAIL_RE` was copy-pasted into seven files and the
 * client forms imported `form-guard` directly — which shipped the limiter's Map
 * and a crypto import to the browser for the sake of one string constant.
 */

/** Name of the honeypot input. Reads as plausible to a bot filling everything. */
export const HONEYPOT_FIELD = "website";

/**
 * Pragmatic email shape check: one @, no spaces, a dot in the domain.
 *
 * Not RFC 5322 — that grammar admits addresses no mail provider accepts and
 * rejecting a real customer's address is far worse than accepting one that
 * bounces. The authoritative check is whether mail to it is delivered.
 */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (value: unknown): boolean =>
  typeof value === "string" && EMAIL_RE.test(value.trim());
