/**
 * Shared Live Preview wiring for every previewable collection and global.
 *
 * WHY THIS FILE EXISTS
 * --------------------
 * Payload 3.84 does **not** ship a "Live Preview" document tab. `getTabs()` in
 * @payloadcms/next/dist/elements/DocumentHeader/Tabs/tabs/index.js hard-codes
 * exactly three tabs — Edit, Versions, API — and Live Preview is instead an eye
 * icon toggle inside `DocumentControls` (`#live-preview-toggler`). That toggle
 * is easy to miss, so editors reported Live Preview as "unreachable".
 *
 * `getTabs()` does append tabs from `admin.components.views.edit.<key>.tab`,
 * but it *skips* any key in `documentViewKeys = ['api','default','livePreview',
 * 'versions']`. So a view registered under the key `livePreview` gets its `tab`
 * silently dropped (that key is reserved for replacing the preview *window*
 * component — see renderDocumentSlots.js). We therefore register under the
 * non-reserved key `livePreviewTab`.
 *
 * NOTE ON `admin.livePreview` SERIALISATION: the `url` function never crosses
 * to the client (payload/dist/{globals,collections}/config/client.js copy only
 * `breakpoints`). That is fine — `handleLivePreview()` runs the function on the
 * server and passes the resolved URL into `LivePreviewProvider`. And
 * `isLivePreviewEnabled()` accepts an *entity-level* `admin.livePreview`, so a
 * root-level `admin.livePreview: { collections, globals }` declaration is NOT
 * required.
 */
import type { EditConfigWithoutRoot, LivePreviewConfig } from "payload";

/** The device presets shown in the Live Preview toolbar. Shared by every entity.
 *  Width/height are applied by Payload’s DeviceContainer only — admin chrome
 *  must never overwrite those sizes (see AdminEnhancements). */
export const livePreviewBreakpoints: NonNullable<
  LivePreviewConfig["breakpoints"]
> = [
  { name: "desktop", label: "Desktop", width: 1280, height: 800 },
  { name: "laptop", label: "Laptop", width: 1024, height: 768 },
  { name: "tablet", label: "Tablet", width: 768, height: 1024 },
  { name: "mobile", label: "Mobile", width: 390, height: 844 },
];

/**
 * Spread into `admin.components.views.edit` on any entity that has
 * `admin.livePreview`. Adds a real "Live Preview" doc tab at
 * `<docPath>/live-preview` which renders the normal edit view with Payload's
 * live-preview mode switched on (so the form still autosaves and streams
 * `postMessage` updates into the iframe).
 *
 * `order: 200` sits between Edit (100) and Versions (300).
 */
export const livePreviewDocView = {
  livePreviewTab: {
    Component: "/views/LivePreviewTab/index.tsx#default",
    path: "/live-preview",
    tab: {
      href: "/live-preview",
      label: "Live Preview",
      order: 200,
    },
  },
} satisfies EditConfigWithoutRoot;
