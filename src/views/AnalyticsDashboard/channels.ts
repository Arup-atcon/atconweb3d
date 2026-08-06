// Plain TS — safe to import from both server and client components.
// Channel categorization + palette live here so ChannelsChart can be a
// client component without forcing every importer into a client boundary.

export type Channel = "Direct" | "Search" | "Social" | "Other";

export const CHANNELS: Channel[] = ["Direct", "Search", "Social", "Other"];

export const CHANNEL_COLOR: Record<Channel, string> = {
  Direct: "#0065ED",
  Search: "#14b8a6",
  Social: "#84bc88",
  Other: "#64748b",
};

export function categorizeReferrer(
  referrer: string | null | undefined,
): Channel {
  if (!referrer) return "Direct";
  const r = referrer.toLowerCase();
  if (/google|bing|duckduckgo|yahoo|baidu|yandex|ecosia|brave/.test(r))
    return "Search";
  if (
    /linkedin|twitter|x\.com|t\.co|facebook|fb\.com|reddit|instagram|tiktok|youtube|mastodon/.test(
      r,
    )
  )
    return "Social";
  return "Other";
}

export type ChannelDay = {
  date: string;
  counts: Record<Channel, number>;
};
