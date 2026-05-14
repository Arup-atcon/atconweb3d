import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: false },
  // geoip-lite reads its bundled .dat files from node_modules at runtime via
  // fs; bundling would strip them out. pdf-parse + pdfjs-dist do the same
  // with their worker bundle — when Next bundles them, pdfjs can't find its
  // pdf.worker.mjs at runtime and CV scanning fails with "Setting up fake
  // worker failed". mammoth pulls in optional jszip natives.
  serverExternalPackages: ["geoip-lite", "pdf-parse", "pdfjs-dist", "mammoth"],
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
