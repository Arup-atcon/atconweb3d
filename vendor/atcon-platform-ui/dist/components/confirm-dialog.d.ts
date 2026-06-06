type Tone = "danger" | "default";
export type ConfirmOpts = {
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: Tone;
};
type Ctx = (opts: ConfirmOpts) => Promise<boolean>;
export declare function useConfirm(): Ctx;
export declare function ConfirmProvider({ children }: {
    children: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=confirm-dialog.d.ts.map