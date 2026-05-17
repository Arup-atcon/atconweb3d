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
  async redirects() {
    return [
      {
        source: '/admin/dashboard',
        destination: '/admin',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      // beforeFiles takes precedence over public/ static file serving — so our
      // route handler intercepts the home page bundle URL before the unpatched
      // file in public/ would be served.
      beforeFiles: [
        {
          source: '/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv/3uK3CXKBNaQmyorORZhx0JieVhksGi_ZwFwhr511YqE.CFh7j26e.mjs',
          destination: '/api/framer-bundle/home',
        },
        {
          source: '/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv/shared-lib.h-DFGwMv.mjs',
          destination: '/api/framer-bundle/shared',
        },
        {
          source: '/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv/9Tg_9GcXIR2rmm0Kd3ZuVBpwkuPJupXgtw-yZirp3rE.CT_Ngurp.mjs',
          destination: '/api/framer-bundle/career',
        },
        {
          source: '/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv/9C7BbYnucbO579Z6DUqfC2X8EXR4t5eaWd47CnDYH3A.B7hRvZiE.mjs',
          destination: '/api/framer-bundle/contact',
        },
        {
          source: '/framerusercontent.com/sites/1o2Ukhm1NsMrFAB3QVJ2Gv/qQS_bwBV2dzFseXfBye4fNzFD29DyZMJfEDhkulwfEs.CGkj82B8.mjs',
          destination: '/api/framer-bundle/privacy',
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
