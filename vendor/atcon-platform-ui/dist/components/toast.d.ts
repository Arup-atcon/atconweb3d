type ToastKind = "success" | "error" | "info";
type Toast = {
    id: number;
    kind: ToastKind;
    title: string;
    description?: string;
};
type Ctx = {
    toast: (t: Omit<Toast, "id">) => void;
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
    info: (title: string, description?: string) => void;
};
export declare function useToast(): Ctx;
export declare function ToastProvider({ children }: {
    children: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=toast.d.ts.map