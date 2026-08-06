/**
 * Microsoft Entra ID (Azure AD) OAuth2 / OIDC helpers — the CMS admin's sole
 * login mechanism. Authorization-code flow with PKCE against a single-tenant
 * app registration (atcon-website-cms-web).
 *
 * Flow:
 *   /api/auth/entra/login    → build authorize URL (state + PKCE), redirect to MS
 *   /api/auth/entra/callback → exchange code, validate id_token, match a
 *                              pre-approved Payload user, mint payload-token
 *
 * Email/password login is disabled (see collections/Users.ts) — Entra is the
 * only way in.
 */
import { createHash, randomBytes } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";

const TENANT_ID = process.env.ENTRA_TENANT_ID ?? "";
const CLIENT_ID = process.env.ENTRA_CLIENT_ID ?? "";
const CLIENT_SECRET = process.env.ENTRA_CLIENT_SECRET ?? "";

/** Microsoft identity platform v2 endpoints, scoped to our single tenant. */
const AUTHORITY = `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0`;
export const AUTHORIZE_ENDPOINT = `${AUTHORITY}/authorize`;
export const TOKEN_ENDPOINT = `${AUTHORITY}/token`;

/**
 * v2 id_token issuer + signing keys for our tenant. We verify the JWKS
 * signature on every token (see verifyIdToken) rather than trusting the TLS
 * channel alone — defence against a compromised/mis-issued token.
 */
const ISSUER = `https://login.microsoftonline.com/${TENANT_ID}/v2.0`;
const JWKS = createRemoteJWKSet(
  new URL(`https://login.microsoftonline.com/${TENANT_ID}/discovery/v2.0/keys`),
);

/** openid+profile+email give us the identity claims; no Graph call needed. */
const SCOPES = "openid profile email";

/** Path Entra redirects back to. Must match a registered Redirect URI exactly. */
export const CALLBACK_PATH = "/api/auth/entra/callback";

export const entraConfigured = Boolean(TENANT_ID && CLIENT_ID && CLIENT_SECRET);

/**
 * Absolute redirect URI. Pinned to NEXT_PUBLIC_SERVER_URL when set (production
 * correctness — Azure validates this exactly), else derived from the request
 * origin (convenient for localhost / preview).
 */
export function redirectUri(req: Request): string {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL ?? new URL(req.url).origin).replace(/\/$/, "");
  return `${base}${CALLBACK_PATH}`;
}

const base64url = (buf: Buffer) =>
  buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Opaque, URL-safe random token for state / PKCE verifier. */
export const randomToken = (bytes = 32) => base64url(randomBytes(bytes));

/** S256 PKCE challenge for a given verifier. */
export const pkceChallenge = (verifier: string) =>
  base64url(createHash("sha256").update(verifier).digest());

/** Build the Microsoft authorize URL the browser is redirected to. */
export function buildAuthorizeUrl(args: {
  redirectUri: string;
  state: string;
  codeChallenge: string;
  nonce: string;
}): string {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "code",
    redirect_uri: args.redirectUri,
    response_mode: "query",
    scope: SCOPES,
    state: args.state,
    // Replay protection: echoed back inside the id_token and checked in
    // verifyIdToken against the value we stored in a cookie.
    nonce: args.nonce,
    code_challenge: args.codeChallenge,
    code_challenge_method: "S256",
    // Single-tenant app already blocks foreign tenants; this just hides the
    // "pick an account" chrome for consumer accounts.
    prompt: "select_account",
  });
  return `${AUTHORIZE_ENDPOINT}?${params.toString()}`;
}

type TokenResponse = { id_token?: string; error?: string; error_description?: string };

/** Exchange the authorization code for tokens (confidential client + PKCE). */
export async function exchangeCodeForTokens(args: {
  code: string;
  redirectUri: string;
  codeVerifier: string;
}): Promise<TokenResponse> {
  const body = new URLSearchParams({
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    grant_type: "authorization_code",
    code: args.code,
    redirect_uri: args.redirectUri,
    code_verifier: args.codeVerifier,
    scope: SCOPES,
  });

  const res = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  return (await res.json()) as TokenResponse;
}

export type CmsRole = "admin" | "editor" | "viewer";

export type EntraIdentity = {
  email: string;
  name?: string;
  oid?: string;
  /** App Role values from the `roles` claim, e.g. ["CMS.Admin"]. */
  roles: string[];
};

/** Map Entra App Role values to a CMS role (highest privilege wins). */
export function cmsRoleFromEntraRoles(roles: string[]): CmsRole | null {
  if (roles.includes("CMS.Admin")) return "admin";
  if (roles.includes("CMS.Editor")) return "editor";
  if (roles.includes("CMS.Viewer")) return "viewer";
  return null;
}

/**
 * Fully verify the id_token: JWKS signature, issuer, audience, expiry /
 * not-before (with a small clock tolerance) and the replay `nonce`. Unlike the
 * previous decode-only path, this does not assume the TLS channel alone is
 * sufficient — the token's signature is checked against the tenant's published
 * keys. The `aud`/`iss` checks also subsume the old tenant assertion (the
 * issuer URL embeds our tenant id).
 *
 * Returns the caller's identity (incl. App Role claims) or null on any failure.
 */
export async function verifyIdToken(
  idToken: string,
  expectedNonce: string | undefined,
): Promise<EntraIdentity | null> {
  let claims: Record<string, unknown>;
  try {
    const { payload } = await jwtVerify(idToken, JWKS, {
      issuer: ISSUER,
      audience: CLIENT_ID,
      clockTolerance: 60, // seconds — tolerate minor clock skew
    });
    claims = payload as Record<string, unknown>;
  } catch (err) {
    console.error("[entra] id_token verification failed:", (err as Error).message);
    return null;
  }

  // Replay protection: the nonce in the token must match the one we issued.
  if (!expectedNonce || claims.nonce !== expectedNonce) {
    console.error("[entra] id_token nonce mismatch");
    return null;
  }

  // Org accounts expose the address via `email`, falling back to the UPN in
  // `preferred_username`. Normalise to lowercase to match stored users.
  const raw =
    (typeof claims.email === "string" && claims.email) ||
    (typeof claims.preferred_username === "string" && claims.preferred_username) ||
    "";
  const email = raw.trim().toLowerCase();
  if (!email || !email.includes("@")) return null;

  const roles = Array.isArray(claims.roles)
    ? (claims.roles.filter((r): r is string => typeof r === "string"))
    : [];

  return {
    email,
    name: typeof claims.name === "string" ? claims.name : undefined,
    oid: typeof claims.oid === "string" ? claims.oid : undefined,
    roles,
  };
}
