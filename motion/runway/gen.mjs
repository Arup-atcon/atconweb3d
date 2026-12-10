#!/usr/bin/env node
// Runway API runner. Key is read from ../../.env.local (RUNWAYML_API_SECRET), never printed.
// Usage:
//   node motion/runway/gen.mjs balance
//   node motion/runway/gen.mjs still s2 [--model gemini_image3.1_flash] [--n 2]   → motion/runway/out/s2-still-<i>.png
//   node motion/runway/gen.mjs video s2 --first <png> [--last <png>] [--model veo3.1] [--dur 8]  → public/landing/raw/s2.mp4
import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { shots, images } from "./shots.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const env = readFileSync(resolve(root, ".env.local"), "utf8").match(/^RUNWAYML_API_SECRET=(.+)$/m);
if (!env) throw new Error("RUNWAYML_API_SECRET missing in .env.local");
const KEY = env[1].trim();
const API = "https://api.dev.runwayml.com/v1";
const NEG = "sculpture falling, sculpture moving, objects passing through each other, text, letters, words, watermark, logo text, subtitles, cuts, scene change, jump cut, jitter, flicker, morphing, warped faces, extra fingers, deformed hands, distorted limbs, low quality, oversaturated, dark, night";
const H = { Authorization: `Bearer ${KEY}`, "X-Runway-Version": "2024-11-06", "Content-Type": "application/json" };

const [cmd, shotId, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : d; };
// Runway caps data URIs at 5 MB: big PNGs are sent as q92 JPEG copies.
const dataUri = (p) => {
  if (statSync(p).size > 3.5e6) {
    const j = p.replace(/\.png$/, ".jpg");
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "92", p, "--out", j], { stdio: "ignore" });
    p = j;
  }
  return `data:image/${extname(p).slice(1).replace("jpg", "jpeg")};base64,${readFileSync(p).toString("base64")}`;
};
const extraRefs = () => rest.flatMap((v, i) => rest[i - 1] === "--refimg" ? [{ uri: dataUri(resolve(v.split(":")[0])), tag: v.split(":")[1], subject: "object" }] : []);

async function api(path, body) {
  const r = await fetch(`${API}${path}`, body ? { method: "POST", headers: H, body: JSON.stringify(body) } : { headers: H });
  const j = await r.json();
  if (!r.ok) throw new Error(`${r.status} ${JSON.stringify(j)}`);
  return j;
}
async function waitTask(id) {
  for (;;) {
    const t = await api(`/tasks/${id}`);
    if (t.status === "SUCCEEDED") return t;
    if (["FAILED", "CANCELLED"].includes(t.status)) throw new Error(`task ${id} ${t.status}: ${t.failure ?? ""} ${t.failureCode ?? ""}`);
    process.stdout.write(`  ${t.status}${t.progress != null ? ` ${Math.round(t.progress * 100)}%` : ""}\r`);
    await new Promise((r) => setTimeout(r, 5000));
  }
}
async function save(url, out) {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(await (await fetch(url)).arrayBuffer()));
  console.log(`saved ${out}`);
}

if (cmd === "balance") {
  console.log("creditBalance:", (await api("/organization")).creditBalance);
} else if (cmd === "still") {
  const s = shots[shotId];
  const which = opt("which", "still"); // still | end
  const n = Number(opt("n", 1));
  const refs = [...extraRefs(), ...(s.ref ? [{ uri: dataUri(resolve(root, "motion/flow-refs/atcon-mark-ref.png")), tag: "atcon", subject: "object" }] : [])];
  for (let i = 1; i <= n; i++) {
    const task = await api("/text_to_image", {
      model: opt("model", "gemini_image3.1_flash"),
      promptText: s[which],
      ratio: opt("ratio", "2752:1536"), // 2K 16:9-ish, 11 cr
      ...(refs.length ? { referenceImages: refs } : {}),
    });
    const t = await waitTask(task.id);
    await save(t.output[0], resolve(here, `out/${shotId}-${which}-${opt("tag", "v")}${i}.png`));
  }
} else if (cmd === "img") {
  // node gen.mjs img <key> [--ratio 1344:768] → public/landing/img/<key>.png
  const task = await api("/text_to_image", { model: "gemini_image3.1_flash", promptText: images[shotId], ratio: opt("ratio", "2752:1536") });
  const t = await waitTask(task.id);
  await save(t.output[0], resolve(root, `motion/runway/out/img/${shotId}${opt("tag", "")}.png`));
} else if (cmd === "video") {
  const s = shots[shotId];
  const first = opt("first"), last = opt("last");
  if (!first) throw new Error("--first <png> required");
  const promptImage = [{ uri: dataUri(resolve(first)), position: "first" }];
  if (last) promptImage.push({ uri: dataUri(resolve(last)), position: "last" });
  const model = opt("model", "veo3.1");
  const task = await api("/image_to_video", {
    model, promptText: s.motion, promptImage, ratio: "1920:1080",
    duration: Number(opt("dur", 8)),
    ...(model.startsWith("veo") ? { audio: false, negativePrompt: NEG } : {}),
  });
  console.log("task", task.id);
  const t = await waitTask(task.id);
  console.log("cost", t.cost ?? t.estimatedCost ?? "?");
  await save(t.output[0], resolve(root, opt("out", `public/landing/raw/${shotId}.mp4`)));
} else {
  console.log("commands: balance | still <shot> | video <shot> --first <png>");
}
