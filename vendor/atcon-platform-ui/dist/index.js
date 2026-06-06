// Public barrel — what `import { ... } from "@atconglobal/platform-ui"`
// resolves to. Phase B (this push) brings in the UI primitives. Phase C
// will add auth pages, Phase D adds layout (nav, auth-gate).
// ─── UI primitives ─────────────────────────────────────────────────────
export { Badge } from "./components/badge.js";
export { Button } from "./components/button.js";
export { Input } from "./components/input.js";
export { Eyebrow } from "./components/eyebrow.js";
export { Skeleton, SkeletonRow, SkeletonCard, SkeletonChart } from "./components/skeleton.js";
export { Logo, LogoMark, LogoWordmark } from "./components/logo.js";
// ─── Providers + hooks (client-only) ───────────────────────────────────
export { ToastProvider, useToast } from "./components/toast.js";
export { ConfirmProvider, useConfirm } from "./components/confirm-dialog.js";
// ─── Utilities ─────────────────────────────────────────────────────────
export { cn } from "./lib/cn.js";
//# sourceMappingURL=index.js.map