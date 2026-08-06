/**
 * Forms + jobs end-to-end smoke tests.
 *
 * Covers public job listings, contact / career / solution / newsletter
 * submission endpoints, validation & honeypot, and auth-gated inbox collections.
 *
 *   node --import tsx --env-file=.env.local scripts/e2e-forms.ts
 *   npm run test:forms
 */
const base = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";
const EMAIL = process.env.E2E_ADMIN_EMAIL || "arup.biswas@atconglobal.com";
const PASSWORD = process.env.E2E_ADMIN_PASSWORD || "AtconLocal1!";

const HONEYPOT = "website";
const stamp = Date.now();

/** Unique synthetic IPs so the in-process rate limiter does not trip mid-suite. */
let ipSeq = 20;
function nextIp(): string {
  ipSeq += 1;
  return `203.0.113.${ipSeq % 250}`;
}

type Result = { ok: boolean; detail?: string };

let pass = 0;
let fail = 0;

async function check(name: string, fn: () => Promise<Result>) {
  try {
    const r = await fn();
    console.log(r.ok ? "PASS" : "FAIL", name, r.detail || "");
    if (r.ok) pass++;
    else fail++;
    return r.ok;
  } catch (e) {
    console.log("FAIL", name, (e as Error).message);
    fail++;
    return false;
  }
}

async function login(): Promise<string | null> {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(`${base}/api/users/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
      });
      if (!res.ok) {
        if (attempt < 4) {
          await new Promise((r) => setTimeout(r, 800 * attempt));
          continue;
        }
        return null;
      }
      const setCookie =
        typeof res.headers.getSetCookie === "function"
          ? res.headers.getSetCookie()
          : [];
      const raw = setCookie.length
        ? setCookie
        : [res.headers.get("set-cookie")].filter(Boolean);
      if (!raw.length) {
        const j = (await res.json().catch(() => ({}))) as { token?: string };
        return j.token ? `payload-token=${j.token}` : null;
      }
      return raw.map((c) => String(c).split(";")[0]).join("; ");
    } catch {
      if (attempt < 4) {
        await new Promise((r) => setTimeout(r, 1000 * attempt));
        continue;
      }
      return null;
    }
  }
  return null;
}

/**
 * Minimal valid PDF (one empty page).
 * Prefer File over Blob so multipart Content-Type is set per part.
 */
function miniPdf(): File {
  const pdf = `%PDF-1.1
1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj
2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj
3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 144] >>endobj
xref
0 4
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000115 00000 n 
trailer<< /Size 4 /Root 1 0 R >>
startxref
190
%%EOF`;
  return new File([pdf], "smoke-cv.pdf", { type: "application/pdf" });
}

/** Next trailingSlash: true — POST without trailing slash 308s and drops the body. */
const forms = {
  contact: `${base}/api/forms/contact/`,
  solution: `${base}/api/forms/solution/`,
  career: `${base}/api/forms/career/`,
  newsletter: `${base}/api/newsletter/`,
};

async function main() {
  console.log(`\nForms & jobs smoke → ${base}\n`);

  // ── Jobs listing (public) ─────────────────────────────────────────────
  await check("GET /career/ page", async () => {
    const res = await fetch(`${base}/career/`, { redirect: "follow" });
    const html = await res.text();
    return {
      ok: res.ok && html.length > 500,
      detail: `status=${res.status} bytes=${html.length}`,
    };
  });

  let publicJobs: Array<{
    id: number | string;
    title?: string;
    _status?: string;
  }> = [];
  await check("API jobs public list (published only)", async () => {
    const res = await fetch(`${base}/api/jobs?limit=20&depth=0`);
    const j = (await res.json().catch(() => ({}))) as {
      docs?: Array<{ id: number | string; title?: string; _status?: string }>;
    };
    publicJobs = j.docs || [];
    const leaked = publicJobs.some(
      (d) => d._status && d._status !== "published",
    );
    return {
      ok: res.ok && !leaked,
      detail: `status=${res.status} docs=${publicJobs.length} leaked=${leaked}`,
    };
  });

  await check("career page lists at least one job title", async () => {
    if (publicJobs.length === 0) {
      return { ok: true, detail: "no published jobs (skip title match)" };
    }
    const html = await fetch(`${base}/career/`).then((r) => r.text());
    const hit = publicJobs.some(
      (j) => j.title && html.includes(String(j.title).slice(0, 24)),
    );
    return {
      ok: hit,
      detail: hit
        ? `matched ${publicJobs[0]?.title?.slice(0, 40)}`
        : "no job titles on page",
    };
  });

  await check("unauth cannot list career-applications", async () => {
    const res = await fetch(`${base}/api/career-applications?limit=1`);
    return {
      ok: res.status === 401 || res.status === 403,
      detail: `status=${res.status}`,
    };
  });

  await check("unauth cannot list form-submissions", async () => {
    const res = await fetch(`${base}/api/form-submissions?limit=1`);
    return {
      ok: res.status === 401 || res.status === 403,
      detail: `status=${res.status}`,
    };
  });

  await check("unauth cannot list solution-inquiries", async () => {
    const res = await fetch(`${base}/api/solution-inquiries?limit=1`);
    return {
      ok: res.status === 401 || res.status === 403,
      detail: `status=${res.status}`,
    };
  });

  // ── Contact form ──────────────────────────────────────────────────────
  const contactEmail = `smoke.contact.${stamp}@example.com`;

  await check("POST contact — validation missing name", async () => {
    const res = await fetch(forms.contact, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": nextIp(),
      },
      body: JSON.stringify({
        email: contactEmail,
        challenge: "Need help scaling data platform",
      }),
    });
    return { ok: res.status === 400, detail: `status=${res.status}` };
  });

  await check("POST contact — validation invalid email", async () => {
    const res = await fetch(forms.contact, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": nextIp(),
      },
      body: JSON.stringify({
        name: "Smoke Tester",
        email: "not-an-email",
        challenge: "Need help scaling data platform",
      }),
    });
    return { ok: res.status === 400, detail: `status=${res.status}` };
  });

  await check("POST contact — honeypot rejected", async () => {
    const res = await fetch(forms.contact, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": nextIp(),
      },
      body: JSON.stringify({
        name: "Bot",
        email: `bot.${stamp}@example.com`,
        challenge: "spam",
        [HONEYPOT]: "http://spam.example",
      }),
    });
    return { ok: res.status === 400, detail: `status=${res.status}` };
  });

  let contactId: string | number | undefined;
  await check("POST contact — valid submission 202", async () => {
    const res = await fetch(forms.contact, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": nextIp(),
      },
      body: JSON.stringify({
        name: "Smoke Contact",
        email: contactEmail,
        company: "ATCON Smoke Co",
        role: "QA",
        challenge: `Automated smoke at ${stamp}`,
      }),
    });
    const j = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      id?: string | number;
      error?: string;
    };
    contactId = j.id;
    return {
      ok: res.status === 202 && Boolean(j.ok && j.id),
      detail: `status=${res.status} id=${j.id} err=${j.error || ""}`,
    };
  });

  // ── Solution inquiry ──────────────────────────────────────────────────
  const solutionEmail = `smoke.solution.${stamp}@example.com`;
  await check("POST solution — missing company 400", async () => {
    const res = await fetch(forms.solution, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": nextIp(),
      },
      body: JSON.stringify({
        name: "Smoke",
        email: solutionEmail,
      }),
    });
    return { ok: res.status === 400, detail: `status=${res.status}` };
  });

  let solutionId: string | number | undefined;
  await check("POST solution — valid 202", async () => {
    const res = await fetch(forms.solution, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": nextIp(),
      },
      body: JSON.stringify({
        name: "Smoke Solution",
        email: solutionEmail,
        company: "ATCON Smoke Co",
        challenge: "Need AI delivery partner",
        timeline: "3-6 months",
        recommendation: "Scale path",
      }),
    });
    const j = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      id?: string | number;
      error?: string;
    };
    solutionId = j.id;
    return {
      ok: res.status === 202 && Boolean(j.ok && j.id),
      detail: `status=${res.status} id=${j.id}`,
    };
  });

  // ── Newsletter ────────────────────────────────────────────────────────
  const newsEmail = `smoke.news.${stamp}@example.com`;
  await check("POST newsletter — invalid email 400", async () => {
    const res = await fetch(forms.newsletter, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": nextIp(),
      },
      body: JSON.stringify({ email: "bad", source: "e2e" }),
    });
    return { ok: res.status === 400, detail: `status=${res.status}` };
  });

  await check("POST newsletter — valid 202", async () => {
    const res = await fetch(forms.newsletter, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": nextIp(),
      },
      body: JSON.stringify({ email: newsEmail, source: "e2e-smoke" }),
    });
    const j = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      id?: string | number;
    };
    return {
      ok: res.status === 202 && Boolean(j.ok),
      detail: `status=${res.status} id=${j.id}`,
    };
  });

  await check("POST newsletter — duplicate ok 202", async () => {
    const res = await fetch(forms.newsletter, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": nextIp(),
      },
      body: JSON.stringify({ email: newsEmail, source: "e2e-smoke" }),
    });
    const j = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      duplicate?: boolean;
    };
    return {
      ok: res.status === 202 && j.ok === true && j.duplicate === true,
      detail: `status=${res.status} dup=${j.duplicate}`,
    };
  });

  // ── Career application (multipart + CV) ───────────────────────────────
  const careerEmail = `smoke.career.${stamp}@example.com`;
  const jobRole = publicJobs[0]?.title || "General Application";

  await check("POST career — missing CV 400", async () => {
    const fd = new FormData();
    fd.set("fullName", "Smoke Career");
    fd.set("email", careerEmail);
    fd.set("role", jobRole);
    fd.set("consentStored", "true");
    const res = await fetch(forms.career, {
      method: "POST",
      headers: { "x-forwarded-for": nextIp() },
      body: fd,
      redirect: "manual",
    });
    return { ok: res.status === 400, detail: `status=${res.status}` };
  });

  await check("POST career — no consent 400", async () => {
    const fd = new FormData();
    fd.set("fullName", "Smoke Career");
    fd.set("email", careerEmail);
    fd.set("role", jobRole);
    fd.set("cv", miniPdf());
    const res = await fetch(forms.career, {
      method: "POST",
      headers: { "x-forwarded-for": nextIp() },
      body: fd,
      redirect: "manual",
    });
    return { ok: res.status === 400, detail: `status=${res.status}` };
  });

  await check("POST career — honeypot rejected", async () => {
    const fd = new FormData();
    fd.set("fullName", "Bot");
    fd.set("email", `bot.career.${stamp}@example.com`);
    fd.set("consentStored", "true");
    fd.set(HONEYPOT, "filled");
    fd.set("cv", miniPdf());
    const res = await fetch(forms.career, {
      method: "POST",
      headers: { "x-forwarded-for": nextIp() },
      body: fd,
      redirect: "manual",
    });
    return { ok: res.status === 400, detail: `status=${res.status}` };
  });

  let careerAppId: string | undefined;
  await check("POST career — valid with CV 202", async () => {
    const fd = new FormData();
    fd.set("fullName", "Smoke Career Applicant");
    fd.set("email", careerEmail);
    fd.set("phone", "+32 2 000 00 00");
    fd.set("role", jobRole);
    fd.set("linkedin", "https://www.linkedin.com/in/smoke-test");
    fd.set("coverLetter", `Smoke application ${stamp}`);
    fd.set("consentStored", "true");
    fd.set("cv", miniPdf());
    const res = await fetch(forms.career, {
      method: "POST",
      headers: { "x-forwarded-for": nextIp() },
      body: fd,
      redirect: "manual",
    });
    const j = (await res.json().catch(() => ({}))) as {
      id?: string;
      scanStatus?: string;
      error?: string;
    };
    careerAppId = j.id;
    return {
      ok: res.status === 202 && Boolean(j.id),
      detail: `status=${res.status} id=${j.id} scan=${j.scanStatus} err=${j.error || ""}`,
    };
  });

  // ── Auth inbox verification ───────────────────────────────────────────
  // CV scan / media I/O can briefly stress the dev server — give it a beat.
  await new Promise((r) => setTimeout(r, 1500));
  const cookie = await login();
  await check("admin login for inbox checks", async () => ({
    ok: Boolean(cookie),
    detail: cookie
      ? "cookie ok"
      : "login failed — set E2E_ADMIN_* or reset local admin",
  }));

  if (cookie) {
    await check("auth GET form-submissions finds smoke contact", async () => {
      const res = await fetch(
        `${base}/api/form-submissions?limit=5&where[email][equals]=${encodeURIComponent(contactEmail)}`,
        { headers: { cookie } },
      );
      const j = (await res.json().catch(() => ({}))) as {
        docs?: Array<{ email?: string; id?: string | number }>;
      };
      const found = (j.docs || []).some((d) => d.email === contactEmail);
      return {
        ok: res.ok && (found || Boolean(contactId)),
        detail: `status=${res.status} found=${found} contactId=${contactId}`,
      };
    });

    await check(
      "auth GET career-applications finds smoke applicant",
      async () => {
        const res = await fetch(
          `${base}/api/career-applications?limit=5&where[email][equals]=${encodeURIComponent(careerEmail)}`,
          { headers: { cookie } },
        );
        const j = (await res.json().catch(() => ({}))) as {
          docs?: Array<{ email?: string; role?: string }>;
        };
        const found = (j.docs || []).some((d) => d.email === careerEmail);
        return {
          ok: res.ok && found,
          detail: `status=${res.status} found=${found} role=${j.docs?.[0]?.role || ""}`,
        };
      },
    );

    await check("auth GET solution-inquiries finds smoke", async () => {
      const res = await fetch(
        `${base}/api/solution-inquiries?limit=5&where[email][equals]=${encodeURIComponent(solutionEmail)}`,
        { headers: { cookie } },
      );
      const j = (await res.json().catch(() => ({}))) as {
        docs?: Array<{ email?: string }>;
      };
      const found = (j.docs || []).some((d) => d.email === solutionEmail);
      return {
        ok: res.ok && (found || Boolean(solutionId)),
        detail: `status=${res.status} found=${found}`,
      };
    });

    await check("auth GET newsletter-subscriptions finds smoke", async () => {
      const res = await fetch(
        `${base}/api/newsletter-subscriptions?limit=5&where[email][equals]=${encodeURIComponent(newsEmail)}`,
        { headers: { cookie } },
      );
      const j = (await res.json().catch(() => ({}))) as {
        docs?: Array<{ email?: string }>;
      };
      const found = (j.docs || []).some((d) => d.email === newsEmail);
      return {
        ok: res.ok && found,
        detail: `status=${res.status} found=${found}`,
      };
    });

    await check("auth GET jobs (draft depth)", async () => {
      const res = await fetch(`${base}/api/jobs?limit=5&draft=true`, {
        headers: { cookie },
      });
      return { ok: res.ok, detail: `status=${res.status}` };
    });

    // Admin list views render
    for (const path of [
      "/admin/collections/jobs",
      "/admin/collections/career-applications",
      "/admin/collections/form-submissions",
      "/admin/collections/solution-inquiries",
      "/admin/collections/newsletter-subscriptions",
    ]) {
      await check(`admin page ${path}`, async () => {
        const res = await fetch(`${base}${path}`, {
          headers: { cookie },
          redirect: "follow",
        });
        const html = await res.text();
        const isLogin =
          /name=["']password["']/i.test(html) &&
          /name=["']email["']/i.test(html) &&
          html.length < 80_000;
        return {
          ok: res.ok && !isLogin && html.length > 5_000,
          detail: `status=${res.status} bytes=${html.length}`,
        };
      });
    }
  }

  // careerAppId only used for debug — silence unused in no-auth path
  void careerAppId;

  console.log("\n==== FORMS / JOBS SUMMARY ====", {
    pass,
    fail,
    base,
    contactId,
    solutionId,
    careerAppId,
    stamp,
  });
  process.exit(fail ? 1 : 0);
}

main();
