import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stray package-lock.json files exist in ~ and in the repo's parent, and
  // Turbopack's root inference picked ~ — so module resolution and the file
  // watcher were anchored two directories above the app. Pin it to this project.
  turbopack: { root: import.meta.dirname },
  trailingSlash: true,
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: false },
  // geoip-lite reads its bundled .dat files from node_modules at runtime via
  // fs; bundling would strip them out. pdf-parse + pdfjs-dist do the same
  // with their worker bundle — when Next bundles them, pdfjs can't find its
  // pdf.worker.mjs at runtime and CV scanning fails with "Setting up fake
  // worker failed". mammoth pulls in optional jszip natives.
  serverExternalPackages: ["geoip-lite", "pdf-parse", "pdfjs-dist", "mammoth"],
  async redirects() {
    return [
      {
        source: "/admin/dashboard",
        destination: "/admin",
        permanent: true,
      },
    ];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
