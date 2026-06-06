"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Check, AlertCircle, Info, X } from "lucide-react";
import { cn } from "../lib/cn.js";
const ToastCtx = createContext(null);
export function useToast() {
    const ctx = useContext(ToastCtx);
    if (!ctx)
        throw new Error("useToast must be used inside <ToastProvider>");
    return ctx;
}
export function ToastProvider({ children }) {
    const [items, setItems] = useState([]);
    const remove = useCallback((id) => {
        setItems((xs) => xs.filter((t) => t.id !== id));
    }, []);
    const toast = useCallback((t) => {
        const id = Date.now() + Math.random();
        setItems((xs) => [...xs, { ...t, id }]);
        setTimeout(() => remove(id), 4500);
    }, [remove]);
    const ctx = {
        toast,
        success: (title, description) => toast({ kind: "success", title, description }),
        error: (title, description) => toast({ kind: "error", title, description }),
        info: (title, description) => toast({ kind: "info", title, description }),
    };
    return (_jsxs(ToastCtx.Provider, { value: ctx, children: [children, _jsx("div", { className: "fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none", children: items.map((t) => (_jsx(ToastItem, { t: t, onClose: () => remove(t.id) }, t.id))) })] }));
}
function ToastItem({ t, onClose }) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const r = requestAnimationFrame(() => setOpen(true));
        return () => cancelAnimationFrame(r);
    }, []);
    const Icon = t.kind === "success" ? Check : t.kind === "error" ? AlertCircle : Info;
    const accent = t.kind === "success"
        ? "text-[hsl(var(--success))]"
        : t.kind === "error"
            ? "text-[hsl(var(--danger))]"
            : "text-[hsl(var(--info))]";
    return (_jsx("div", { className: cn("pointer-events-auto min-w-[300px] max-w-sm rounded-2xl border border-line bg-white shadow-[0_12px_40px_-12px_rgba(0,12,28,0.12)]", "px-4 py-3.5 transition-all duration-300 ease-out", open ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-2 scale-95"), role: "status", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: cn("mt-0.5 shrink-0", accent), children: _jsx(Icon, { className: "h-4 w-4" }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("div", { className: "text-sm font-semibold text-fg leading-tight", children: t.title }), t.description && (_jsx("div", { className: "mt-0.5 text-xs text-muted-fg leading-snug", children: t.description }))] }), _jsx("button", { onClick: onClose, className: "shrink-0 text-muted-fg hover:text-fg transition-colors", "aria-label": "Dismiss", children: _jsx(X, { className: "h-3.5 w-3.5" }) })] }) }));
}
//# sourceMappingURL=toast.js.map