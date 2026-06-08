import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { cn } from "../lib/cn.js";
export const Input = forwardRef(({ className, ...props }, ref) => (_jsx("input", { ref: ref, className: cn("neu-input h-11 w-full px-4 text-[14px] text-fg", "outline-none", "placeholder:text-muted-fg/55", "disabled:opacity-50 disabled:pointer-events-none", className), style: { borderRadius: 14 }, ...props })));
Input.displayName = "Input";
//# sourceMappingURL=input.js.map