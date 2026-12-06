import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/articles/how-to-fix-missing-noun-e-wallet-balance",
        destination: "/articles/fix-missing-noun-e-wallet-balance",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.nouncompass.me" }],
        destination: "https://nouncompass.me/:path*",
        permanent: true,
      },
      // SEO Remediation: Underscore to Hyphen 301 Redirects
      // Targets segments containing underscores to preserve link equity
      {
        source: "/:slug([a-z0-9]+)_:subslug([a-z0-9-]+)",
        destination: "/:slug-:subslug",
        permanent: true,
      },
    ];
  },
  async headers() {
    const noIndexSocialImageHeader = {
      key: "X-Robots-Tag",
      value: "noindex, nofollow, noarchive",
    };

    const assetCacheHeader = { key: "Cache-Control", value: "public, max-age=31536000, immutable" };
    const privateNoStoreHeader = { key: "Cache-Control", value: "private, no-store" };

    return [
      { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }] },
      { source: "/opengraph-image", headers: [noIndexSocialImageHeader] },
      { source: "/twitter-image", headers: [noIndexSocialImageHeader] },
      { source: "/articles/:slug/opengraph-image", headers: [noIndexSocialImageHeader] },
      { source: "/articles/:slug/twitter-image", headers: [noIndexSocialImageHeader] },
      { source: "/account/:path*", headers: [noIndexSocialImageHeader, privateNoStoreHeader] },
      { source: "/dashboard/:path*", headers: [noIndexSocialImageHeader, privateNoStoreHeader] },
      { source: "/admin/:path*", headers: [noIndexSocialImageHeader, privateNoStoreHeader] },
      { source: "/api/:path*", headers: [noIndexSocialImageHeader, privateNoStoreHeader] },

      // MIME/Content-Type Fixes for common asset mismatches in /assets/
      {
        source: "/assets/:path*.svg",
        headers: [
          assetCacheHeader,
          { key: "Content-Type", value: "image/svg+xml" }
        ],
      },
      {
        source: "/assets/:path*.webp",
        headers: [
          assetCacheHeader,
          { key: "Content-Type", value: "image/webp" }
        ],
      },
      {
        source: "/assets/:path*.png",
        headers: [
          assetCacheHeader,
          { key: "Content-Type", value: "image/png" }
        ],
      },
      {
        source: "/assets/:path*.jpg",
        headers: [
          assetCacheHeader,
          { key: "Content-Type", value: "image/jpeg" }
        ],
      },
      {
        source: "/assets/:path*.jpeg",
        headers: [
          assetCacheHeader,
          { key: "Content-Type", value: "image/jpeg" }
        ],
      },
    ];
  },
};

export default nextConfig;
