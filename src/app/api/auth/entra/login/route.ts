/**
 * GET /api/auth/entra/login
 * Kicks off the Entra ID authorization-code flow: mints a CSRF `state` and a
 * PKCE verifier, stores both in short-lived httpOnly cookies, then redirects
 * the browser to Microsoft's authorize endpoint.
 */
import { NextResponse } from "next/server";
import {
  buildAuthorizeUrl,
  entraConfigured,
  pkceChallenge,
  randomToken,
  redirectUri,
} from "@/lib/entra";

export const dynamic = "force-dynamic";

// State / PKCE cookies only need to survive the redirect round-trip.
const TRANSIENT_MAX_AGE = 600; // 10 minutes

export async function GET(req: Request) {
  if (!entraConfigured) {
    return NextResponse.json(
      { error: "Entra ID login is not configured on this server." },
      { status: 503 },
    );
  }

  const state = randomToken();
  const codeVerifier = randomToken();
  const codeChallenge = pkceChallenge(codeVerifier);
  const nonce = randomToken();

  const url = buildAuthorizeUrl({
    redirectUri: redirectUri(req),
    state,
    codeChallenge,
    nonce,
  });

  const res = NextResponse.redirect(url);
  const secure = new URL(req.url).protocol === "https:";
  // Lax (not Strict) so the cookies are returned on Microsoft's top-level GET
  // redirect back to our callback.
  const opts = {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: TRANSIENT_MAX_AGE,
  };
  res.cookies.set("entra_state", state, opts);
  res.cookies.set("entra_verifier", codeVerifier, opts);
  res.cookies.set("entra_nonce", nonce, opts);
  return res;
}
