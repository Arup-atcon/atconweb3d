"use client";

import { createContext, useContext, useEffect, useState } from "react";

import type { ScreenKind } from "./devices";
import s from "./screens.module.css";

/** True while the tile is on screen and motion is allowed; screens only run then. */
export const PlayContext = createContext(false);

/** Steps 0..n-1 in a loop while playing. Under reduced motion or off-screen it holds `rest`. */
function useCycle(n: number, ms: number, rest: number) {
  const play = useContext(PlayContext);
  const [i, setI] = useState(rest);
  useEffect(() => {
    if (!play) return;
    setI(0);
    const id = window.setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => window.clearInterval(id);
  }, [play, n, ms]);
  return play ? i : rest;
}

function Chrome({ title, sub, status, nav, children }: { title: string; sub: string; status: string; nav: number; children: React.ReactNode }) {
  const items = ["Overview", "Systems", "Workflows", "Data", "Roadmap"];
  return (
    <div className={s.app}>
      <aside className={s.side}>
        <div className={s.brand}>
          <i />
          ATCON
        </div>
        {items.map((it, k) => (
          <div key={it} className={s.nav} data-on={k === nav || undefined}>
            <b />
            {it}
          </div>
        ))}
      </aside>
      <div className={s.main}>
        <div className={s.top}>
          <div>
            <div className={s.h}>{title}</div>
            <div className={s.sub}>{sub}</div>
          </div>
          <span className={s.pill}>{status}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Simplify: 14 tools become 5 */
const TOOLS: { n: string; c: string; dup?: boolean; core?: boolean }[] = [
  { n: "CRM", c: "#0065ed", core: true },
  { n: "Sheets #7", c: "#16b45a", dup: true },
  { n: "Old ERP", c: "#8a94a3", dup: true },
  { n: "ERP", c: "#001025", core: true },
  { n: "Billing tool", c: "#f5a524", dup: true },
  { n: "Data platform", c: "#0065ed", core: true },
  { n: "Mail sender", c: "#a1a1a6", dup: true },
  { n: "Forms app", c: "#c08cf5", dup: true },
  { n: "Support desk", c: "#3a4d55", core: true },
  { n: "Chat v2", c: "#5ac8fa", dup: true },
  { n: "BI v1", c: "#f5a524", dup: true },
  { n: "Wiki", c: "#8a94a3", dup: true },
  { n: "Identity", c: "#001025", core: true },
  { n: "Scheduler", c: "#c9d3e2", dup: true },
];
function SimplifyScreen() {
  // 0 all tools · 1 overlaps flagged · 2 retired · 3 hold
  const p = useCycle(4, 2200, 3);
  const count = p >= 2 ? 5 : 14;
  return (
    <Chrome title="Tool landscape" sub="Northwind Retail · mapped in week one" status="Live" nav={1}>
      <div className={s.simplify}>
        <div className={s.tools}>
          {TOOLS.map((t) => (
            <div
              key={t.n}
              className={s.tool}
              style={{ ["--c" as string]: t.c }}
              data-dup={(p === 1 && t.dup) || undefined}
              data-gone={(p >= 2 && t.dup) || undefined}
              data-core={(p >= 2 && t.core) || undefined}
            >
              <i />
              {t.n}
            </div>
          ))}
        </div>
        <div className={s.card}>
          <div className={s.lbl}>Tools in use</div>
          <div className={s.count}>{count}</div>
          <div className={s.up}>{p >= 2 ? "−9 overlapping tools" : p === 1 ? "9 overlaps found" : "Mapping…"}</div>
          <div className={s.note}>
            Licence spend <b>{p >= 2 ? "−€84k / yr" : "€212k / yr"}</b>
            <br />
            Integrations <b>{p >= 2 ? "9" : "31"}</b>
          </div>
        </div>
      </div>
    </Chrome>
  );
}

/* ---------------------------------------------------------------- Automate: invoice intake runs */
const STEPS = [
  ["Read invoice from inbox", "PDF parsed · 14 fields", "0.8s"],
  ["Match purchase order", "PO-20418 · Northwind", "1.2s"],
  ["Check against contract", "Price within agreed range", "0.4s"],
  ["Post to ERP", "Ledger lines written", "1.1s"],
  ["Notify finance", "Only if amount > €10k", "0.2s"],
] as const;
function AutomateScreen() {
  const i = useCycle(STEPS.length + 2, 1500, STEPS.length);
  const [runs, setRuns] = useState(1284);
  useEffect(() => {
    if (i === STEPS.length) setRuns((r) => r + 1);
  }, [i]);
  return (
    <Chrome title="Invoice intake" sub="Automated · runs on every supplier invoice" status={i < STEPS.length ? "Running" : "Done"} nav={2}>
      <div style={{ display: "grid", gap: 10, alignContent: "start" }}>
        <div className={s.card}>
          <div className={s.steps}>
            {STEPS.map(([t, d, ms], k) => {
              const st = k < i ? "done" : k === i ? "run" : "wait";
              return (
                <div key={t} className={s.step} data-s={st}>
                  <i>{st === "done" ? "✓" : k + 1}</i>
                  <div>
                    {t}
                    <small>{d}</small>
                    {st === "run" && (
                      <div className={s.prog}>
                        <b key={`${runs}-${k}`} />
                      </div>
                    )}
                  </div>
                  <span className={s.t}>{st === "done" ? ms : "—"}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className={s.kpis}>
          <div className={s.card}>
            <div className={s.lbl}>Processed today</div>
            <div className={s.big}>{runs.toLocaleString("en-US")}</div>
          </div>
          <div className={s.card}>
            <div className={s.lbl}>Manual touches</div>
            <div className={s.big}>3</div>
          </div>
          <div className={s.card}>
            <div className={s.lbl}>Avg. per invoice</div>
            <div className={s.big}>2.8s</div>
          </div>
        </div>
      </div>
    </Chrome>
  );
}

/* ---------------------------------------------------------------- Data: sources become one number */
const SOURCES = ["ERP", "CRM", "Web shop", "Billing", "Support", "Sheets #7"];
function DataScreen() {
  const i = useCycle(SOURCES.length + 3, 900, SOURCES.length + 2);
  const on = Math.min(i, SOURCES.length);
  const all = on >= SOURCES.length - 1;
  return (
    <Chrome title="Revenue · one number" sub="Single source of truth · refreshed hourly" status="In sync" nav={3}>
      <div className={s.data}>
        <div className={s.kpis} style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
          <div className={s.card}>
            <div className={s.lbl}>Revenue YTD</div>
            <div className={s.big}>€4.82M</div>
            <div className={s.up}>▲ 12.4%</div>
          </div>
          <div className={s.card}>
            <div className={s.lbl}>Gross margin</div>
            <div className={s.big}>31.4%</div>
            <div className={s.up}>▲ 2.1 pts</div>
          </div>
          <div className={s.card}>
            <div className={s.lbl}>Orders</div>
            <div className={s.big}>18,204</div>
          </div>
          <div className={s.card}>
            <div className={s.lbl}>Sources agreeing</div>
            <div className={s.big}>{all ? "5/5" : `${Math.min(on, 5)}/5`}</div>
          </div>
        </div>
        <div className={s.dataRow}>
          <div className={s.card}>
            <div className={s.lbl}>Revenue by week</div>
            <svg className={s.chart} viewBox="0 0 400 120" preserveAspectRatio="none" key={i === 0 ? "a" : "b"}>
              <path d="M0 110 L400 110" stroke="#edf0f4" />
              <path d="M0 60 L400 60" stroke="#f3f5f8" />
              <path
                d="M0 96 C40 92 60 84 90 86 S150 70 180 66 S240 58 270 48 S330 40 360 30 S390 22 400 18 L400 120 L0 120Z"
                fill="rgba(0,101,237,.08)"
              />
              <path
                data-line
                d="M0 96 C40 92 60 84 90 86 S150 70 180 66 S240 58 270 48 S330 40 360 30 S390 22 400 18"
                fill="none"
                stroke="#0065ed"
                strokeWidth="3"
                pathLength={1000}
              />
            </svg>
          </div>
          <div className={s.card}>
            <div className={s.lbl}>Sources</div>
            <div className={s.sources}>
              {SOURCES.map((n, k) => {
                const last = k === SOURCES.length - 1;
                return (
                  <div key={n} className={s.src} data-on={(!last && k < on) || undefined} data-off={(last && all) || undefined}>
                    {n}
                    <em>{last ? (all ? "retired" : "manual") : k < on ? "connected" : "…"}</em>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Chrome>
  );
}

/* ---------------------------------------------------------------- Scale: peak traffic, flat latency */
function ScaleScreen() {
  const i = useCycle(9, 800, 8);
  const nodes = 4 + i;
  const rps = (21.4 + i * 3.35).toFixed(1);
  return (
    <Chrome title="Black Friday · live" sub="Autoscaling on · 3 regions" status="Healthy" nav={0}>
      <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
        <div className={s.scaleGrid}>
          <div className={s.card}>
            <div className={s.lbl}>Requests / s</div>
            <div className={s.big}>{rps}k</div>
          </div>
          <div className={s.card}>
            <div className={s.lbl}>p95 latency</div>
            <div className={s.big}>118ms</div>
            <div className={s.up}>steady</div>
          </div>
          <div className={s.card}>
            <div className={s.lbl}>Uptime</div>
            <div className={s.big}>99.99%</div>
          </div>
        </div>
        <div className={s.card}>
          <div className={s.lbl}>Traffic · last 60 min</div>
          <div className={s.area}>
            <svg viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden>
              <path
                d="M0 170 C40 160 60 150 100 140 S160 120 200 110 S260 70 300 80 S360 50 400 40 C440 30 460 20 500 30 S560 60 600 50 S660 40 700 45 S760 60 800 50 L800 200 L0 200Z"
                fill="rgba(0,101,237,.12)"
              />
              <path
                d="M0 170 C40 160 60 150 100 140 S160 120 200 110 S260 70 300 80 S360 50 400 40 C440 30 460 20 500 30 S560 60 600 50 S660 40 700 45 S760 60 800 50"
                fill="none"
                stroke="#0065ed"
                strokeWidth="3"
              />
              <path d="M0 150 L800 150" stroke="#16b45a" strokeWidth="2" strokeDasharray="6 8" />
            </svg>
          </div>
          <div className={s.lbl} style={{ marginTop: 10 }}>
            Nodes · {nodes} running
          </div>
          <div className={s.nodes}>
            {Array.from({ length: 16 }, (_, k) => (
              <i key={k} data-on={k < nodes || undefined} />
            ))}
          </div>
        </div>
      </div>
    </Chrome>
  );
}

/* ---------------------------------------------------------------- Embed: one roadmap, both teams */
const ITEMS = ["Billing reads from data platform", "Retire Sheets #7", "Invoice intake automation", "Single sign-on for vendors"];
function EmbedScreen({ side }: { side: "atcon" | "client" }) {
  const i = useCycle(ITEMS.length + 1, 2400, 2);
  const done = ITEMS.slice(0, i);
  const now = ITEMS.slice(i, i + 1);
  const next = ITEMS.slice(i + 1);
  const who = side === "atcon" ? "ATCON team" : "Northwind team";
  return (
    <Chrome title="Q1 roadmap" sub={`Shared board · ${who}`} status="Synced" nav={4}>
      <div style={{ position: "relative", minHeight: 0 }}>
        <div className={s.board}>
          {(
            [
              ["Next", next],
              ["In progress", now],
              ["Done", done],
            ] as const
          ).map(([h, list]) => (
            <div key={h} className={s.col}>
              <div className={s.colH}>
                {h}
                <span>{list.length}</span>
              </div>
              {list.map((t) => (
                <div key={t} className={s.item}>
                  {t}
                  <small>
                    <span className={s.who}>
                      <i style={{ ["--c" as string]: "#0065ed" }} />
                      <i style={{ ["--c" as string]: "#3a4d55" }} />
                    </span>
                    {h === "Done" ? <b>Shipped</b> : "ATCON + Northwind"}
                  </small>
                </div>
              ))}
            </div>
          ))}
        </div>
        {side === "client" && i > 0 && (
          <div className={s.toast} key={i}>
            <i />
            ATCON shipped “{ITEMS[i - 1]}”
          </div>
        )}
      </div>
    </Chrome>
  );
}

export function Screen({ kind }: { kind: ScreenKind }) {
  switch (kind) {
    case "simplify":
      return <SimplifyScreen />;
    case "automate":
      return <AutomateScreen />;
    case "data":
      return <DataScreen />;
    case "scale":
      return <ScaleScreen />;
    case "embedAtcon":
      return <EmbedScreen side="atcon" />;
    case "embedClient":
      return <EmbedScreen side="client" />;
  }
}
