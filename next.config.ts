import createNextIntlPlugin from "next-intl/plugin";

import { securityHeaders } from "./lib/security/headers";

import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Admin image uploads go through server actions.
    serverActions: { bodySizeLimit: "12mb" },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Placeholder photography until the shop supplies its own (lib/images.ts).
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      // Product images uploaded through the admin.
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(process.env.NEXT_PUBLIC_SUPABASE_URL),
      },
      {
        // Font files in public/ carry their version in the name.
        source: "/(fonts|video)/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
