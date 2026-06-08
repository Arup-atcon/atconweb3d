// Plain TS — safe to import from both server and client components.
// Channel categorization + palette live here so ChannelsChart can be a
// client component without forcing every importer into a client boundary.

export type Channel = "Direct" | "Search" | "Social" | "Other";

export const CHANNELS: Channel[] = ["Direct", "Search", "Social", "Other"];

// Cohesive palette walking the Atcon cool gradient (blue -> green). Moderate
// chroma keeps it precise, not childish; "Other" is a quiet tinted neutral so
// it recedes in the stack even when it is the largest series.
export const CHANNEL_COLOR: Record<Channel, string> = {
  Direct: "oklch(0.58 0.15 256)", // Atcon blue
  Search: "oklch(0.68 0.12 232)", // azure step
  Social: "oklch(0.76 0.11 168)", // Atcon green
  Other: "oklch(0.71 0.03 256)", // quiet slate — low chroma, still clearly readable
};

export function categorizeReferrer(referrer: string | null | undefined): Channel {
  if (!referrer) return "Direct";
  const r = referrer.toLowerCase();
  if (/google|bing|duckduckgo|yahoo|baidu|yandex|ecosia|brave/.test(r)) return "Search";
  if (/linkedin|twitter|x\.com|t\.co|facebook|fb\.com|reddit|instagram|tiktok|youtube|mastodon/.test(r))
    return "Social";
  return "Other";
}

export type ChannelDay = {
  date: string;
  counts: Record<Channel, number>;
};
