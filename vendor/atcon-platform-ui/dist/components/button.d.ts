import { ButtonHTMLAttributes } from "react";
type Variant = "default" | "brand" | "ghost" | "outline" | "subtle" | "danger";
type Size = "sm" | "md" | "lg";
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
    size?: Size;
}
export declare const Button: import("react").ForwardRefExoticComponent<Props & import("react").RefAttributes<HTMLButtonElement>>;
export {};
//# sourceMappingURL=button.d.ts.map