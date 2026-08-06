import { getPayload } from "payload";
import config from "../src/payload.config.ts";

async function main() {
  const payload = await getPayload({ config });
  console.log("[ok] Payload initialized (PAYLOAD_DB_PUSH schema push applied)");
  try {
    const s = await payload.findGlobal({ slug: "site-settings", depth: 0 });
    console.log("[ok] site-settings readable id=", s?.id);
    console.log("[ok] header keys:", Object.keys(s?.header ?? {}));
    console.log("[ok] footer keys:", Object.keys(s?.footer ?? {}));
    console.log("[ok] notFound keys:", Object.keys(s?.notFound ?? {}));
    console.log("[ok] chatbot keys:", Object.keys(s?.chatbot ?? {}));
    console.log("[ok] notifications keys:", Object.keys(s?.notifications ?? {}));
    console.log("[ok] analytics keys:", Object.keys(s?.analytics ?? {}));
  } catch (e) {
    console.error("[err] site-settings:", String(e?.message || e).slice(0, 500));
  }
  try {
    const h = await payload.findGlobal({ slug: "home-page", depth: 0 });
    console.log("[ok] home-page wizard keys:", Object.keys(h?.wizard ?? {}));
    console.log("[ok] home-page has extraSections?", Array.isArray(h?.extraSections));
  } catch (e) {
    console.error("[err] home-page:", String(e?.message || e).slice(0, 500));
  }
  process.exit(0);
}
main().catch((e) => {
  console.error("[fatal]", e);
  process.exit(1);
});
