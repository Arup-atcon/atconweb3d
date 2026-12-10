#!/usr/bin/env node
// Kling 4.0 runner (official API). Key: KLING_API_KEY in .env.local — never printed.
//   node motion/kling/kling.mjs i2v <job>          → submits jobs[<job>] from jobs.mjs, waits, saves public/landing/raw/<job>.mp4
//   node motion/kling/kling.mjs status <taskId>
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { jobs } from "./jobs.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const m = readFileSync(resolve(root, ".env.local"), "utf8").match(/^KLING_API_KEY=(.+)$/m);
if (!m) throw new Error("KLING_API_KEY missing in .env.local");
const H = { Authorization: `Bearer ${m[1].trim()}`, "Content-Type": "application/json" };
const API = "https://api-singapore.klingai.com";

async function call(path, body) {
  const r = await fetch(`${API}${path}`, body ? { method: "POST", headers: H, body: JSON.stringify(body) } : { headers: H });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.code !== 0) throw new Error(`${r.status} code=${j.code} ${j.message ?? ""}`);
  return j.data;
}

const b64 = (p) => readFileSync(resolve(root, p)).toString("base64");

async function wait(id) {
  for (;;) {
    const d = await call(`/tasks?task_ids=${id}`);
    const t = Array.isArray(d) ? d[0] : (d.tasks?.[0] ?? d.list?.[0] ?? d);
    process.stdout.write(`  ${t.status}        \r`);
    if (t.status === "succeeded") return t;
    if (t.status === "failed") throw new Error(`task failed: ${t.message ?? ""}`);
    await new Promise((r) => setTimeout(r, 10000));
  }
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "i2v") {
  const job = jobs[arg];
  if (!job) throw new Error(`unknown job ${arg}`);
  const contents = [{ type: "prompt", text: job.prompt }, ...job.frames.map((f) => ({ type: f.type, url: b64(f.path), id: f.id }))];
  const data = await call(`/image-to-video/${job.model ?? "kling-4.0"}`, {
    contents,
    settings: { resolution: job.resolution ?? "1080p", duration: job.duration },
    options: { external_task_id: `${arg}-${Date.now()}`, watermark_info: { enabled: false } },
  });
  console.log(`submitted ${arg}: task ${data.id}`);
  const t = await wait(data.id);
  const url = t.outputs?.[0]?.url ?? t.task_result?.videos?.[0]?.url;
  if (!url) throw new Error(`no output url: ${JSON.stringify(Object.keys(t))}`);
  const out = resolve(root, `public/landing/raw/${arg}.mp4`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(await (await fetch(url)).arrayBuffer()));
  console.log(`saved ${out}  usage=${JSON.stringify(t.usage ?? {})}`);
} else if (cmd === "status") {
  console.log(JSON.stringify(await call(`/tasks?task_ids=${arg}`), null, 1).slice(0, 1500));
}
