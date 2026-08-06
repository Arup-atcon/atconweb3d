"use client";

/**
 * The "Live Preview" document tab (see src/lib/livePreviewTab.ts for why a
 * custom tab is needed at all in Payload 3.84).
 *
 * It renders Payload's own `DefaultEditView` — not a bare iframe — because live
 * preview is a *mode* of the edit view: the mounted form is what posts
 * `window.postMessage` document updates to the previewed site and keeps
 * autosave running. All we add is "turn the mode on when this route is opened".
 *
 * This component is rendered inside `LivePreviewProvider`
 * (@payloadcms/next/dist/views/Document/index.js), so the context is available.
 * The `url` and `breakpoints` are already resolved server-side by
 * `handleLivePreview()`, so there is nothing else to plumb.
 */
import type { DocumentViewClientProps } from "payload";

import { DefaultEditView, useLivePreviewContext } from "@payloadcms/ui";
import { useEffect, useRef } from "react";

export default function LivePreviewTabView(props: DocumentViewClientProps) {
  const { isLivePreviewEnabled, setIsLivePreviewing, setBreakpoint } =
    useLivePreviewContext();

  // Force live-preview mode once, on mount only. Deliberately NOT reactive to
  // `isLivePreviewing`: the eye toggle in DocumentControls must still be able
  // to switch the preview pane off while the editor stays on this tab.
  const hasForced = useRef(false);

  useEffect(() => {
    if (hasForced.current || !isLivePreviewEnabled) return;
    hasForced.current = true;
    setIsLivePreviewing(true);
    // Prefer a named device preset (numeric W×H) over Payload's default
    // "responsive" mode. Responsive relies on measuring the device frame via
    // ResizeObserver, which often reports a near-zero box when layout is still
    // settling — surfaces as "7 × 7" in the toolbar. Desktop has fixed pixels.
    // Editors can still switch Desktop / Laptop / Tablet / Mobile freely after;
    // this only picks the initial frame, and we never rewrite those sizes.
    setBreakpoint("desktop");
  }, [isLivePreviewEnabled, setIsLivePreviewing, setBreakpoint]);

  return <DefaultEditView {...props} />;
}
