/**
 * Favicon resolution for the site metadata.
 *
 * Kept pure (no @payload-config import) so it can be unit tested and used from
 * the root layout's generateMetadata without dragging in the Payload runtime.
 *
 * Editors upload the icon in Site Settings → General → Favicon. When that is
 * empty the bundled SVG is used, so the tab icon never disappears.
 */
import { mediaUrl } from "./media-url";

export const BUILT_IN_FAVICON = "/favicon.svg";

export type FaviconIcon = { url: string; type?: string };

/** Extensions we can map to a MIME type when the upload has none stored. */
const TYPE_BY_EXTENSION: Record<string, string> = {
  svg: "image/svg+xml",
  png: "image/png",
  ico: "image/x-icon",
  gif: "image/gif",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

function typeFromUrl(url: string): string | undefined {
  // Strip query/hash first — blob URLs often carry a SAS token.
  const path = url.split(/[?#]/)[0];
  const ext = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  return TYPE_BY_EXTENSION[ext];
}

/**
 * Resolve the CMS favicon upload to a Next.js `icons.icon` entry.
 *
 * A stored `mimeType` wins over the extension guess, because Azure Blob keeps
 * the type Payload recorded at upload time even when the URL has no extension.
 */
export function faviconFrom(upload: unknown): FaviconIcon {
  const url = mediaUrl(upload);
  if (!url) {
    return { url: BUILT_IN_FAVICON, type: "image/svg+xml" };
  }

  const stored = (upload as { mimeType?: unknown } | null)?.mimeType;
  const type =
    typeof stored === "string" && stored.startsWith("image/")
      ? stored
      : typeFromUrl(url);

  return type ? { url, type } : { url };
}
