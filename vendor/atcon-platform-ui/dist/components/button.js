import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { cn } from "../lib/cn.js";
const VARIANTS = {
    default: "neu-button text-white",
    brand: "neu-button text-white",
    ghost: "text-muted-fg hover:bg-fg/[0.04] hover:text-fg",
    outline: "neu-chip text-fg hover:translate-y-[-1px]",
    subtle: "neu-chip text-accent-deep",
    danger: "bg-danger text-white hover:brightness-110 shadow-[0_8px_20px_-8px_rgba(220,38,38,0.5)]",
};
const SIZES = {
    sm: "h-8 px-3.5 text-[12px]",
    md: "h-10 px-5 text-[13.5px]",
    lg: "h-12 px-6 text-[14px]",
};
export const Button = forwardRef(({ className, variant = "default", size = "md", ...props }, ref) => (_jsx("button", { ref: ref, className: cn("inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-tight transition-all duration-150", "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/20", "disabled:opacity-50 disabled:pointer-events-none", VARIANTS[variant], SIZES[size], className), ...props })));
Button.displayName = "Button";
//# sourceMappingURL=button.js.map