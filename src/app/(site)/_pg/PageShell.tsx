import type { ReactNode } from "react";

import { SmoothScroll } from "../_story/SmoothScroll";
import { Motion } from "../_ti/Motion";
import t from "../_ti/ti.module.css";

/** Shared frame for the redesigned inner pages: design tokens, smooth scroll and the motion layer. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className={t.root} data-story>
      <SmoothScroll />
      <Motion />
      {children}
    </div>
  );
}
