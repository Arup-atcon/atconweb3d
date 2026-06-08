// Lightweight className composer — same shape as the one in
// rag-chatbot/admin/lib/cn.ts. Inlined here so the kit has zero
// runtime deps (consumers don't need to install clsx or tailwind-merge).
export function cn(...args) {
    return args.filter(Boolean).join(" ");
}
//# sourceMappingURL=cn.js.map