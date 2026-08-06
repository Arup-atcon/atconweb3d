/**
 * LOCAL DEV ONLY — mints a payload-token cookie for a dev admin user so the
 * admin UI can be exercised without the Entra round-trip (UI work, Playwright
 * audits). Needs DATABASE_URI + PAYLOAD_SECRET, i.e. someone who already owns
 * the instance. Never deploy-relevant: it only prints a cookie string.
 *
 *   npx tsx --env-file=.env.local scripts/dev-token.ts
 */
import { getFieldsToSign, getPayload, jwtSign } from "payload";
import { generatePayloadCookie } from "payload";
import config from "../src/payload.config";

const EMAIL = "dev@atconglobal.com";

async function run() {
  const payload = await getPayload({ config });

  const existing = await payload.find({
    collection: "users",
    where: { email: { equals: EMAIL } },
    limit: 1,
    overrideAccess: true,
  });
  const user =
    existing.docs[0] ??
    (await payload.create({
      collection: "users",
      data: {
        email: EMAIL,
        role: "admin",
        // Local strategy is disabled; password is unused but required by types.
        password: crypto.randomUUID(),
      } as never,
      overrideAccess: true,
    }));

  const usersAuth = payload.collections.users.config.auth;
  const fieldsToSign = getFieldsToSign({
    collectionConfig: payload.collections.users.config,
    email: EMAIL,
    user: { ...user, collection: "users" } as never,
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
  });
  console.log(JSON.stringify({ token, cookie }));
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
