/**
 * LOCAL ONLY — set a known password on the existing admin user.
 *   npx tsx --env-file=.env.local scripts/reset-local-admin.ts
 */
import { getPayload } from "payload";
import config from "../src/payload.config";

const EMAIL = "arup.biswas@atconglobal.com";
const PASSWORD = "AtconLocal1!";

async function main() {
  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "users",
    where: { email: { equals: EMAIL } },
    limit: 1,
    overrideAccess: true,
  });
  if (!found.docs[0]) {
    await payload.create({
      collection: "users",
      data: { email: EMAIL, password: PASSWORD, role: "admin" },
      overrideAccess: true,
    });
    console.log("created user");
  } else {
    await payload.update({
      collection: "users",
      id: found.docs[0].id,
      data: { password: PASSWORD },
      overrideAccess: true,
    });
    console.log("updated password");
  }
  const login = await payload.login({
    collection: "users",
    data: { email: EMAIL, password: PASSWORD },
  });
  console.log(
    JSON.stringify({
      ok: Boolean(login?.user),
      email: EMAIL,
      password: PASSWORD,
      admin: "http://localhost:3000/admin",
    }),
  );
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
