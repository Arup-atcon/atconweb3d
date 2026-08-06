// Lightweight className composer — inlined from @atconglobal/platform-ui so the
// app's CI build is self-contained (the shared package is a local-only file:
// dependency that doesn't exist in the GitLab runner). Zero runtime deps.
export function cn(...args: Array<string | false | null | undefined>): string {
  return args.filter(Boolean).join(" ");
}
