// Inlined from @atconglobal/platform-ui (components/button.tsx) — see cn.ts.
import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "./cn";

type Variant = "default" | "brand" | "ghost" | "outline" | "subtle" | "danger";
type Size = "sm" | "md" | "lg";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANTS: Record<Variant, string> = {
  default: "neu-button text-white",
  brand: "neu-button text-white",
  ghost: "text-muted-fg hover:bg-fg/[0.04] hover:text-fg",
  outline: "neu-chip text-fg hover:translate-y-[-1px]",
  subtle: "neu-chip text-accent-deep",
  danger:
    "bg-danger text-white hover:brightness-110 shadow-[0_8px_20px_-8px_rgba(220,38,38,0.5)]",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3.5 text-[12px]",
  md: "h-10 px-5 text-[13.5px]",
  lg: "h-12 px-6 text-[14px]",
};

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ className, variant = "default", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-tight transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/20",
        "disabled:opacity-50 disabled:pointer-events-none",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
