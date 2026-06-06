import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "../lib/cn.js";
const TONES = {
    neutral: "bg-fg/[0.04] text-muted-fg border-line",
    info: "bg-accent/[0.08] text-accent-deep border-accent/20",
    success: "bg-emerald-50 text-emerald-700 border-emerald-100",
    warn: "bg-amber-50 text-amber-700 border-amber-100",
    danger: "bg-red-50 text-red-700 border-red-100",
    brand: "bg-accent/[0.10] text-accent-deep border-accent/25",
};
export function Badge({ tone = "neutral", className, ...props }) {
    // NOTE: the `fg`, `muted-fg`, `accent`, `accent-deep`, `line` color
    // names are tenant-theme tokens — the consuming app must supply a
    // Tailwind preset that defines them (or substitute with standard
    // Tailwind colors). Phase B of the extraction will ship a default
    // preset from this package; for now consumers wire their own.
    return (_jsx("span", { className: cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5", "font-mono text-[10.5px] font-medium uppercase tracking-wider", TONES[tone], className), ...props }));
}
//# sourceMappingURL=badge.js.map