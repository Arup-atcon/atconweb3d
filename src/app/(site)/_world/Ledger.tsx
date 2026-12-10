import h from "../_ti/hero.module.css";
import { PROBLEMS, type PState } from "./story";
import s from "./story.module.css";

const WORD: Record<PState, string> = { down: "Down", work: "Working", up: "Standing" };

/**
 * The hero's live panel, continued: same place, same type. In the hero it counts problems going
 * down; from the office on it counts them standing back up.
 */
export function Ledger({ chapter, states, on }: { chapter: string; states: PState[]; on: boolean }) {
  const up = states.filter((x) => x === "up").length;
  const all = up === PROBLEMS.length;
  return (
    <aside className={s.ledger} data-on={on || undefined} aria-label={`Problems standing: ${up} of ${PROBLEMS.length}`}>
      <div className={h.hudHead}>
        <span className={s.live}>
          <i /> {chapter}
        </span>
      </div>
      <div className={h.hudRow}>
        <span>Problems standing</span>
        <span className={h.hudVal}>
          {String(up).padStart(2, "0")}
          <small className={s.of}>/{PROBLEMS.length}</small>
        </span>
      </div>
      <div className={h.hudRow}>
        <span>Owner</span>
        <span className={s.owner}>ATCON</span>
      </div>
      <ol className={s.list}>
        {PROBLEMS.map((p, i) => (
          <li key={p} data-state={states[i]}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <span className={s.name}>
              {p}
              <i aria-hidden />
            </span>
            <b>{WORD[states[i] ?? "down"]}</b>
          </li>
        ))}
      </ol>
      {all && <p className={s.done}>Nothing falls through.</p>}
    </aside>
  );
}
