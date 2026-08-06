"use client";

import { RefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { useRouter } from "next/navigation";

/**
 * Mounted only on draft (Live Preview) renders. Listens for Payload's
 * postMessage on (auto)save and refreshes the server-rendered route so the
 * admin iframe reflects the latest draft — no client-side re-render of the
 * article needed.
 *
 * `serverURL` must match the admin origin that posts messages. Prefer the
 * browser's current origin (window) so localhost vs 127.0.0.1 never blocks
 * refresh; fall back to NEXT_PUBLIC_SERVER_URL for SSR.
 */
export default function PreviewListener() {
  const router = useRouter();
  const serverURL =
    (typeof window !== "undefined" ? window.location.origin : null) ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "";
  return (
    <RefreshRouteOnSave
      serverURL={serverURL}
      refresh={() => router.refresh()}
    />
  );
}
