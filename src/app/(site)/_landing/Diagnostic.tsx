"use client";

import { useState } from "react";

import s from "./landing.module.css";

/**
 * Tech & AI Readiness Diagnostic (v1): five card questions, one per ATCON
 * service area, an instant radar result and a recommended starting point.
 * Runs entirely in the browser — nothing is sent until the visitor chooses
 * to talk, and then only the area they choose travels in the link.
 *
 * DRAFT COPY: questions and stage names are a first pass for ATCON to edit.
 */

type Area = { key: string; axis: string; question: string; options: [string, number][] };

const AREAS: Area[] = [
  {
    key: "simplify",
    axis: "Simplicity",
    question: "How many tools and vendors does a typical process touch?",
    options: [
      ["One clear system", 4],
      ["A few, well connected", 3],
      ["Many, loosely connected", 2],
      ["We have lost count", 1],
    ],
  },
  {
    key: "embed",
    axis: "Ownership",
    question: "Who owns technology decisions today?",
    options: [
      ["A senior tech leader with a clear roadmap", 4],
      ["An internal lead who is stretched thin", 3],
      ["Mostly our vendors", 2],
      ["Nobody, really", 1],
    ],
  },
  {
    key: "data",
    axis: "Data",
    question: "How much do you trust the numbers in your reports?",
    options: [
      ["Fully: one source of truth", 4],
      ["Mostly, after manual checks", 3],
      ["We reconcile spreadsheets", 2],
      ["Every team has its own numbers", 1],
    ],
  },
  {
    key: "scale",
    axis: "Scalability",
    question: "If demand doubled next quarter, your systems would…",
    options: [
      ["Scale without drama", 4],
      ["Hold, with some heroics", 3],
      ["Need major rework", 2],
      ["Break", 1],
    ],
  },
  {
    key: "automate",
    axis: "Automation",
    question: "How much of your team's week is repetitive manual work?",
    options: [
      ["Under 10%", 4],
      ["10–25%", 3],
      ["25–50%", 2],
      ["More than half", 1],
    ],
  },
];

const STAGES: [number, string, string][] = [
  [9, "Firefighting", "Technology is costing you more attention than it gives back."],
  [14, "Stabilising", "The foundations are there; the friction is in how they connect."],
  [18, "Scaling", "You are ready to compound: the gains now come from focus."],
  [20, "Leading", "You run technology as an advantage. Keep the edge sharp."],
];

export type DiagnosticService = { kind: string; title: string; description: string };

function Radar({ scores }: { scores: number[] }) {
  const cx = 160;
  const cy = 160;
  const R = 120;
  const pt = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / AREAS.length;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
  };
  const ring = (k: number) => AREAS.map((_, i) => pt(i, (R * k) / 4).join(",")).join(" ");
  const shape = scores.map((v, i) => pt(i, (R * v) / 4).join(",")).join(" ");
  return (
    <svg className={s.radar} viewBox="0 0 320 320" role="img" aria-label="Your readiness profile">
      {[1, 2, 3, 4].map((k) => (
        <polygon key={k} points={ring(k)} fill="none" stroke="rgba(0,0,0,0.1)" />
      ))}
      {AREAS.map((a, i) => {
        const [x, y] = pt(i, R);
        const [lx, ly] = pt(i, R + 22);
        return (
          <g key={a.key}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(0,0,0,0.1)" />
            <text x={lx} y={ly + 4} textAnchor="middle" fontSize="12" fill="#6e6e73">
              {a.axis}
            </text>
          </g>
        );
      })}
      <polygon points={shape} fill="rgba(0,101,237,0.16)" stroke="#0065ed" strokeWidth="2" />
      {scores.map((v, i) => {
        const [x, y] = pt(i, (R * v) / 4);
        return <circle key={i} cx={x} cy={y} r="4" fill="#0065ed" />;
      })}
    </svg>
  );
}

export function Diagnostic({ services }: { services: DiagnosticService[] }) {
  const [answers, setAnswers] = useState<number[]>([]);
  const step = answers.length;
  const done = step === AREAS.length;

  if (done) {
    const total = answers.reduce((a, b) => a + b, 0);
    const stage = STAGES.find(([max]) => total <= max) ?? STAGES[STAGES.length - 1]!;
    const weakest = answers.indexOf(Math.min(...answers));
    const area = AREAS[weakest]!;
    const svc = services.find((x) => x.kind === area.key);
    return (
      <div className={s.diag} aria-live="polite">
        <div className={s.result}>
          <Radar scores={answers} />
          <div>
            <span className={s.eyebrow}>Your readiness · {total} / 20</span>
            <p className={s.resultStage}>{stage[1]}</p>
            <p className={s.lead}>{stage[2]}</p>
            <div className={s.priority}>
              <span className={s.eyebrow}>Start with {area.axis.toLowerCase()}</span>
              <strong>{svc?.title ?? area.axis}</strong>
              {svc?.description ? <span className={s.lead}>{svc.description}</span> : null}
            </div>
            <div className={s.resultActions}>
              <a className={s.btn} href={`/contact-us/?from=diagnostic&focus=${area.key}&score=${total}`}>
                Talk it through with us
              </a>
              <button type="button" className={s.diagBack} onClick={() => setAnswers([])}>
                Start again
              </button>
            </div>
            <p className={s.privacyNote}>
              Your answers stayed in this browser. Nothing is stored unless you choose to talk to us.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const q = AREAS[step]!;
  return (
    <div className={s.diag}>
      <div className={s.diagTop}>
        <span className={s.eyebrow}>
          Question {step + 1} of {AREAS.length} · {q.axis}
        </span>
        <div className={s.diagBar} aria-hidden="true">
          <span style={{ transform: `scaleX(${step / AREAS.length})` }} />
        </div>
      </div>
      <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
        <legend className={s.diagQ}>{q.question}</legend>
        <div className={s.options}>
          {q.options.map(([label, score]) => (
            <button
              key={label}
              type="button"
              className={s.option}
              aria-pressed="false"
              onClick={() => setAnswers((a) => [...a, score])}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      {step > 0 ? (
        <button type="button" className={s.diagBack} onClick={() => setAnswers((a) => a.slice(0, -1))}>
          ‹ Back
        </button>
      ) : null}
    </div>
  );
}
