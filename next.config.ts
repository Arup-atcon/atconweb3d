import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: false },
  // geoip-lite reads its bundled .dat files from node_modules at runtime via
  // fs; bundling would strip them out.
  serverExternalPackages: ["geoip-lite"],
  async rewrites() {
    return [
      { source: "/", destination: "/index.html" },
      { source: "/career", destination: "/career.html" },
      { source: "/contact-us", destination: "/contact-us.html" },
      { source: "/insights", destination: "/insights.html" },
      { source: "/privacy-policy", destination: "/privacy-policy.html" },
      { source: "/insights/:slug", destination: "/insights/:slug.html" },
    ];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
