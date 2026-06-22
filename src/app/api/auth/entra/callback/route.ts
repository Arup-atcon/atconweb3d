/**
 * GET /api/auth/entra/callback
 * Microsoft redirects here with `code` + `state`. We verify the CSRF state,
 * exchange the code (PKCE), validate the id_token, and resolve the Payload user
 * for the resulting email — auto-provisioning it on first login. Access is gated
 * upstream by Entra (the app registration requires assignment), so anyone who
 * reaches here with a verified token is authorized. On success we mint Payload's
 * standard `payload-token` JWT cookie and land on /admin.
 */
import { NextResponse, type NextRequest } from "next/server";
import { getFieldsToSign, getPayload, jwtSign } from "payload";
import { generatePayloadCookie } from "payload/shared";
import config from "@payload-config";
import {
  entraConfigured,
  exchangeCodeForTokens,
  identityFromIdToken,
  redirectUri,
} from "@/lib/entra";

export const dynamic = "force-dynamic";

/** Bounce back to the admin login with a short error code the UI can show. */
function loginError(req: NextRequest, code: string) {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL ?? new URL(req.url).origin).replace(/\/$/, "");
  const res = NextResponse.redirect(`${base}/admin/login?error=${encodeURIComponent(code)}`);
  // Tidy up the transient flow cookies regardless of outcome.
  res.cookies.delete("entra_state");
  res.cookies.delete("entra_verifier");
  return res;
}

export async function GET(req: NextRequest) {
  if (!entraConfigured) return loginError(req, "not-configured");

  const url = new URL(req.url);
  const params = url.searchParams;

  // Microsoft surfaced an error (consent denied, bad config, etc.).
  if (params.get("error")) {
    console.error("[entra] authorize error:", params.get("error"), params.get("error_description"));
    return loginError(req, "entra-error");
  }

  const code = params.get("code");
  const returnedState = params.get("state");
  const expectedState = req.cookies.get("entra_state")?.value;
  const codeVerifier = req.cookies.get("entra_verifier")?.value;

  // CSRF: the state echoed by Microsoft must match the one we issued.
  if (!code || !returnedState || !expectedState || returnedState !== expectedState || !codeVerifier) {
    return loginError(req, "bad-state");
  }

  // 1. Authorization code → tokens.
  const tokens = await exchangeCodeForTokens({
    code,
    redirectUri: redirectUri(req),
    codeVerifier,
  });
  if (!tokens.id_token) {
    console.error("[entra] token exchange failed:", tokens.error, tokens.error_description);
    return loginError(req, "token-exchange");
  }

  // 2. Validate id_token (audience + tenant) and extract the email.
  const identity = identityFromIdToken(tokens.id_token);
  if (!identity) return loginError(req, "invalid-token");

  // 3. Resolve the Payload user, auto-provisioning on first login. Entra's
  //    "assignment required" gate means only people granted access in Entra
  //    ever receive a valid token, so a verified identity here is authorized —
  //    we create the user record instead of rejecting. No manual DB allowlist.
  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "users",
    where: { email: { equals: identity.email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    showHiddenFields: true,
  });
  let user = found.docs[0];
  if (!user) {
    user = await payload.create({
      collection: "users",
      data: { email: identity.email },
      overrideAccess: true,
    });
    console.info(`[entra] auto-provisioned account on first login: ${identity.email}`);
  }

  // 4. Mint Payload's standard JWT cookie so the rest of the admin (me /
  //    logout / access control) works natively. JWTAuthentication (wired as a
  //    custom strategy in collections/Users.ts) verifies it on each request.
  const usersAuth = payload.collections.users.config.auth;
  const fieldsToSign = getFieldsToSign({
    collectionConfig: payload.collections.users.config,
    email: identity.email,
    user,
  });
  const { token } = await jwtSign({
    fieldsToSign,
    secret: payload.secret,
    tokenExpiration: usersAuth.tokenExpiration,
  });

  const cookie = generatePayloadCookie({
    collectionAuthConfig: usersAuth,
    cookiePrefix: payload.config.cookiePrefix,
    token,
  }) as string;

  const base = (process.env.NEXT_PUBLIC_SERVER_URL ?? url.origin).replace(/\/$/, "");
  const res = NextResponse.redirect(`${base}/admin`);
  // IMPORTANT: every cookie mutation goes through `headers.append` here. Mixing
  // a raw `headers.append("Set-Cookie", …)` with `res.cookies.delete(…)` makes
  // Next re-serialize the Set-Cookie header from its own parsed map and silently
  // DROP the manually-appended payload-token — so login looked like it worked but
  // the browser never got the auth cookie. Expire the transient cookies inline.
  res.headers.append("Set-Cookie", cookie);
  res.headers.append("Set-Cookie", "entra_state=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax");
  res.headers.append("Set-Cookie", "entra_verifier=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax");
  return res;
}
