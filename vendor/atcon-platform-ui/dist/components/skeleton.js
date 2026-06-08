import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from "../lib/cn.js";
export function Skeleton({ className }) {
    return _jsx("div", { className: cn("shimmer rounded-lg", className) });
}
export function SkeletonRow({ className }) {
    return (_jsxs("div", { className: cn("rounded-2xl border border-border bg-white p-4 flex items-center gap-3", className), children: [_jsx(Skeleton, { className: "h-10 w-10 rounded-xl" }), _jsxs("div", { className: "flex-1 space-y-2", children: [_jsx(Skeleton, { className: "h-3.5 w-1/3" }), _jsx(Skeleton, { className: "h-3 w-1/4" })] }), _jsx(Skeleton, { className: "h-6 w-16 rounded-full" })] }));
}
export function SkeletonCard({ className }) {
    return (_jsxs("div", { className: cn("rounded-2xl border border-border bg-white p-5 space-y-3", className), children: [_jsx(Skeleton, { className: "h-3 w-24" }), _jsx(Skeleton, { className: "h-7 w-32" })] }));
}
export function SkeletonChart({ className }) {
    return (_jsxs("div", { className: cn("rounded-2xl border border-border bg-white p-5 space-y-4", className), children: [_jsx(Skeleton, { className: "h-3 w-40" }), _jsx("div", { className: "flex items-end gap-2 h-24", children: Array.from({ length: 7 }).map((_, i) => (_jsx(SkelBar, { h: 30 + (i * 7) % 50 }, i))) })] }));
}
function SkelBar({ h }) {
    return _jsx("div", { className: "shimmer rounded-lg flex-1", style: { height: `${h}%` } });
}
//# sourceMappingURL=skeleton.js.map