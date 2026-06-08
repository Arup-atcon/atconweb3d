"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Branded replacement for window.confirm(). Used for destructive actions
// (delete document, revoke invite, delete conversation). Provider mounts a
// singleton portal; useConfirm() returns a Promise<boolean>.
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "./button.js";
import { cn } from "../lib/cn.js";
const ConfirmCtx = createContext(null);
export function useConfirm() {
    const ctx = useContext(ConfirmCtx);
    if (!ctx)
        throw new Error("useConfirm must be used inside <ConfirmProvider>");
    return ctx;
}
export function ConfirmProvider({ children }) {
    const [pending, setPending] = useState(null);
    const open = useCallback((opts) => new Promise((resolve) => {
        setPending({ ...opts, resolve });
    }), []);
    const close = useCallback((ok) => {
        setPending((p) => {
            p?.resolve(ok);
            return null;
        });
    }, []);
    return (_jsxs(ConfirmCtx.Provider, { value: open, children: [children, pending && (_jsx(ConfirmDialog, { opts: pending, onConfirm: () => close(true), onCancel: () => close(false) }))] }));
}
function ConfirmDialog({ opts, onConfirm, onCancel, }) {
    const titleId = useId();
    const descId = useId();
    const confirmRef = useRef(null);
    const cancelRef = useRef(null);
    const tone = opts.tone ?? "danger";
    useEffect(() => {
        const previouslyFocused = (typeof document !== "undefined"
            ? document.activeElement
            : null);
        confirmRef.current?.focus();
        return () => {
            previouslyFocused?.focus?.();
        };
    }, []);
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                onCancel();
                return;
            }
            if (e.key === "Tab") {
                e.preventDefault();
                const next = document.activeElement === confirmRef.current
                    ? cancelRef.current
                    : confirmRef.current;
                next?.focus();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onCancel]);
    return (_jsxs("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, "aria-describedby": opts.description ? descId : undefined, className: "fixed inset-0 z-[200] flex items-center justify-center p-4 animate-in", children: [_jsx("div", { className: "absolute inset-0 bg-black/40 backdrop-blur-[2px]", onClick: onCancel, "aria-hidden": "true" }), _jsxs("div", { className: "relative w-full max-w-md rounded-[28px] bg-white shadow-[0_20px_60px_-16px_rgba(0,12,28,0.15)] border border-line overflow-hidden p-2", children: [_jsxs("div", { className: "px-6 pt-6 pb-5 flex items-start gap-5", children: [_jsx("div", { className: cn("h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 border", tone === "danger"
                                    ? "bg-red-50 border-red-100 text-red-600"
                                    : "bg-fg/[0.03] border-line text-fg"), children: _jsx(AlertTriangle, { className: "h-5 w-5", strokeWidth: 1.5 }) }), _jsxs("div", { className: "min-w-0 flex-1 pt-1", children: [_jsx("h2", { id: titleId, className: "text-[16px] font-semibold tracking-tight text-fg leading-snug", children: opts.title }), opts.description && (_jsx("p", { id: descId, className: "mt-2 text-[13.5px] text-muted-fg leading-relaxed", children: opts.description }))] })] }), _jsxs("div", { className: "px-6 pb-6 pt-1 flex justify-end gap-2.5", children: [_jsx(Button, { ref: cancelRef, type: "button", variant: "outline", onClick: onCancel, children: opts.cancelLabel ?? "Cancel" }), _jsx(Button, { ref: confirmRef, type: "button", variant: tone === "danger" ? "danger" : "brand", onClick: onConfirm, children: opts.confirmLabel ?? "Confirm" })] })] })] }));
}
//# sourceMappingURL=confirm-dialog.js.map