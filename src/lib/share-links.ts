/**
 * Share intent URLs for an article.
 *
 * Every share button on the insight article page pointed at `href="#"`, so the
 * whole strip was decorative — clicking did nothing on every article.
 *
 * Instagram is deliberately absent: it exposes no web share intent, so a link
 * cannot prefill a post. Anything we put there would be a dead end.
 *
 * Pure module (no CMS imports) so it can be unit tested.
 */

export type ShareTarget = {
  /** Matches the SocialIcon `name` prop. */
  name: "linkedin" | "x" | "facebook";
  label: string;
  href: string;
};

/**
 * Build the share strip for a canonical article URL.
 *
 * `url` must be absolute — these endpoints receive it as a query parameter and
 * a path-only value would resolve against the social network's own domain.
 */
export function shareTargets(url: string, title?: string): ShareTarget[] {
  const u = encodeURIComponent(url);
  const text = title?.trim() ? encodeURIComponent(title.trim()) : "";

  return [
    {
      name: "linkedin",
      label: "Share on LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    },
    {
      name: "x",
      label: "Share on X",
      href: `https://x.com/intent/post?url=${u}${text ? `&text=${text}` : ""}`,
    },
    {
      name: "facebook",
      label: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
  ];
}
