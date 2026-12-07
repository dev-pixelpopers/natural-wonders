import type { NextConfig } from "next";

// Images uploaded in the CMS are served from its own domain (/storage/…).
const cmsHost = (() => {
  try {
    return process.env.CMS_API_URL ? new URL(process.env.CMS_API_URL) : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // Performance / hygiene
  poweredByHeader: false,
  images: {
    // AVIF first (smallest), WebP fallback; next/image picks what the browser supports
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days for optimised images
    // In development the CMS runs on 127.0.0.1, which the optimiser refuses by default.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    remotePatterns: cmsHost
      ? [
          {
            protocol: cmsHost.protocol.replace(":", "") as "http" | "https",
            hostname: cmsHost.hostname,
            ...(cmsHost.port ? { port: cmsHost.port } : {}),
            pathname: "/storage/**",
          },
        ]
      : [],
  },
  async headers() {
    return [
      {
        // Font files never change under the same name
        source: "/assets/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Images/SVGs can be replaced under the same name, so revalidate in the background
        source: "/assets/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Indexing is switched in the CMS (Site settings → Search engines: meta robots + robots.txt).
          // NEXT_PUBLIC_SITE_INDEXABLE=false forces a deployment (e.g. staging) out of search entirely,
          // non-HTML files (images, PDFs) included, whatever the CMS says.
          ...(process.env.NEXT_PUBLIC_SITE_INDEXABLE === "false" ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
        ],
      },
      {
        // Preview deployments (*.vercel.app) stay reachable for review but out of search results, even after launch.
        source: "/:path*",
        has: [{ type: "host", value: "(?<sub>.*)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  // Redirects added later are managed in the CMS (SEO → Redirects) and applied by src/proxy.ts.
  // Old category URLs from before the client's category rename.
  async redirects() {
    return [
      { source: "/categories/body-bath", destination: "/categories/body-care", permanent: true },
      { source: "/categories/lotions-butters", destination: "/categories/body-care", permanent: true },
      { source: "/categories/fragrance-mists", destination: "/categories/body-care", permanent: true },
      { source: "/categories/mens-grooming", destination: "/categories/mens-care", permanent: true },
      // Private Label page was renamed to Contract Manufacturing.
      { source: "/private-label", destination: "/contract-manufacturing", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
