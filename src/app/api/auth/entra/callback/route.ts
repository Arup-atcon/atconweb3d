/**
 * GET /api/auth/entra/callback
 * Microsoft redirects here with `code` + `state`. We verify the CSRF state,
 * exchange the code (PKCE) and validate the id_token.
 *
 * Access is granted by Entra App Role assignment, so a valid CMS.Admin /
 * CMS.Editor / CMS.Viewer claim IS the grant: the Payload user is
 * auto-provisioned on first login and their role is re-synced from the token on
 * every login (Entra is the single source of truth — no separate allowlist).
 * A token carrying no CMS.* role is admitted only if the account was already
 * provisioned (legacy rollout fallback), never for a brand-new account.
 *
 * On success we mint Payload's standard `payload-token` JWT cookie and land
 * on /admin.
 */
import { NextResponse, type NextRequest } from "next/server";
import { getFieldsToSign, getPayload, jwtSign } from "payload";
import { generatePayloadCookie } from "payload/shared";
import config from "@payload-config";
import {
  cmsRoleFromEntraRoles,
  entraConfigured,
  exchangeCodeForTokens,
  redirectUri,
  verifyIdToken,
} from "@/lib/entra";

export const dynamic = "force-dynamic";

/** Bounce back to the admin login with a short error code the UI can show. */
function loginError(req: NextRequest, code: string) {
  const base = (
    process.env.NEXT_PUBLIC_SERVER_URL ?? new URL(req.url).origin
  ).replace(/\/$/, "");
  const res = NextResponse.redirect(
    `${base}/admin/login?error=${encodeURIComponent(code)}`,
  );
  // Tidy up the transient flow cookies regardless of outcome.
  res.cookies.delete("entra_state");
  res.cookies.delete("entra_verifier");
  res.cookies.delete("entra_nonce");
  return res;
}

export async function GET(req: NextRequest) {
  if (!entraConfigured) return loginError(req, "not-configured");

  const url = new URL(req.url);
  const params = url.searchParams;

  // Microsoft surfaced an error (consent denied, bad config, etc.).
  if (params.get("error")) {
    console.error(
      "[entra] authorize error:",
      params.get("error"),
      params.get("error_description"),
    );
    return loginError(req, "entra-error");
  }

  const code = params.get("code");
  const returnedState = params.get("state");
  const expectedState = req.cookies.get("entra_state")?.value;
  const codeVerifier = req.cookies.get("entra_verifier")?.value;

  // CSRF: the state echoed by Microsoft must match the one we issued.
  if (
    !code ||
    !returnedState ||
    !expectedState ||
    returnedState !== expectedState ||
    !codeVerifier
  ) {
    return loginError(req, "bad-state");
  }

  // 1. Authorization code → tokens.
  const tokens = await exchangeCodeForTokens({
    code,
    redirectUri: redirectUri(req),
    codeVerifier,
  });
  if (!tokens.id_token) {
    console.error(
      "[entra] token exchange failed:",
      tokens.error,
      tokens.error_description,
    );
    return loginError(req, "token-exchange");
  }

  // 2. Fully verify the id_token (JWKS signature + iss/aud/exp/nbf + nonce) and
  //    extract the identity, including Entra App Role claims.
  const expectedNonce = req.cookies.get("entra_nonce")?.value;
  const identity = await verifyIdToken(tokens.id_token, expectedNonce);
  if (!identity) return loginError(req, "invalid-token");

  // 3. Authorize from the Entra App Role. The enterprise app requires
  //    assignment, so a valid CMS.* role IS the access grant: we provision the
  //    Payload user on first login and keep their role in sync on every login.
  //    Entra is the single source of truth — no separate allowlist to maintain.
  const payload = await getPayload({ config });
  const claimRole = cmsRoleFromEntraRoles(identity.roles);

  const matchUser = () =>
    payload.find({
      collection: "users",
      where: { email: { equals: identity.email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      showHiddenFields: true,
    });

  let user;
  if (claimRole) {
    user = (await matchUser()).docs[0];
    if (!user) {
      user = await payload.create({
        collection: "users",
        data: { email: identity.email, role: claimRole },
        overrideAccess: true,
      });
      console.info(
        `[entra] auto-provisioned ${identity.email} as ${claimRole}`,
      );
    } else if (user.role !== claimRole) {
      user = await payload.update({
        collection: "users",
        id: user.id,
        data: { role: claimRole },
        overrideAccess: true,
      });
      console.info(
        `[entra] reconciled role for ${identity.email} -> ${claimRole}`,
      );
    }
  } else {
    // Transition fallback: token carries no CMS App Role. Allow only if the
    // account was already provisioned (legacy users during rollout); never let
    // an unassigned/unroled account in. Remove this branch once every active
    // user has logged in under an App Role.
    user = (await matchUser()).docs[0];
    if (!user) {
      console.warn(
        `[entra] rejected login: no CMS role and not provisioned: ${identity.email}`,
      );
      return loginError(req, "not-authorized");
    }
    console.warn(
      `[entra] legacy login (no role claim) for provisioned account: ${identity.email}`,
    );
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

  const base = (process.env.NEXT_PUBLIC_SERVER_URL ?? url.origin).replace(
    /\/$/,
    "",
  );
  const res = NextResponse.redirect(`${base}/admin`);
  // IMPORTANT: every cookie mutation goes through `headers.append` here. Mixing
  // a raw `headers.append("Set-Cookie", …)` with `res.cookies.delete(…)` makes
  // Next re-serialize the Set-Cookie header from its own parsed map and silently
  // DROP the manually-appended payload-token — so login looked like it worked but
  // the browser never got the auth cookie. Expire the transient cookies inline.
  res.headers.append("Set-Cookie", cookie);
  res.headers.append(
    "Set-Cookie",
    "entra_state=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax",
  );
  res.headers.append(
    "Set-Cookie",
    "entra_verifier=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax",
  );
  res.headers.append(
    "Set-Cookie",
    "entra_nonce=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax",
  );
  return res;
}
