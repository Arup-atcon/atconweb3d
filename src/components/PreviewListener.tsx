"use client";

import { RefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { useRouter } from "next/navigation";

/**
 * Mounted only on draft (Live Preview) renders. Listens for Payload's
 * postMessage on (auto)save and refreshes the server-rendered route so the
 * admin iframe reflects the latest draft — no client-side re-render of the
 * article needed. `serverURL` is the admin origin the message must come from.
 */
export default function PreviewListener() {
  const router = useRouter();
  const serverURL = process.env.NEXT_PUBLIC_SERVER_URL ?? "";
  return <RefreshRouteOnSave serverURL={serverURL} refresh={() => router.refresh()} />;
}
