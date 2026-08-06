/**
 * End-to-end CMS smoke tests — public site pages + Payload REST API.
 *
 *   npx tsx --env-file=.env.local scripts/e2e-cms.ts
 *   npm run test:cms
 */
const base = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";

type Result = { ok: boolean; detail?: string };

async function check(name: string, fn: () => Promise<Result>) {
  try {
    const r = await fn();
    console.log(r.ok ? "PASS" : "FAIL", name, r.detail || "");
    return r.ok;
  } catch (e) {
    console.log("FAIL", name, (e as Error).message);
    return false;
  }
}

async function main() {
  let pass = 0;
  let fail = 0;
  const t = async (name: string, fn: () => Promise<Result>) => {
    if (await check(name, fn)) pass++;
    else fail++;
  };

  for (const path of [
    "/",
    "/career/",
    "/contact-us/",
    "/insights/",
    "/privacy-policy/",
  ]) {
    await t(`GET ${path}`, async () => {
      const res = await fetch(base + path, { redirect: "follow" });
      const html = await res.text();
      return {
        ok: res.ok && html.length > 500,
        detail: `status=${res.status} bytes=${html.length}`,
      };
    });
  }

  for (const g of [
    "site-settings",
    "home-page",
    "career-page",
    "contact-page",
    "insights-page",
    "privacy-policy",
  ]) {
    await t(`API globals/${g}`, async () => {
      const res = await fetch(`${base}/api/globals/${g}/`);
      const j = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      const keys = Object.keys(j);
      return {
        ok: res.ok && keys.length > 2 && !("errors" in j),
        detail: `status=${res.status} keys=${keys.slice(0, 6).join(",")}`,
      };
    });
  }

  for (const c of [
    "testimonials",
    "case-studies",
    "jobs",
    "resources",
    "insights",
    "authors",
    "media",
  ]) {
    await t(`API ${c}`, async () => {
      const res = await fetch(`${base}/api/${c}?limit=5&depth=0`);
      const j = (await res.json().catch(() => ({}))) as {
        docs?: Array<{ _status?: string }>;
      };
      const docs = j.docs || [];
      const leaked = docs.some((d) => d._status && d._status !== "published");
      return {
        ok: res.ok && !leaked,
        detail: `status=${res.status} docs=${docs.length} leaked=${leaked}`,
      };
    });
  }

  await t("unauth draft=true denied on home-page", async () => {
    const res = await fetch(`${base}/api/globals/home-page?draft=true`);
    return {
      ok: res.status === 403 || res.status === 401,
      detail: `status=${res.status}`,
    };
  });

  await t("home hero CMS title on page", async () => {
    const [api, page] = await Promise.all([
      fetch(`${base}/api/globals/home-page/`).then((r) => r.json()),
      fetch(`${base}/`).then((r) => r.text()),
    ]);
    const title = String(api?.hero?.title || "").trim();
    return {
      ok: Boolean(title) && page.includes(title.slice(0, 30)),
      detail: title.slice(0, 50),
    };
  });

  await t("insights hero CMS title on page", async () => {
    const [api, page] = await Promise.all([
      fetch(`${base}/api/globals/insights-page/`).then((r) => r.json()),
      fetch(`${base}/insights/`).then((r) => r.text()),
    ]);
    const word = String(api?.hero?.title || "")
      .trim()
      .split(/\s+/)[0];
    return { ok: Boolean(word) && page.includes(word), detail: word };
  });

  await t("privacy title CMS on page", async () => {
    const [api, page] = await Promise.all([
      fetch(`${base}/api/globals/privacy-policy/`).then((r) => r.json()),
      fetch(`${base}/privacy-policy/`).then((r) => r.text()),
    ]);
    const title = String(api?.title || "").trim();
    return {
      ok: Boolean(title) && page.includes(title),
      detail: title,
    };
  });

  await t("career formNote CMS on page", async () => {
    const [api, page] = await Promise.all([
      fetch(`${base}/api/globals/career-page/`).then((r) => r.json()),
      fetch(`${base}/career/`).then((r) => r.text()),
    ]);
    const note = String(api?.formNote || "").trim();
    const snippet = note.slice(0, 18);
    return {
      ok: !snippet || page.includes(snippet),
      detail: snippet,
    };
  });

  await t("analytics config on site-settings", async () => {
    const j = await fetch(`${base}/api/globals/site-settings/`).then((r) =>
      r.json(),
    );
    return {
      ok: Boolean(j?.analytics) && "plausibleEnabled" in (j.analytics || {}),
      detail: JSON.stringify(j.analytics || {}).slice(0, 100),
    };
  });

  await t("POST /api/track", async () => {
    const res = await fetch(`${base}/api/track`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path: "/e2e-cms", referrer: "" }),
    });
    return { ok: res.status === 204 || res.ok, detail: `status=${res.status}` };
  });

  await t("admin login", async () => {
    const res = await fetch(`${base}/admin/login`, { redirect: "follow" });
    return { ok: res.ok, detail: `status=${res.status}` };
  });

  console.log("\n==== SUMMARY ====", { pass, fail, base });
  process.exit(fail ? 1 : 0);
}

main();
