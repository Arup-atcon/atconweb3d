/**
 * Live content for the office's screens, whiteboard and wall prints. Each surface is a canvas
 * drawn every frame (or once, for the prints) and used as a texture on the baked room's
 * S_* meshes. Every surface tells one part of ATCON's story.
 */
import { platform, stats, work } from "../_ti/content";

export const NAVY = "#001025";
export const BLUE = "#0065ED";
export const LIME = "#EBFF39";
const INK = "#0B1424";
const PANEL = "#111D31";
const LINE = "rgba(255,255,255,0.08)";
const MUTED = "rgba(255,255,255,0.55)";

export type Draw = (c: CanvasRenderingContext2D, w: number, h: number, t: number) => void;
export type Surface = { w: number; h: number; draw: Draw; live: boolean; label: string; note: string };

let FONT = "system-ui, sans-serif";
/** Use the page's Geist (next/font gives it a generated family name). */
export function resolveFont() {
  if (typeof document !== "undefined") FONT = getComputedStyle(document.body).fontFamily || FONT;
}
const font = (px: number, weight = 500) => `${weight} ${px}px ${FONT}`;

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

/** Window chrome shared by the desk screens: dark app with a title bar and an ATCON mark. */
function chrome(c: CanvasRenderingContext2D, w: number, h: number, title: string, tag: string) {
  c.fillStyle = INK;
  c.fillRect(0, 0, w, h);
  c.fillStyle = PANEL;
  c.fillRect(0, 0, w, 56);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(28 + i * 22, 28, 7, 0, Math.PI * 2);
    c.fill();
  });
  c.fillStyle = "#fff";
  c.font = font(22, 600);
  c.fillText(title, 110, 36);
  c.font = font(16, 600);
  const tw = c.measureText(tag).width + 28;
  rr(c, w - tw - 24, 14, tw, 28, 14);
  c.fillStyle = LIME;
  c.fill();
  c.fillStyle = NAVY;
  c.fillText(tag, w - tw - 10, 34);
}

const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

/** 01 Simplify: twelve scattered tools collapse into three systems, on a loop. */
const simplify: Draw = (c, w, h, t) => {
  chrome(c, w, h, "Architecture map", platform.services[0]?.chip ?? "");
  const k = ease(((t * 0.12) % 1.2) / 0.8);
  const hubs = [
    { x: w * 0.25, y: h * 0.58, n: "Finance" },
    { x: w * 0.5, y: h * 0.58, n: "Operations" },
    { x: w * 0.75, y: h * 0.58, n: "Customer" },
  ];
  for (let i = 0; i < 12; i++) {
    const a = i * 2.39;
    const sx = w * 0.5 + Math.cos(a) * w * (0.22 + (i % 3) * 0.08);
    const sy = h * 0.56 + Math.sin(a) * h * 0.28;
    const hub = hubs[i % 3];
    if (!hub) continue;
    const x = sx + (hub.x - sx) * k;
    const y = sy + (hub.y - sy) * k;
    c.strokeStyle = `rgba(0,101,237,${0.5 * (1 - k)})`;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(hub.x, hub.y);
    c.stroke();
    c.fillStyle = `rgba(255,255,255,${0.85 - k * 0.6})`;
    rr(c, x - 22, y - 14, 44, 28, 6);
    c.fill();
  }
  hubs.forEach((hb) => {
    c.fillStyle = BLUE;
    rr(c, hb.x - 78, hb.y - 34, 156, 68, 14);
    c.fill();
    c.fillStyle = "#fff";
    c.font = font(20, 600);
    c.textAlign = "center";
    c.fillText(hb.n, hb.x, hb.y + 7);
    c.textAlign = "left";
  });
  c.fillStyle = MUTED;
  c.font = font(18);
  c.fillText(`${Math.round(12 - 9 * k)} tools`, 40, h - 34);
};

/** 02 Automate: tickets flow through a pipeline; the manual-steps counter falls. */
const automate: Draw = (c, w, h, t) => {
  chrome(c, w, h, "Invoice workflow", platform.services[1]?.chip ?? "");
  const steps = ["Receive", "Extract", "Validate", "Approve", "Post"];
  const y = h * 0.5;
  const x0 = 80;
  const dx = (w - 160) / (steps.length - 1);
  c.strokeStyle = LINE;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(x0, y);
  c.lineTo(x0 + dx * 4, y);
  c.stroke();
  steps.forEach((s, i) => {
    c.fillStyle = PANEL;
    c.beginPath();
    c.arc(x0 + dx * i, y, 30, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = BLUE;
    c.lineWidth = 3;
    c.stroke();
    c.fillStyle = "#fff";
    c.font = font(18, 600);
    c.textAlign = "center";
    c.fillText(s, x0 + dx * i, y + 64);
    c.textAlign = "left";
  });
  for (let j = 0; j < 6; j++) {
    const p = (t * 0.18 + j / 6) % 1;
    const x = x0 + p * dx * 4;
    c.fillStyle = j % 3 === 0 ? LIME : "#fff";
    rr(c, x - 16, y - 11, 32, 22, 5);
    c.fill();
  }
  const done = Math.floor(t * 1.3) % 1000;
  c.fillStyle = MUTED;
  c.font = font(18);
  c.fillText("Processed today", 40, h - 70);
  c.fillStyle = "#fff";
  c.font = font(40, 600);
  c.fillText(String(1200 + done), 40, h - 28);
  c.fillStyle = MUTED;
  c.font = font(18);
  c.fillText("Manual steps", w - 220, h - 70);
  c.fillStyle = LIME;
  c.font = font(40, 600);
  c.fillText("0", w - 220, h - 28);
};

/** 03 Data: one source of truth: KPI cards and a live line chart. */
const data: Draw = (c, w, h, t) => {
  chrome(c, w, h, "Executive dashboard", platform.services[2]?.chip ?? "");
  const kpis = [
    ["Revenue", `€${(4.2 + Math.sin(t * 0.3) * 0.05).toFixed(2)}M`],
    ["Margin", `${(31 + Math.sin(t * 0.5) * 0.4).toFixed(1)}%`],
    ["On-time", `${(97 + Math.sin(t * 0.7) * 0.6).toFixed(1)}%`],
  ];
  kpis.forEach(([k, v], i) => {
    const x = 32 + i * ((w - 64) / 3);
    rr(c, x, 80, (w - 64) / 3 - 16, 96, 12);
    c.fillStyle = PANEL;
    c.fill();
    c.fillStyle = MUTED;
    c.font = font(16);
    c.fillText(k ?? "", x + 18, 110);
    c.fillStyle = "#fff";
    c.font = font(34, 600);
    c.fillText(v ?? "", x + 18, 156);
  });
  const top = 200;
  const bh = h - top - 32;
  rr(c, 32, top, w - 64, bh, 12);
  c.fillStyle = PANEL;
  c.fill();
  c.beginPath();
  for (let i = 0; i <= 60; i++) {
    const x = 52 + (i / 60) * (w - 104);
    const v = 0.5 + 0.25 * Math.sin(i * 0.22 + t * 0.8) + 0.12 * Math.sin(i * 0.61 - t * 0.5) + i / 160;
    const y = top + bh - 24 - v * (bh - 60);
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.strokeStyle = BLUE;
  c.lineWidth = 4;
  c.stroke();
};

/** 04 Scale: traffic surges, instances scale out to meet it. */
const scale: Draw = (c, w, h, t) => {
  chrome(c, w, h, "Platform load", platform.services[3]?.chip ?? "");
  const load = 0.35 + 0.55 * Math.max(0, Math.sin(t * 0.35)) ** 2;
  const bars = 40;
  for (let i = 0; i < bars; i++) {
    const v = 0.3 + 0.6 * Math.max(0, Math.sin((t - (bars - i) * 0.25) * 0.35)) ** 2 + Math.sin(i * 1.7 + t) * 0.03;
    const bw = (w - 80) / bars;
    const bhh = v * (h * 0.42);
    c.fillStyle = i === bars - 1 ? LIME : "rgba(0,101,237,0.75)";
    c.fillRect(40 + i * bw, h * 0.56 - bhh, bw - 4, bhh);
  }
  const inst = 2 + Math.round(load * 8);
  c.fillStyle = MUTED;
  c.font = font(18);
  c.fillText("Instances", 40, h * 0.66);
  for (let i = 0; i < 10; i++) {
    rr(c, 40 + i * 54, h * 0.7, 44, 44, 8);
    c.fillStyle = i < inst ? BLUE : PANEL;
    c.fill();
  }
  c.fillStyle = "#fff";
  c.font = font(22, 600);
  c.fillText(`p95 ${Math.round(120 + load * 40)} ms · ${Math.round(load * 10000)} req/min`, 40, h - 30);
};

/** 05 Embed: the ATCON team is in the call with the client's team. */
const embed: Draw = (c, w, h, t) => {
  chrome(c, w, h, "Weekly steering · Live", platform.services[4]?.chip ?? "");
  const people = ["Architect", "Programme lead", "Your CTO", "Data lead", "Ops", "Product"];
  const cols = 3;
  const cw = (w - 64 - 16 * 2) / cols;
  const ch = (h - 100 - 16) / 2;
  const speaking = Math.floor(t / 3) % people.length;
  people.forEach((p, i) => {
    const x = 32 + (i % cols) * (cw + 16);
    const y = 76 + Math.floor(i / cols) * (ch + 16);
    rr(c, x, y, cw, ch, 14);
    c.fillStyle = i % 2 ? "#18294a" : "#13213a";
    c.fill();
    if (i === speaking) {
      c.strokeStyle = LIME;
      c.lineWidth = 4;
      c.stroke();
    }
    c.fillStyle = i < 2 || i === 3 ? BLUE : "#3A4D55";
    c.beginPath();
    c.arc(x + cw / 2, y + ch / 2 - 10, 38 + (i === speaking ? Math.sin(t * 12) * 2 : 0), 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#fff";
    c.font = font(18, 600);
    c.fillText(p, x + 14, y + ch - 14);
  });
};

/** Code editor: an engineer at work, typing. */
const CODE = [
  "export async function reconcile(batch: Invoice[]) {",
  "  const matched = await ledger.match(batch);",
  "  const flagged = matched.filter((m) => m.delta > 0);",
  "  await notify(owner, flagged);",
  "  return { matched: matched.length, flagged };",
  "}",
  "",
  "// One source of truth, one owner.",
];
const code: Draw = (c, w, h, t) => {
  chrome(c, w, h, "reconcile.ts", "Shipping");
  const chars = Math.floor((t * 14) % (CODE.join("\n").length + 60));
  let left = chars;
  c.font = font(21, 500);
  CODE.forEach((line, i) => {
    const show = line.slice(0, Math.max(0, left));
    left -= line.length + 1;
    c.fillStyle = "rgba(255,255,255,0.3)";
    c.fillText(String(i + 1).padStart(2, " "), 30, 110 + i * 40);
    c.fillStyle = line.startsWith("//") ? LIME : i === 0 ? "#8fb8ff" : "#e8eefc";
    c.fillText(show, 80, 110 + i * 40);
    if (left < 0 && left > -line.length - 2 && Math.floor(t * 2) % 2 === 0) {
      c.fillStyle = "#fff";
      c.fillRect(80 + c.measureText(show).width + 2, 92 + i * 40, 10, 24);
    }
  });
};

/** Reception: welcome screen with the live Brussels time. */
const reception: Draw = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, NAVY);
  g.addColorStop(1, "#0a2a5c");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = LIME;
  c.fillRect(56, 70, 48, 6);
  c.fillStyle = "#fff";
  c.font = font(64, 600);
  c.fillText("Welcome", 56, 170);
  c.font = font(26);
  c.fillStyle = "rgba(255,255,255,0.7)";
  c.fillText("Your technology partner, from strategy to delivery.", 56, 222);
  const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" });
  c.fillStyle = "#fff";
  c.font = font(88, 600);
  c.fillText(time, 56, h - 70);
  c.font = font(22);
  c.fillStyle = "rgba(255,255,255,0.6)";
  c.fillText("Brussels", 56, h - 34);
};

/** Laptop on the lounge table: the readiness check, mid-way through. */
const laptop: Draw = (c, w, h, t) => {
  c.fillStyle = "#F4F6FA";
  c.fillRect(0, 0, w, h);
  c.fillStyle = NAVY;
  c.font = font(22, 600);
  c.fillText("Readiness check", 40, 60);
  const q = 1 + (Math.floor(t / 4) % 5);
  c.fillStyle = "#7d8aa0";
  c.font = font(18);
  c.fillText(`Question ${q} of 5`, 40, 96);
  c.fillStyle = "#dde3ee";
  rr(c, 40, 116, w - 80, 10, 5);
  c.fill();
  c.fillStyle = BLUE;
  rr(c, 40, 116, ((w - 80) * q) / 5, 10, 5);
  c.fill();
  c.fillStyle = NAVY;
  c.font = font(26, 600);
  c.fillText("How many tools does your team", 40, 180);
  c.fillText("use to run one process?", 40, 214);
  ["1–3", "4–8", "9+"].forEach((o, i) => {
    rr(c, 40 + i * 150, 250, 130, 56, 12);
    c.fillStyle = i === (q % 3) ? NAVY : "#fff";
    c.fill();
    c.fillStyle = i === (q % 3) ? "#fff" : NAVY;
    c.font = font(22, 600);
    c.fillText(o, 70 + i * 150, 286);
  });
};

/** Desk laptop, west row: this week's delivery checklist, items ticking off. */
const lapDelivery: Draw = (c, w, h, t) => {
  c.fillStyle = "#fff";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#F4F6FA";
  c.fillRect(0, 0, 210, h);
  c.fillStyle = NAVY;
  c.font = font(24, 700);
  c.fillText("ATCON", 36, 64);
  ["Overview", "Delivery", "Roadmap", "Team"].forEach((n, i) => {
    if (i === 1) {
      c.fillStyle = "#e3ecfb";
      rr(c, 22, 100 + i * 52, 166, 40, 10);
      c.fill();
    }
    c.fillStyle = i === 1 ? BLUE : "#5b6b80";
    c.font = font(19, i === 1 ? 600 : 500);
    c.fillText(n, 38, 127 + i * 52);
  });
  c.fillStyle = NAVY;
  c.font = font(30, 600);
  c.fillText("Week 48 delivery", 248, 74);
  c.fillStyle = "#7d8aa0";
  c.font = font(18);
  c.fillText("Client portal · Release 3.2", 248, 106);
  const items = ["SSO with client Azure AD", "Invoice export to Exact", "Audit log retention", "Load test at 5× traffic", "Release notes to stakeholders"];
  const done = Math.floor(t / 1.6) % (items.length + 3);
  items.forEach((it, i) => {
    const y = 160 + i * 78;
    const ok = i < done;
    c.fillStyle = "#F7F9FC";
    rr(c, 248, y, w - 290, 62, 14);
    c.fill();
    c.fillStyle = ok ? BLUE : "#fff";
    c.strokeStyle = ok ? BLUE : "#c9d2df";
    c.lineWidth = 2;
    rr(c, 268, y + 17, 28, 28, 8);
    c.fill();
    c.stroke();
    if (ok) {
      c.strokeStyle = "#fff";
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(275, y + 31);
      c.lineTo(281, y + 37);
      c.lineTo(290, y + 25);
      c.stroke();
    }
    c.fillStyle = ok ? "#7d8aa0" : NAVY;
    c.font = font(21, ok ? 500 : 600);
    c.fillText(it, 316, y + 39);
  });
  const pct = Math.round((Math.min(done, items.length) / items.length) * 100);
  c.fillStyle = NAVY;
  c.font = font(20, 600);
  c.fillText(`${pct}% shipped`, w - 200, 74);
};

/** Desk laptop, east row: the client channel, a message arriving now and then. */
const lapChannel: Draw = (c, w, h, t) => {
  c.fillStyle = "#fff";
  c.fillRect(0, 0, w, h);
  c.fillStyle = NAVY;
  c.fillRect(0, 0, w, 84);
  c.fillStyle = "#fff";
  c.font = font(24, 600);
  c.fillText("# client-delivery", 36, 52);
  c.fillStyle = LIME;
  c.beginPath();
  c.arc(w - 56, 42, 8, 0, Math.PI * 2);
  c.fill();
  const msgs: [string, string, boolean][] = [
    ["Sofie · Client", "Can we demo the new dashboard on Friday?", false],
    ["Arne · ATCON", "Yes, staging is ready. Link in the thread.", true],
    ["Sofie · Client", "The numbers match finance for the first time.", false],
    ["Arne · ATCON", "Shipping the export tonight.", true],
  ];
  const shown = 1 + (Math.floor(t / 2.4) % (msgs.length + 2));
  msgs.slice(0, Math.min(shown, msgs.length)).forEach(([who, text, us], i) => {
    const y = 116 + i * 128;
    c.fillStyle = us ? BLUE : "#c9d2df";
    c.beginPath();
    c.arc(64, y + 30, 24, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = NAVY;
    c.font = font(19, 600);
    c.fillText(who, 104, y + 20);
    c.fillStyle = us ? "#eef4ff" : "#F4F6FA";
    rr(c, 104, y + 34, Math.min(w - 150, 40 + text.length * 12.5), 58, 14);
    c.fill();
    c.fillStyle = NAVY;
    c.font = font(21);
    c.fillText(text, 124, y + 70);
  });
};

/** Glass whiteboard: the four-step way of working, sticky notes arrive one by one. */
const board: Draw = (c, w, h, t) => {
  c.fillStyle = "#F7F9FC";
  c.fillRect(0, 0, w, h);
  c.fillStyle = NAVY;
  c.font = font(34, 600);
  c.fillText(work.heading, 40, 64);
  const steps = work.steps;
  const cw = (w - 80) / steps.length;
  const cycle = (t * 0.25) % (steps.length + 1.5);
  steps.forEach((s, i) => {
    const x = 40 + i * cw;
    c.strokeStyle = NAVY;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x + 8, 110);
    c.lineTo(x + cw - 20, 110);
    c.stroke();
    c.fillStyle = BLUE;
    c.font = font(18, 600);
    c.fillText(`0${i + 1}`, x + 8, 146);
    c.fillStyle = NAVY;
    c.font = font(26, 600);
    c.fillText(s.title, x + 8, 180);
    const k = ease(cycle - i);
    if (k > 0) {
      c.save();
      c.globalAlpha = k;
      c.translate(x + 14, 220 + (1 - k) * 24);
      c.rotate(((i % 2 ? 1 : -1) * 2.5 * Math.PI) / 180);
      c.fillStyle = i === steps.length - 1 ? LIME : "#FFF3A6";
      c.fillRect(0, 0, cw - 44, cw - 70);
      c.fillStyle = "#3A4D55";
      c.font = font(17, 500);
      const words = s.body.split(" ");
      let line = "";
      let y = 34;
      for (const wd of words) {
        const test = line ? `${line} ${wd}` : wd;
        if (c.measureText(test).width > cw - 76) {
          c.fillText(line, 16, y);
          line = wd;
          y += 24;
          if (y > cw - 90) break;
        } else line = test;
      }
      if (y <= cw - 90) c.fillText(line, 16, y);
      c.restore();
    }
  });
};

/** Framed milestone prints above the shelves (drawn once). */
const print =
  (i: number): Draw =>
  (c, w, h) => {
    const s = stats.items[i];
    c.fillStyle = i % 2 ? NAVY : "#F4F6FA";
    c.fillRect(0, 0, w, h);
    c.fillStyle = i % 2 ? LIME : BLUE;
    c.fillRect(48, 56, 40, 6);
    c.fillStyle = i % 2 ? "#fff" : NAVY;
    c.font = font(170, 600);
    c.fillText(s?.value ?? "", 40, h * 0.62);
    c.font = font(30, 500);
    c.fillStyle = i % 2 ? "rgba(255,255,255,0.75)" : "#3A4D55";
    c.fillText(s?.label ?? "", 48, h - 60);
  };

export const SURFACES: Record<string, Surface> = {
  S_screen_0: { w: 1024, h: 576, draw: simplify, live: true, label: "Simplify Technology", note: "12 tools become 3 systems." },
  S_screen_1: { w: 1024, h: 576, draw: automate, live: true, label: "Automate Operations", note: "The invoice flow runs itself." },
  S_screen_2: { w: 1024, h: 576, draw: data, live: true, label: "Structure Data Intelligence", note: "One dashboard, one truth." },
  S_screen_3: { w: 1024, h: 576, draw: scale, live: true, label: "Scale Digital Systems", note: "Instances scale with demand." },
  S_screen_4: { w: 1024, h: 576, draw: embed, live: true, label: "Embed Technology Partnership", note: "Our team, inside yours." },
  S_screen_5: { w: 1024, h: 576, draw: code, live: true, label: "Engineering", note: "Shipping, every week." },
  S_screen_rec: { w: 1024, h: 594, draw: reception, live: true, label: "Reception", note: "Live from Brussels." },
  S_screen_laptop: { w: 1024, h: 636, draw: laptop, live: true, label: "Readiness check", note: "Five questions, two minutes." },
  S_screen_lap1: { w: 1024, h: 664, draw: lapDelivery, live: true, label: "Delivery", note: "This week's release, ticking off." },
  S_screen_lap4: { w: 1024, h: 664, draw: lapChannel, live: true, label: "Client channel", note: "One shared channel with every client." },
  S_board_process: { w: 1344, h: 800, draw: board, live: true, label: "How we work", note: "Understand, design, drive, deliver." },
  S_art_0: { w: 1024, h: 720, draw: print(0), live: false, label: stats.items[0]?.label ?? "", note: "" },
  S_art_1: { w: 1024, h: 720, draw: print(1), live: false, label: stats.items[1]?.label ?? "", note: "" },
  S_art_2: { w: 1024, h: 720, draw: print(2), live: false, label: stats.items[2]?.label ?? "", note: "" },
  S_art_3: { w: 1024, h: 720, draw: print(3), live: false, label: stats.items[3]?.label ?? "", note: "" },
};
