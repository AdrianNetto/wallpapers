import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [new URL('https://raw.githubusercontent.com/**')],
    // 1200 is also the Open Graph width in lib/catalog.ts
    deviceSizes: [640, 828, 1200, 1920, 2560],
    // The originals never change, so keep resized copies for 31 days
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
};

export default nextConfig;
