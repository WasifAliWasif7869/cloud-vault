import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  typedRoutes: true,
  images: {
    remotePatterns: [
      {
        hostname:
          "data-nest.6bbd5fbd35dc2699d3e65ea22cb48ead.r2.cloudflarestorage.com",
      },
      {
        hostname: "*.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
