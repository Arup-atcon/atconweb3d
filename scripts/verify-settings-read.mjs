import { getPayload } from "payload";
import config from "../src/payload.config.ts";

const p = await getPayload({ config });
const s = await p.findGlobal({ slug: "site-settings", depth: 0 });
console.log("[ok] site-settings id", s.id);
console.log("[ok] header", Object.keys(s.header || {}));
console.log("[ok] footer", Object.keys(s.footer || {}));
console.log("[ok] notFound", s.notFound);
console.log("[ok] chatbot", s.chatbot);
console.log("[ok] analytics cookie keys present", {
  body: s.analytics?.cookieBannerBody !== undefined,
  accept: s.analytics?.cookieAcceptLabel !== undefined,
});
console.log(
  "[ok] notifications recipients",
  s.notifications?.formNotifyTo?.length ?? 0,
);
const h = await p.findGlobal({ slug: "home-page", depth: 0 });
console.log("[ok] home wizard keys", Object.keys(h.wizard || {}));
process.exit(0);
